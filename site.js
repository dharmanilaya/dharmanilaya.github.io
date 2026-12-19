'use strict';
const byId = id => document.getElementById(id);
const menu = byId('menu');
const sections = byId('sections');
function setMenu(isOpen) {
  menu.setAttribute('aria-expanded', String(isOpen));
  sections.classList.toggle('open', isOpen);
}
menu.addEventListener('click', () => setMenu(!sections.classList.contains('open')));
document.addEventListener('click', event => {
  if (!menu.contains(event.target)) setMenu(false);
});
document.addEventListener('keydown', event => {
  if (event.key === 'Escape' && sections.classList.contains('open')) {
    setMenu(false);
    menu.focus();
  }
});
for (const button of document.querySelectorAll('[data-open]')) {
  button.addEventListener('click', () => byId(button.dataset.open).showModal());
}
for (const dialog of document.querySelectorAll('dialog')) {
  dialog.querySelector('[data-close]').addEventListener('click', () => dialog.close());
  dialog.addEventListener('click', event => {
    if (event.target !== dialog) return;
    const r = dialog.getBoundingClientRect();
    if (event.clientX < r.left || event.clientX > r.right ||
        event.clientY < r.top || event.clientY > r.bottom || dialog.id === 'gallery') dialog.close();
  });
}

const gallery = byId('gallery');
const zoom = byId('zoom');
const choices = [...gallery.querySelectorAll('.choices button')];
const screens = [
  ['japa', 'Japa counter showing 78 of 108 repetitions of Radha'],
  ['panchang', 'Local Panchang showing the lunar day and its transition time'],
  ['sankalp', 'Setting a Sankalp of 125,000 chants with a daily target'],
  ['settings', 'Mala sizes, daily goals and sunrise and sunset reminder settings']
];
let selected = 0;
function selectScreen(index) {
  selected = (index + screens.length) % screens.length;
  const [name, description] = screens[selected];
  zoom.src = 'assets/' + name + '.webp';
  zoom.alt = description;
  choices.forEach((button, i) => button.setAttribute('aria-pressed', String(i === selected)));
}
for (const button of document.querySelectorAll('[data-screen]')) {
  button.addEventListener('click', () => {
    selectScreen(Number(button.dataset.screen));
    gallery.showModal();
  });
}
choices.forEach((button, i) => button.addEventListener('click', () => selectScreen(i)));
gallery.addEventListener('keydown', event => {
  if (event.key !== 'ArrowLeft' && event.key !== 'ArrowRight') return;
  event.preventDefault();
  selectScreen(selected + (event.key === 'ArrowRight' ? 1 : -1));
  choices[selected].focus();
});
let start;
zoom.addEventListener('touchstart', event => {
  start = event.touches.length === 1 ? event.touches[0] : null;
}, { passive: true });
zoom.addEventListener('touchend', event => {
  if (!start) return;
  const end = event.changedTouches[0];
  const dx = end.clientX - start.clientX;
  if (Math.abs(dx) > Math.max(40, Math.abs(end.clientY - start.clientY))) {
    selectScreen(selected + (dx > 0 ? -1 : 1));
  }
  start = null;
});

const counter = byId('counter');
const undo = byId('undo');
const reset = byId('reset');
let count = 0;
function showCount(value) {
  count = Math.max(0, Math.min(108, value));
  byId('total').textContent = count;
  const complete = count === 108;
  counter.style.setProperty('--progress', (count / 108 * 100) + '%');
  counter.setAttribute('aria-label', 'Count one repetition, ' + count + ' of 108');
  counter.setAttribute('aria-disabled', String(complete));
  byId('done').textContent = complete ? 'One mala complete. Reset to start again.' : '';
  undo.disabled = reset.disabled = !count;
}
counter.addEventListener('click', () => { if (count < 108) showCount(count + 1); });
undo.addEventListener('click', () => showCount(count - 1));
reset.addEventListener('click', () => { showCount(0); counter.focus(); });
showCount(0);

