/* =============================================
   MAIN JS — FL Design Bureau
   ============================================= */

document.addEventListener('DOMContentLoaded', () => {

  /* ── Page Loader ── */
  const loader = document.getElementById('loader');
  if (loader) {
    window.addEventListener('load', () => {
      setTimeout(() => loader.classList.add('hidden'), 800);
    });
  }

  /* ── Custom Cursor ── */
  const cursor = document.querySelector('.cursor');
  const cursorRing = document.querySelector('.cursor-ring');
  if (cursor && cursorRing) {
    let mouseX = 0, mouseY = 0;
    let ringX = 0, ringY = 0;
    const speed = 0.12;

    document.addEventListener('mousemove', e => {
      mouseX = e.clientX; mouseY = e.clientY;
      cursor.style.left = mouseX + 'px';
      cursor.style.top  = mouseY + 'px';
    });

    const animateRing = () => {
      ringX += (mouseX - ringX) * speed;
      ringY += (mouseY - ringY) * speed;
      cursorRing.style.left = ringX + 'px';
      cursorRing.style.top  = ringY + 'px';
      requestAnimationFrame(animateRing);
    };
    animateRing();

    document.querySelectorAll('a, button, [data-cursor]').forEach(el => {
      el.addEventListener('mouseenter', () => cursorRing.classList.add('hover'));
      el.addEventListener('mouseleave', () => cursorRing.classList.remove('hover'));
    });
    document.addEventListener('mousedown', () => cursorRing.classList.add('click'));
    document.addEventListener('mouseup',   () => cursorRing.classList.remove('click'));
  }

  /* ── Header scroll behaviour ── */
  const header = document.querySelector('.header');
  if (header) {
    const checkScroll = () => {
      header.classList.toggle('scrolled', window.scrollY > 60);
    };
    window.addEventListener('scroll', checkScroll, { passive: true });
    checkScroll();
  }

  /* ── Burger / Nav overlay ── */
  const burger = document.querySelector('.header__burger');
  const navOverlay = document.querySelector('.nav-overlay');
  if (burger && navOverlay) {
    burger.addEventListener('click', () => {
      const isOpen = navOverlay.classList.toggle('open');
      burger.classList.toggle('active', isOpen);
      document.body.style.overflow = isOpen ? 'hidden' : '';
      if (header) header.classList.toggle('dark', !header.classList.contains('scrolled') && !isOpen);
    });
    navOverlay.querySelectorAll('a').forEach(a => {
      a.addEventListener('click', () => {
        navOverlay.classList.remove('open');
        burger.classList.remove('active');
        document.body.style.overflow = '';
      });
    });
  }

  /* ── Scroll reveal ── */
  const revealObserver = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        entry.target.classList.add('revealed');
      }
    });
  }, { threshold: 0.12, rootMargin: '0px 0px -40px 0px' });

  document.querySelectorAll('[data-reveal], [data-stagger], .line-reveal').forEach(el => {
    revealObserver.observe(el);
  });

  /* ── Animated counters ── */
  const counterObserver = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        animateCounter(entry.target);
        counterObserver.unobserve(entry.target);
      }
    });
  }, { threshold: 0.5 });

  document.querySelectorAll('[data-counter]').forEach(el => counterObserver.observe(el));

  function animateCounter(el) {
    const target = +el.dataset.counter;
    const duration = 1800;
    const suffix = el.dataset.suffix || '';
    let start = null;
    const step = ts => {
      if (!start) start = ts;
      const progress = Math.min((ts - start) / duration, 1);
      const eased = 1 - Math.pow(1 - progress, 4);
      el.textContent = Math.floor(eased * target) + suffix;
      if (progress < 1) requestAnimationFrame(step);
    };
    requestAnimationFrame(step);
  }

  /* ── Lightbox ── */
  const lightbox = document.getElementById('lightbox');
  if (lightbox) {
    const lightboxImg = lightbox.querySelector('.lightbox__img');
    const lightboxClose = lightbox.querySelector('.lightbox__close');
    const lightboxPrev  = lightbox.querySelector('.lightbox__prev');
    const lightboxNext  = lightbox.querySelector('.lightbox__next');
    const lightboxCounter = lightbox.querySelector('.lightbox__counter');
    let galleryItems = [];
    let currentIndex = 0;

    const openLightbox = (items, index) => {
      galleryItems = items;
      currentIndex = index;
      updateLightbox();
      lightbox.classList.add('open');
      document.body.style.overflow = 'hidden';
    };
    const closeLightbox = () => {
      lightbox.classList.remove('open');
      document.body.style.overflow = '';
    };
    const updateLightbox = () => {
      lightboxImg.src = galleryItems[currentIndex];
      if (lightboxCounter) lightboxCounter.textContent = `${currentIndex + 1} / ${galleryItems.length}`;
    };

    lightboxClose && lightboxClose.addEventListener('click', closeLightbox);
    lightbox.addEventListener('click', e => { if (e.target === lightbox) closeLightbox(); });
    lightboxPrev && lightboxPrev.addEventListener('click', () => {
      currentIndex = (currentIndex - 1 + galleryItems.length) % galleryItems.length;
      updateLightbox();
    });
    lightboxNext && lightboxNext.addEventListener('click', () => {
      currentIndex = (currentIndex + 1) % galleryItems.length;
      updateLightbox();
    });

    document.addEventListener('keydown', e => {
      if (!lightbox.classList.contains('open')) return;
      if (e.key === 'Escape') closeLightbox();
      if (e.key === 'ArrowLeft' && lightboxPrev) lightboxPrev.click();
      if (e.key === 'ArrowRight' && lightboxNext) lightboxNext.click();
    });

    document.querySelectorAll('[data-gallery]').forEach(trigger => {
      trigger.addEventListener('click', () => {
        const group = trigger.dataset.gallery;
        const items = [...document.querySelectorAll(`[data-gallery="${group}"]`)]
          .map(el => el.dataset.gallerySrc || el.src || el.href);
        const index = [...document.querySelectorAll(`[data-gallery="${group}"]`)].indexOf(trigger);
        openLightbox(items, index >= 0 ? index : 0);
      });
    });
  }

  /* ── Collapse / expand blocks ── */
  document.querySelectorAll('[data-collapse-trigger]').forEach(btn => {
    btn.addEventListener('click', () => {
      const target = document.getElementById(btn.dataset.collapseTrigger);
      if (!target) return;
      const isOpen = target.dataset.open === 'true';
      target.dataset.open = !isOpen;
      target.style.maxHeight = isOpen ? '0' : target.scrollHeight + 'px';
      btn.classList.toggle('active', !isOpen);
      const icon = btn.querySelector('.collapse-icon');
      if (icon) icon.style.transform = isOpen ? '' : 'rotate(180deg)';
    });
  });

  /* ── Form: floating labels polyfill + submit ── */
  document.querySelectorAll('.form-field').forEach(field => {
    field.setAttribute('placeholder', ' ');
  });

  document.querySelectorAll('form[data-form]').forEach(form => {
    form.addEventListener('submit', e => {
      e.preventDefault();
      const btn = form.querySelector('[type="submit"]');
      const original = btn.innerHTML;
      btn.innerHTML = '<span>Отправляется...</span>';
      btn.disabled = true;
      setTimeout(() => {
        btn.innerHTML = '<span>Отправлено ✓</span>';
        setTimeout(() => { btn.innerHTML = original; btn.disabled = false; form.reset(); }, 3000);
      }, 1200);
    });
  });

  /* ── Parallax on hero ── */
  const heroParallax = document.querySelector('[data-parallax]');
  if (heroParallax) {
    const parallaxSpeed = +heroParallax.dataset.parallax || 0.3;
    window.addEventListener('scroll', () => {
      const y = window.scrollY * parallaxSpeed;
      heroParallax.style.transform = `translateY(${y}px)`;
    }, { passive: true });
  }

  /* ── Update footer year ── */
  const yearEl = document.querySelector('[data-year]');
  if (yearEl) yearEl.textContent = new Date().getFullYear();

});
