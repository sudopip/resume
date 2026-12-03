/* =========================================================
   Mohammadreza Torkashvand · Portfolio scripts
   Vanilla JS, no dependencies.
   ========================================================= */
(function () {
  'use strict';

  const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const $ = (sel, root = document) => root.querySelector(sel);
  const $$ = (sel, root = document) => Array.from(root.querySelectorAll(sel));

  /* ---------- Toast ---------- */
  const toastEl = $('#toast');
  let toastTimer;
  function showToast(message) {
    if (!toastEl) return;
    toastEl.textContent = message;
    toastEl.classList.add('is-visible');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => toastEl.classList.remove('is-visible'), 2400);
  }

  /* ---------- Terminal typing animation ---------- */
  const Terminal = (() => {
    const body = $('#terminalBody');
    if (!body) return null;

    // Each step: a command (typed char by char) and its output (printed at once).
    // Segments are [text, className] pairs used for syntax highlighting.
    const script = [
      { cmd: [['whoami', 't-kw']], out: [['mohammadreza-torkashvand', '']] },
      { cmd: [['role', 't-kw']], out: [['Backend Developer', 't-ok']] },
      {
        cmd: [['technologies', 't-kw']],
        out: [['JavaScript', 't-tech'], [' ', ''], ['Node.js', 't-tech'], [' ', ''], ['MongoDB', 't-tech'], [' ', ''], ['Docker', 't-tech']]
      },
      { cmd: [['status', 't-kw']], out: [['● ', 't-ok'], ['Available for opportunities', '']] },
      { cmd: [['echo', 't-kw'], [' ', ''], ['"Building something great..."', 't-str']], out: [['Building something great...', '']] }
    ];

    const TYPE_SPEED = 55;
    const PAUSE_AFTER_CMD = 380;
    const PAUSE_AFTER_OUT = 550;
    let runId = 0;

    const wait = (ms) => new Promise((r) => setTimeout(r, ms));

    function promptLine() {
      const line = document.createElement('div');
      line.className = 't-line';
      line.innerHTML =
        '<span class="t-user">mohammadreza@ubuntu</span><span class="t-cmd">:</span>' +
        '<span class="t-path">~</span><span class="t-prompt">$</span> ';
      body.appendChild(line);
      return line;
    }

    function cursor() {
      const c = document.createElement('span');
      c.className = 'cursor';
      c.setAttribute('aria-hidden', 'true');
      return c;
    }

    function renderOutput(segments) {
      const out = document.createElement('div');
      out.className = 't-line t-out';
      segments.forEach(([text, cls]) => {
        const s = document.createElement('span');
        if (cls) s.className = cls;
        s.textContent = text;
        out.appendChild(s);
      });
      body.appendChild(out);
    }

    async function typeSegments(line, segments, id) {
      const cur = cursor();
      line.appendChild(cur);
      for (const [text, cls] of segments) {
        const span = document.createElement('span');
        if (cls) span.className = cls;
        line.insertBefore(span, cur);
        for (const ch of text) {
          if (id !== runId) return false;
          span.textContent += ch;
          await wait(TYPE_SPEED + Math.random() * 45);
        }
      }
      return cur;
    }

    async function run() {
      const id = ++runId;
      body.innerHTML = '';

      if (prefersReducedMotion) {
        script.forEach((step) => {
          const line = promptLine();
          step.cmd.forEach(([t, c]) => {
            const s = document.createElement('span');
            if (c) s.className = c;
            s.textContent = t;
            line.appendChild(s);
          });
          if (step.out) renderOutput(step.out);
        });
        promptLine().appendChild(cursor());
        return;
      }

      await wait(500);
      for (let i = 0; i < script.length; i++) {
        if (id !== runId) return;
        const step = script[i];
        const line = promptLine();
        const cur = await typeSegments(line, step.cmd, id);
        if (!cur) return;
        await wait(PAUSE_AFTER_CMD);
        if (id !== runId) return;
        cur.remove();
        if (step.out) {
          renderOutput(step.out);
          await wait(PAUSE_AFTER_OUT);
        }
      }
      // Finish on an idle prompt with a blinking cursor.
      if (id === runId) promptLine().appendChild(cursor());
    }

    return { run };
  })();

  if (Terminal) {
    // Start when the terminal is visible (it is in the hero, so usually right away).
    Terminal.run();
    const replay = $('#terminalReplay');
    if (replay) replay.addEventListener('click', () => Terminal.run());
  }

  /* ---------- Navbar: scrolled state, mobile menu ---------- */
  const navbar = $('#navbar');
  const nav = $('#nav');
  const navToggle = $('#navToggle');
  const navLinks = $$('.nav__link');

  function setMenu(open) {
    if (!nav || !navToggle) return;
    nav.classList.toggle('is-open', open);
    navToggle.setAttribute('aria-expanded', String(open));
    navToggle.setAttribute('aria-label', open ? 'Close menu' : 'Open menu');
  }

  if (navToggle) {
    navToggle.addEventListener('click', () => setMenu(!nav.classList.contains('is-open')));
  }
  navLinks.forEach((link) => link.addEventListener('click', () => setMenu(false)));
  document.addEventListener('keydown', (e) => { if (e.key === 'Escape') setMenu(false); });
  document.addEventListener('click', (e) => {
    if (nav && nav.classList.contains('is-open') && !navbar.contains(e.target)) setMenu(false);
  });
  window.addEventListener('resize', () => { if (window.innerWidth > 860) setMenu(false); });

  /* ---------- Scroll-driven UI: navbar border, back-to-top ---------- */
  const toTop = $('#toTop');
  let ticking = false;
  function onScroll() {
    const y = window.scrollY;
    if (navbar) navbar.classList.toggle('is-scrolled', y > 10);
    if (toTop) toTop.classList.toggle('is-visible', y > 600);
    ticking = false;
  }
  window.addEventListener('scroll', () => {
    if (!ticking) { requestAnimationFrame(onScroll); ticking = true; }
  }, { passive: true });
  onScroll();

  if (toTop) {
    toTop.addEventListener('click', () => {
      window.scrollTo({ top: 0, behavior: prefersReducedMotion ? 'auto' : 'smooth' });
    });
  }

  /* ---------- Active section indicator ---------- */
  // Education has no nav item, so it maps to the workflow ("Experience") link.
  const sectionToLink = { education: 'experience' };
  const sections = $$('main section[id]');

  function updateActiveLink() {
    const marker = window.scrollY + window.innerHeight * 0.35;
    let current = sections[0] ? sections[0].id : '';
    sections.forEach((sec) => { if (sec.offsetTop <= marker) current = sec.id; });
    // At the bottom of the page, the last section is active.
    if (window.innerHeight + window.scrollY >= document.documentElement.scrollHeight - 4) {
      current = sections[sections.length - 1].id;
    }
    const target = sectionToLink[current] || current;
    navLinks.forEach((link) => {
      const active = link.getAttribute('href') === '#' + target;
      link.classList.toggle('is-active', active);
      if (active) link.setAttribute('aria-current', 'true');
      else link.removeAttribute('aria-current');
    });
  }
  window.addEventListener('scroll', updateActiveLink, { passive: true });
  window.addEventListener('resize', updateActiveLink);
  updateActiveLink();

  /* ---------- Reveal on scroll ---------- */
  const revealEls = $$('.reveal');
  if ('IntersectionObserver' in window && !prefersReducedMotion) {
    const io = new IntersectionObserver((entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.classList.add('is-visible');
          io.unobserve(entry.target);
        }
      });
    }, { threshold: 0.12, rootMargin: '0px 0px -40px 0px' });

    // Stagger siblings inside the same grid for a smoother cascade.
    revealEls.forEach((el) => {
      const siblings = Array.from(el.parentElement.children).filter((c) => c.classList.contains('reveal'));
      const index = siblings.indexOf(el);
      if (index > 0) el.style.transitionDelay = Math.min(index * 70, 350) + 'ms';
      io.observe(el);
    });
  } else {
    revealEls.forEach((el) => el.classList.add('is-visible'));
  }

  /* ---------- Copy email ---------- */
  async function copyText(text) {
    if (navigator.clipboard && window.isSecureContext) {
      await navigator.clipboard.writeText(text);
      return;
    }
    // Fallback for file:// and older browsers.
    const ta = document.createElement('textarea');
    ta.value = text;
    ta.setAttribute('readonly', '');
    ta.style.position = 'fixed';
    ta.style.opacity = '0';
    document.body.appendChild(ta);
    ta.select();
    const ok = document.execCommand('copy');
    document.body.removeChild(ta);
    if (!ok) throw new Error('copy failed');
  }

  $$('[data-copy]').forEach((btn) => {
    const label = $('.copy-btn__label', btn);
    btn.addEventListener('click', async () => {
      try {
        await copyText(btn.dataset.copy);
        btn.classList.add('is-copied');
        if (label) label.textContent = 'copied!';
        showToast('✔ Email copied to clipboard');
        setTimeout(() => {
          btn.classList.remove('is-copied');
          if (label) label.textContent = 'copy';
        }, 2000);
      } catch (err) {
        showToast('Could not copy. Email: ' + btn.dataset.copy);
      }
    });
  });

  /* ---------- Contact form (frontend only) ---------- */
  const form = $('#contactForm');
  if (form) {
    const status = $('#formStatus');
    const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
    const rules = {
      name: (v) => (v.trim().length >= 2 ? '' : 'Please enter your name (at least 2 characters).'),
      email: (v) => (emailPattern.test(v.trim()) ? '' : 'Please enter a valid email address.'),
      message: (v) => (v.trim().length >= 10 ? '' : 'Your message should be at least 10 characters.')
    };

    function validateField(input) {
      const error = rules[input.name] ? rules[input.name](input.value) : '';
      const field = input.closest('.field');
      const errEl = $('#' + input.name + '-error');
      field.classList.toggle('has-error', Boolean(error));
      input.setAttribute('aria-invalid', error ? 'true' : 'false');
      if (error) input.setAttribute('aria-describedby', input.name + '-error');
      else input.removeAttribute('aria-describedby');
      if (errEl) errEl.textContent = error;
      return !error;
    }

    $$('input, textarea', form).forEach((input) => {
      input.addEventListener('blur', () => { if (input.value) validateField(input); });
      input.addEventListener('input', () => {
        if (input.closest('.field').classList.contains('has-error')) validateField(input);
      });
    });

    form.addEventListener('submit', (e) => {
      e.preventDefault();
      const inputs = $$('input, textarea', form);
      const valid = inputs.map(validateField).every(Boolean);
      if (!valid) {
        const firstInvalid = inputs.find((i) => i.getAttribute('aria-invalid') === 'true');
        if (firstInvalid) firstInvalid.focus();
        status.textContent = '';
        return;
      }

      const name = form.name.value.trim();
      const email = form.email.value.trim();
      const message = form.message.value.trim();
      const subject = encodeURIComponent('Portfolio contact from ' + name);
      const bodyText = encodeURIComponent(message + '\n\n— ' + name + ' (' + email + ')');

      // No backend is connected: hand the message to the visitor's email client.
      window.location.href = 'mailto:rezatorkashvand.dev@gmail.com?subject=' + subject + '&body=' + bodyText;
      status.textContent = '> Opening your email app with the message ready to send.';
      form.reset();
      inputs.forEach((i) => i.removeAttribute('aria-invalid'));
    });
  }

  /* ---------- Subtle cursor glow (fine pointers only) ---------- */
  if (window.matchMedia('(pointer: fine)').matches && !prefersReducedMotion) {
    const glow = document.createElement('div');
    glow.className = 'cursor-glow';
    glow.setAttribute('aria-hidden', 'true');
    document.body.appendChild(glow);
    let gx = 0, gy = 0, raf = null;
    window.addEventListener('mousemove', (e) => {
      gx = e.clientX; gy = e.clientY;
      document.body.classList.add('has-cursor-glow');
      if (!raf) {
        raf = requestAnimationFrame(() => {
          glow.style.transform = 'translate(' + (gx - 190) + 'px,' + (gy - 190) + 'px)';
          raf = null;
        });
      }
    }, { passive: true });
    document.addEventListener('mouseleave', () => document.body.classList.remove('has-cursor-glow'));
  }
})();
