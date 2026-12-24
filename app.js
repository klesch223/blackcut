const header = document.querySelector('#site-header');
let lastY = window.scrollY;
let ticking = false;
window.addEventListener('scroll', () => {
  if (ticking) return;
  ticking = true;
  requestAnimationFrame(() => {
    const y = Math.max(0, window.scrollY);
    if (Math.abs(y - lastY) > 5) {
      header.classList.toggle('hidden', y > 160 && y > lastY);
      lastY = y;
    }
    ticking = false;
  });
}, { passive: true });

if ('IntersectionObserver' in window && !matchMedia('(prefers-reduced-motion: reduce)').matches) {
  const observer = new IntersectionObserver(entries => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        entry.target.classList.add('visible');
        observer.unobserve(entry.target);
      }
    });
  }, { threshold: 0.08 });
  document.querySelectorAll('.reveal').forEach(element => observer.observe(element));
  document.documentElement.classList.add('motion-ready');
}

const gallery = document.querySelector('#gallery');
function moveGallery(direction) {
  const item = gallery.querySelector('figure');
  const gap = parseFloat(getComputedStyle(gallery).columnGap) || 0;
  gallery.scrollBy({ left: direction * (item.getBoundingClientRect().width + gap), behavior: 'smooth' });
}
document.querySelector('#prev').addEventListener('click', () => moveGallery(-1));
document.querySelector('#next').addEventListener('click', () => moveGallery(1));
gallery.addEventListener('keydown', event => {
  if (event.key === 'ArrowLeft' || event.key === 'ArrowRight') {
    event.preventDefault();
    moveGallery(event.key === 'ArrowLeft' ? -1 : 1);
  }
});

const dialog = document.querySelector('#booking-dialog');
const form = document.querySelector('#booking-form');
const status = document.querySelector('.form-status');
let trigger = null;
let closing = false;
const today = new Date();
form.elements.date.min = [today.getFullYear(), String(today.getMonth()+1).padStart(2,'0'), String(today.getDate()).padStart(2,'0')].join('-');

document.querySelectorAll('.book-trigger').forEach(button => {
  button.addEventListener('click', () => {
    trigger = button;
    status.textContent = '';
    dialog.classList.remove('closing', 'expanded');
    document.body.classList.add('modal-open');
    dialog.showModal();
  });
});
function closeBooking() {
  if (closing || !dialog.open) return;
  closing = true;
  dialog.classList.add('closing');
  window.setTimeout(() => {
    dialog.close();
    dialog.classList.remove('closing', 'expanded');
    document.body.classList.remove('modal-open');
    closing = false;
    trigger?.focus();
  }, matchMedia('(prefers-reduced-motion: reduce)').matches ? 0 : 220);
}
document.querySelector('.close').addEventListener('click', closeBooking);
dialog.addEventListener('cancel', event => { event.preventDefault(); closeBooking(); });
dialog.addEventListener('click', event => { if (event.target === dialog) closeBooking(); });
form.addEventListener('submit', event => {
  event.preventDefault();
  status.textContent = 'Demo abgeschlossen. Es wurde keine Anfrage versendet und kein Termin gebucht.';
});

const handle = document.querySelector('#sheet-handle');
let startY = null;
handle.addEventListener('pointerdown', event => {
  startY = event.clientY;
  handle.setPointerCapture(event.pointerId);
});
handle.addEventListener('pointerup', event => {
  if (startY === null) return;
  const distance = event.clientY - startY;
  startY = null;
  if (distance < -35) dialog.classList.add('expanded');
  if (distance > 35) {
    if (dialog.classList.contains('expanded')) dialog.classList.remove('expanded');
    else closeBooking();
  }
});
handle.addEventListener('pointercancel', () => { startY = null; });
