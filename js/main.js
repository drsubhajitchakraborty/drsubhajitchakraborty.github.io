/*!
 * Subhajit Chakraborty — portfolio behaviour (plain JavaScript, no libraries).
 * Needs only the Bootstrap 5 bundle (loaded before this file).
 */
(function () {
  'use strict';

  var $ = function (s, r) { return (r || document).querySelector(s); };
  var $$ = function (s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); };
  var EMAIL = ($('meta[name="notify-email"]') || {}).content || '';
  var root = document.documentElement;
  var smooth = !window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* ---------- Theme toggle (remembered) ---------- */
  $$('.theme-toggle').forEach(function (b) {
    b.addEventListener('click', function () {
      var next = root.getAttribute('data-bs-theme') === 'dark' ? 'light' : 'dark';
      root.setAttribute('data-bs-theme', next);
      try { localStorage.setItem('theme', next); } catch (e) {}
    });
  });

  /* ---------- Rotating role in the hero ---------- */
  var role = $('#role'), art = $('#art');
  if (role) {
    var holder = role.closest('[data-roles]'), roles = [];
    try { roles = JSON.parse((holder && holder.getAttribute('data-roles')) || '[]'); } catch (e) {}
    if (roles.length > 1 && smooth) {
      var i = 0;
      [role, art].forEach(function (el) { if (el) { el.style.transition = 'opacity .18s'; } });
      setInterval(function () {
        i = (i + 1) % roles.length;
        role.style.opacity = 0; if (art) { art.style.opacity = 0; }
        setTimeout(function () {
          if (art) { art.textContent = "I'm " + (/^[aeiou]/i.test(roles[i]) ? 'an' : 'a'); }
          role.textContent = roles[i];
          role.style.opacity = 1; if (art) { art.style.opacity = 1; }
        }, 190);
      }, 2600);
    }
  }

  /* ---------- Filter tabs (Projects by tag, Research by type) ---------- */
  document.addEventListener('click', function (e) {
    var b = e.target.closest('[data-filter]'); if (!b) { return; }
    var key = b.getAttribute('data-filter'), all = key === 'All', shown = 0;
    $$('[data-filter]', b.parentNode).forEach(function (x) { x.classList.remove('on'); x.setAttribute('aria-selected', 'false'); });
    b.classList.add('on'); b.setAttribute('aria-selected', 'true');
    $$('[data-tags]').forEach(function (el) {
      var hit = all || ('|' + el.getAttribute('data-tags') + '|').indexOf('|' + key + '|') > -1;
      var box = el.parentNode.classList.contains('col') ? el.parentNode : el;
      box.hidden = !hit; if (hit) { shown++; }
    });
    $$('article[data-type]').forEach(function (el) {
      var hit = all || el.getAttribute('data-type') === key;
      el.hidden = !hit; if (hit) { shown++; }
    });
    $$('.js-empty').forEach(function (el) { el.hidden = shown > 0; });
  });

  /* ---------- Print / copy link / copy BibTeX ---------- */
  function flash(btn, text) {
    var old = btn.innerHTML; btn.textContent = text; btn.disabled = true;
    setTimeout(function () { btn.innerHTML = old; btn.disabled = false; }, 1800);
  }
  function copyText(text, btn, done) {
    function fallback() {
      var t = document.createElement('textarea'); t.value = text; t.readOnly = true;
      t.style.cssText = 'position:fixed;opacity:0'; document.body.appendChild(t); t.select();
      try { document.execCommand('copy'); flash(btn, done); } catch (e) { flash(btn, 'Copy failed'); }
      t.remove();
    }
    if (navigator.clipboard && window.isSecureContext) {
      navigator.clipboard.writeText(text).then(function () { flash(btn, done); }, fallback);
    } else { fallback(); }
  }
  document.addEventListener('click', function (e) {
    var b = e.target.closest('[data-act]'); if (!b) { return; }
    var a = b.getAttribute('data-act');
    if (a === 'print') { window.print(); }
    else if (a === 'copy') { copyText(location.href, b, '✓'); }
    else if (a === 'cite') {
      var art = b.closest('article'), pre = art && $('pre', art);
      if (pre) { copyText(pre.textContent, b, 'BibTeX copied'); }
    }
  });

  /* ---------- Collapse toggles (FAQ, syllabus, abstract): keep labels in step ---------- */
  function onCollapse(e) {
    var open = e.type === 'show.bs.collapse', cid = e.target.getAttribute('data-cid');
    if (!cid) { return; }
    $$('[data-bs-target=".' + cid + '"]').forEach(function (btn) {
      btn.setAttribute('aria-expanded', open);
      var w = document.createTreeWalker(btn, NodeFilter.SHOW_TEXT), n;
      while ((n = w.nextNode())) {
        n.nodeValue = n.nodeValue
          .replace(open ? /^(\s*)\+(\s*)$/ : /^(\s*)−(\s*)$/, open ? '$1−$2' : '$1+$2')
          .replace(open ? /^View /i : /^Hide /i, open ? 'Hide ' : 'View ');
      }
    });
  }
  document.addEventListener('show.bs.collapse', onCollapse);
  document.addEventListener('hide.bs.collapse', onCollapse);

  /* ---------- Forms: validate, then open the visitor's e-mail app ---------- */
  function notice(form, type, msg) {
    var old = $('.form-notice', form); if (old) { old.remove(); }
    var d = document.createElement('div');
    d.className = 'form-notice alert alert-' + type + ' py-2 mb-3'; d.setAttribute('role', 'alert');
    d.style.gridColumn = '1 / -1'; d.textContent = msg; form.insertBefore(d, form.firstChild);
  }
  $$('form.mail-form').forEach(function (form) {
    form.setAttribute('novalidate', '');
    form.addEventListener('submit', function (e) {
      e.preventDefault();
      var valid = true;
      $$('[required]', form).forEach(function (c) {
        var v = c.value.trim(), bad = !v || (c.type === 'email' && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v));
        c.classList.toggle('is-invalid', bad); c.setAttribute('aria-invalid', bad);
        if (bad) { valid = false; }
      });
      if (!valid) {
        notice(form, 'danger', 'Please fill the highlighted fields with valid details.');
        var f = $('.is-invalid', form); if (f) { f.focus(); }
        return;
      }
      var lines = [];
      $$('input:not([type=hidden]):not([type=submit]), select, textarea', form).forEach(function (c) {
        if (c.name && c.value.trim()) { lines.push(c.name + ': ' + c.value.trim()); }
      });
      notice(form, 'success', 'Thank you! Your e-mail app will open with the message ready to send.');
      if (EMAIL) {
        window.location.href = 'mailto:' + EMAIL + '?subject=' + encodeURIComponent(form.getAttribute('data-subject') || 'Website enquiry') + '&body=' + encodeURIComponent(lines.join('\n'));
      }
      $$('input:not([type=hidden]):not([type=submit]), textarea', form).forEach(function (c) { c.value = ''; });
    });
    form.addEventListener('input', function (e) { e.target.classList.remove('is-invalid'); });
  });

  /* ---------- Smooth in-page links ---------- */
  $$('a[href^="#"]:not([href="#"])').forEach(function (a) {
    a.addEventListener('click', function (e) {
      var t = null; try { t = $(a.getAttribute('href')); } catch (x) {}
      if (!t) { return; }
      e.preventDefault();
      window.scrollTo({ top: t.getBoundingClientRect().top + window.pageYOffset - 80, behavior: smooth ? 'smooth' : 'auto' });
    });
  });

  /* ---------- Back-to-top button ---------- */
  var top = document.createElement('button');
  top.type = 'button'; top.className = 'back-top'; top.setAttribute('aria-label', 'Back to top'); top.textContent = '↑';
  document.body.appendChild(top);
  window.addEventListener('scroll', function () { top.classList.toggle('show', window.pageYOffset > 600); }, { passive: true });
  top.addEventListener('click', function () { window.scrollTo({ top: 0, behavior: smooth ? 'smooth' : 'auto' }); });

  /* ---------- Fade sections in as they scroll into view ---------- */
  if ('IntersectionObserver' in window && smooth) {
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (en) { if (en.isIntersecting) { en.target.classList.add('in'); io.unobserve(en.target); } });
    }, { threshold: 0.08 });
    $$('main section, body > section, body > div > section').forEach(function (s) { s.classList.add('reveal'); io.observe(s); });
  }

  /* ---------- Open external links safely ---------- */
  $$('a[target="_blank"]').forEach(function (a) { a.setAttribute('rel', 'noopener noreferrer'); });
})();
