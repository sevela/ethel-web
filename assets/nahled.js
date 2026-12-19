/* ethel.cz preview: chapter demos fade in when they scroll into view. Without this script, or with
   reduced motion, the demos are simply visible. */
(() => {
  const demos = [...document.querySelectorAll('.chapter-demo')];
  if (!demos.length || !('IntersectionObserver' in window)) return;
  if (matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  document.documentElement.classList.add('reveal-ready');
  const observer = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (!entry.isIntersecting) return;
        entry.target.classList.add('is-in');
        observer.unobserve(entry.target);
      });
    },
    { threshold: 0.15 },
  );
  demos.forEach((demo) => observer.observe(demo));
})();