const plan = byId('plan');
const remaining = byId('remaining');
const days = byId('days');
const daily = byId('daily');
const rounds = byId('rounds');
const format = value => value.toLocaleString('en-IN');
function updatePlan() {
  if (!remaining.validity.valid || !days.validity.valid) {
    daily.value = 'Check your entries';
    rounds.textContent = 'Use whole numbers from 1 to 99,99,99,999 chants and up to 36,500 days.';
    return;
  }
  const target = Math.ceil(remaining.valueAsNumber / days.valueAsNumber);
  const full = Math.floor(target / 108);
  const extra = target % 108;
  daily.value = format(target) + (target === 1 ? ' chant' : ' chants') + ' a day';
  const details = [];
  if (full) details.push(format(full) + (full === 1 ? ' full mala' : ' full malas') + (extra ? '' : ' of 108 beads'));
  if (extra) details.push(extra + (full ? ' more' : '') + (extra === 1 ? ' chant' : ' chants'));
  rounds.textContent = details.join(' and ') + (full ? '.' : ' of a 108-bead mala.');
  if (remaining.valueAsNumber % days.valueAsNumber !== 0) {
    rounds.textContent += ' Stop when you reach your total.';
  }
}
plan.addEventListener('input', updatePlan);
plan.addEventListener('submit', event => { event.preventDefault(); updatePlan(); });
plan.addEventListener('reset', () => requestAnimationFrame(updatePlan));
updatePlan();

for (const dialog of [byId('contact'), byId('early-access')]) {
  const link = dialog.querySelector('.email');
  const result = dialog.querySelector('[role="status"]');
  dialog.querySelector('.copy-address').addEventListener('click', async () => {
    try {
      await navigator.clipboard.writeText(link.textContent);
      result.textContent = 'Email address copied.';
    } catch {
      window.getSelection().selectAllChildren(link);
      result.textContent = 'Select Copy to copy the highlighted address.';
    }
  });
  dialog.addEventListener('close', () => { result.textContent = ''; });
}

// The concept uses sample data only. Keep it separate from the current app gallery.
const preview = document.querySelector('.concept');
const previewButtons = document.querySelectorAll('[data-preview]');
const previewScreens = preview.querySelectorAll('.sample');
const mobilePreview = document.querySelector('.road-mobile');
const descriptions = document.querySelectorAll('.road-option');
const donationIndex = [...previewScreens].indexOf(preview.querySelector('.seva'));
const moreIndex = [...previewScreens].findIndex(screen => screen.querySelector('.temples'));
let activePreview = 0;
function showPreview(index) {
  activePreview = index;
  if (index === donationIndex) showSevaStep('list', false);
  mobilePreview.querySelector('b').textContent = descriptions[index].querySelector('b').textContent;
  mobilePreview.querySelector('p').textContent = descriptions[index].querySelector('span span').textContent;
  for (const button of previewButtons) {
    const inMore = index === donationIndex && button.closest('.concept-tabs');
    const selected = inMore ? moreIndex : index;
    button.setAttribute('aria-pressed', String(Number(button.dataset.preview) === selected));
  }
  previewScreens.forEach((screen, i) => { screen.hidden = index !== i; });
}
for (const button of previewButtons) {
  button.addEventListener('click', () => showPreview(Number(button.dataset.preview)));
}
mobilePreview.querySelectorAll('button').forEach((button, i) => {
  button.addEventListener('click', () => {
    const total = previewScreens.length;
    showPreview((activePreview + (i ? 1 : -1) + total) % total);
  });
});

// A local design preview. No payment SDK, account details or network requests.
const seva = preview.querySelector('.seva');
const sevaStages = [...seva.querySelectorAll('.seva-stage')];
const sevaBack = seva.querySelector('.seva-back');
const sevaInput = byId('seva-input');
const amountChoices = seva.querySelectorAll('[data-rupees]');
const reviewButton = byId('seva-review');
const sevaHint = byId('seva-hint');
const showRupees = paise => '₹' + (paise / 100).toLocaleString('en-IN', {
  minimumFractionDigits: 2, maximumFractionDigits: 2
});

// Keep the preview rates and the amounts in the breakdown in sync.
const platformPercent = 3;
const gatewayPercent = 2;
const gstPercent = 18;
byId('platform-rate').textContent = platformPercent + '%';
byId('gateway-rate').textContent = (gatewayPercent * (100 + gstPercent) / 100).toFixed(2) + '%';

const feeToggle = byId('seva-toggle');
const feeDetails = feeToggle.getAttribute('aria-controls').split(' ').map(byId);
function showFeeDetails(expanded) {
  feeToggle.setAttribute('aria-expanded', String(expanded));
  feeToggle.querySelector('span').textContent = expanded ? 'Hide fee breakdown' : 'Show fee breakdown';
  for (const item of feeDetails) item.hidden = !expanded;
}
feeToggle.addEventListener('click', () => showFeeDetails(feeToggle.getAttribute('aria-expanded') !== 'true'));

