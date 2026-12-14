// ═══════════════════════════════════════════════════════
// SERVICE CARD SLIDERS (main page)
// ═══════════════════════════════════════════════════════
function initSliders() {
  document.querySelectorAll('.service-card[data-icon]').forEach(card => {
    const icon   = card.dataset.icon  || '🔧';
    const name   = card.dataset.name  || '';
    const desc   = card.dataset.desc  || '';
    const url    = card.dataset.url   || '';
    let   photos = [];
    try { photos = JSON.parse(card.dataset.photos || '[]'); } catch(e) {}

    const hasPhotos = photos.length > 0;
    if (hasPhotos) card.classList.add('has-photos');

    const track = document.createElement('div');
    track.className = 'slide-track';
    if (hasPhotos) {
      photos.forEach(src => {
        const item = document.createElement('div');
        item.className = 'slide-item';
        const img = document.createElement('img');
        img.src = src; img.alt = name; img.loading = 'lazy';
        item.appendChild(img);
        track.appendChild(item);
      });
    } else {
      const item = document.createElement('div');
      item.className = 'slide-item';
      const ph = document.createElement('div');
      ph.className = 'slide-placeholder';
      ph.textContent = icon;
      item.appendChild(ph);
      track.appendChild(item);
    }
    card.appendChild(track);

    if (hasPhotos && photos.length > 1) {
      const badge = document.createElement('div');
      badge.className = 'slide-count';
      badge.textContent = `1 / ${photos.length}`;
      card.appendChild(badge);
    }

    const overlay = document.createElement('div');
    overlay.className = 'service-overlay';
    overlay.innerHTML = `<div class="service-icon">${icon}</div><div class="service-name">${name}</div><div class="service-desc">${desc}</div>`;
    if (url) {
      const link = document.createElement('a');
      link.href = url;
      link.className = 'service-link';
      link.textContent = 'View Service →';
      overlay.appendChild(link);
    }
    if (hasPhotos && photos.length > 1) {
      const dots = document.createElement('div');
      dots.className = 'slide-dots';
      photos.forEach((_, i) => {
        const dot = document.createElement('button');
        dot.className = 'slide-dot' + (i === 0 ? ' active' : '');
        dot.setAttribute('aria-label', `Photo ${i + 1}`);
        dot.addEventListener('click', e => { e.stopPropagation(); goTo(card, track, dots, i, card.querySelector('.slide-count')); });
        dots.appendChild(dot);
      });
      overlay.appendChild(dots);
    }
    card.appendChild(overlay);

    if (hasPhotos && photos.length > 1) {
      let cur = 0;
      setInterval(() => {
        if (!card.matches(':hover')) {
          cur = (cur + 1) % photos.length;
          goTo(card, track, overlay.querySelector('.slide-dots'), cur, card.querySelector('.slide-count'));
        }
      }, 3200);
    }
  });
}

function goTo(card, track, dots, idx, badge) {
  track.style.transform = `translateX(-${idx * card.offsetWidth}px)`;
  if (dots) dots.querySelectorAll('.slide-dot').forEach((d, i) => d.classList.toggle('active', i === idx));
  if (badge) { const total = card.querySelectorAll('.slide-item').length; badge.textContent = `${idx + 1} / ${total}`; }
}

initSliders();

// ═══════════════════════════════════════════════════════
// LIGHTBOX — global scope (works on all pages)
// ═══════════════════════════════════════════════════════
const lb        = document.getElementById('lightbox');
const lbImg     = document.getElementById('lbImg');
const lbClose   = document.getElementById('lbClose');
const lbPrev    = document.getElementById('lbPrev');
const lbNext    = document.getElementById('lbNext');
const lbCaption = document.getElementById('lbCaption');
const lbCounter = document.getElementById('lbCounter');
let lbPhotos = [], lbCurrent = 0, lbName = '';

function lbOpen(photos, idx, name) {
  if (!lb) return;
  lbPhotos = photos; lbCurrent = idx; lbName = name;
  lbShow();
  lb.classList.add('open');
  document.body.style.overflow = 'hidden';
}

