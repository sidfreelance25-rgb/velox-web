// ==========================================================================
// VELOX WEB — SCRIPTS & MOTION
// GSAP + ScrollTrigger + Spline 3D + Cursor Glow + Stats Counter
// ==========================================================================

// 1. CURSOR GLOW (Hardware-accelerated, zero-latency decoupled RAF)
(function() {
  const glow = document.getElementById('cursor-glow');
  if (!glow) return;

  if (window.matchMedia('(pointer: coarse)').matches) {
    glow.style.display = 'none';
    return;
  }

  let mouseX = -1000;
  let mouseY = -1000;
  let scheduled = false;
  let isVisible = false;

  function update() {
    glow.style.transform = 'translate3d(' + mouseX + 'px, ' + mouseY + 'px, 0) translate(-50%, -50%)';
    if (!isVisible) {
      glow.style.opacity = '1';
      isVisible = true;
    }
    scheduled = false;
  }

  window.addEventListener('mousemove', function(e) {
    mouseX = e.clientX;
    mouseY = e.clientY;
    if (!scheduled) {
      scheduled = true;
      requestAnimationFrame(update);
    }
  }, { passive: true });

  window.addEventListener('mouseleave', function() {
    glow.style.opacity = '0';
    isVisible = false;
  }, { passive: true });
})();


// 2. STATS COUNTER (Intersection Observer + Eased RAF)
(function() {
  const statEls = document.querySelectorAll('[data-count-to]');
  if (!statEls.length) return;

  const observer = new IntersectionObserver(function(entries) {
    entries.forEach(function(entry) {
      if (!entry.isIntersecting) return;
      const el = entry.target;
      const target = parseInt(el.getAttribute('data-count-to'), 10);
      const suffix = el.getAttribute('data-suffix') || '';
      const start = performance.now();
      const duration = 1500;

      function step(now) {
        const progress = Math.min((now - start) / duration, 1);
        const eased = 1 - Math.pow(1 - progress, 3);
        el.textContent = Math.round(target * eased) + suffix;
        if (progress < 1) {
          requestAnimationFrame(step);
        }
      }

      requestAnimationFrame(step);
      observer.unobserve(el);
    });
  }, { threshold: 0.5 });

  statEls.forEach(function(el) { observer.observe(el); });
})();

// 3. FALLBACK REVEAL ON SCROLL (when GSAP is inactive or loading)
(function() {
  const revealEls = document.querySelectorAll('.reveal');
  const revealObs = new IntersectionObserver(function(entries) {
    entries.forEach(function(entry) {
      if (entry.isIntersecting) {
        entry.target.classList.add('visible');
        revealObs.unobserve(entry.target);
      }
    });
  }, { threshold: 0.08 });

  revealEls.forEach(function(el) { revealObs.observe(el); });
})();