function showSevaStep(name, focus = true) {
  if (name === 'review') showFeeDetails(false);
  for (const stage of sevaStages) stage.hidden = stage.dataset.stage !== name;
  sevaBack.setAttribute('aria-label', {
    list: 'Back to More', amount: 'Choose another temple',
    review: 'Edit amount', thanks: 'Return to temple list'
  }[name]);
  seva.scrollTop = 0;
  if (focus) seva.querySelector('[data-stage]:not([hidden]) h3').focus({preventScroll:true});
}

function setDemoValue(key, text) {
  for (const target of seva.querySelectorAll('[data-' + key + ']')) target.textContent = text;
}

function syncAmount() {
  const text = sevaInput.value.trim();
  const valid = /^[1-9]\d{0,5}$/.test(text) && Number(text) <= 100000;
  reviewButton.disabled = !valid;
  sevaInput.setAttribute('aria-invalid', String(!valid));
  for (const choice of amountChoices) {
    choice.setAttribute('aria-pressed', String(choice.dataset.rupees === text));
  }
  sevaHint.textContent = valid ? 'Type an amount or choose one above.' : 'Enter ₹1 to ₹1,00,000 in whole rupees.';
  if (!valid) return;

  // Illustrative split in paise. Round the gateway fee and its GST separately.
  const total = Number(text) * 100;
  const platform = Math.round(total * platformPercent / 100);
  const gateway = Math.round(total * gatewayPercent / 100);
  const processing = gateway + Math.round(gateway * gstPercent / 100);
  setDemoValue('total', showRupees(total));
  const fees = platform + processing;
  setDemoValue('net', showRupees(total - fees));
  byId('seva-fees-total').textContent = showRupees(fees);
  byId('seva-platform').textContent = '−' + showRupees(platform);
  byId('seva-gateway').textContent = '−' + showRupees(processing);
}

const supportTemple = preview.querySelector('.temples');
supportTemple.addEventListener('click', () => {
  showPreview(donationIndex);
  sevaBack.focus({preventScroll:true});
});
sevaBack.addEventListener('click', () => {
  const current = seva.querySelector('[data-stage]:not([hidden])').dataset.stage;
  if (current === 'list') {
    showPreview(moreIndex);
    supportTemple.focus({preventScroll:true});
  } else {
    showSevaStep(current === 'review' ? 'amount' : 'list');
  }
});
for (const choice of seva.querySelectorAll('.seva-pick')) {
  choice.addEventListener('click', () => {
    setDemoValue('temple', choice.querySelector('b').textContent);
    const [city, deity] = choice.querySelectorAll('small span');
    setDemoValue('city', city.textContent);
    setDemoValue('deity', deity.textContent);
    byId('seva-description').textContent = choice.dataset.description;
    seva.dataset.palette = choice.dataset.palette;
    sevaInput.value = '1000';
    syncAmount();
    showSevaStep('amount');
  });
}
for (const choice of amountChoices) {
  choice.addEventListener('click', () => {
    sevaInput.value = choice.dataset.rupees;
    syncAmount();
  });
}
sevaInput.addEventListener('input', syncAmount);
reviewButton.addEventListener('click', () => {
  syncAmount();
  if (!reviewButton.disabled) showSevaStep('review');
});
byId('seva-confirm').addEventListener('click', () => showSevaStep('thanks'));
byId('seva-restart').addEventListener('click', () => showSevaStep('list'));

showPreview(0);
const themeButton = preview.querySelector('.concept-theme');
themeButton.addEventListener('click', () => {
  themeButton.setAttribute('aria-pressed', String(preview.classList.toggle('night')));
});

