/* ethel.cz preview: chapter demos play once when they scroll into view. Elements marked data-step
   appear in numeric order (data-wait = pause before the step in ms). A step with data-class gets
   that class instead of fading in, a step with data-swap also flips the table to the chart.
   .demo-switch buttons swap [data-panel] variants of one demo and replay the chosen one.
   Without motion (no IntersectionObserver, or reduced motion) every demo shows its final state. */
(() => {
  const demos = [...document.querySelectorAll('.chapter-demo')];
  if (!demos.length) return;
  const motion =
    'IntersectionObserver' in window && !matchMedia('(prefers-reduced-motion: reduce)').matches;

  const GAP = 380;
  const timers = new WeakMap();
  const allSteps = (scope) => [...scope.querySelectorAll('[data-step]')];
  const visibleSteps = (scope) =>
    allSteps(scope)
      .filter((step) => !step.closest('[hidden]'))
      .sort((a, b) => a.dataset.step - b.dataset.step);
  const swapOf = (step) => step.closest('.demo-answer').querySelector('.demo-swap');

  const rewind = (step) => {
    step.classList.remove('is-shown');
    if (step.dataset.class) step.classList.remove(step.dataset.class);
    if ('swap' in step.dataset) {
      swapOf(step).classList.add('is-table');
      step.parentElement.firstElementChild.classList.add('is-on');
    }
  };

  const show = (step) => {
    step.classList.add(step.dataset.class || 'is-shown');
    if ('swap' in step.dataset) {
      swapOf(step).classList.remove('is-table');
      step.parentElement.firstElementChild.classList.remove('is-on');
    }
  };

  const play = (scope) => {
    (timers.get(scope) || []).forEach(clearTimeout);
    let at = 350;
    timers.set(
      scope,
      visibleSteps(scope).map((step) => {
        at += Number(step.dataset.wait || GAP);
        return setTimeout(() => show(step), at);
      })
    );
  };

  document.querySelectorAll('.demo-switch button').forEach((button) => {
    button.addEventListener('click', () => {
      const demo = button.closest('.chapter-demo');
      demo
        .querySelectorAll('.demo-switch button')
        .forEach((other) => other.setAttribute('aria-pressed', String(other === button)));
      demo.querySelectorAll('[data-panel]').forEach((panel) => {
        panel.hidden = panel.dataset.panel !== button.dataset.show;
        if (panel.hidden || !motion) return;
        allSteps(panel).forEach(rewind);
        play(panel);
      });
    });
  });

  if (!motion) return;
  demos.forEach((demo) => allSteps(demo).forEach(rewind));
  document.documentElement.classList.add('reveal-ready');

  const observer = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        // Start once half of the demo is visible, or it fills half of the screen (tall demos on phones).
        const fills = entry.intersectionRect.height >= innerHeight * 0.5;
        if (entry.intersectionRatio < 0.5 && !fills) return;
        observer.unobserve(entry.target);
        entry.target.classList.add('is-in');
        play(entry.target);
      });
    },
    { threshold: [0.25, 0.5, 0.75] }
  );
  demos.forEach((demo) => observer.observe(demo));
})();