// 4. GSAP & SCROLLTRIGGER CHOREOGRAPHY
function initGSAP() {
  if (typeof gsap === 'undefined' || typeof ScrollTrigger === 'undefined') {
    console.warn('GSAP or ScrollTrigger not loaded, fallback reveal active.');
    return;
  }

  gsap.registerPlugin(ScrollTrigger);

  // Hero entrance
  const heroTL = gsap.timeline({ delay: 0.35 });
  heroTL
    .to('.hero-tag', { opacity: 1, duration: 0.8, ease: 'power3.out' }, 0)
    .fromTo('.hero-title', { opacity: 0, y: 40, scale: 0.96 }, { opacity: 1, y: 0, scale: 1, duration: 1.1, ease: 'power3.out' }, 0.15)
    .fromTo('.hero-sub', { opacity: 0, y: 30 }, { opacity: 1, y: 0, duration: 0.9, ease: 'power2.out' }, 0.35)
    .fromTo('.hero-btns', { opacity: 0, y: 25 }, { opacity: 1, y: 0, duration: 0.8, ease: 'power2.out' }, 0.5)
    .fromTo('.scroll-cue', { opacity: 0 }, { opacity: 1, duration: 1.2 }, 1.1);

  // Hero fade on scroll
  gsap.to('.hero-content', {
    y: -100,
    opacity: 0,
    scale: 0.95,
    ease: 'none',
    scrollTrigger: {
      trigger: '#hero',
      start: 'top top',
      end: 'bottom top',
      scrub: true
    }
  });

  gsap.to('.scroll-cue', {
    opacity: 0,
    scrollTrigger: {
      trigger: '#hero',
      start: '15% top',
      end: '30% top',
      scrub: true
    }
  });

  // Section line draws (expand width from 0% to 100%)
  gsap.utils.toArray('[data-line]').forEach(function(el) {
    gsap.to(el, {
      width: '100%',
      duration: 1.2,
      ease: 'power2.inOut',
      scrollTrigger: {
        trigger: el.parentElement,
        start: 'top 90%',
        once: true
      }
    });
  });

  // Section headers slide from left
  gsap.utils.toArray('.s-head').forEach(function(el) {
    gsap.fromTo(el, { opacity: 0, x: -60 }, {
      opacity: 1,
      x: 0,
      duration: 1,
      ease: 'power3.out',
      scrollTrigger: {
        trigger: el,
        start: 'top 82%',
        once: true
      }
    });
  });

  // Body text slide from right
  gsap.utils.toArray('.s-head-right').forEach(function(el) {
    gsap.fromTo(el, { opacity: 0, x: 60 }, {
      opacity: 1,
      x: 0,
      duration: 1,
      ease: 'power3.out',
      scrollTrigger: {
        trigger: el,
        start: 'top 82%',
        once: true
      }
    });
  });

  // Slide-up containers
  gsap.utils.toArray('[data-slide-up]').forEach(function(el) {
    gsap.fromTo(el, { opacity: 0, y: 40 }, {
      opacity: 1,
      y: 0,
      duration: 0.8,
      ease: 'power3.out',
      scrollTrigger: {
        trigger: el,
        start: 'top 88%',
        once: true
      }
    });
  });

  // Process steps cascade with clipPath title wipe
  gsap.utils.toArray('[data-proc]').forEach(function(step, i) {
    const tl = gsap.timeline({
      scrollTrigger: {
        trigger: step,
        start: 'top 82%',
        once: true
      }
    });
    tl.fromTo(step, { opacity: 0, y: 50 }, { opacity: 1, y: 0, duration: 0.7, delay: i * 0.16, ease: 'power3.out' });
    const num = step.querySelector('.ps-n');
    if (num) {
      tl.fromTo(num, { scale: 0, opacity: 0 }, { scale: 1, opacity: 1, duration: 0.5, ease: 'back.out(2)' }, '-=0.3');
    }
    const title = step.querySelector('.ps-t');
    if (title) {
      tl.fromTo(title, { opacity: 0, x: -15 }, { opacity: 1, x: 0, duration: 0.5, ease: 'power2.out' }, '-=0.2');
    }
    const para = step.querySelector('p');
    if (para) {
      tl.fromTo(para, { opacity: 0, y: 10 }, { opacity: 1, y: 0, duration: 0.5, ease: 'power2.out' }, '-=0.2');
    }
  });

  // Stat cards 3D tilt flip in
  gsap.utils.toArray('[data-stat]').forEach(function(s, i) {
    gsap.fromTo(s, { opacity: 0, scale: 0.85, rotateY: -15 }, {
      opacity: 1,
      scale: 1,
      rotateY: 0,
      duration: 0.7,
      delay: i * 0.12,
      ease: 'power3.out',
      scrollTrigger: {
        trigger: s,
        start: 'top 85%',
        once: true
      }
    });
  });

  // About text stagger
  const aboutEl = document.querySelector('[data-about-text]');
  if (aboutEl) {
    gsap.fromTo(aboutEl.children, { opacity: 0, x: 50 }, {
      opacity: 1,
      x: 0,
      duration: 0.7,
      stagger: 0.1,
      ease: 'power3.out',
      scrollTrigger: {
        trigger: aboutEl,
        start: 'top 80%',
        once: true
      }
    });
    const apts = aboutEl.querySelectorAll('.apts li');
    if (apts.length) {
      gsap.fromTo(apts, { opacity: 0, x: 30 }, {
        opacity: 1,
        x: 0,
        duration: 0.5,
        stagger: 0.08,
        ease: 'power2.out',
        scrollTrigger: {
          trigger: aboutEl,
          start: 'top 70%',
          once: true
        }
      });
    }
  }

  // Portfolio reels shell entrance
  const reelsShell = document.querySelector('[data-reels]');
  if (reelsShell) {
    gsap.fromTo(reelsShell, { opacity: 0, y: 40 }, {
      opacity: 1,
      y: 0,
      duration: 0.9,
      ease: 'power3.out',
      scrollTrigger: {
        trigger: reelsShell,
        start: 'top 85%',
        once: true
      }
    });
  }

  // Contact split entrance
  const cLeft = document.querySelector('[data-contact-left]');
  const cRight = document.querySelector('[data-contact-form]');
  if (cLeft && cRight) {
    gsap.fromTo(cLeft, { opacity: 0, x: -60 }, {
      opacity: 1,
      x: 0,
      duration: 1,
      ease: 'power3.out',
      scrollTrigger: {
        trigger: cLeft,
        start: 'top 82%',
        once: true
      }
    });

    const contactLines = cLeft.querySelectorAll('.cl');
    if (contactLines.length) {
      gsap.fromTo(contactLines, { opacity: 0, x: -20 }, {
        opacity: 1,
        x: 0,
        duration: 0.5,
        stagger: 0.1,
        ease: 'power2.out',
        scrollTrigger: {
          trigger: cLeft,
          start: 'top 75%',
          once: true
        }
      });
    }

    gsap.fromTo(cRight, { opacity: 0, x: 60, rotateY: 5 }, {
      opacity: 1,
      x: 0,
      rotateY: 0,
      duration: 1,
      ease: 'power3.out',
      scrollTrigger: {
        trigger: cRight,
        start: 'top 82%',
        once: true
      }
    });

    const formGroups = cRight.querySelectorAll('.fg');
    if (formGroups.length) {
      gsap.fromTo(formGroups, { opacity: 0, y: 20 }, {
        opacity: 1,
        y: 0,
        duration: 0.5,
        stagger: 0.08,
        ease: 'power2.out',
        scrollTrigger: {
          trigger: cRight,
          start: 'top 75%',
          once: true
        }
      });
    }
  }
}

