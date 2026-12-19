/* ethel.cz: price calculator (pricing model of December 2026). Loaded only on pages with #kalkulacka.
   All prices live in PRICES, monthly, in CZK without VAT. A Standard configuration that would cost
   more than the equivalent Enterprise is charged as Enterprise (the cap). */
(() => {
  const root = document.getElementById('kalkulacka');
  if (!root) return;

  const PRICES = {
    standard: 1490,
    enterprise: 4990,
    user: 250,
    database: 990,
    addon: 990,
    mcp: 2990,
    scenarioSetup: 4990,
    mcpSetup: 9900,
  };
  const INCLUDED_USERS = 5;
  const INCLUDED_DATABASES = 1;
  const ANNUAL_DISCOUNT = 0.15;
  /* While the promotion runs, Enterprise includes Ethel MCP and its setup. */
  const MCP_FREE_IN_ENTERPRISE = true;
  const MONTHS = 12;

  const ITEMS = {
    manazeri: { label: 'Balíček Pro manažery', kind: 'package' },
    vyvojari: { label: 'Balíček Pro vývojáře', kind: 'package' },
    faktury: { label: 'Scénář Vytěžení a uložení faktury', kind: 'scenario' },
    objednavky: { label: 'Scénář Vytěžení a uložení objednávky', kind: 'scenario' },
    mcp: { label: 'Ethel MCP', kind: 'mcp' },
  };
  const PLAN_NAMES = { standard: 'Standard', enterprise: 'Enterprise', mcp: 'Ethel MCP' };

  const section = root.closest('section');
  const users = root.querySelector('#calc-users');
  const dbs = root.querySelector('#calc-dbs');
  const boxes = [...root.querySelectorAll('input[data-item]')];
  const planButtons = [...root.querySelectorAll('[data-plan]')];
  const periodButtons = [...section.querySelectorAll('[data-period]')];
  const out = (name) => root.querySelector(`[data-calc="${name}"]`);
  const fmt = (n) => Math.round(n).toLocaleString('cs-CZ');
  const count = (input, min) => Math.max(min, Math.floor(Number(input.value)) || min);

  const state = { plan: 'standard', period: 'monthly' };

  /* Monthly lines of the chosen configuration, before the cap and the annual discount. */
  function standardLines(picked, extraUsers, extraDbs) {
    const lines = [['Standard', PRICES.standard]];
    if (extraUsers) lines.push([`Uživatelé navíc (${extraUsers})`, extraUsers * PRICES.user]);
    if (extraDbs) lines.push([`Databáze navíc (${extraDbs})`, extraDbs * PRICES.database]);
    picked
      .filter((key) => ITEMS[key].kind !== 'mcp')
      .forEach((key) => lines.push([ITEMS[key].label, PRICES.addon]));
    if (picked.includes('mcp')) lines.push([ITEMS.mcp.label, PRICES.mcp]);
    return lines;
  }

  function enterpriseLines(picked) {
    const lines = [
      ['Enterprise', PRICES.enterprise],
      ['Oba balíčky a všechny scénáře', 0],
    ];
    if (picked.includes('mcp')) lines.push([ITEMS.mcp.label, MCP_FREE_IN_ENTERPRISE ? 0 : PRICES.mcp]);
    return lines;
  }

  const sum = (lines) => lines.reduce((total, [, price]) => total + price, 0);

  function compute() {
    const picked = boxes.filter((box) => box.checked).map((box) => box.dataset.item);
    const extraUsers = count(users, 1) - INCLUDED_USERS > 0 ? count(users, 1) - INCLUDED_USERS : 0;
    const extraDbs = count(dbs, 1) - INCLUDED_DATABASES;
    const scenarios = picked.filter((key) => ITEMS[key].kind === 'scenario').length;
    let plan = state.plan;
    let lines;
    let capped = 0;

    if (plan === 'mcp') {
      lines = [['Ethel MCP', PRICES.mcp]];
      if (extraDbs) lines.push([`Databáze navíc (${extraDbs})`, extraDbs * PRICES.database]);
    } else if (plan === 'enterprise') {
      lines = enterpriseLines(picked);
    } else {
      lines = standardLines(picked, extraUsers, extraDbs);
      const asEnterprise = enterpriseLines(picked);
      if (sum(lines) > sum(asEnterprise)) {
        capped = sum(lines);
        lines = asEnterprise;
        plan = 'enterprise';
      }
    }

    const once = [];
    if (plan !== 'mcp' && scenarios) once.push([`nasazení scénářů (${scenarios})`, scenarios * PRICES.scenarioSetup]);
    const mcpPaid = plan === 'mcp' || (picked.includes('mcp') && !(plan === 'enterprise' && MCP_FREE_IN_ENTERPRISE));
    if (mcpPaid) once.push(['nasazení Ethel MCP', PRICES.mcpSetup]);

    return { plan, lines, capped, once, picked, scenarios };
  }

  function aiNote(result) {
    if (result.plan === 'mcp') return 'Používáte vlastního AI asistenta a jeho licenci.';
    if (result.plan === 'enterprise')
      return 'Enterprise běží na vašem vlastním API klíči. Za AI platíte přímo poskytovateli.';
    return result.scenarios
      ? 'AI pro otázky a balíčky je v ceně. Vytěžování dokladů běží na vašem API klíči.'
      : 'AI je v ceně, za jednotlivé otázky nic navíc neplatíte.';
  }

  function tag(result) {
    if (result.plan === 'enterprise') return 'Neomezeně databází a uživatelů';
    if (result.plan === 'mcp') return `${count(dbs, 1)} ${count(dbs, 1) === 1 ? 'databáze' : 'databází'}`;
    return `${count(dbs, 1)} ${count(dbs, 1) === 1 ? 'databáze' : 'databází'} · ${count(users, 1)} uživatelů`;
  }

  function itemPrice(key) {
    if (state.plan === 'enterprise') {
      if (ITEMS[key].kind === 'mcp') return MCP_FREE_IN_ENTERPRISE ? 'teď v ceně' : `+${fmt(PRICES.mcp)} Kč / měsíc`;
      return 'v ceně';
    }
    return `+${fmt(ITEMS[key].kind === 'mcp' ? PRICES.mcp : PRICES.addon)} Kč / měsíc`;
  }

  function syncControls() {
    const enterprise = state.plan === 'enterprise';
    const onlyMcp = state.plan === 'mcp';
    users.disabled = enterprise || onlyMcp;
    dbs.disabled = enterprise;
    boxes.forEach((box) => {
      const kind = ITEMS[box.dataset.item].kind;
      const label = box.closest('.addon');
      /* Enterprise includes both packages; "Jen Ethel MCP" has nothing to add. */
      const locked = (enterprise && kind === 'package') || onlyMcp;
      if (enterprise && kind === 'package') box.checked = true;
      if (onlyMcp) box.checked = kind === 'mcp';
      box.disabled = locked;
      label.hidden = onlyMcp && kind !== 'mcp';
      const price = root.querySelector(`[data-item-price="${box.dataset.item}"]`);
      if (price) price.textContent = itemPrice(box.dataset.item);
    });
    root.querySelectorAll('.calc-group').forEach((heading) => {
      heading.hidden = onlyMcp;
    });
    planButtons.forEach((b) => b.setAttribute('aria-pressed', String(b.dataset.plan === state.plan)));
  }

  function summaryText(result, monthly) {
    const parts = result.lines.map(([label]) => label);
    const head = `Mám zájem o tuhle sestavu: ${parts.join(', ')}.`;
    const size = result.plan === 'standard' ? ` Uživatelů ${count(users, 1)}, databází ${count(dbs, 1)}.` : '';
    const period = state.period === 'annual' ? 'roční platba' : 'měsíční platba';
    return `${head}${size} Cena z kalkulačky: ${fmt(monthly)} Kč měsíčně bez DPH, ${period}.\n\n`;
  }

  let lastSummary = '';

  function render() {
    syncControls();
    const result = compute();
    const total = sum(result.lines);
    const annual = state.period === 'annual';
    const monthly = annual ? total * (1 - ANNUAL_DISCOUNT) : total;

    out('plan').textContent = PLAN_NAMES[result.plan];
    out('tag').textContent = tag(result);
    out('total').textContent = fmt(monthly);
    out('note').textContent = annual
      ? `Při roční platbě, ${fmt(monthly * MONTHS)} Kč jednou ročně`
      : 'Při měsíční platbě';

    const cap = out('cap');
    cap.hidden = !result.capped;
    cap.textContent = result.capped
      ? `Na Standardu by tahle sestava stála ${fmt(result.capped)} Kč měsíčně. Platíte cenu Enterprise a dostáváte ho celý.`
      : '';

    out('lines').innerHTML = result.lines
      .map(([label, price]) => `<div><dt>${label}</dt><dd>${price ? `${fmt(price)} Kč` : 'v ceně'}</dd></div>`)
      .join('');

    out('once').textContent = result.once.length
      ? `Jednorázově: ${result.once.map(([label, price]) => `${label} ${fmt(price)} Kč`).join(', ')}.`
      : '';
    out('once').hidden = !result.once.length;
    out('ai').textContent = aiNote(result);
    lastSummary = summaryText(result, monthly);
    root.dataset.plan = result.plan;
  }

  planButtons.forEach((b) =>
    b.addEventListener('click', () => {
      /* Leaving Enterprise or "Jen MCP" clears what those plans ticked by themselves. */
      if (state.plan !== 'standard') boxes.forEach((box) => (box.checked = false));
      state.plan = b.dataset.plan;
      render();
    }),
  );
  periodButtons.forEach((b) =>
    b.addEventListener('click', () => {
      state.period = b.dataset.period;
      periodButtons.forEach((x) => x.setAttribute('aria-pressed', String(x === b)));
      render();
    }),
  );
  [users, dbs].forEach((input) => input.addEventListener('input', render));
  boxes.forEach((box) => box.addEventListener('change', render));

  /* The offer goes through the contact form: the configuration is written into the message,
     unless the visitor has already typed their own text there. */
  root.querySelector('[data-calc-send]')?.addEventListener('click', () => {
    const message = document.getElementById('contact-message');
    const topic = document.getElementById('contact-topic');
    if (message && (!message.value.trim() || message.dataset.fromCalc === message.value)) {
      message.value = lastSummary;
      message.dataset.fromCalc = lastSummary;
    }
    if (topic) topic.value = PLAN_NAMES[root.dataset.plan] || '';
  });

  /* Preset from a product page: ?tarif=enterprise|mcp and ?pridat=faktury,manazeri,… */
  const params = new URLSearchParams(location.search);
  if (PLAN_NAMES[params.get('tarif')]) state.plan = params.get('tarif');
  (params.get('pridat') || '').split(',').forEach((key) => {
    const box = boxes.find((b) => b.dataset.item === key);
    if (box) box.checked = true;
  });

  render();
})();
