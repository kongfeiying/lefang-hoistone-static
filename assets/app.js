/* LEFANG HYDRAULICS — front-end interactions (no dependencies). */
(function () {
  'use strict';

  /* Hero slider */
  var slides = Array.prototype.slice.call(document.querySelectorAll('.hero-slide'));
  var dots = Array.prototype.slice.call(document.querySelectorAll('.hero-dot'));
  if (slides.length > 1) {
    var current = 0;
    var timer;
    function show(i) {
      current = (i + slides.length) % slides.length;
      slides.forEach(function (s, n) { s.classList.toggle('active', n === current); });
      dots.forEach(function (d, n) { d.classList.toggle('active', n === current); });
    }
    function start() { timer = setInterval(function () { show(current + 1); }, 6000); }
    dots.forEach(function (d, i) {
      d.addEventListener('click', function () { clearInterval(timer); show(i); start(); });
    });
    start();
  }

  /* Mobile menu */
  var menuBtn = document.querySelector('.mobile-menu-btn');
  var mobileNav = document.querySelector('.mobile-nav');
  if (menuBtn && mobileNav) {
    menuBtn.addEventListener('click', function () {
      var open = mobileNav.classList.toggle('open');
      menuBtn.setAttribute('aria-expanded', open ? 'true' : 'false');
    });
  }

  /* Language switcher: links are server-rendered <a> elements with hreflang. */
  var toggle = document.querySelector('.lang-toggle');
  var langMenu = document.querySelector('.lang-menu');
  if (toggle && langMenu) {
    toggle.addEventListener('click', function (ev) {
      ev.stopPropagation();
      var hidden = langMenu.classList.toggle('hidden');
      toggle.setAttribute('aria-expanded', hidden ? 'false' : 'true');
    });
    document.addEventListener('click', function () { langMenu.classList.add('hidden'); });
  }

  /* Product gallery: thumbnail switcher + lightbox with keyboard / swipe support. */
  var gallery = document.querySelector('[data-product-gallery]');
  if (gallery) {
    var mainImg = gallery.querySelector('[data-pg-main]');
    var stage = mainImg ? mainImg.parentNode : null;
    var thumbs = Array.prototype.slice.call(gallery.querySelectorAll('[data-pg-thumb]'));
    var counter = gallery.querySelector('[data-pg-count]');
    var lightbox = document.querySelector('[data-pg-lightbox]');
    var lbImg = lightbox ? lightbox.querySelector('[data-pg-lb-img]') : null;
    var current = 0;
    var multi = thumbs.length > 1;

    var showImage = function (i) {
      if (!mainImg || !thumbs.length) return;
      current = (i + thumbs.length) % thumbs.length;
      var target = thumbs[current];
      var src = target.getAttribute('data-src');
      if (stage) stage.classList.add('is-loading');
      var pre = new Image();
      pre.onload = pre.onerror = function () {
        mainImg.src = src;
        if (stage) stage.classList.remove('is-loading');
      };
      pre.src = src;
      thumbs.forEach(function (b, n) {
        b.classList.toggle('active', n === current);
        b.setAttribute('aria-selected', n === current ? 'true' : 'false');
      });
      if (counter) counter.textContent = (current + 1) + ' / ' + thumbs.length;
      if (lbImg && lightbox && !lightbox.hidden) {
        lbImg.src = src;
        lbImg.alt = target.querySelector('img') ? target.querySelector('img').alt : '';
      }
    };
    thumbs.forEach(function (b, n) { b.addEventListener('click', function () { showImage(n); }); });

    if (lightbox && lbImg && mainImg) {
      var lbClose = lightbox.querySelector('[data-pg-close]');
      var lbPrev = lightbox.querySelector('[data-pg-prev]');
      var lbNext = lightbox.querySelector('[data-pg-next]');
      var openLightbox = function () {
        lbImg.src = mainImg.currentSrc || mainImg.src;
        lbImg.alt = mainImg.alt;
        lightbox.hidden = false;
        document.body.classList.add('pg-lb-open');
        if (lbClose) lbClose.focus();
      };
      var closeLightbox = function () {
        lightbox.hidden = true;
        document.body.classList.remove('pg-lb-open');
        mainImg.focus();
      };
      mainImg.addEventListener('click', openLightbox);
      mainImg.addEventListener('keydown', function (ev) {
        if (ev.key === 'Enter' || ev.key === ' ') { ev.preventDefault(); openLightbox(); }
      });
      if (lbClose) lbClose.addEventListener('click', closeLightbox);
      lightbox.addEventListener('click', function (ev) { if (ev.target === lightbox) closeLightbox(); });
      if (lbPrev) lbPrev.addEventListener('click', function () { showImage(current - 1); });
      if (lbNext) lbNext.addEventListener('click', function () { showImage(current + 1); });
      document.addEventListener('keydown', function (ev) {
        if (lightbox.hidden) return;
        if (ev.key === 'Escape') closeLightbox();
        else if (ev.key === 'ArrowLeft' && multi) showImage(current - 1);
        else if (ev.key === 'ArrowRight' && multi) showImage(current + 1);
      });
      var touchX = null;
      lightbox.addEventListener('touchstart', function (ev) { touchX = ev.touches[0].clientX; }, { passive: true });
      lightbox.addEventListener('touchend', function (ev) {
        if (touchX === null || !multi) return;
        var dx = ev.changedTouches[0].clientX - touchX;
        touchX = null;
        if (Math.abs(dx) > 40) showImage(current + (dx < 0 ? 1 : -1));
      }, { passive: true });
    }
  }
})();
