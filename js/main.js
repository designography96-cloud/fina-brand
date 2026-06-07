/* ============================================================
   FINA BRAND TOOLKIT — main.js
   ============================================================ */


// ── Theme Toggle ────────────────────────────────────────────
const html     = document.documentElement;
const btnDark  = document.getElementById('btnDark');
const btnLight = document.getElementById('btnLight');
const logoImg  = document.getElementById('logoImg');
const logoText = document.getElementById('logoText');
const markPreview           = document.getElementById('markPreview');
const markFallback          = document.getElementById('markFallback');
const faviconEl    = document.getElementById('faviconEl');

const LOGOS = {
  dark:  'assets/logo/logo-dark.svg',
  light: 'assets/logo/logo-light.svg',
};
const FAVICONS = {
  dark:  'assets/logo/favicon-dark.svg',
  light: 'assets/logo/favicon-light.svg',
};

function applyLogos(mode) {
  const src = LOGOS[mode];
  if (logoImg)          { logoImg.src = src; logoImg.style.display = 'block'; logoText.style.display = 'none'; }
  if (markPreview)      { markPreview.src = src; markPreview.style.display = 'block'; if (markFallback) markFallback.style.display = 'none'; }
  if (faviconEl)        faviconEl.href = FAVICONS[mode];
}

function setTheme(mode) {
  html.setAttribute('data-theme', mode);
  localStorage.setItem('fina-theme', mode);
  btnDark.classList.toggle('active',  mode === 'dark');
  btnLight.classList.toggle('active', mode === 'light');
  applyLogos(mode);
}

btnDark.addEventListener('click',  () => setTheme('dark'));
btnLight.addEventListener('click', () => setTheme('light'));

// Logo load error → fall back to text
if (logoImg) {
  logoImg.addEventListener('error', () => { logoImg.style.display = 'none'; logoText.style.display = 'block'; });
}
if (markPreview) {
  markPreview.addEventListener('error', () => { markPreview.style.display = 'none'; if (markFallback) markFallback.style.display = 'flex'; });
}

setTheme(localStorage.getItem('fina-theme') || 'dark');

// ── Active Section Tracking ──────────────────────────────────
const sections = Array.from(document.querySelectorAll('section[data-idx]'));
const navItems = Array.from(document.querySelectorAll('.nav-item'));
const sidebar  = document.getElementById('sidebar');

let currentSection = sections[0];

const sectionObserver = new IntersectionObserver((entries) => {
  entries.forEach(entry => {
    if (!entry.isIntersecting) return;
    currentSection = entry.target;
    const id = entry.target.id;
    navItems.forEach(item => {
      item.classList.toggle('active', item.dataset.section === id);
    });
    scrollSidebarToActive();
  });
}, { rootMargin: '-15% 0px -75% 0px', threshold: 0 });

sections.forEach(s => sectionObserver.observe(s));

function scrollSidebarToActive() {
  const active = sidebar.querySelector('.nav-item.active');
  if (!active) return;
  const top = active.offsetTop;
  const h   = sidebar.clientHeight;
  if (top < sidebar.scrollTop + 60 || top > sidebar.scrollTop + h - 60) {
    sidebar.scrollTo({ top: top - h / 2, behavior: 'smooth' });
  }
}

// ── Smooth Scroll on Nav Click ───────────────────────────────
navItems.forEach(item => {
  item.addEventListener('click', e => {
    e.preventDefault();
    const target = document.getElementById(item.dataset.section);
    if (target) target.scrollIntoView({ behavior: 'smooth', block: 'start' });
  });
});

// ── Toast ────────────────────────────────────────────────────
const toastEl = document.getElementById('toast');
let toastTimer;

function showToast(msg) {
  clearTimeout(toastTimer);
  toastEl.textContent = msg;
  toastEl.classList.add('show');
  toastTimer = setTimeout(() => toastEl.classList.remove('show'), 2400);
}