const sampleCounter = preview.querySelector('.sample-counter');
const sampleNumber = sampleCounter.querySelector('strong');
const sampleLabel = sampleCounter.querySelector('span');
const sampleArc = sampleCounter.querySelector('.bead-progress');
sampleCounter.addEventListener('click', () => {
  const value = Number(sampleNumber.textContent) % 108 + 1;
  sampleNumber.textContent = value;
  sampleArc.setAttribute('stroke-dashoffset', 108 - value);
  sampleLabel.textContent = value === 108 ? 'Tap to restart' : 'of 108 chants';
  sampleCounter.setAttribute('aria-label', value === 108 ? 'Mala complete. Restart preview' : 'Count one chant, ' + value + ' of 108');
  preview.querySelector('.session-count').textContent = value === 108 ? 'Two malas complete' : 'Mala 2 of 2';
  preview.querySelector('.sample-box small').textContent = value === 108 ? '2 of 3 done' : '1 of 3 done';
  const progress = preview.querySelector('.routine-progress');
  progress.style.setProperty('--partial', (value / 108 * 100) + '%');
  progress.classList.toggle('finished', value === 108);
});
// The counter in the screenshot is 64% of the display width, centred 37% down.
// Match that circle to the SVG before moving the count from 78 to 108.
function createJourney() {
  const track = document.querySelector('.journey');
  const stage = track.querySelector('.hero');
  const copy = track.querySelector('.hero-copy');
  const cue = track.querySelector('.explore');
  const phone = track.querySelector('.phone');
  const image = phone.querySelector('img');
  const halo = track.querySelector('.aureole');
  const dusk = track.querySelector('.dusk');
  const focus = track.querySelector('.focus');
  const mala = track.querySelector('.mala');
  const invitation = track.querySelector('.invitation');
  const motion = matchMedia('(prefers-reduced-motion: no-preference)');
  const clamp = n => Math.max(0, Math.min(1, n));
  function ease(value, from, to) {
    const x = clamp((value - from) / (to - from));
    return x * x * (3 - 2 * x);
  }
  function fade(element, opacity) {
    element.style.opacity = opacity;
    element.style.visibility = opacity ? 'visible' : 'hidden';
    if (element.inert !== (opacity < .5)) element.inert = opacity < .5;
  }
  let bounds, pending = false, previous;
  function measure() {
    track.classList.toggle('motion', motion.matches);
    const area = stage.getBoundingClientRect();
    const slot = phone.parentElement.getBoundingClientRect();
    const height = focus.offsetHeight;
    const overflow = Math.max(0, area.height - height);
    const radiusRatio = mala.offsetWidth / (image.offsetWidth * .64);
    bounds = {
      start: track.getBoundingClientRect().top + window.scrollY + overflow,
      length: track.offsetHeight - stage.offsetHeight,
      x: area.width / 2 - (slot.left + slot.width / 2 - area.left),
      y: area.height - height / 2 - (slot.top - area.top + slot.height / 2),
      ringOffset: image.offsetHeight * .13,
      zoom: Math.max(1.18, radiusRatio)
    };
    stage.style.setProperty('--pin', -overflow + 'px');
    previous = undefined;
    render();
  }
  function render() {
    pending = false;
    const {start, length, x, y, ringOffset, zoom} = bounds;
    const p = length ? clamp((scrollY - start) / length) : 0;
    if (p === previous) return;
    previous = p;
    const centre = ease(p, 0, .37);
    const closeup = ease(p, .32, .83);
    const dissolve = ease(p, .64, .8);
    const scale = 1 + centre * .09 + (zoom - 1.09) * closeup;
    const shift = ringOffset * scale * ease(p, .30, .65);
    const pan = 'translate3d(' + x * centre + 'px,' + y * centre + 'px,0)';
    phone.style.transform = pan + ' translateY(' + shift + 'px) scale(' + scale + ')';
    halo.style.transform = pan + ' rotate(' + p * 30 + 'deg) scale(' + (1 + closeup * .4) + ')';
    halo.style.opacity = .36 * (1 - ease(p, .4, .71));
    const lift = ease(p, 0, .21);
    copy.style.transform = 'translateY(' + -55 * lift + 'px)';
    fade(copy, 1 - lift);
    fade(cue, 1 - ease(p, 0, .09));
    dusk.style.opacity = ease(p, .08, .415);
    fade(phone, 1 - dissolve);
    focus.style.opacity = dissolve;
    mala.style.transform = 'scale(' + scale / zoom + ')';
    const count = 78 + Math.round(30 * ease(p, .76, .965));
    if (byId('chant').textContent !== String(count)) {
      byId('arc').setAttribute('stroke-dashoffset', 108 - count);
      byId('chant').textContent = count;
      byId('unit').textContent = count === 108 ? 'One mala' : 'of 108';
    }
    const reveal = ease(p, .78, .93);
    fade(invitation, reveal);
    invitation.style.transform = 'translateY(' + (1 - reveal) * 18 + 'px)';
  }
  cue.addEventListener('click', () => {
    window.scrollTo({top: bounds.start + bounds.length, behavior:'smooth'});
  });
  window.addEventListener('scroll', () => {
    if (pending || !bounds.length) return;
    pending = true;
    requestAnimationFrame(render);
  }, {passive:true});
  const sizes = new ResizeObserver(measure);
  for (const element of [stage, focus, image, mala, copy]) sizes.observe(element);
  motion.addEventListener('change', measure);
  measure();
}
if ('ResizeObserver' in window && CSS.supports('height', '100svh')) createJourney();
