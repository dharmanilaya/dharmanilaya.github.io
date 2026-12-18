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

const copyState = byId('copy-state');
byId('copy').addEventListener('click', async () => {
  const link = document.querySelector('#contact .email');
  try {
    await navigator.clipboard.writeText(link.textContent);
    copyState.textContent = 'Email address copied.';
  } catch {
    const selection = window.getSelection();
    selection.selectAllChildren(link);
    copyState.textContent = 'Select Copy to copy the highlighted address.';
  }
});
byId('contact').addEventListener('close', () => { copyState.textContent = ''; });