function lbShow() {
  if (!lbImg) return;
  lbImg.src = lbPhotos[lbCurrent];
  if (lbCaption) lbCaption.textContent = lbName;
  if (lbCounter) lbCounter.textContent = lbPhotos.length > 1 ? `${lbCurrent + 1} / ${lbPhotos.length}` : '';
  if (lbPrev) lbPrev.style.display = lbPhotos.length > 1 ? 'flex' : 'none';
  if (lbNext) lbNext.style.display = lbPhotos.length > 1 ? 'flex' : 'none';
}

function lbClose_fn() {
  if (!lb) return;
  lb.classList.remove('open');
  document.body.style.overflow = '';
  setTimeout(() => { if (lbImg) lbImg.src = ''; }, 300);
}

if (lb) {
  if (lbClose) lbClose.addEventListener('click', lbClose_fn);
  lb.addEventListener('click', e => { if (e.target === lb) lbClose_fn(); });
  if (lbPrev) lbPrev.addEventListener('click', () => { lbCurrent = (lbCurrent - 1 + lbPhotos.length) % lbPhotos.length; lbShow(); });
  if (lbNext) lbNext.addEventListener('click', () => { lbCurrent = (lbCurrent + 1) % lbPhotos.length; lbShow(); });
}

document.addEventListener('keydown', e => {
  if (!lb || !lb.classList.contains('open')) return;
  if (e.key === 'Escape') lbClose_fn();
  if (e.key === 'ArrowLeft') { lbCurrent = (lbCurrent - 1 + lbPhotos.length) % lbPhotos.length; lbShow(); }
  if (e.key === 'ArrowRight') { lbCurrent = (lbCurrent + 1) % lbPhotos.length; lbShow(); }
});

// Service photo grid click (main page slider)
const grid = document.querySelector('.services-grid');
if (grid) {
  grid.addEventListener('click', e => {
    const img = e.target.closest('.slide-item img');
    if (!img) return;
    const card = img.closest('.service-card');
    if (!card) return;
    let photos = [];
    try { photos = JSON.parse(card.dataset.photos || '[]'); } catch(err) {}
    if (!photos.length) return;
    const track = card.querySelector('.slide-track');
    let idx = 0;
    if (track) { const tx = new DOMMatrix(getComputedStyle(track).transform).m41; idx = Math.round(Math.abs(tx) / card.offsetWidth); }
    lbOpen(photos, idx, card.dataset.name || '');
  });
}


