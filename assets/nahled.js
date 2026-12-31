/* ethel.cz preview: chapter demos play once when they scroll into view. Elements marked data-step
   appear in numeric order (data-wait = pause before the step in ms). A step with data-class gets
   that class instead of fading in, a step with data-swap also flips the table to the chart.
   .demo-tabs buttons switch [data-panel] slides of one demo and replay the chosen one.
   Without motion (no IntersectionObserver, or reduced motion) every demo shows its final state. */
(() => {
  const demos = [...document.querySelectorAll('.chapter-demo')];
  if (!demos.length) return;
  // Bar heights come from data-v, pages carry no inline styles.
  demos.forEach((demo) =>
    demo
      .querySelectorAll('[data-v]')
      .forEach((bar) => bar.style.setProperty('--v', bar.dataset.v + '%'))
  );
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
    const queue = visibleSteps(scope).map((step) => {
      at += Number(step.dataset.wait || GAP);
      return setTimeout(() => show(step), at);
    });
    timers.set(scope, queue);
  };

  const BUTTONS = '.chapter-demo .demo-tabs button';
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

/* Hero tour (#ukazka): tabs switch the area (its heading and its own set of questions), every question
   is answered in the one Ethel window. Data answers switch between table and chart, open the
   explanation and the SQL and try the exports; document answers wait for Potvrdit. Made-up data; the
   SQL uses real Helios Inuvio table and column names. Nothing is downloaded or written, the window
   only says what would happen. Until the visitor touches the tour it moves on by itself (not on phones,
   where the areas differ in height). */
(() => {
  const tour = document.querySelector('.tour');
  const log = document.getElementById('try-log');
  if (!tour || !log) return;
  const win = tour.querySelector('.try-window');
  const title = win.querySelector('.window-title');
  const input = document.getElementById('try-input');
  const send = win.querySelector('.chat-input-send');
  const tabs = [...tour.querySelectorAll('.demo-tabs button')];
  const asks = [...tour.querySelectorAll('button[data-ask]')];
  const motion = !matchMedia('(prefers-reduced-motion: reduce)').matches;
  let auto = motion && !matchMedia('(max-width: 850px)').matches;
  const kc = (n) => n.toLocaleString('cs-CZ') + ' Kč';
  const TYPE_MS = 20;
  const HOLD = 5500;

  const card = (rows) =>
    `<div class="check-card"><dl>${rows
      .map(
        ([name, value, origin, plain]) =>
          `<div><dt>${name}</dt><dd>${value}</dd><dd class="origin${plain ? ' origin-default' : ''}">${origin}</dd></div>`
      )
      .join('')}</dl></div>`;
  const confirmable = (rows) =>
    card(rows).replace(
      '</dl>',
      '</dl><div class="check-card-actions"><button type="button" class="check-confirm" data-done="yes">Potvrdit</button><button type="button" data-done="no">Zrušit</button></div>'
    );

  const ANSWERS = {
    pohledavky: {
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
\tSUM(TabDokladyZbozi.SumaKcPoZao - TabDokladyZbozi.SumaUhrad) AS PoSplatnosti
FROM TabDokladyZbozi
LEFT OUTER JOIN TabCisOrg ON TabCisOrg.CisloOrg = TabDokladyZbozi.CisloOrg
WHERE TabDokladyZbozi.DruhPohybuZbo = 13
\tAND TabDokladyZbozi.Splatnost < DATEADD(DAY, -30, GETDATE())
\tAND TabDokladyZbozi.SumaKcPoZao > TabDokladyZbozi.SumaUhrad
GROUP BY TabCisOrg.Nazev
ORDER BY PoSplatnosti DESC`,
    },
    trzby: {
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
\tMONTH(TabDokladyZbozi.DatPorizeni) AS Mesic,
\tSUM(TabDokladyZbozi.SumaKcBezDPH) AS Trzby
FROM TabDokladyZbozi
WHERE TabDokladyZbozi.DruhPohybuZbo = 13
\tAND TabDokladyZbozi.DatPorizeni >= DATEADD(MONTH, -5, DATEFROMPARTS(YEAR(GETDATE()), MONTH(GETDATE()), 1))
GROUP BY YEAR(TabDokladyZbozi.DatPorizeni), MONTH(TabDokladyZbozi.DatPorizeni)
ORDER BY Rok, Mesic`,
    },
    zakaznici: {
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
\tSUM(TabDokladyZbozi.SumaKcBezDPH) AS Trzby
FROM TabDokladyZbozi
LEFT OUTER JOIN TabCisOrg ON TabCisOrg.CisloOrg = TabDokladyZbozi.CisloOrg
WHERE TabDokladyZbozi.DruhPohybuZbo = 13
\tAND YEAR(TabDokladyZbozi.DatPorizeni) = YEAR(GETDATE())
GROUP BY TabCisOrg.Nazev
ORDER BY Trzby DESC`,
    },
    marze: {
      status: 'Čtu definici sloupce',
      html: '<p>Marže % je uživatelský sloupec vaší firmy. Z&nbsp;položek faktury sečte prodejní a&nbsp;nákladové ceny a&nbsp;spočítá, kolik procent z&nbsp;prodeje zůstane:</p><pre class="answer-code"><code>(prodej − náklad) ÷ prodej × 100</code></pre><p>Když faktura nemá položky s&nbsp;nákladovou cenou, sloupec zůstane prázdný. Proto u&nbsp;služeb uvidíte prázdné místo, ne nulu.</p>',
    },
    storno: {
      status: 'Hledám v nápovědě',
      html: '<p>Zaúčtovanou fakturu smazat nejde. Vystavíte k&nbsp;ní opravný doklad:</p><ol class="help-steps"><li>Označte fakturu v&nbsp;přehledu.</li><li>Použijte akci Generovat dobropis. Vznikne storno k&nbsp;celé faktuře.</li><li>Pro storno jen části použijte na záložce Položky akci Převod položek.</li></ol><p class="small">Zdroj: nápověda Heliosu Inuvio</p>',
    },
    hlaska: {
      attach: 'chyba.png',
      status: 'Čtu snímek a hledám v nápovědě',
      html: '<p>Na snímku je hláška <strong>„Doklad nelze uložit, období je uzavřeno“</strong>. Doklad má datum v&nbsp;období, které je v&nbsp;účetnictví uzavřené.</p><ol class="help-steps"><li>Zkontrolujte datum dokladu, jestli nepatří do jiného období.</li><li>Pokud je datum správně, požádejte o&nbsp;otevření období uživatele, který k&nbsp;tomu má oprávnění.</li></ol>',
    },
    faktura: {
      attach: 'faktura-2026-1187.pdf',
      status: 'Čtu doklad a kontroluji duplicitu',
      html:
        '<p>Z&nbsp;PDF jsem vyčetla tyto údaje. Zkontrolujte je, zapíšu až po potvrzení.</p>' +
        confirmable([
          ['Dodavatel', 'Alfa trade s.r.o.', 'PDF'],
          ['Číslo dokladu', '2026-1187', 'PDF'],
          ['Splatnost', '2. 1. 2027', 'PDF'],
          ['Částka', '48 279 Kč, 3 řádky', 'PDF'],
          ['Duplicita', 'V&nbsp;Heliosu zatím není', 'kontrola', true],
        ]),
      done: 'Zapsáno. Přijatou fakturu 2026-1187 od Alfa trade najdete v&nbsp;Heliosu.',
    },
    objednavka: {
      attach: 'objednavka-OBJ-4471.pdf',
      status: 'Čtu doklad a páruji položky',
      html:
        '<p>Z&nbsp;PDF jsem vyčetla tyto údaje. Zkontrolujte je, zapíšu až po potvrzení.</p>' +
        confirmable([
          ['Odběratel', 'Delta servis s.r.o.', 'PDF'],
          ['Číslo objednávky', 'OBJ-4471', 'PDF'],
          ['Termín dodání', '15. 1. 2027', 'PDF'],
          ['Položky', '3 řádky spárované s&nbsp;kartami zboží', 'spárováno', true],
        ]),
      done: 'Zapsáno. Objednávku OBJ-4471 od Delta servis najdete v&nbsp;Heliosu.',
    },
    aktivita: {
      status: 'Připravuji zápis',
      html:
        '<p>Tohle zapíšu k&nbsp;organizaci Alfa trade. Zkontrolujte to, zapíšu až po potvrzení.</p>' +
        confirmable([
          ['Organizace', 'Alfa trade s.r.o.', 'z&nbsp;otázky'],
          ['Typ aktivity', 'Telefonát', 'z&nbsp;otázky'],
          ['Předmět', 'Faktury po splatnosti', 'z&nbsp;otázky'],
          ['Datum', 'dnes', 'doplněno', true],
        ]),
      done: 'Zapsáno. Telefonát najdete v&nbsp;aktivitách organizace Alfa trade.',
    },
    stav: {
      status: 'Hledám objednávku',
      html:
        '<p>Objednávku jsem našla. Zkontrolujte změnu, zapíšu až po potvrzení.</p>' +
        confirmable([
          ['Objednávka', 'OBJ-4471, Delta servis s.r.o.', 'Helios', true],
          ['Stav teď', 'Přijato', 'Helios', true],
          ['Nový stav', 'Potvrzeno', 'z&nbsp;otázky'],
        ]),
      done: 'Zapsáno. Objednávka OBJ-4471 je ve stavu Potvrzeno.',
    },
    nastenka: {
      status: 'Načítám nástěnku',
      html: '<p>Na nástěnce máte tři dlaždice. Čísla jsou aktuální k&nbsp;dnešnímu ránu.</p><div class="demo-board"><div class="demo-tile"><small>Tržby tento měsíc</small><b>2,84 mil. Kč</b><em>+5 % proti listopadu</em></div><div class="demo-tile"><small>Pohledávky po splatnosti</small><b>328 500 Kč</b><em>12 faktur</em></div><div class="demo-tile demo-tile-wide"><small>Tržby po měsících</small><figure class="bar-chart" aria-label="Tržby po měsících, červenec až prosinec."><div data-v="74"><i></i><b>čvc</b></div><div data-v="67"><i></i><b>srp</b></div><div data-v="81"><i></i><b>zář</b></div><div data-v="88"><i></i><b>říj</b></div><div data-v="95"><i></i><b>lis</b></div><div class="is-now" data-v="100"><i></i><b>pro</b></div></figure></div></div>',
    },
    prehled: {
      status: 'Nastavuji pravidelný přehled',
      html: '<p>Hotovo. Takhle bude přehled vypadat:</p><div class="demo-paper demo-mail"><h3>Týdenní přehled tržeb <span>pondělí 7:00</span></h3><dl><div><dt>Tržby za týden</dt><dd>684 000 Kč</dd></div><div><dt>Nové objednávky</dt><dd>37</dd></div><div><dt>Pohledávky po splatnosti</dt><dd>328 500 Kč</dd></div></dl></div><p class="demo-schedule">Každé pondělí v&nbsp;7:00 odchází týdenní přehled tržeb e-mailem.</p>',
    },
    procedura: {
      status: 'Čtu definici procedury',
      html: '<p>Procedura <strong>hpx_PrepocetMarzi</strong> přepočítá marže za zvolený rok. Zpomaluje ji podmínka na třetím řádku:</p><pre class="answer-code"><code>SELECT ID, Prodej, Naklad\nFROM Tabx_Marze\nWHERE YEAR(Datum) = @Rok</code></pre><p>Funkce nad sloupcem brání použití indexu. Stejný výsledek dá rozsah datumů od 1.&nbsp;1. do 31.&nbsp;12.</p>',
    },
    sloupec: {
      status: 'Čtu definici přehledu',
      html: '<p>Přidejte do přehledu uživatelský sloupec s&nbsp;tímto výrazem:</p><pre class="answer-code"><code>DATEDIFF(DAY, TabDokladyZbozi.Splatnost, GETDATE())</code></pre><p>U&nbsp;faktur před splatností vyjde záporné číslo. Jestli je chcete skrýt, upravím výraz tak, aby vracel nulu.</p>',
    },
    formular: {
      status: 'Čtu tiskový formulář',
      html:
        '<p>Do tiskového formuláře <strong>Faktura vydaná</strong> jsem pod součet přidala dva řádky:</p>' +
        card([
          ['Celkem k&nbsp;úhradě', '48 279 Kč', 'původní', true],
          ['IBAN', 'z&nbsp;bankovního spojení vaší firmy', 'nové'],
          ['QR platba', 'kód s&nbsp;částkou a&nbsp;variabilním symbolem', 'nové'],
        ]) +
        '<p>Upravený formulář si stáhnete a&nbsp;naimportujete do Heliosu. Původní zůstává beze změny.</p>',
    },
    podklady: {
      status: 'Ptám se Heliosu přes Ethel MCP',
      html: '<span class="demo-attach">Ethel MCP · Helios Inuvio</span><p>Alfa trade má <strong>184 200 Kč</strong> po splatnosti ve třech fakturách. Poslední objednávku zadali 3.&nbsp;12. a&nbsp;čeká na expedici. Kontaktní osobou je vedoucí nákupu.</p>',
    },
    pripojeni: {
      status: 'Hledám v dokumentaci',
      html: '<p>Do nastavení svého klienta přidáte tento zápis:</p><pre class="answer-code"><code>{\n  "mcpServers": {\n    "ethel": {\n      "url": "https://vase-adresa/mcp",\n      "headers": {\n        "Authorization": "Bearer VAS_KLIC"\n      }\n    }\n  }\n}</code></pre><p class="demo-source">Stejný zápis čte Cursor a&nbsp;většina klientů MCP.</p>',
    },
  };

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
  const reply = (html) => {
    const box = document.createElement('div');
    box.className = 'demo-answer is-new';
    box.innerHTML = html;
    box
      .querySelectorAll('[data-v]')
      .forEach((bar) => bar.style.setProperty('--v', bar.dataset.v + '%'));
    return box;
  };
  const showLast = () => {
    log.scrollTop = log.scrollHeight;
  };

  const answer = (ask) => {
    if (ask.html) {
      const box = reply(ask.html);
      box.addEventListener('click', (event) => {
        const button = event.target.closest('button[data-done]');
        if (!button) return;
        box.querySelectorAll('button[data-done]').forEach((other) => {
          other.disabled = true;
        });
        const result = button.dataset.done === 'yes' ? ask.done : 'Nic jsem nezapsala.';
        log.append(
          reply(`<p>${result}</p><p class="small">V&nbsp;ukázce se do Heliosu nic nezapisuje.</p>`)
        );
        showLast();
      });
      return box;
    }
    const box = reply(`<p>${ask.text}</p><div class="try-view"></div>
      <div class="demo-tools"><button type="button" data-view="table">Tabulka</button><button type="button" data-view="chart">Graf</button><span class="tools-gap"></span><button type="button" data-export="xlsx">Excel</button><button type="button" data-export="csv">CSV</button><button type="button" data-export="pdf">PDF</button></div>
      <div class="demo-tools"><button type="button" data-open="explain" aria-pressed="false">? Vysvětlit</button><button type="button" data-open="sql" aria-pressed="false">Zobrazit dotaz</button></div>
      <p class="small try-note" hidden></p>
      <div class="demo-explain" data-part="explain" hidden><strong>Jak jsem k výsledku došla</strong><ol>${ask.explain
        .map((step) => `<li>${step}</li>`)
        .join('')}</ol></div>
      <pre class="answer-code" data-part="sql" hidden><code class="try-log-code"></code></pre>`);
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
        if (!part.hidden) showLast();
      }
      if (button.dataset.export) {
        note.hidden = false;
        note.textContent = `V Ethel by se teď uložil soubor ${ask.file}.${button.dataset.export}. V ukázce se nic nestahuje.`;
      }
    });
    return box;
  };

  const bubble = (button, ask) => {
    const p = document.createElement('p');
    p.className = 'user-message is-new';
    if (ask.attach) {
      const chip = document.createElement('span');
      chip.className = 'demo-attach';
      chip.textContent = 'Příloha · ' + ask.attach;
      p.append(chip, document.createElement('br'));
    }
    p.append(button.lastChild.textContent);
    return p;
  };

  let timers = [];
  const later = (fn, ms) => timers.push(setTimeout(fn, ms));
  const areaOf = (button) => button.closest('[data-area]').dataset.area;

  const run = (button, animate) => {
    timers.forEach(clearTimeout);
    timers = [];
    const ask = ANSWERS[button.dataset.ask];
    const question = button.lastChild.textContent;
    asks.forEach((other) => pressed(other, other === button));
    log.replaceChildren();
    input.classList.remove('is-typing');
    input.textContent = 'Zadej otázku…';
    const finish = () => {
      log.querySelector('.status-line')?.remove();
      log.append(answer(ask));
      if (auto) later(next, HOLD);
    };
    if (!animate || !motion) {
      log.append(bubble(button, ask));
      finish();
      return;
    }
    let t = 0;
    input.textContent = '';
    input.classList.add('is-typing');
    [...question].forEach((_, k) => {
      t += TYPE_MS;
      later(() => {
        input.textContent = question.slice(0, k + 1);
      }, t);
    });
    t += 300;
    later(() => send.classList.add('is-sending'), t);
    t += 250;
    later(() => {
      send.classList.remove('is-sending');
      input.classList.remove('is-typing');
      input.textContent = 'Zadej otázku…';
      log.append(bubble(button, ask));
    }, t);
    t += 400;
    later(() => {
      const status = document.createElement('p');
      status.className = 'status-line is-new';
      status.textContent = ask.status;
      log.append(status);
    }, t);
    t += 1300;
    later(finish, t);
  };

  const open = (area, animate) => {
    tabs.forEach((tab) => pressed(tab, tab.dataset.area === area));
    tour.querySelectorAll('.tour-head, .ask-list').forEach((part) => {
      const off = part.dataset.area !== area;
      part.classList.toggle('is-off', off);
      part.setAttribute('aria-hidden', String(off));
    });
    // Ethel MCP is asked from the customer's own assistant, not from the Ethel window.
    const foreign = area === 'mcp';
    win.classList.toggle('is-foreign', foreign);
    title.hidden = !foreign;
    const strip = tabs[0].parentElement;
    const tab = tabs.find((item) => item.dataset.area === area);
    if (strip.scrollWidth > strip.clientWidth) strip.scrollLeft = tab.offsetLeft - 16;
    const first = asks.find((button) => areaOf(button) === area);
    run(first, animate);
  };

  function next() {
    if (!auto) return;
    const at = tabs.findIndex((tab) => tab.getAttribute('aria-pressed') === 'true');
    open(tabs[(at + 1) % tabs.length].dataset.area, true);
  }

  ['pointerdown', 'keydown'].forEach((type) =>
    tour.addEventListener(type, () => {
      auto = false;
    })
  );
  tabs.forEach((tab) => tab.addEventListener('click', () => open(tab.dataset.area, true)));
  asks.forEach((button) => button.addEventListener('click', () => run(button, true)));
  open(tabs[0].dataset.area, false);
})();