// ── Feedback System ──────────────────────────────────────────
const overlay     = document.getElementById('feedbackOverlay');
const sectionName = document.getElementById('feedbackSectionName');
const input       = document.getElementById('feedbackInput');
const closeBtn    = document.getElementById('feedbackClose');
const copyBtn     = document.getElementById('copyBtn');
const saveBtn     = document.getElementById('saveBtn');
const viewAllBtn  = document.getElementById('viewAllBtn');

let feedbackOpen = false;
let feedback     = JSON.parse(localStorage.getItem('fina-feedback') || '{}');

function getSectionLabel(section) {
  if (!section) return 'Unknown';
  const idx   = section.getAttribute('data-idx') || '?';
  const title = section.querySelector('.section-title, h1');
  const name  = title ? title.textContent.trim() : section.id;
  return `${idx.padStart(2, '0')} — ${name}`;
}

function openFeedback() {
  const id  = currentSection?.id;
  const lbl = getSectionLabel(currentSection);
  sectionName.textContent = lbl;
  input.value = feedback[id] || '';
  overlay.classList.add('open');
  feedbackOpen = true;
  requestAnimationFrame(() => input.focus());
}

function closeFeedback() {
  overlay.classList.remove('open');
  feedbackOpen = false;
}

function saveFeedback() {
  const id   = currentSection?.id;
  const text = input.value.trim();
  if (id) {
    if (text) feedback[id] = text;
    else delete feedback[id];
    localStorage.setItem('fina-feedback', JSON.stringify(feedback));
  }
  closeFeedback();
  showToast('Feedback saved');
}

async function copyToClipboard(text) {
  try {
    await navigator.clipboard.writeText(text);
  } catch {
    const ta = document.createElement('textarea');
    ta.value = text;
    ta.style.position = 'fixed';
    ta.style.opacity  = '0';
    document.body.appendChild(ta);
    ta.select();
    document.execCommand('copy');
    document.body.removeChild(ta);
  }
}

function copyCurrentFeedback() {
  const text = input.value.trim();
  if (!text) { showToast('Nothing to copy'); return; }
  const lbl = getSectionLabel(currentSection);
  copyToClipboard(`[${lbl}]\n${text}`).then(() => showToast('Copied to clipboard'));
}

function copyAllFeedback() {
  const entries = Object.entries(feedback);
  if (!entries.length) { showToast('No feedback saved yet'); return; }
  const text = entries.map(([id, txt]) => {
    const sec = document.getElementById(id);
    return `[${getSectionLabel(sec)}]\n${txt}`;
  }).join('\n\n---\n\n');
  copyToClipboard(text).then(() => showToast(`Copied ${entries.length} feedback item${entries.length > 1 ? 's' : ''}`));
}

closeBtn.addEventListener('click',  closeFeedback);
saveBtn.addEventListener('click',   saveFeedback);
copyBtn.addEventListener('click',   copyCurrentFeedback);
viewAllBtn.addEventListener('click', copyAllFeedback);
overlay.addEventListener('click', e => { if (e.target === overlay) closeFeedback(); });

document.addEventListener('keydown', e => {
  if (feedbackOpen) {
    if (e.key === 'Escape') closeFeedback();
    return;
  }
  if (e.key === 'f' || e.key === 'F') {
    const active = document.activeElement;
    if (active.tagName === 'TEXTAREA' || active.tagName === 'INPUT' || active.isContentEditable) return;
    openFeedback();
  }
});

// ── F-key Hint on First Visit ────────────────────────────────
const hintEl = document.getElementById('fkeyHint');
if (!localStorage.getItem('fina-hint-shown')) {
  setTimeout(() => hintEl.classList.add('visible'), 800);
  setTimeout(() => {
    hintEl.classList.remove('visible');
    localStorage.setItem('fina-hint-shown', '1');
  }, 5000);
}
