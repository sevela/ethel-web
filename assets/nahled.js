/* ethel.cz preview: chapter demos play once when they scroll into view. Elements marked data-step
   appear in numeric order (data-wait = pause before the step in ms). A step with data-class gets
   that class instead of fading in, a step with data-swap also flips the table to the chart.
   .demo-tabs buttons switch [data-panel] slides of one demo and replay the chosen one.
   The hero tour (.tour) is one such demo whose slides carry their own copy.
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

  // The hero tour moves to the next slide once a demo has played, until the visitor touches it.
  const HOLD = 4500;
  const tour = document.querySelector('.tour');
  // On phones the slides differ in height, so the tour waits for a tap instead of moving the page.
  let auto = motion && !!tour && !matchMedia('(max-width: 850px)').matches;
  const next = () => {
    if (!auto) return;
    const tabs = [...tour.querySelectorAll('.demo-tabs button')];
    const at = tabs.findIndex((tab) => tab.getAttribute('aria-pressed') === 'true');
    tabs[(at + 1) % tabs.length].click();
  };
  if (tour) {
    ['pointerdown', 'keydown'].forEach((type) =>
      tour.addEventListener(type, () => {
        auto = false;
      })
    );
  }

  const play = (scope) => {
    (timers.get(scope) || []).forEach(clearTimeout);
    let at = 350;
    const queue = visibleSteps(scope).map((step) => {
      at += Number(step.dataset.wait || GAP);
      return setTimeout(() => show(step), at);
    });
    if (auto && tour.contains(scope)) queue.push(setTimeout(next, at + HOLD));
    timers.set(scope, queue);
  };

  const BUTTONS = '.demo-tabs button';
  document.querySelectorAll(BUTTONS).forEach((button) => {
    button.addEventListener('click', () => {
      const demo = button.closest('.chapter-demo');
      const name = button.dataset.show;
      // Keep the chosen tab in view without moving the page (the tour switches tabs on its own).
      const tabs = button.closest('.demo-tabs');
      if (tabs.scrollWidth > tabs.clientWidth) tabs.scrollLeft = button.offsetLeft - 16;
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
  demos.forEach((demo) => {
    if (demo !== tour) return observer.observe(demo);
    // The tour is the hero: it plays straight away.
    demo.classList.add('is-in');
    play(demo);
  });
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

/* Interactive Ethel window (#ukazka): the visitor picks a question, then switches the answer between
   table and chart, opens the explanation and the SQL, and tries the exports. Made-up data; the SQL
   uses real Helios Inuvio table and column names. An export only says what would happen. */