// 5. STICKY NAV BACKGROUND SHIFT
window.addEventListener('scroll', function() {
  const nav = document.getElementById('nav');
  if (nav) {
    nav.classList.toggle('scrolled', window.scrollY > 30);
  }
}, { passive: true });

// 6. COOKIE BANNER DISMISSAL & PERSISTENCE
function acceptCookies() {
  localStorage.setItem('vw_cookies', '1');
  const banner = document.getElementById('cookie-banner');
  if (banner) banner.style.display = 'none';
}

if (localStorage.getItem('vw_cookies')) {
  const banner = document.getElementById('cookie-banner');
  if (banner) banner.style.display = 'none';
}

// 7. PRIVACY POLICY MODAL CONTROLS
function openPrivacyModal(e) {
  if (e) e.preventDefault();
  const modal = document.getElementById('privacy');
  if (modal) modal.style.display = 'block';
}

function closePrivacyModal() {
  const modal = document.getElementById('privacy');
  if (modal) modal.style.display = 'none';
}

// 9. PORTFOLIO REELS — one slide per swipe (no skip jumps)
(function() {
  const track = document.getElementById('reels-track');
  const slider = document.getElementById('reels-slider');
  const dotsWrap = document.getElementById('reels-dots');
  if (!track || !slider) return;

  const reels = Array.prototype.slice.call(slider.querySelectorAll('[data-reel]'));
  if (!reels.length) return;

  let active = 0;
  let locked = false;
  let dragY = 0;
  let startY = 0;
  let dragging = false;

  if (dotsWrap) {
    reels.forEach(function(_, i) {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'reels-dot' + (i === 0 ? ' is-active' : '');
      btn.setAttribute('aria-label', 'Go to reel ' + (i + 1));
      btn.addEventListener('click', function() { goTo(i); });
      dotsWrap.appendChild(btn);
    });
  }

  const dots = dotsWrap ? Array.prototype.slice.call(dotsWrap.querySelectorAll('.reels-dot')) : [];

  function slideHeight() {
    return track.clientHeight || 1;
  }

  // Sync each reel's height to the track height so slides stack correctly
  function syncReelHeights() {
    var h = slideHeight();
    reels.forEach(function(reel) {
      reel.style.height = h + 'px';
    });
  }

  function paint(offsetPx) {
    var h = slideHeight();
    var y = (-active * h) + (offsetPx || 0);
    slider.style.transform = 'translate3d(0, ' + y + 'px, 0)';
  }

  function goTo(index) {
    const next = Math.max(0, Math.min(reels.length - 1, index));
    active = next;
    slider.classList.remove('is-dragging');
    dragY = 0;
    paint(0);
    dots.forEach(function(d, i) {
      d.classList.toggle('is-active', i === active);
    });
  }

  function step(dir) {
    if (locked) return;
    const next = active + dir;
    if (next < 0 || next >= reels.length) return;
    locked = true;
    goTo(next);
    setTimeout(function() { locked = false; }, 480);
  }

  let resizeTimer = null;
  window.addEventListener('resize', function() {
    if (resizeTimer) cancelAnimationFrame(resizeTimer);
    resizeTimer = requestAnimationFrame(function() {
      syncReelHeights();
      paint(0);
    });
  }, { passive: true });

  // Wheel / trackpad: always ±1 only
  track.addEventListener('wheel', function(e) {
    if (Math.abs(e.deltaY) < 6) return;
    const atStart = active <= 0 && e.deltaY < 0;
    const atEnd = active >= reels.length - 1 && e.deltaY > 0;
    if (atStart || atEnd) return;
    e.preventDefault();
    e.stopPropagation();
    step(e.deltaY > 0 ? 1 : -1);
  }, { passive: false });

  // Touch: drag with rubber-band, settle to neighbour only
  track.addEventListener('touchstart', function(e) {
    if (e.touches.length !== 1) return;
    dragging = true;
    locked = false;
    startY = e.touches[0].clientY;
    dragY = 0;
    slider.classList.add('is-dragging');
  }, { passive: true });

  track.addEventListener('touchmove', function(e) {
    if (!dragging) return;
    e.preventDefault();
    const y = e.touches[0].clientY;
    let dy = y - startY;
    // Resist at ends
    if ((active === 0 && dy > 0) || (active === reels.length - 1 && dy < 0)) {
      dy *= 0.28;
    }
    dragY = dy;
    paint(dragY);
  }, { passive: false });

  function endDrag() {
    if (!dragging) return;
    dragging = false;
    slider.classList.remove('is-dragging');
    const threshold = Math.min(72, track.clientHeight * 0.14);
    if (dragY < -threshold && active < reels.length - 1) {
      goTo(active + 1);
    } else if (dragY > threshold && active > 0) {
      goTo(active - 1);
    } else {
      goTo(active);
    }
    dragY = 0;
  }

  track.addEventListener('touchend', endDrag, { passive: true });
  track.addEventListener('touchcancel', endDrag, { passive: true });

  track.addEventListener('keydown', function(e) {
    if (e.key === 'ArrowDown' || e.key === 'PageDown') {
      e.preventDefault();
      step(1);
    } else if (e.key === 'ArrowUp' || e.key === 'PageUp') {
      e.preventDefault();
      step(-1);
    }
  });

  syncReelHeights();
  goTo(0);
})();

