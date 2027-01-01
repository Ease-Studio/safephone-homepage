// Homepage hero carousel. Without JavaScript the track can still be swiped.
document.querySelectorAll('.carousel').forEach(function (root) {
  var track = root.querySelector('.carousel__track');
  var slides = track.children;
  var dotsBox = root.querySelector('.carousel__dots');
  var reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var current = 0, hovering = false, visible = true, stopped = reduced;

  function go(i) {
    i = (i + slides.length) % slides.length;
    track.scrollTo({ left: i * track.clientWidth, behavior: reduced ? 'auto' : 'smooth' });
  }
  function mark(i) {
    current = i;
    Array.prototype.forEach.call(dotsBox.children, function (dot, n) {
      dot.setAttribute('aria-current', n === i ? 'true' : 'false');
    });
  }
  function stop() { stopped = true; }

  Array.prototype.forEach.call(slides, function (slide, i) {
    var dot = document.createElement('button');
    dot.type = 'button';
    dot.setAttribute('aria-label', (i + 1) + '/' + slides.length + ': ' + slide.querySelector('figcaption').textContent);
    dot.addEventListener('click', function () { stop(); go(i); });
    dotsBox.appendChild(dot);
  });
  root.querySelectorAll('.carousel__btn').forEach(function (btn) {
    btn.hidden = false;
    btn.addEventListener('click', function () { stop(); go(current + Number(btn.dataset.step)); });
  });

  track.addEventListener('scroll', function () {
    var i = Math.round(track.scrollLeft / track.clientWidth);
    if (i !== current) mark(i);
  }, { passive: true });
  window.addEventListener('resize', function () {
    track.scrollTo({ left: current * track.clientWidth, behavior: 'auto' });
  });

  // Auto-advance; pauses on hover or off screen, ends once the visitor takes over.
  ['pointerdown', 'wheel', 'keydown', 'focusin'].forEach(function (e) {
    root.addEventListener(e, stop, { passive: true });
  });
  root.addEventListener('mouseenter', function () { hovering = true; });
  root.addEventListener('mouseleave', function () { hovering = false; });
  if ('IntersectionObserver' in window) {
    new IntersectionObserver(function (entries) { visible = entries[0].isIntersecting; }, { threshold: 0.4 }).observe(root);
  }
  setInterval(function () {
    if (!stopped && !hovering && visible && !document.hidden) go(current + 1);
  }, 4500);

  mark(0);
});