// Portfolio collages: keep visitors on the service page.
(() => {
  const grids = document.querySelectorAll('.sp-project-grid');
  if (!grids.length || typeof HTMLDialogElement === 'undefined' ||
      typeof HTMLDialogElement.prototype.showModal !== 'function') return;

  const style = document.createElement('style');
  style.textContent = `
    .portfolio-viewer { position:fixed; inset:0; margin:auto; width:max-content; height:max-content;
      box-sizing:border-box; max-width:calc(100vw - 24px); max-height:calc(100vh - 24px);
      max-height:calc(100dvh - 24px); padding:8px; overflow:auto; border:1px solid #555;
      border-radius:12px; background:#111; color:#fff; }
    .portfolio-viewer::backdrop { background:rgba(0,0,0,.91); }
    .portfolio-viewer-bar { position:sticky; top:0; display:flex; justify-content:flex-end; padding-bottom:6px; background:#111; }
    .portfolio-viewer-close { min-width:84px; min-height:44px; padding:8px 14px;
      border:1px solid #777; border-radius:8px; background:#292929; color:#fff; font:700 16px/1.2 system-ui; cursor:pointer; }
    .portfolio-viewer-close:focus-visible { outline:2px solid #ffc107; outline-offset:2px; }
    .portfolio-viewer img { display:block; width:auto; height:auto; margin:0 auto;
      max-width:calc(100vw - 44px); max-height:calc(100vh - 96px);
      max-height:calc(100dvh - 96px); object-fit:contain; }
    .sp-project-image:focus-visible { outline:2px solid #ffc107; outline-offset:3px; }
  `;
  document.head.append(style);

  const viewer = document.createElement('dialog');
  viewer.className = 'portfolio-viewer';
  viewer.setAttribute('aria-label', 'Project photo');
  viewer.innerHTML = '<div class="portfolio-viewer-bar"><button class="portfolio-viewer-close" type="button" autofocus>× Close</button></div><img alt="">';
  document.body.append(viewer);
  const close = viewer.querySelector('button');
  const photo = viewer.querySelector('img');
  let opener = null;
  let previousOverflow = '';

  close.addEventListener('click', () => viewer.close());
  viewer.addEventListener('click', event => {
    if (event.target !== viewer) return;
    const bounds = viewer.getBoundingClientRect();
    if (event.clientX < bounds.left || event.clientX > bounds.right ||
        event.clientY < bounds.top || event.clientY > bounds.bottom) viewer.close();
  });
  viewer.addEventListener('close', () => {
    photo.removeAttribute('src');
    document.body.style.overflow = previousOverflow;
    if (opener) opener.focus({preventScroll:true});
    opener = null;
  });

  grids.forEach(grid => {
    grid.addEventListener('click', event => {
      const link = event.target.closest('a.sp-project-image');
      if (!link || !grid.contains(link) || viewer.open || event.defaultPrevented ||
          event.button !== 0 || event.ctrlKey || event.metaKey || event.shiftKey || event.altKey) return;
      photo.alt = link.querySelector('img')?.alt || 'Enlarged project photo';
      photo.src = link.href;
      viewer.showModal();
      event.preventDefault();
      opener = link;
      previousOverflow = document.body.style.overflow;
      document.body.style.overflow = 'hidden';
    });
  });
})();

// Service page gallery grid click
const gallery = document.querySelector('.sp-gallery-grid');
if (gallery) {
  gallery.addEventListener('click', e => {
    const img = e.target.closest('.sp-gallery-item img');
    if (!img) return;
    const items = [...gallery.querySelectorAll('.sp-gallery-item img')];
    const photos = items.map(i => i.src);
    const idx = items.indexOf(img);
    lbOpen(photos, idx, img.alt || '');
  });
}

// ═══════════════════════════════════════════════════════
// SERVICE AREA TAGS
// ═══════════════════════════════════════════════════════
const SERVICE_AREAS = ["Simi Valley","Thousand Oaks","Moorpark","Camarillo","Chatsworth","Northridge","North Hollywood","Burbank","Glendale","Woodland Hills","Calabasas","West Hills","Canoga Park","Agoura Hills","Santa Clarita","Newhall"];
const tagsContainer = document.getElementById('serviceAreaTags');
if (tagsContainer) {
  SERVICE_AREAS.forEach(city => { const tag = document.createElement('span'); tag.className = 'area-tag'; tag.textContent = city; tagsContainer.appendChild(tag); });
}

// ═══════════════════════════════════════════════════════
// FORMS
// ═══════════════════════════════════════════════════════
const form    = document.getElementById('estimateForm');
const success = document.getElementById('formSuccess');
if (form) {
  form.addEventListener('submit', async function(e) {
    e.preventDefault();
    const btn = form.querySelector('button[type=submit]');
    btn.textContent = 'Sending...'; btn.disabled = true;
    try {
      const res = await fetch(form.action, { method: 'POST', body: new FormData(form), headers: { 'Accept': 'application/json' } });
      if (res.ok) {
        form.style.display = 'none'; success.style.display = 'block';
        if (typeof gtag !== 'undefined') gtag('event', 'conversion_event_purchase', { 'event_source': 'estimate_form' });
      } else { alert('Something went wrong. Please call: 323-454-3637'); btn.textContent = 'Request Free Estimate →'; btn.disabled = false; }
    } catch { alert('Please call: 323-454-3637'); btn.textContent = 'Request Free Estimate →'; btn.disabled = false; }
  });
}

