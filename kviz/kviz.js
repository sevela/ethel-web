{
const Q=[
{q:'Do kterého systému Ethel patří?',a:['Helios Inuvio','SAP Business One','Pohoda','Money S5'],c:0,e:'Ethel je AI asistentka pro ERP Helios Inuvio. Spouští se přímo z Heliosu a odpovídá z jeho databáze.'},
{q:'Jak se Ethel ptáš?',a:['Napíšeš SQL dotaz','Vyplníš formulář se čtyřiceti políčky','Vlastními slovy, česky','Pošleš fax'],c:2,e:'Stačí napsat otázku jako kolegovi. SQL za tebe napíše Ethel.'},
{q:'Pro koho je Ethel hlavně?',a:['Pro programátory','Pro účetní, skladníky a obchodníky','Pro ředitele, kteří chtějí jen grafy','Pro Jakuba, aby nemusel odpovídat kolegům'],c:1,e:'Cílový uživatel není vývojář. Kdo umí položit otázku kolegovi, zvládne i Ethel.'},
{q:'Jak se o Ethel správně mluví?',a:['Ten Ethel, je to robot','To Ethel, je to umělá inteligence','Oni, je to tým v Indii','Ta Ethel, je to asistentka'],c:3,e:'Ethel je asistentka, takže „Ethel to spočítala“, ne „spočítal“.'},
{q:'Jak dlouho si firma může Ethel vyzkoušet zdarma?',a:['24 hodin','7 dní','14 dní','Do prvního dotazu na tržby'],c:2,e:'Zkušební verze trvá 14 dní a běží rovnou na vlastních datech firmy.'},
{q:'Co znamená jméno Ethel?',a:['Easy Tool for Helios Exports and Lists','Embedded Thinking for Helios','Elektronická tabulka Heliosu','Je to jméno Jakubovy babičky'],c:1,e:'E, T, HEL: Embedded Thinking for HELios. Myšlení zabudované přímo do Heliosu.'},
{q:'V jaké podobě ti Ethel vrátí odpověď?',a:['Text, tabulka nebo graf','Jen text','Jen tabulka, kterou si přepíšeš do Excelu','Haiku, tedy básnička'],c:0,e:'Odpověď přijde jako text, tabulka nebo graf a jedním kliknutím ji uložíš do Excelu, CSV nebo PDF. Haiku je jen jméno modelu, který otázky třídí.'},
{q:'Ethel umí v Heliosu i zapisovat, třeba založit organizaci. Co se musí stát předtím?',a:['Nic, zapíše to rovnou','Schválí to Jakub','Musí být úplněk','Potvrdíš to kliknutím'],c:3,e:'Bez tvého kliknutí se nezapíše nic. Potvrzení hlídá aplikace, ne umělá inteligence, takže si ho model nemůže odkliknout sám.'},
{q:'Když zakládáš novou firmu, kde si Ethel dohledá její údaje?',a:['Na Facebooku','Ve Zlatých stránkách','V ARES','Nikde, odhadne je'],c:2,e:'Najde firmu v ARES, zkontroluje, jestli ji v Heliosu už nemáš, a na zbytek se doptá.'},
{q:'Co udělá Ethel, když nerozumí, na co se ptáš?',a:['Zeptá se tě','Odpoví na něco jiného','Zavře okno','Vymyslí si odpověď'],c:0,e:'Když zadání není jasné, Ethel se doptá. Router na to má vlastní nástroj clarify.'},
{q:'Co nikdy neopustí server zákazníka?',a:['Tvoje otázka','Vygenerované SQL','Logo Ethel','Výsledky dotazů, tedy samotná data'],c:3,e:'Do cloudu jde jen otázka a vygenerované SQL. Dotaz se spustí u zákazníka a výsledek vidíš jen ty na své obrazovce.'},
{q:'Na data ze kterých modulů se Ethel nesmí ptát?',a:['Sklad, Fakturace, Objednávky','Mzdy, Personalistika, Banka','Účetnictví, DPH, Majetek','Žádných, vidí všechno'],c:1,e:'Tabulky z těchhle modulů Ethel vůbec nedostane, server je vyřadí dřív, než se k nim model dostane. Na výplaty kolegů se tedy nezeptáš.'},
{q:'Kde se spustí SQL, které Ethel napíše?',a:['V cloudu u Anthropicu','Na Jakubově notebooku','U zákazníka, v programu Ethel.exe','V Excelu přes makro'],c:2,e:'Agent Ethel.exe běží u zákazníka a dotaz pustí přímo do databáze Heliosu přes ODBC. Cloud výsledek nikdy nevidí.'},
{q:'Jaká umělá inteligence Ethel pohání?',a:['ChatGPT od OpenAI','Claude od Anthropicu','Gemini od Googlu','Sponka z Wordu'],c:1,e:'Pod kapotou jsou modely Claude. Rychlý Haiku otázku roztřídí, silnější model napíše SQL.'},
{q:'Čím musí začínat dotaz na data, aby ho agent vůbec spustil?',a:['SELECT nebo WITH','DELETE','DROP TABLE','PROSÍM'],c:0,e:'Dotaz na data jen čte. Zápisy jdou jinou cestou, přes povolené procedury a tvoje potvrzení. Na zdvořilost agent nedá.'},
{q:'Než Ethel odpoví, router otázku přidělí jednomu ze svých nástrojů. Kolik jich má?',a:['3','5','7','12'],c:2,e:'smalltalk, clarify, explain, help, capabilities, query a action. Router sám nikdy neodpovídá, jen rozhodne, kdo odpoví.'},
{q:'Po kolika dnech se z provozních záznamů Ethel odstraní text tvé otázky a SQL?',a:['7','30','90','180'],c:3,e:'Po 180 dnech zmizí text otázky i SQL a zůstane jen záznam, že dotaz proběhl. Výsledky dotazů se do cloudu neukládají vůbec.'},
{q:'Kolik zhruba váží dnešní Ethel.exe?',a:['1,4 MB, vejde se na disketu','13 MB','130 MB','1,3 GB'],c:1,e:'Jeden soubor kolem 13 MB. Okno kreslí WebView2, tedy Edge, který už ve Windows je, proto stačí tak málo.'},
{q:'Který z těchto scénářů Ethel opravdu umí?',a:['Načte přijatou fakturu z PDF','Schválí dovolenou','Uvaří kafe','Podepíše smlouvu za ředitele'],c:0,e:'Mezi scénáře patří založení organizace, přijaté faktury z PDF, objednávky zboží pod minimem a překlad názvů zboží. Kafe zatím ne.'},
{q:'Kdo napsal většinu kódu Ethel?',a:['Jakub, po nocích','Tým vývojářů v Bangalore','Stážista Pepa','Claude, Jakub rozhoduje'],c:3,e:'Jakub rozhoduje, co se dělá a proč. Kód píše Claude a Jakub do něj ručně nesahá. Stážista Pepa neexistuje.'}
];
const S='<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linejoin="round">';
const ICO={
half:S+'<circle cx="12" cy="12" r="8"/><path d="M4 12a8 8 0 0 0 16 0z" fill="currentColor"/></svg>',
spark:S+'<path d="M12 3c.8 4.6 4.4 8.2 9 9-4.6.8-8.2 4.4-9 9-.8-4.6-4.4-8.2-9-9 4.6-.8 8.2-4.4 9-9z"/></svg>',
ring:S+'<circle cx="12" cy="12" r="8"/><circle cx="12" cy="12" r="3.5"/></svg>',
beer:S+'<path d="M5 8h10v11a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2z"/><path d="M15 11h2a2 2 0 0 1 2 2v2a2 2 0 0 1-2 2h-2"/><path d="M5 8c0-2.2 1.6-3.3 3.2-3 .9-1.3 2.7-1.3 3.6 0 1.8-.4 3.4.8 3.2 3"/></svg>',
all:S+'<rect x="4" y="4" width="7" height="7" rx="1.5"/><rect x="13" y="4" width="7" height="7" rx="1.5"/><rect x="4" y="13" width="7" height="7" rx="1.5"/><rect x="13" y="13" width="7" height="7" rx="1.5" fill="currentColor"/></svg>'
};
const L=[
{id:'l1',n:'Základní',tag:'Úroveň 1',d:'Co je Ethel, komu pomáhá a jak se jí ptát.',ico:'half',ix:[0,1,2,3,4]},
{id:'l2',n:'Něco vím',tag:'Úroveň 2',d:'Co umí, jak odpovídá a kdy se doptá.',ico:'spark',ix:[5,6,7,8,9]},
{id:'l3',n:'Vím všechno',tag:'Úroveň 3',d:'Bezpečnost, data a co běží pod kapotou.',ico:'ring',ix:[10,11,12,13,14]},
{id:'l4',n:'Slyšel jsem to u piva',tag:'Bonus · nejtěžší',d:'Historky z vývoje, které zná jen ten, kdo Jakuba poslouchal až do konce.',ico:'beer',ix:[15,16,17,18,19],dark:1},
{id:'all',n:'Celý kvíz',tag:'20 otázek',ico:'all',ix:Q.map((_,i)=>i)}
];
const LET='ABCD';
const $=s=>document.querySelector(s);
let st={view:'home',lv:'l1',i:0,ans:[],score:0};
let shown=-1;
let rec={};
try{rec=JSON.parse(localStorage.getItem('ethel-kviz-rekordy')||'{}')||{}}catch(e){rec={}}
const saveRec=()=>{try{localStorage.setItem('ethel-kviz-rekordy',JSON.stringify(rec))}catch(e){}};
const lvl=()=>L.find(l=>l.id===st.lv)||L[0];
const recTxt=l=>rec[l.id]!=null?'Rekord '+rec[l.id]+'/'+l.ix.length:'Zatím nehráno';
const verdict=r=>r===1?'Plný počet. Buď jsi Jakub, nebo Claude. Přiznej se.':r>=.8?'Výborně. Ethel by tě vzala na podporu.':r>=.55?'Solidní. Ethel tě pozná, ale do Heliosu tě ještě nepustí.':r>=.3?'Něco ti utkvělo. Příště Jakuba u piva neposlouchej jen napůl.':'Zeptej se Jakuba. Rád ti to vysvětlí. Hodně dlouho.';

function show(v){st.view=v;for(const id of ['home','play','res'])$('#'+id).hidden=id!==v;window.scrollTo(0,0)}
function home(){
  $('#cards').innerHTML=L.slice(0,4).map(l=>`<article class="lv${l.dark?' dark':''}"><div class="lvtop"><span class="ico">${ICO[l.ico]}</span><span class="tag">${l.tag}</span></div><h3>${l.n}</h3><p>${l.d}</p><div class="lvfoot"><span>${recTxt(l)}</span><button class="btn ${l.dark?'y':'n'}" data-act="go" data-lv="${l.id}">Hrát ↗</button></div></article>`).join('');
  $('#allrec').textContent=recTxt(L[4]);
}
function go(id){st={view:'play',lv:id,i:0,ans:[],score:0};st.ans=lvl().ix.map(()=>null);shown=-1;show('play');q()}
function q(){
  const l=lvl(),n=l.ix.length,x=Q[l.ix[st.i]],a=st.ans[st.i],done=st.ans.filter(v=>v!=null).length,last=st.i===n-1,miss=n-done;
  $('#pname').innerHTML=`<span class="ico">${ICO[l.ico]}</span>${l.n}`;
  $('#pcount').innerHTML=`Otázka <b>${st.i+1}</b> z ${n}`;
  $('#pbar').style.width=(done/n*100)+'%';
  $('#pdone').textContent=`Zodpovězeno ${done} z ${n}`;
  $('#dots').innerHTML=l.ix.map((_,k)=>`<button class="dot${st.ans[k]!=null?' done':''}${k===st.i?' cur':''}" data-act="jump" data-k="${k}" aria-label="Otázka ${k+1}">${k+1}</button>`).join('');
  $('#qtext').textContent=x.q;
  $('#opts').innerHTML=x.a.map((t,k)=>`<button class="opt" data-act="pick" data-k="${k}" aria-pressed="${a===k}"><span class="let">${LET[k]}</span><span class="ot">${t}</span><span class="rad"></span></button>`).join('');
  $('#prev').disabled=st.i===0;
  $('#next').textContent=last?'Vyhodnotit →':'Další otázka →';
  $('#next').disabled=last?miss>0:a==null;
  $('#left').textContent=last&&miss>0?(miss===1?'Zbývá 1 nezodpovězená otázka':`Zbývá ${miss} nezodpovězené otázky`):'';
  if(shown!==st.i){const c=$('#qcard');c.classList.remove('anim');void c.offsetWidth;c.classList.add('anim');shown=st.i}
}
function pick(k){st.ans[st.i]=k;q();const b=document.querySelector(`.opt[data-k="${k}"]`);if(b)b.focus({preventScroll:true})}
function finish(){
  const l=lvl();
  st.score=st.ans.reduce((t,a,k)=>t+(a===Q[l.ix[k]].c?1:0),0);
  if(rec[l.id]==null||st.score>rec[l.id]){rec[l.id]=st.score;saveRec()}
  show('res');res();
}
function res(){
  const l=lvl(),n=l.ix.length,s=st.score;
  $('#rbig').innerHTML=`${s}<small>/${n}</small>`;
  $('#rlv').textContent=l.n;
  $('#rverd').textContent=verdict(s/n);
  $('#rlist').innerHTML=l.ix.map((qi,k)=>{const x=Q[qi],a=st.ans[k],ok=a===x.c,mine=a==null?'bez odpovědi':`${LET[a]}) ${x.a[a]}`;return `<li class="it"><span class="mk ${ok?'ok':'bad'}" role="img" aria-label="${ok?'Správně':'Špatně'}">${ok?'✓':'✗'}</span><div><h3>${k+1}. ${x.q}</h3><p class="yo ${ok?'ok':'bad'}">Tvoje odpověď: ${mine}</p>${ok?'':`<p><b>Správně: ${LET[x.c]}) ${x.a[x.c]}</b></p>`}<p class="ex">${x.e}</p></div></li>`}).join('');
}
async function copy(b){
  const l=lvl(),t=`Kvíz o Ethel, ${l.n}: ${st.score}/${l.ix.length}. ${verdict(st.score/l.ix.length)}`;
  try{await navigator.clipboard.writeText(t);b.textContent='Zkopírováno'}catch(e){b.textContent='Kopírování tu nejde'}
  setTimeout(()=>{b.textContent='Zkopírovat výsledek'},2200);
}
document.addEventListener('click',e=>{
  const b=e.target.closest('[data-act]');if(!b)return;
  const a=b.dataset.act;
  if(a==='go')go(b.dataset.lv);
  else if(a==='pick')pick(+b.dataset.k);
  else if(a==='jump'){st.i=+b.dataset.k;q()}
  else if(a==='next'){if(st.i<lvl().ix.length-1){st.i++;q()}else if(st.ans.every(v=>v!=null))finish()}
  else if(a==='prev'){if(st.i>0){st.i--;q()}}
  else if(a==='home'){home();show('home')}
  else if(a==='levels'){if(st.view!=='home'){home();show('home')}$('#urovne').scrollIntoView({behavior:'smooth'})}
  else if(a==='again')go(st.lv);
  else if(a==='copy')copy(b);
});
document.addEventListener('keydown',e=>{
  if(st.view!=='play'||e.altKey||e.ctrlKey||e.metaKey)return;
  const k=e.key.toLowerCase(),p=Math.max('abcd'.indexOf(k),'1234'.indexOf(k));
  if(p>=0){pick(p);return}
  if(k==='arrowright'&&!$('#next').disabled)$('#next').click();
  if(k==='arrowleft'&&!$('#prev').disabled)$('#prev').click();
});
function start(d){
  if(d&&d.view&&L.some(l=>l.id===d.lv)&&Array.isArray(d.ans))st=Object.assign(st,d);
  home();
  if(st.view==='play'){show('play');q()}else if(st.view==='res'){show('res');res()}else show('home');
}
start({});
}
