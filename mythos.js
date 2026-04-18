// =========================================================================
// MYTHOS AI — Landing page interactions
// =========================================================================

(() => {
  'use strict';

  // -----------------------------------------------------------------------
  // Custom cursor
  // -----------------------------------------------------------------------
  const cursor = document.querySelector('.cursor');
  const cursorDot = document.querySelector('.cursor-dot');
  let cx = window.innerWidth / 2, cy = window.innerHeight / 2;
  let tx = cx, ty = cy;

  window.addEventListener('mousemove', (e) => {
    tx = e.clientX; ty = e.clientY;
    if (cursorDot) {
      cursorDot.style.transform = `translate(${tx}px, ${ty}px)`;
    }
  });

  function cursorLoop() {
    cx += (tx - cx) * 0.15;
    cy += (ty - cy) * 0.15;
    if (cursor) cursor.style.transform = `translate(${cx}px, ${cy}px)`;
    requestAnimationFrame(cursorLoop);
  }
  cursorLoop();

  // Hover targets scale the cursor
  document.querySelectorAll('a, button, [data-cursor="hover"]').forEach(el => {
    el.addEventListener('mouseenter', () => cursor?.classList.add('is-hover'));
    el.addEventListener('mouseleave', () => cursor?.classList.remove('is-hover'));
  });

  // Hide on touch devices
  if (matchMedia('(pointer: coarse)').matches) {
    document.body.classList.add('no-cursor');
  }

  // -----------------------------------------------------------------------
  // Background particle field (canvas)
  // -----------------------------------------------------------------------
  const canvas = document.getElementById('bg-canvas');
  if (canvas) {
    const ctx = canvas.getContext('2d');
    let w = 0, h = 0, dpr = Math.min(window.devicePixelRatio || 1, 2);
    const particles = [];
    const COUNT = 140;

    function resize() {
      w = canvas.clientWidth;
      h = canvas.clientHeight;
      canvas.width = w * dpr;
      canvas.height = h * dpr;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    }
    resize();
    window.addEventListener('resize', resize);

    for (let i = 0; i < COUNT; i++) {
      particles.push({
        x: Math.random() * w,
        y: Math.random() * h,
        z: Math.random() * 0.9 + 0.1, // depth
        vx: (Math.random() - 0.5) * 0.2,
        vy: (Math.random() - 0.5) * 0.2,
        r: Math.random() * 1.6 + 0.3,
      });
    }

    let mx = w / 2, my = h / 2;
    window.addEventListener('mousemove', e => { mx = e.clientX; my = e.clientY; });

    function tick() {
      ctx.clearRect(0, 0, w, h);

      // Connect nearby particles
      for (let i = 0; i < particles.length; i++) {
        const a = particles[i];
        a.x += a.vx * a.z;
        a.y += a.vy * a.z;

        // subtle attraction to mouse
        const dx = mx - a.x, dy = my - a.y;
        const dd = dx * dx + dy * dy;
        if (dd < 40000) {
          a.vx += (dx / 8000) * a.z;
          a.vy += (dy / 8000) * a.z;
        }
        // dampening
        a.vx *= 0.98; a.vy *= 0.98;

        if (a.x < 0) a.x = w; if (a.x > w) a.x = 0;
        if (a.y < 0) a.y = h; if (a.y > h) a.y = 0;

        // particle dot
        ctx.beginPath();
        ctx.fillStyle = `rgba(0, 245, 255, ${0.25 + a.z * 0.55})`;
        ctx.arc(a.x, a.y, a.r * a.z, 0, Math.PI * 2);
        ctx.fill();

        // connections
        for (let j = i + 1; j < particles.length; j++) {
          const b = particles[j];
          const ddx = a.x - b.x, ddy = a.y - b.y;
          const d2 = ddx * ddx + ddy * ddy;
          if (d2 < 12000) {
            const alpha = (1 - d2 / 12000) * 0.15 * Math.min(a.z, b.z);
            ctx.beginPath();
            ctx.strokeStyle = `rgba(0, 245, 255, ${alpha})`;
            ctx.lineWidth = 0.5;
            ctx.moveTo(a.x, a.y);
            ctx.lineTo(b.x, b.y);
            ctx.stroke();
          }
        }
      }
      requestAnimationFrame(tick);
    }
    tick();
  }

  // -----------------------------------------------------------------------
  // Live user counter (always ticking in hero)
  // -----------------------------------------------------------------------
  const liveCounter = document.getElementById('live-counter');
  if (liveCounter) {
    let n = 47293012;
    const render = () => {
      liveCounter.textContent = n.toLocaleString('en-US');
    };
    render();
    setInterval(() => {
      n += Math.floor(Math.random() * 4) + 1;
      render();
    }, 1200);
  }

  // -----------------------------------------------------------------------
  // Typing animation on hero headline
  // -----------------------------------------------------------------------
  const typed = document.querySelector('[data-typed]');
  if (typed) {
    const full = typed.getAttribute('data-typed');
    typed.textContent = '';
    let i = 0;
    const tick = () => {
      if (i <= full.length) {
        typed.textContent = full.slice(0, i);
        i++;
        setTimeout(tick, 55 + Math.random() * 40);
      }
    };
    setTimeout(tick, 500);
  }

  // -----------------------------------------------------------------------
  // IntersectionObserver reveal + stat counters + benchmark bars
  // -----------------------------------------------------------------------
  const reveal = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        entry.target.classList.add('is-visible');
        reveal.unobserve(entry.target);
      }
    });
  }, { threshold: 0.15 });

  document.querySelectorAll('[data-reveal]').forEach(el => reveal.observe(el));

  // Stat counters
  const statObs = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        const el = entry.target;
        const target = parseFloat(el.dataset.count);
        const suffix = el.dataset.suffix || '';
        const decimals = parseInt(el.dataset.decimals || '0', 10);
        const duration = 1800;
        const start = performance.now();
        const step = (now) => {
          const t = Math.min(1, (now - start) / duration);
          const eased = 1 - Math.pow(1 - t, 3);
          const v = target * eased;
          el.textContent = v.toFixed(decimals) + suffix;
          if (t < 1) requestAnimationFrame(step);
          else el.textContent = target.toFixed(decimals) + suffix;
        };
        requestAnimationFrame(step);
        statObs.unobserve(el);
      }
    });
  }, { threshold: 0.6 });
  document.querySelectorAll('[data-count]').forEach(el => statObs.observe(el));

  // Benchmark bars — animate width
  const barObs = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        const el = entry.target;
        const pct = el.dataset.bar;
        requestAnimationFrame(() => {
          el.style.setProperty('--pct', pct + '%');
          el.classList.add('is-fill');
        });
        barObs.unobserve(el);
      }
    });
  }, { threshold: 0.3 });
  document.querySelectorAll('[data-bar]').forEach(el => barObs.observe(el));

  // -----------------------------------------------------------------------
  // Magnetic hover on primary buttons
  // -----------------------------------------------------------------------
  document.querySelectorAll('[data-magnetic]').forEach(el => {
    const strength = 0.35;
    el.addEventListener('mousemove', (e) => {
      const r = el.getBoundingClientRect();
      const relX = e.clientX - (r.left + r.width / 2);
      const relY = e.clientY - (r.top + r.height / 2);
      el.style.transform = `translate(${relX * strength}px, ${relY * strength}px)`;
    });
    el.addEventListener('mouseleave', () => {
      el.style.transform = '';
    });
  });

  // -----------------------------------------------------------------------
  // Hero parallax (subtle)
  // -----------------------------------------------------------------------
  const heroLayers = document.querySelectorAll('[data-parallax]');
  window.addEventListener('scroll', () => {
    const y = window.scrollY;
    heroLayers.forEach(l => {
      const speed = parseFloat(l.dataset.parallax);
      l.style.transform = `translate3d(0, ${y * speed}px, 0)`;
    });
  }, { passive: true });

  // -----------------------------------------------------------------------
  // Smooth scroll for anchor links
  // -----------------------------------------------------------------------
  document.querySelectorAll('a[href^="#"]').forEach(a => {
    a.addEventListener('click', (e) => {
      const id = a.getAttribute('href');
      if (id.length > 1) {
        const t = document.querySelector(id);
        if (t) {
          e.preventDefault();
          t.scrollIntoView({ behavior: 'smooth', block: 'start' });
        }
      }
    });
  });

  // -----------------------------------------------------------------------
  // Testimonials auto-scroll
  // -----------------------------------------------------------------------
  const track = document.querySelector('.testimonial-track');
  if (track) {
    let offset = 0;
    let paused = false;
    track.addEventListener('mouseenter', () => paused = true);
    track.addEventListener('mouseleave', () => paused = false);
    function loop() {
      if (!paused) {
        offset -= 0.6;
        const firstCard = track.firstElementChild;
        if (firstCard) {
          const w = firstCard.offsetWidth + 24; // gap
          if (-offset >= w) {
            track.appendChild(firstCard);
            offset += w;
          }
        }
        track.style.transform = `translateX(${offset}px)`;
      }
      requestAnimationFrame(loop);
    }
    loop();
  }

  // -----------------------------------------------------------------------
  // Fake download progress in download section
  // -----------------------------------------------------------------------
  document.querySelectorAll('.progress-fake').forEach(el => {
    const obs = new IntersectionObserver((entries) => {
      entries.forEach(entry => {
        if (entry.isIntersecting) {
          let pct = 0;
          const fill = el.querySelector('.progress-fill');
          const label = el.querySelector('.progress-label');
          const iv = setInterval(() => {
            pct += Math.random() * 6 + 1;
            if (pct >= 100) { pct = 100; clearInterval(iv); }
            if (fill) fill.style.width = pct + '%';
            if (label) label.textContent = Math.floor(pct) + '% — server ready';
          }, 120);
          obs.unobserve(el);
        }
      });
    }, { threshold: 0.4 });
    obs.observe(el);
  });

  // -----------------------------------------------------------------------
  // Signal the host that edit mode is available (TWEAKS)
  // -----------------------------------------------------------------------
  const panel = document.getElementById('tweaks-panel');
  window.addEventListener('message', (ev) => {
    const d = ev.data || {};
    if (d.type === '__activate_edit_mode') panel?.classList.add('is-open');
    if (d.type === '__deactivate_edit_mode') panel?.classList.remove('is-open');
  });
  window.parent.postMessage({ type: '__edit_mode_available' }, '*');

  // Tweak controls
  const root = document.documentElement;
  const applyTweaks = (t) => {
    root.style.setProperty('--accent-cyan', t.accentCyan);
    root.style.setProperty('--accent-blue', t.accentBlue);
    root.style.setProperty('--bg-primary', t.bgPrimary);
    document.body.dataset.grid = t.gridIntensity;
    document.body.dataset.grain = t.grainOn ? 'on' : 'off';
    document.body.dataset.orbit = t.orbitStyle;
  };
  if (window.__TWEAKS__) applyTweaks(window.__TWEAKS__);

  document.querySelectorAll('[data-tweak]').forEach(input => {
    input.addEventListener('input', () => {
      const key = input.dataset.tweak;
      const val = input.type === 'checkbox' ? input.checked : input.value;
      window.__TWEAKS__[key] = val;
      applyTweaks(window.__TWEAKS__);
      window.parent.postMessage({
        type: '__edit_mode_set_keys',
        edits: { [key]: val }
      }, '*');
    });
  });
})();