const spForm    = document.getElementById('spEstimateForm');
const spSuccess = document.getElementById('spFormSuccess');
if (spForm) {
  spForm.addEventListener('submit', async function(e) {
    e.preventDefault();
    const btn = spForm.querySelector('button[type=submit]');
    btn.textContent = 'Sending...'; btn.disabled = true;
    try {
      const res = await fetch(spForm.action, { method: 'POST', body: new FormData(spForm), headers: { 'Accept': 'application/json' } });
      if (res.ok) {
        spForm.style.display = 'none'; spSuccess.style.display = 'block';
        if (typeof gtag !== 'undefined') gtag('event', 'conversion_event_purchase', { 'event_source': 'service_page_form' });
      } else { alert('Please call: 323-454-3637'); btn.textContent = 'Get Free Estimate →'; btn.disabled = false; }
    } catch { alert('Please call: 323-454-3637'); btn.textContent = 'Get Free Estimate →'; btn.disabled = false; }
  });
}

const careersForm    = document.getElementById('careersForm');
const careersSuccess = document.getElementById('careersSuccess');
if (careersForm) {
  careersForm.addEventListener('submit', async function(e) {
    e.preventDefault();
    const btn = careersForm.querySelector('button[type=submit]');
    btn.textContent = 'Sending...'; btn.disabled = true;
    try {
      const res = await fetch(careersForm.action, { method: 'POST', body: new FormData(careersForm), headers: { 'Accept': 'application/json' } });
      if (res.ok) { careersForm.style.display = 'none'; careersSuccess.style.display = 'block'; }
      else { alert('Error. Email: 1am.handyman.sf@gmail.com'); btn.textContent = 'Submit Application →'; btn.disabled = false; }
    } catch { alert('Email: 1am.handyman.sf@gmail.com'); btn.textContent = 'Submit Application →'; btn.disabled = false; }
  });
}

// ═══════════════════════════════════════════════════════
// CONVERSION: CALL & TEXT CLICKS
// ═══════════════════════════════════════════════════════
document.querySelectorAll('a[href^="tel:"], a[href^="sms:"]').forEach(el => {
  el.addEventListener('click', () => {
    if (typeof gtag !== 'undefined') {
      gtag('event', 'conversion_event_purchase', { 'event_source': el.href.startsWith('sms:') ? 'sms_button' : 'call_button' });
    }
  });
});

// ═══════════════════════════════════════════════════════
// FAQ ACCORDION
// ═══════════════════════════════════════════════════════
function toggleFaq(question) {
  const answer = question.nextElementSibling;
  const isOpen = question.classList.contains('open');
  document.querySelectorAll('.faq-question').forEach(q => { q.classList.remove('open'); if (q.nextElementSibling) q.nextElementSibling.classList.remove('open'); });
  if (!isOpen) { question.classList.add('open'); answer.classList.add('open'); }
}

// ═══════════════════════════════════════════════════════
// SCROLL REVEAL
// ═══════════════════════════════════════════════════════
const obs = typeof IntersectionObserver === 'function' ? new IntersectionObserver(entries => {
  entries.forEach(e => { if (e.isIntersecting) { e.target.style.opacity='1'; e.target.style.transform='translateY(0)'; } });
}, { threshold: 0.06 }) : null;
if (obs) document.querySelectorAll('.service-card,.contact-item,.contact-aside,.why-card,.pricing-card,.connect-card,.review-card,.stat-item,.sp-include-item,.sp-process-step,.sp-gallery-item').forEach(el => {
  el.style.opacity = '0';
  el.style.transform = 'translateY(20px)';
  el.style.transition = 'opacity 0.5s ease, transform 0.5s ease';
  obs.observe(el);
});


// ═══════════════════════════════════════════════════════
// GOOGLE ADS — DELAYED NAVIGATION HELPER
// Fires conversion before navigating (tel: / sms: links)
// ═══════════════════════════════════════════════════════
function gtagSendEvent(url) {
  var callback = function () {
    if (typeof url === 'string') {
      window.location = url;
    }
  };
  // Fire both conversion events
  if (typeof gtag !== 'undefined') {
    gtag('event', 'conversion_event_purchase_1', {
      'event_callback': callback,
      'event_timeout': 2000,
    });
    gtag('event', 'conversion_event_purchase', {
      'event_source': 'call_sms_click',
    });
  } else {
    callback();
  }
  return false;
}

