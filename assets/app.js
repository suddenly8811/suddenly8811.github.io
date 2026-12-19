/* 실무계산소 — 공용 스크립트 */
(function () {
  'use strict';

  /* ── 다크/라이트 테마 ── */
  var STORAGE_KEY = 'silmu-theme';
  function applyTheme(theme) {
    if (theme === 'dark') document.documentElement.setAttribute('data-theme', 'dark');
    else document.documentElement.removeAttribute('data-theme');
    var btn = document.getElementById('themeToggle');
    if (btn) {
      btn.textContent = theme === 'dark' ? '☀️' : '🌙';
      btn.setAttribute('aria-label', theme === 'dark' ? '라이트 모드로 전환' : '다크 모드로 전환');
      btn.setAttribute('title', theme === 'dark' ? '라이트 모드로 전환' : '다크 모드로 전환');
    }
  }
  var saved = null;
  try { saved = localStorage.getItem(STORAGE_KEY); } catch (e) {}
  var prefersDark = window.matchMedia && window.matchMedia('(prefers-color-scheme: dark)').matches;
  applyTheme(saved || (prefersDark ? 'dark' : 'light'));

  document.addEventListener('DOMContentLoaded', function () {
    var btn = document.getElementById('themeToggle');
    if (btn) {
      btn.addEventListener('click', function () {
        var isDark = document.documentElement.getAttribute('data-theme') === 'dark';
        var next = isDark ? 'light' : 'dark';
        applyTheme(next);
        try { localStorage.setItem(STORAGE_KEY, next); } catch (e) {}
      });
    }
    /* 현재 페이지 네비 강조 */
    var path = (location.pathname.split('/').pop() || 'index.html');
    var links = document.querySelectorAll('.site-nav a');
    for (var i = 0; i < links.length; i++) {
      var href = (links[i].getAttribute('href') || '').split('/').pop();
      if (href === path || (path === '' && href === 'index.html')) links[i].setAttribute('aria-current', 'page');
    }
    /* 푸터 연도 */
    var yrs = document.querySelectorAll('[data-year]');
    for (var j = 0; j < yrs.length; j++) yrs[j].textContent = String(new Date().getFullYear());
  });

  /* ── 공용 숫자/표시 도우미 ── */
  function $(id) { return document.getElementById(id); }
  function raw(id) {
    var el = typeof id === 'string' ? $(id) : id;
    if (!el) return 0;
    var v = String(el.value == null ? '' : el.value).replace(/,/g, '').trim();
    if (v === '') return 0;
    var n = Number(v);
    return isFinite(n) ? n : 0;
  }
  function intVal(id) {
    var el = typeof id === 'string' ? $(id) : id;
    if (!el) return 0;
    var v = String(el.value == null ? '' : el.value).replace(/[^0-9.-]/g, '');
    var n = Number(v);
    return isFinite(n) ? n : 0;
  }
  function won(n, opts) {
    if (!isFinite(n)) n = 0;
    var sign = n < 0 ? '-' : '';
    var abs = Math.abs(n);
    var rounded = (opts && opts.decimals) ? abs : Math.round(abs);
    var s = rounded.toLocaleString('ko-KR');
    return sign + s + '원';
  }
  function num(n, decimals) {
    if (!isFinite(n)) n = 0;
    var d = decimals == null ? 0 : decimals;
    return n.toLocaleString('ko-KR', { minimumFractionDigits: d, maximumFractionDigits: d });
  }
  function pct(n, decimals) {
    if (!isFinite(n)) n = 0;
    var d = decimals == null ? 1 : decimals;
    return n.toLocaleString('ko-KR', { minimumFractionDigits: d, maximumFractionDigits: d }) + '%';
  }
  function clamp(n, min, max) { return Math.min(Math.max(n, min), max); }
  function parseNumText(txt) {
    var n = Number(String(txt == null ? '' : txt).replace(/[^0-9.-]/g, ''));
    return isFinite(n) ? n : 0;
  }
  /* 금액 입력칸에 천 단위 쉼표 표시 */
  function bindCommaInputs(root) {
    var scope = root || document;
    var inputs = scope.querySelectorAll('input[data-comma="1"]');
    for (var i = 0; i < inputs.length; i++) {
      (function (el) {
        el.addEventListener('input', function () {
          var caretFromEnd = el.value.length - (el.selectionStart || 0);
          var digits = el.value.replace(/[^0-9.]/g, '');
          if (digits === '') { el.value = ''; return; }
          var parts = digits.split('.');
          var head = Number(parts[0] || '0').toLocaleString('en-US');
          el.value = parts.length > 1 ? head + '.' + parts.slice(1).join('').slice(0, 2) : head;
          try {
            var newPos = Math.max(0, el.value.length - caretFromEnd);
            el.setSelectionRange(newPos, newPos);
          } catch (e) {}
        });
      })(inputs[i]);
    }
  }
  /* localStorage 안전 입출력 */
  function saveJSON(key, obj) { try { localStorage.setItem(key, JSON.stringify(obj)); } catch (e) {} }
  function loadJSON(key, fallback) {
    try {
      var rawv = localStorage.getItem(key);
      if (!rawv) return fallback;
      var v = JSON.parse(rawv);
      return (v && typeof v === 'object') ? v : fallback;
    } catch (e) { return fallback; }
  }

  window.WT = {
    $: $, raw: raw, intVal: intVal, won: won, num: num, pct: pct, clamp: clamp,
    parseNumText: parseNumText, bindCommaInputs: bindCommaInputs,
    saveJSON: saveJSON, loadJSON: loadJSON
  };
  document.addEventListener('DOMContentLoaded', function () {
    bindCommaInputs(document);
  });
})();
