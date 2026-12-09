/* ==========================================================
   Liv Meysman — Portfolio
   ========================================================== */

/* Nette adressen: ".html" (en "index.html") weglaten in de adresbalk, bv. livmeysman.com/folded.
   Alleen online; lokaal (file://) blijft het adres zoals het is. */
(() => {
  if (location.protocol === 'file:') return;
  const clean = location.pathname.replace(/\/index\.html$/, '/').replace(/\.html$/, '');
  if (clean !== location.pathname) {
    history.replaceState(null, '', clean + location.search + location.hash);
  }
})();

/* Accentkleur wisselt bij elke refresh: blauw, groen of paars (nooit twee keer na elkaar dezelfde) */
(() => {
  const colors = ['#1fb7fd'];
  let last = null;
  try { last = localStorage.getItem('accent'); } catch (e) {}
  const others = colors.filter((c) => c !== last);
  const options = others.length ? others : colors;
  const pick = options[Math.floor(Math.random() * options.length)];
  document.documentElement.style.setProperty('--color-accent', pick);
  try { localStorage.setItem('accent', pick); } catch (e) {}
})();

/* Geopend vanuit Instagram/Facebook: klasse in-app, zodat CSS het tekstvak kan bijstellen */
if (/Instagram|FBAN|FBAV/i.test(navigator.userAgent)) document.documentElement.classList.add('in-app');

/* Pagina tonen zodra alles geladen is (na max. 8 seconden in elk geval) */
(() => {
  const show = () => document.documentElement.classList.remove('is-loading');
  if (document.readyState === 'complete') show();
  else window.addEventListener('load', show, { once: true });
  setTimeout(show, 8000);
})();