// ═══════════════════════════════════════════════════════
// COOKIE BANNER
// ═══════════════════════════════════════════════════════
const cookieBanner = document.getElementById('cookieBanner');
let cookieChoice = null;
try { cookieChoice = localStorage.getItem('cookieConsent'); } catch (e) {}
let cookieBannerTimer = null;
function showCookiePreferences() {
  if (!cookieBanner) return;
  if (cookieBannerTimer !== null) clearTimeout(cookieBannerTimer);
  cookieBanner.classList.add('cookie-visible');
  cookieBanner.setAttribute('aria-hidden','false');
  document.body.classList.add('cookie-banner-open');
}
function hideCookiePreferences() {
  if (cookieBannerTimer !== null) clearTimeout(cookieBannerTimer);
  if (cookieBanner) {
    cookieBanner.classList.remove('cookie-visible');
    cookieBanner.setAttribute('aria-hidden','true');
  }
  document.body.classList.remove('cookie-banner-open');
}
function setCookieChoice(choice) {
  cookieChoice = choice;
  try { localStorage.setItem('cookieConsent', choice); } catch (e) {}
  hideCookiePreferences();
  if (typeof gtag !== 'undefined') gtag('consent','update', {
    analytics_storage: choice === 'accepted' ? 'granted' : 'denied',
    ad_storage:'denied', ad_user_data:'denied', ad_personalization:'denied'
  });
}
if (cookieBanner && cookieChoice !== 'accepted' && cookieChoice !== 'declined') {
  cookieBannerTimer = setTimeout(showCookiePreferences, 1500);
}
function acceptCookies() { setCookieChoice('accepted'); }
function declineCookies() { setCookieChoice('declined'); }

// ═══════════════════════════════════════════════════════
// PRIVACY MODAL
// ═══════════════════════════════════════════════════════
const privacyModal = document.getElementById('privacyModal');
function openPrivacy(e) { if (!privacyModal) return; if (e) e.preventDefault(); privacyModal.style.display = 'block'; document.body.style.overflow = 'hidden'; }
function closePrivacy() { if (privacyModal) { privacyModal.style.display = 'none'; document.body.style.overflow = ''; } }
['privacyLink','privacyLink2','privacyLink3','privacyLink4'].forEach(id => { const el = document.getElementById(id); if (el) el.addEventListener('click', openPrivacy); });
if (privacyModal) privacyModal.addEventListener('click', e => { if (e.target === privacyModal) closePrivacy(); });
if (privacyModal && window.location.hash === '#privacy') openPrivacy();
document.addEventListener('keydown', e => { if (e.key === 'Escape' && privacyModal && privacyModal.style.display === 'block') closePrivacy(); });

;(() => {
 const nav=document.querySelector('.site-nav');
 if(!nav)return;
 const button=nav.querySelector('.nav-menu-toggle'), links=nav.querySelector('.nav-links');
 if(!button||!links)return;
 const setOpen=open=>{links.classList.toggle('is-open',open);button.setAttribute('aria-expanded',String(open));};
 button.addEventListener('click',()=>setOpen(button.getAttribute('aria-expanded')!=='true'));
 links.addEventListener('click',e=>{if(e.target.closest('a'))setOpen(false);});
 document.addEventListener('click',e=>{if(!nav.contains(e.target))setOpen(false);});
 document.addEventListener('keydown',e=>{if(e.key==='Escape'&&button.getAttribute('aria-expanded')==='true'){setOpen(false);button.focus();}});
})();

;(() => {
 const menu=document.querySelector('.clean-nav .nav-services details');
 if(!menu)return;
 document.addEventListener('click',e=>{if(!menu.contains(e.target))menu.open=false;});
 document.addEventListener('keydown',e=>{if(e.key==='Escape'&&menu.open){menu.open=false;menu.querySelector('summary').focus();}});
 menu.addEventListener('click',e=>{if(e.target.closest('a'))menu.open=false;});
})();