(() => {
  const log = document.getElementById('try-log');
  if (!log) return;
  const input = document.getElementById('try-input');
  const send = log.closest('.chat-col').querySelector('.chat-input-send');
  const buttons = [...document.querySelectorAll('button[data-try]')];
  const motion = !matchMedia('(prefers-reduced-motion: reduce)').matches;
  const kc = (n) => n.toLocaleString('cs-CZ') + ' Kč';
  const TYPE_MS = 22;

  const ASKS = [
    {
      q: 'Které faktury jsou víc než 30 dní po splatnosti?',
      status: 'Sbírám data z Heliosu',
      text: 'Celkem <strong>12</strong> faktur za <strong>328 500 Kč</strong>. Největší část připadá na Alfa trade.',
      cols: ['Odběratel', 'Po splatnosti'],
      rows: [
        ['Alfa trade', 184200],
        ['Delta servis', 96500],
        ['Kovo Brno', 28300],
        ['Ostatní', 19500],
      ],
      file: 'faktury-po-splatnosti',
      explain: [
        'Vzala jsem vydané faktury, které mají splatnost starší než 30 dní.',
        'Nechala jsem jen ty, kde úhrady nepokrývají celou částku.',
        'Neuhrazený zbytek jsem sečetla podle odběratele.',
      ],
      sql: `SELECT TabCisOrg.Nazev,
	SUM(TabDokladyZbozi.SumaKcPoZao - TabDokladyZbozi.SumaUhrad) AS PoSplatnosti
FROM TabDokladyZbozi
LEFT OUTER JOIN TabCisOrg ON TabCisOrg.CisloOrg = TabDokladyZbozi.CisloOrg
WHERE TabDokladyZbozi.DruhPohybuZbo = 13
	AND TabDokladyZbozi.Splatnost < DATEADD(DAY, -30, GETDATE())
	AND TabDokladyZbozi.SumaKcPoZao > TabDokladyZbozi.SumaUhrad
GROUP BY TabCisOrg.Nazev
ORDER BY PoSplatnosti DESC`,
    },
    {
      q: 'Jaké byly tržby za posledních šest měsíců?',
      status: 'Sbírám data z Heliosu',
      text: 'Tržby rostou třetí měsíc po sobě, v&nbsp;prosinci jsou zatím <strong>2,84 mil. Kč</strong>.',
      view: 'chart',
      cols: ['Měsíc', 'Tržby bez DPH'],
      rows: [
        ['červenec', 2100000, 'čvc'],
        ['srpen', 1900000, 'srp'],
        ['září', 2300000, 'zář'],
        ['říjen', 2500000, 'říj'],
        ['listopad', 2700000, 'lis'],
        ['prosinec', 2840000, 'pro'],
      ],
      file: 'trzby-po-mesicich',
      explain: [
        'Vzala jsem vydané faktury za posledních šest měsíců podle data případu.',
        'Sečetla jsem jejich částky bez DPH po měsících.',
        'Prosinec ještě neskončil, proto píšu „zatím“.',
      ],
      sql: `SELECT YEAR(TabDokladyZbozi.DatPorizeni) AS Rok,
	MONTH(TabDokladyZbozi.DatPorizeni) AS Mesic,
	SUM(TabDokladyZbozi.SumaKcBezDPH) AS Trzby
FROM TabDokladyZbozi
WHERE TabDokladyZbozi.DruhPohybuZbo = 13
	AND TabDokladyZbozi.DatPorizeni >= DATEADD(MONTH, -5, DATEFROMPARTS(YEAR(GETDATE()), MONTH(GETDATE()), 1))
GROUP BY YEAR(TabDokladyZbozi.DatPorizeni), MONTH(TabDokladyZbozi.DatPorizeni)
ORDER BY Rok, Mesic`,
    },
    {
      q: 'Kterých pět zákazníků letos nakoupilo nejvíc?',
      status: 'Sbírám data z Heliosu',
      text: 'Prvních pět zákazníků dělá letos <strong>9,06 mil. Kč</strong> bez DPH.',
      cols: ['Zákazník', 'Tržby bez DPH'],
      rows: [
        ['Alfa trade', 3120000],
        ['Stavby Morava', 2240000],
        ['Delta servis', 1580000],
        ['Kovo Brno', 1210000],
        ['Technika plus', 910000],
      ],
      file: 'nejvetsi-zakaznici',
      explain: [
        'Vzala jsem vydané faktury s datem případu v letošním roce.',
        'Sečetla jsem částky bez DPH podle zákazníka.',
        'Seřadila jsem je od největšího a nechala prvních pět.',
      ],
      sql: `SELECT TOP 5 TabCisOrg.Nazev,
	SUM(TabDokladyZbozi.SumaKcBezDPH) AS Trzby
FROM TabDokladyZbozi
LEFT OUTER JOIN TabCisOrg ON TabCisOrg.CisloOrg = TabDokladyZbozi.CisloOrg
WHERE TabDokladyZbozi.DruhPohybuZbo = 13
	AND YEAR(TabDokladyZbozi.DatPorizeni) = YEAR(GETDATE())
GROUP BY TabCisOrg.Nazev
ORDER BY Trzby DESC`,
    },
    {
      q: 'Jak stornovat zaúčtovanou fakturu?',
      status: 'Hledám v nápovědě',
      html: '<p>Zaúčtovanou fakturu smazat nejde. Vystavíte k&nbsp;ní opravný doklad:</p><ol class="help-steps"><li>Označte fakturu v&nbsp;přehledu.</li><li>Použijte akci Generovat dobropis. Vznikne storno k&nbsp;celé faktuře.</li><li>Pro storno jen části použijte na záložce Položky akci Převod položek.</li></ol><p class="small">Zdroj: nápověda Heliosu Inuvio</p>',
    },
  ];

  const table = (ask) =>
    `<table><thead><tr><th>${ask.cols[0]}</th><th class="num">${ask.cols[1]}</th></tr></thead><tbody>${ask.rows
      .map(([name, value]) => `<tr><td>${name}</td><td class="num">${kc(value)}</td></tr>`)
      .join('')}</tbody></table>`;

  const chart = (ask) => {
    const top = Math.max(...ask.rows.map((row) => row[1]));
    const figure = document.createElement('figure');
    figure.className = 'bar-chart';
    figure.setAttribute(
      'aria-label',
      ask.cols[1] + ': ' + ask.rows.map(([n, v]) => `${n} ${kc(v)}`).join(', ')
    );
    ask.rows.forEach(([name, value, short], at) => {
      const bar = document.createElement('div');
      if (at === ask.rows.length - 1 && short) bar.className = 'is-now';
      bar.style.setProperty('--v', Math.round((value / top) * 100) + '%');
      bar.innerHTML = `<span>${(value / 1000).toLocaleString('cs-CZ')}</span><i></i><b>${short || name}</b>`;
      figure.append(bar);
    });
    return figure;
  };

  const pressed = (button, on) => button.setAttribute('aria-pressed', String(on));

  const answer = (ask) => {
    const box = document.createElement('div');
    box.className = 'demo-answer is-new';
    if (ask.html) {
      box.innerHTML = ask.html;
      return box;
    }
    box.innerHTML = `<p>${ask.text}</p><div class="try-view"></div>
      <div class="demo-tools"><button type="button" data-view="table">Tabulka</button><button type="button" data-view="chart">Graf</button><span class="tools-gap"></span><button type="button" data-export="xlsx">Excel</button><button type="button" data-export="csv">CSV</button><button type="button" data-export="pdf">PDF</button></div>
      <div class="demo-tools"><button type="button" data-open="explain" aria-pressed="false">? Vysvětlit</button><button type="button" data-open="sql" aria-pressed="false">Zobrazit dotaz</button></div>
      <p class="small try-note" hidden></p>
      <div class="demo-explain" data-part="explain" hidden><strong>Jak jsem k výsledku došla</strong><ol>${ask.explain
        .map((step) => `<li>${step}</li>`)
        .join('')}</ol></div>
      <pre class="answer-code" data-part="sql" hidden><code class="try-log-code"></code></pre>`;
    box.querySelector('code').textContent = ask.sql;
    const view = box.querySelector('.try-view');
    const note = box.querySelector('.try-note');
    const setView = (name) => {
      if (name === 'chart') view.replaceChildren(chart(ask));
      else view.innerHTML = table(ask);
      box.querySelectorAll('[data-view]').forEach((b) => pressed(b, b.dataset.view === name));
    };
    setView(ask.view || 'table');
    box.addEventListener('click', (event) => {
      const button = event.target.closest('button');
      if (!button) return;
      if (button.dataset.view) setView(button.dataset.view);
      if (button.dataset.open) {
        const part = box.querySelector(`[data-part="${button.dataset.open}"]`);
        part.hidden = !part.hidden;
        pressed(button, !part.hidden);
        if (!part.hidden)
          part.scrollIntoView({ block: 'nearest', behavior: motion ? 'smooth' : 'auto' });
      }
      if (button.dataset.export) {
        note.hidden = false;
        note.textContent = `V Ethel by se teď uložil soubor ${ask.file}.${button.dataset.export}. V ukázce se nic nestahuje.`;
      }
    });
    return box;
  };

  let timers = [];
  const later = (fn, ms) => timers.push(setTimeout(fn, ms));
  const bubble = (ask) => {
    const p = document.createElement('p');
    p.className = 'user-message is-new';
    p.textContent = ask.q;
    return p;
  };

  const run = (at, animate) => {
    timers.forEach(clearTimeout);
    timers = [];
    const ask = ASKS[at];
    buttons.forEach((button) => pressed(button, Number(button.dataset.try) === at));
    log.replaceChildren();
    log.scrollTop = 0;
    input.classList.remove('is-typing');
    input.textContent = 'Zadej otázku…';
    if (!animate || !motion) {
      log.append(bubble(ask), answer(ask));
      return;
    }
    let t = 0;
    input.textContent = '';
    input.classList.add('is-typing');
    [...ask.q].forEach((_, k) =>
      later(
        () => {
          input.textContent = ask.q.slice(0, k + 1);
        },
        (t += TYPE_MS)
      )
    );
    later(() => send.classList.add('is-sending'), (t += 300));
    later(
      () => {
        send.classList.remove('is-sending');
        input.classList.remove('is-typing');
        input.textContent = 'Zadej otázku…';
        log.append(bubble(ask));
      },
      (t += 250)
    );
    later(
      () => {
        const status = document.createElement('p');
        status.className = 'status-line is-new';
        status.textContent = ask.status;
        log.append(status);
      },
      (t += 400)
    );
    later(
      () => {
        log.querySelector('.status-line')?.remove();
        log.append(answer(ask));
      },
      (t += 1300)
    );
  };

  buttons.forEach((button) =>
    button.addEventListener('click', () => run(Number(button.dataset.try), true))
  );
  run(0, false);
})();
