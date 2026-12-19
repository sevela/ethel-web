/* ethel.cz preview: chapter demos play once when they scroll into view. Elements marked data-step
   appear in numeric order (data-wait = pause before the step in ms). A step with data-class gets
   that class instead of fading in, a step with data-swap also flips the table to the chart.
   Without this script, or with reduced motion, every demo shows its final state. */
(() => {
  const demos = [...document.querySelectorAll('.chapter-demo')];
  if (!demos.length || !('IntersectionObserver' in window)) return;
  if (matchMedia('(prefers-reduced-motion: reduce)').matches) return;

  const GAP = 380;
  const stepsOf = (demo) => [...demo.querySelectorAll('[data-step]')].sort((a, b) => a.dataset.step - b.dataset.step);
  const swapOf = (step) => step.closest('.demo-answer').querySelector('.demo-swap');

  // Rewind every demo to its starting state.
  demos.forEach((demo) => {
    stepsOf(demo).forEach((step) => {
      if (step.dataset.class) step.classList.remove(step.dataset.class);
      if ('swap' in step.dataset) {
        swapOf(step).classList.add('is-table');
        step.parentElement.firstElementChild.classList.add('is-on');
      }
    });
  });
  document.documentElement.classList.add('reveal-ready');

  const show = (step) => {
    step.classList.add(step.dataset.class || 'is-shown');
    if ('swap' in step.dataset) {
      swapOf(step).classList.remove('is-table');
      step.parentElement.firstElementChild.classList.remove('is-on');
    }
  };

  const play = (demo) => {
    demo.classList.add('is-in');
    let at = 350;
    stepsOf(demo).forEach((step) => {
      at += Number(step.dataset.wait || GAP);
      setTimeout(() => show(step), at);
    });
  };

  const observer = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        // Start once half of the demo is visible, or it fills half of the screen (tall demos on phones).
        const fills = entry.intersectionRect.height >= innerHeight * 0.5;
        if (entry.intersectionRatio < 0.5 && !fills) return;
        observer.unobserve(entry.target);
        play(entry.target);
      });
    },
    { threshold: [0.25, 0.5, 0.75] },
  );
  demos.forEach((demo) => observer.observe(demo));
})();
