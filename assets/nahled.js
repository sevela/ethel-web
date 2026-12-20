/* ethel.cz preview: chapter demos play once when they scroll into view. Elements marked data-step
   appear in numeric order (data-wait = pause before the step in ms). A step with data-class gets
   that class instead of fading in, a step with data-swap also flips the table to the chart.
   .demo-tabs buttons switch [data-panel] slides of one demo and replay the chosen one.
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
      .filter((step) => !step.closest('.is-off'))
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

  const BUTTONS = '.demo-tabs button';
  document.querySelectorAll(BUTTONS).forEach((button) => {
    button.addEventListener('click', () => {
      const demo = button.closest('.chapter-demo');
      const name = button.dataset.show;
      if (button.closest('.demo-tabs').scrollWidth > button.closest('.demo-tabs').clientWidth) {
        button.scrollIntoView({ block: 'nearest', inline: 'nearest' });
      }
      demo
        .querySelectorAll(BUTTONS)
        .forEach((other) =>
          other.setAttribute('aria-pressed', String(other.dataset.show === name))
        );
      demo.querySelectorAll('[data-panel]').forEach((panel) => {
        const off = panel.dataset.panel !== name;
        if (!off && !panel.classList.contains('is-off')) return;
        panel.classList.toggle('is-off', off);
        panel.setAttribute('aria-hidden', String(off));
        if (off || !motion) return;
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

/* "Přidat do konfigurátoru": ticks the matching items in the price calculator (assets/cenik.js listens
   to their change events) and flies a chip to the Konfigurátor link in the header, like adding to a cart. */
(() => {
  const adders = [...document.querySelectorAll('.chapter-add')];
  const count = document.querySelector('[data-config-count]');
  if (!adders.length || !count) return;
  const menu = document.querySelector('.menu-toggle');
  const boxes = [...document.querySelectorAll('#cena input[data-item]')];
  const boxesOf = (button) =>
    button.dataset.add.split(',').map((key) => boxes.find((box) => box.dataset.item === key));
  const motion = !matchMedia('(prefers-reduced-motion: reduce)').matches;

  const sync = () => {
    const chosen = boxes.filter((box) => box.checked).length;
    count.textContent = chosen;
    count.hidden = !chosen;
    if (menu) menu.dataset.count = chosen || '';
    adders.forEach((button) => {
      const added = boxesOf(button).every((box) => box && box.checked);
      button.setAttribute('aria-pressed', String(added));
      button.textContent = added ? 'V konfigurátoru ✓' : 'Přidat do konfigurátoru';
    });
  };

  const bump = (target) => {
    target.classList.remove('is-bump');
    void target.offsetWidth;
    target.classList.add('is-bump');
  };

  const fly = (button) => {
    // The header link is hidden behind the menu button on phones.
    const link = count.parentElement;
    const target = link.getClientRects().length ? link : menu;
    if (!motion || !target || !button.animate) return;
    const chip = document.createElement('span');
    chip.className = 'config-fly';
    chip.textContent = '+ ' + button.dataset.label;
    const from = button.getBoundingClientRect();
    chip.style.left = from.left + 'px';
    chip.style.top = from.top + 'px';
    document.body.append(chip);
    const box = chip.getBoundingClientRect();
    const to = target.getBoundingClientRect();
    const dx = to.left + to.width / 2 - (box.left + box.width / 2);
    const dy = to.top + to.height / 2 - (box.top + box.height / 2);
    chip.animate(
      [
        { transform: 'translate(0, 0) scale(1)', opacity: 1 },
        {
          transform: `translate(${dx * 0.55}px, ${dy * 0.95}px) scale(0.75)`,
          opacity: 1,
          offset: 0.6,
        },
        { transform: `translate(${dx}px, ${dy}px) scale(0.3)`, opacity: 0.2 },
      ],
      { duration: 750, easing: 'cubic-bezier(0.45, 0, 0.2, 1)' }
    ).onfinish = () => {
      chip.remove();
      bump(target === menu ? menu : count);
    };
  };

  adders.forEach((button) => {
    button.addEventListener('click', () => {
      const add = button.getAttribute('aria-pressed') !== 'true';
      boxesOf(button).forEach((box) => {
        if (!box || box.disabled || box.checked === add) return;
        box.checked = add;
        box.dispatchEvent(new Event('change', { bubbles: true }));
      });
      if (add) fly(button);
    });
  });
  boxes.forEach((box) => box.addEventListener('change', sync));
  sync();
})();