document.addEventListener('DOMContentLoaded', () => {

  /* Hoogte van de vaste header beschikbaar maken voor CSS (--header-h) */
  const siteHeader = document.querySelector('.site-header');
  if (siteHeader) {
    const setHeaderHeight = () =>
      document.documentElement.style.setProperty('--header-h', siteHeader.offsetHeight + 'px');
    setHeaderHeight();
    window.addEventListener('resize', setHeaderHeight);
  }

  /* Klasse is-scrolled op de header zodra je naar beneden scrolt (contact verbergen) */
  if (siteHeader) {
    const updateScrolled = () => siteHeader.classList.toggle('is-scrolled', window.scrollY > 20);
    window.addEventListener('scroll', updateScrolled, { passive: true });
    updateScrolled();
  }

  /* Jaartal in footer */
  const year = document.getElementById('year');
  if (year) year.textContent = new Date().getFullYear();

  /* Versienummer in footer (uit js/version.js) */
  const version = document.getElementById('version');
  if (version && window.SITE_VERSION) version.textContent = 'v' + window.SITE_VERSION;

  /* Projectfoto's: geen link-adres onderaan het scherm bij hover.
     Het adres wordt uit de link gehaald en de klik wordt hier afgehandeld
     (Cmd/Ctrl-klik en middelste muisknop openen nog steeds een nieuw tabblad). */
  document.querySelectorAll('a.project-card[href]').forEach((card) => {
    const url = card.getAttribute('href');
    card.removeAttribute('href');
    card.setAttribute('role', 'link');
    card.tabIndex = 0;
    const openNewTab = () => window.open(url, '_blank', 'noopener');
    card.addEventListener('click', (e) => {
      if (e.metaKey || e.ctrlKey || e.shiftKey) openNewTab();
      else window.location.href = url;
    });
    card.addEventListener('auxclick', (e) => { if (e.button === 1) openNewTab(); });
    card.addEventListener('keydown', (e) => { if (e.key === 'Enter') window.location.href = url; });
  });

  /* Beelden: fade-in zodra geladen, verbergen als bestand ontbreekt */
  document.querySelectorAll('.project-figure img').forEach((img) => {
    const loaded = () => img.classList.add('is-loaded');
    const broken = () => img.classList.add('is-broken');

    if (img.complete) {
      img.naturalWidth > 0 ? loaded() : broken();
    } else {
      img.addEventListener('load', loaded, { once: true });
      img.addEventListener('error', broken, { once: true });
    }
  });

  /* ---------- Homepagina: beelden starten op dezelfde lijn als op de detailpagina ---------- */
  const grid = document.getElementById('project-grid');
  const homeMain = grid ? grid.closest('.site-main') : null;
  if (grid && homeMain) {
    const desktop = window.matchMedia('(min-width: 992px)');
    const layoutHome = () => {
      homeMain.style.removeProperty('--home-main-padding');
      if (!desktop.matches) return;

      // Zelfde berekening als op de detailpagina (eerste beeld in col-lg-7, 4:3)
      const gap = parseFloat(getComputedStyle(grid).getPropertyValue('--bs-gutter-x')) || 0;
      const detailWidth = grid.offsetWidth * 7 / 12 - gap;
      const detailHeight = detailWidth * 3 / 4;
      const peek = Math.round(window.innerHeight * 0.06);
      const headerHeight = siteHeader ? siteHeader.offsetHeight : 0;
      const mainTop = homeMain.getBoundingClientRect().top + window.scrollY;
      const imageTop = Math.max(headerHeight, window.innerHeight - detailHeight - gap - peek);
      homeMain.style.setProperty('--home-main-padding', Math.max(0, imageTop - mainTop) + 'px');
    };
    layoutHome();
    window.addEventListener('resize', layoutHome);
    if (document.fonts) document.fonts.ready.then(layoutHome);
  }

  /* ---------- Filter: toont alleen de projecten van de gekozen categorie ---------- */
  const filterButtons = document.querySelectorAll('.project-filter button');
  if (filterButtons.length && grid) {
    const items = grid.querySelectorAll(':scope > [class*="col-"]');
    filterButtons.forEach((btn) => btn.addEventListener('click', () => {
      const f = btn.dataset.filter;
      grid.dataset.filter = f;
      filterButtons.forEach((b) => b.setAttribute('aria-pressed', b === btn));
      items.forEach((item) => {
        item.hidden = f !== 'all' && item.dataset.category !== f;
      });
    }));
  }

  /* ---------- Projectdetail ---------- */
  const text = document.querySelector('.project-text');
  const images = document.querySelectorAll('.project-images img');

  if (text && images.length) {
    const desktop = window.matchMedia('(min-width: 992px)');
    const header = document.querySelector('.site-header');
    const main = document.querySelector('.page-project .site-main');
    const first = images[0];
    const peek = () => Math.round(window.innerHeight * 0.06); // hoeveel van beeld 2 zichtbaar is bij laden

    // Behoud de volledige eerste foto en laat een stukje van de volgende zien.
    const layoutText = () => {
      first.style.removeProperty('height');
      text.style.removeProperty('--text-offset');
      text.style.removeProperty('--text-sticky-top');
      if (!desktop.matches || !first.naturalWidth || !main) {
        if (main) main.style.removeProperty('--project-main-padding');
        return;
      }

      const height = first.offsetHeight;
      const headerHeight = header ? header.offsetHeight : 0;
      const mainTop = main.getBoundingClientRect().top + window.scrollY;
      const gap = parseFloat(window.getComputedStyle(first.parentElement).rowGap) || 0;
      const imageTop = Math.max(headerHeight, window.innerHeight - height - gap - peek());
      const mainPadding = Math.max(0, imageTop - mainTop);
      main.style.setProperty('--project-main-padding', mainPadding + 'px');

      const textHeight = text.offsetHeight;
      const offset = Math.max(0, height - textHeight);
      const stickyTop = Math.max(headerHeight, imageTop + height - textHeight);
      text.style.setProperty('--text-offset', offset + 'px');
      text.style.setProperty('--text-sticky-top', stickyTop + 'px');
    };

    images[0].complete ? layoutText() : images[0].addEventListener('load', layoutText, { once: true });
    window.addEventListener('resize', layoutText);
    if (document.fonts) document.fonts.ready.then(layoutText);

    // Telefoon: lijntje onder de titel zodra je in de tekst scrollt (niet als alle tekst past)
    const body = text.querySelector('.project-body');
    if (body) {
      const updateLine = () => {
        text.classList.toggle('is-scrolled', !text.classList.contains('fits') && body.scrollTop > 0);
      };
      const updateFit = () => {
        const spare = (parseFloat(getComputedStyle(body).paddingBottom) || 0) + 4; // witruimte onder de tekst telt niet mee
        const fits = body.scrollHeight - body.clientHeight <= spare;
        text.classList.toggle('fits', fits);
        if (fits) body.scrollTop = 0;
        updateLine();
      };
      body.addEventListener('scroll', updateLine, { passive: true });
      window.addEventListener('resize', updateFit);
      if (document.fonts) document.fonts.ready.then(updateFit);
      updateFit();
    }

    // Teller (1/8): toont welk beeld onderaan het scherm, naast de tekst staat
    const current = text.querySelector('.js-current');
    const total = text.querySelector('.js-total');
    if (total) total.textContent = images.length;

    if (current) {
      const updateCounter = () => {
        const line = text.getBoundingClientRect().bottom;
        let index = 0;
        images.forEach((img, i) => {
          if (img.getBoundingClientRect().top < line) index = i;
        });
        current.textContent = index + 1;
      };
      window.addEventListener('scroll', updateCounter, { passive: true });
      window.addEventListener('resize', updateCounter);
      updateCounter();
    }

    /* ---------- Lightbox: klik op beeld = fullscreen overlay ---------- */
    const box = document.createElement('div');
    box.className = 'lightbox';
    box.setAttribute('role', 'dialog');
    box.setAttribute('aria-modal', 'true');
    box.setAttribute('aria-label', 'Beelden');
    box.hidden = true;
    box.innerHTML = `
      <img class="lightbox-img" alt="">
      <button class="lightbox-btn lightbox-prev" type="button" aria-label="Vorig beeld">&larr;</button>
      <button class="lightbox-btn lightbox-next" type="button" aria-label="Volgend beeld">&rarr;</button>
      <button class="lightbox-btn lightbox-close" type="button" aria-label="Sluiten">&times;</button>
      <p class="lightbox-count"></p>`;
    document.body.appendChild(box);

    const boxImg = box.querySelector('.lightbox-img');
    const boxCount = box.querySelector('.lightbox-count');
    let index = 0;
    let lastFocus = null;

    const show = (i) => {
      index = (i + images.length) % images.length; // na het laatste beeld terug naar het eerste
      boxImg.src = images[index].currentSrc || images[index].src;
      boxImg.alt = images[index].alt;
      boxCount.textContent = `(${index + 1}/${images.length})`;
    };
    const open = (i) => {
      lastFocus = document.activeElement;
      show(i);
      box.hidden = false;
      document.body.classList.add('lightbox-open');
      box.querySelector('.lightbox-close').focus();
    };
    const close = () => {
      box.hidden = true;
      document.body.classList.remove('lightbox-open');
      if (lastFocus) lastFocus.focus();
    };

    images.forEach((img, i) => {
      img.classList.add('is-zoomable');
      img.tabIndex = 0;
      img.addEventListener('click', () => open(i));
      img.addEventListener('keydown', (e) => {
        if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); open(i); }
      });
    });

    box.querySelector('.lightbox-prev').addEventListener('click', () => show(index - 1));
    box.querySelector('.lightbox-next').addEventListener('click', () => show(index + 1));
    box.querySelector('.lightbox-close').addEventListener('click', close);
    boxImg.addEventListener('click', () => show(index + 1));
    box.addEventListener('click', (e) => { if (e.target === box) close(); });

    // Toetsenbord: pijltjes links/rechts, Escape sluit
    document.addEventListener('keydown', (e) => {
      if (box.hidden) return;
      if (e.key === 'ArrowLeft') show(index - 1);
      else if (e.key === 'ArrowRight') show(index + 1);
      else if (e.key === 'Escape') close();
    });

    // Swipen op telefoon/tablet
    let touchX = null;
    box.addEventListener('touchstart', (e) => { touchX = e.touches[0].clientX; }, { passive: true });
    box.addEventListener('touchend', (e) => {
      if (touchX === null) return;
      const dx = e.changedTouches[0].clientX - touchX;
      if (Math.abs(dx) > 40) show(index + (dx < 0 ? 1 : -1));
      touchX = null;
    });
  }
});