// Contextual portfolio filters and explicit opt-in to third-party video playback.
// The page and its thumbnails make no requests to YouTube until the visitor loads a player.
;(() => {
  const filters = document.querySelector('.project-video-filters');
  if (filters) {
    const cards = Array.from(document.querySelectorAll('#work .project-video-card'));
    const buttons = Array.from(filters.querySelectorAll('[data-filter]'));
    function filterVideos(value) {
      cards.forEach(card => {
        card.hidden = value === 'featured' ? card.dataset.featured !== 'true' :
          value === 'all' ? false : card.dataset.category !== value;
      });
      buttons.forEach(button => {
        const selected = button.dataset.filter === value;
        button.classList.toggle('active',selected);
        button.setAttribute('aria-pressed',String(selected));
      });
    }
    buttons.forEach(button => button.addEventListener('click', () => filterVideos(button.dataset.filter)));
    filters.hidden = false;
    filterVideos('featured');
  }
  const links = Array.from(document.querySelectorAll('[data-project-video]'));
  if (!links.length || typeof HTMLDialogElement === 'undefined') return;
  const dialog = document.createElement('dialog');
  if (typeof dialog.showModal !== 'function') return;
  dialog.className = 'project-video-dialog';
  dialog.setAttribute('aria-labelledby','project-video-dialog-title');
  const header = document.createElement('header');
  const title = document.createElement('h3');
  title.id = 'project-video-dialog-title';
  const close = document.createElement('button');
  close.className = 'video-close'; close.type = 'button';
  close.textContent = '×'; close.setAttribute('aria-label','Close video');
  header.append(title, close);
  const body = document.createElement('div');
  body.className = 'video-dialog-body';
  dialog.append(header,body);
  document.body.append(dialog);
  let trigger = null;
  close.addEventListener('click', () => dialog.close());
  dialog.addEventListener('click', e => { if(e.target === dialog) dialog.close(); });
  dialog.addEventListener('close', () => {
    // Removing the iframe stops playback and prevents a hidden player from continuing.
    body.replaceChildren();
    if(trigger) trigger.focus();
    trigger = null;
  });
  links.forEach(link => link.addEventListener('click', e => {
    const id = link.dataset.projectVideo;
    if(!/^[A-Za-z0-9_-]{11}$/.test(id) || e.ctrlKey || e.metaKey || e.shiftKey || e.altKey) return;
    e.preventDefault();
    trigger = link;
    title.textContent = link.dataset.videoTitle;
    body.replaceChildren();
    const photo = document.createElement('img');
    photo.src = '/assets/videos/' + id + '.webp';
    photo.alt = link.dataset.videoTitle;
    const note = document.createElement('p');
    note.textContent = 'Playing this video connects to YouTube, which may use its own cookies. Your Google Analytics cookie preference will not change.';
    const load = document.createElement('button');
    load.type = 'button'; load.className = 'video-load';
    load.textContent = 'Load YouTube player';
    const external = document.createElement('a');
    external.className = 'video-external';
    external.href = 'https://www.youtube.com/shorts/' + id;
    external.target = '_blank'; external.rel = 'noopener noreferrer';
    external.textContent = 'Watch on YouTube ↗';
    body.append(photo,note,load,external);
    load.addEventListener('click', () => {
      const player = document.createElement('iframe');
      player.title = link.dataset.videoTitle;
      player.src = 'https://www.youtube-nocookie.com/embed/' + id + '?autoplay=1&playsinline=1&rel=0';
      player.allow = 'accelerometer; autoplay; encrypted-media; gyroscope; picture-in-picture; web-share';
      player.allowFullscreen = true;
      player.referrerPolicy = 'strict-origin-when-cross-origin';
      photo.replaceWith(player);
      note.remove(); load.remove();
    },{once:true});
    dialog.showModal();
    close.focus();
  }));
})();