// 10. FOOTER: COPY EMAIL + LOCAL CLOCK
(function() {
  const copyBtn = document.getElementById('ft-copy');
  const emailEl = document.getElementById('ft-email');
  if (copyBtn && emailEl) {
    copyBtn.addEventListener('click', function() {
      const email = emailEl.textContent.trim();
      const done = function() {
        copyBtn.textContent = 'Copied';
        setTimeout(function() { copyBtn.textContent = 'Copy'; }, 1600);
      };
      if (navigator.clipboard && navigator.clipboard.writeText) {
        navigator.clipboard.writeText(email).then(done).catch(function() {
          done();
        });
      } else {
        done();
      }
    });
  }

  const clock = document.getElementById('ft-clock');
  if (!clock) return;

  function tick() {
    const now = new Date();
    clock.textContent = now.toLocaleTimeString('en-IN', {
      timeZone: 'Asia/Kolkata',
      hour: '2-digit',
      minute: '2-digit',
      hour12: false
    });
  }

  tick();
  setInterval(tick, 30000);
})();

// 8. INITIALIZATION (Run GSAP on DOMContentLoaded immediately, refresh on load)
if (document.readyState === 'loading') {
  document.addEventListener('DOMContentLoaded', initGSAP);
} else {
  initGSAP();
}

window.addEventListener('load', function() {
  if (window.ScrollTrigger) {
    ScrollTrigger.refresh();
  }
});
