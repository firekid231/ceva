// kit-starter/script.js — site eveniment, referinta BEST Iasi
// Pattern peste tot: SELECT -> LISTEN -> CHANGE


// ============================================================
// 1. HAMBURGER TOGGLE
// ============================================================
const toggle = document.querySelector('.nav-toggle');
const nav    = document.querySelector('.nav');

toggle.addEventListener('click', () => {
  const isOpen = nav.classList.toggle('open');
  toggle.setAttribute('aria-expanded', isOpen);   // a11y: anunta starea
});


// ============================================================
// 2. SMOOTH SCROLL pentru ancore + inchide nav mobile dupa click
// ============================================================
document.querySelectorAll('a[href^="#"]').forEach((link) => {
  link.addEventListener('click', (event) => {
    const href = link.getAttribute('href');
    if (href === '#') return;

    const target = document.querySelector(href);
    if (!target) return;   // evita "null is not an object"

    event.preventDefault();
    target.scrollIntoView({ behavior: 'smooth' });

    nav.classList.remove('open');
    toggle.setAttribute('aria-expanded', 'false');
  });
});


// ============================================================
// 3. SCROLL REVEAL — IntersectionObserver, NU listener pe 'scroll'
// (listener pe scroll = layout thrashing, FPS scade pe mobile)
// ============================================================
const revealObserver = new IntersectionObserver((entries) => {
  entries.forEach((entry) => {
    if (entry.isIntersecting) {
      entry.target.classList.add('visible');
      revealObserver.unobserve(entry.target);   // o singura data
    }
  });
}, { threshold: 0.15 });   // 15% vizibil = trigger

document.querySelectorAll('.reveal').forEach((el) => revealObserver.observe(el));


// ============================================================
// 4. COUNTDOWN TIMER pana la eveniment
// ============================================================
const eventDate = new Date('2026-05-11T22:00:00+03:00');

const cdDays    = document.querySelector('#cd-days');
const cdHours   = document.querySelector('#cd-hours');
const cdMinutes = document.querySelector('#cd-minutes');
const cdSeconds = document.querySelector('#cd-seconds');

const pad = (n) => String(n).padStart(2, '0');   // 5 -> "05"

function updateCountdown() {
  const diff = eventDate.getTime() - Date.now();

  if (diff <= 0) {
    cdDays.textContent = cdHours.textContent = cdMinutes.textContent = cdSeconds.textContent = '00';
    clearInterval(countdownInterval);
    return;
  }

  // ms -> zile/ore/min/sec via diviziune + modulo (% = restul impartirii)
  const days    = Math.floor(diff / 86_400_000);
  const hours   = Math.floor((diff %  86_400_000) / 3_600_000);
  const minutes = Math.floor((diff %   3_600_000) /    60_000);
  const seconds = Math.floor((diff %      60_000) /     1_000);

  cdDays.textContent    = days;
  cdHours.textContent   = pad(hours);
  cdMinutes.textContent = pad(minutes);
  cdSeconds.textContent = pad(seconds);
}

updateCountdown();   // primul tick instant
const countdownInterval = setInterval(updateCountdown, 1000);

// Opreste timer-ul cand tab-ul nu e vizibil (CPU/baterie)
document.addEventListener('visibilitychange', () => {
  if (document.hidden) clearInterval(countdownInterval);
  else updateCountdown();
});


// ============================================================
// 5. FORM SUBMIT cu popup nativ <dialog>
// ============================================================
const form          = document.querySelector('#register-form');
const dialog        = document.querySelector('#success-dialog');
const dialogMessage = document.querySelector('#dialog-message');
const dialogTitle   = document.querySelector('#dialog-title');

// Listener pentru OK atasat O SINGURA DATA (nu in handler)
document.querySelector('#dialog-close').addEventListener('click', () => dialog.close());

function showDialog(title, message) {
  dialogTitle.textContent   = title;
  dialogMessage.textContent = message;
  dialog.showModal();   // showModal() = blocant cu backdrop si focus trap
}

form.addEventListener('submit', (event) => {
  event.preventDefault();   // fara asta, pagina se reincarca

  const data = Object.fromEntries(new FormData(form));
  console.log('Inscriere:', data);   // debug in DevTools

  // Validare custom (peste required din HTML)
  if (!data.email.includes('@'))   return showDialog('Email invalid', 'Te rog introdu un email valid.');
  if (data.nume.length < 3)        return showDialog('Nume incomplet', 'Minim 3 caractere.');
  if (!data['bilete-tip'])         return showDialog('Selecteaza un bilet', 'Te rog alege un tip de bilet.');

  // In productie: fetch('/api/register', { method: 'POST', body: JSON.stringify(data) })
  form.reset();
  showDialog('Inscriere completa!',
    `Multumesc, ${data.nume}!\n\nTe-am inscris pentru "${data['bilete-tip']}".\n` +
    `Vei primi confirmare pe ${data.email}.`);
});
