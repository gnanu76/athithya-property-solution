/* Athithya — reusable vanilla JS image carousel.
   Markup: <div class="carousel" data-carousel> … <ul class="carousel-track"><li class="carousel-slide">…</li></ul> …
   Every carousel on the page works independently. No auto-play. */
(function () {
  'use strict';

  var ARROW_LEFT = '<svg viewBox="0 0 24 24" aria-hidden="true"><polyline points="15 18 9 12 15 6"></polyline></svg>';
  var ARROW_RIGHT = '<svg viewBox="0 0 24 24" aria-hidden="true"><polyline points="9 6 15 12 9 18"></polyline></svg>';

  function makeButton(cls, label, html) {
    var b = document.createElement('button');
    b.type = 'button';
    b.className = cls;
    b.setAttribute('aria-label', label);
    if (html) b.innerHTML = html;
    return b;
  }

  function initCarousel(root) {
    var viewport = root.querySelector('.carousel-viewport');
    var track = root.querySelector('.carousel-track');
    if (!viewport || !track) return;
    var slides = Array.prototype.slice.call(track.children);
    var count = slides.length;
    if (!count) return;

    var index = 0;
    var dots = [];
    var name = root.getAttribute('aria-label') || 'Image gallery';

    root.classList.add('is-ready');
    root.setAttribute('role', 'region');
    root.setAttribute('aria-roledescription', 'carousel');
    track.setAttribute('aria-live', 'polite');
    slides.forEach(function (s, i) {
      s.setAttribute('role', 'group');
      s.setAttribute('aria-roledescription', 'slide');
      s.setAttribute('aria-label', 'Image ' + (i + 1) + ' of ' + count);
    });

    function render() {
      track.style.transform = 'translateX(' + (-index * 100) + '%)';
      slides.forEach(function (s, i) { s.setAttribute('aria-hidden', i === index ? 'false' : 'true'); });
      dots.forEach(function (d, i) {
        if (i === index) d.setAttribute('aria-current', 'true'); else d.removeAttribute('aria-current');
      });
    }

    function go(i) {
      index = (i + count) % count; // loops at both ends
      render();
    }

    if (count > 1) {
      var prev = makeButton('carousel-btn carousel-prev', 'Previous image', ARROW_LEFT);
      var next = makeButton('carousel-btn carousel-next', 'Next image', ARROW_RIGHT);
      var dotWrap = document.createElement('div');
      dotWrap.className = 'carousel-dots';
      for (var i = 0; i < count; i++) {
        (function (n) {
          var d = makeButton('carousel-dot', 'Go to image ' + (n + 1) + ' of ' + count + ' — ' + name);
          d.addEventListener('click', function () { go(n); });
          dotWrap.appendChild(d);
          dots.push(d);
        })(i);
      }
      prev.addEventListener('click', function () { go(index - 1); });
      next.addEventListener('click', function () { go(index + 1); });
      root.appendChild(prev);
      root.appendChild(next);
      root.appendChild(dotWrap);

      // Keyboard: arrow keys while the carousel (or any control inside it) has focus
      root.setAttribute('tabindex', '0');
      root.addEventListener('keydown', function (e) {
        if (e.key === 'ArrowLeft') { e.preventDefault(); go(index - 1); }
        else if (e.key === 'ArrowRight') { e.preventDefault(); go(index + 1); }
      });

      // Touch swipe (follows the finger, then snaps)
      var startX = 0, startY = 0, dx = 0, axis = null, dragging = false;
      viewport.addEventListener('touchstart', function (e) {
        if (e.touches.length !== 1) return;
        startX = e.touches[0].clientX;
        startY = e.touches[0].clientY;
        dx = 0; axis = null; dragging = true;
        track.style.transition = 'none';
      }, { passive: true });
      viewport.addEventListener('touchmove', function (e) {
        if (!dragging) return;
        dx = e.touches[0].clientX - startX;
        var dy = e.touches[0].clientY - startY;
        if (axis === null && (Math.abs(dx) > 8 || Math.abs(dy) > 8)) axis = Math.abs(dx) > Math.abs(dy) ? 'x' : 'y';
        if (axis === 'x') {
          track.style.transform = 'translateX(calc(' + (-index * 100) + '% + ' + dx + 'px))';
        }
      }, { passive: true });
      function endTouch() {
        if (!dragging) return;
        dragging = false;
        track.style.transition = '';
        var threshold = Math.max(40, viewport.offsetWidth * 0.12);
        if (axis === 'x' && Math.abs(dx) > threshold) go(index + (dx < 0 ? 1 : -1));
        else render();
      }
      viewport.addEventListener('touchend', endTouch);
      viewport.addEventListener('touchcancel', endTouch);
    }

    render();
  }

  function initAll() {
    Array.prototype.forEach.call(document.querySelectorAll('[data-carousel]'), initCarousel);
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', initAll);
  else initAll();
})();