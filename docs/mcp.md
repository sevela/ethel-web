# Ethel MCP

## Přehled

MCP (Model Context Protocol) je otevřený standard, kterým se AI asistenti připojují k firemním systémům. Ethel MCP je vzdálený MCP server nad vaším Heliosem Inuvio. Funguje s Claudem, s ChatGPT i s dalšími klienty, které standard podporují.

| | |
|---|---|
| Adresa serveru | `https://vase-adresa/mcp` |
| Přenos | Streamable HTTP |
| Ověření | přihlášení přes OAuth (každý uživatel svým účtem), nebo přístupový klíč v hlavičce `Authorization: Bearer` |

Adresu a účty, případně klíč, od nás dostanete při nasazení. Server běží u vás a nemá vlastní přístup do databáze. S Heliosem komunikuje přes [Feedco API](https://docs.feedco.cz/api/), které je součástí nasazení:

```
AI asistent  ──HTTPS──▶  Ethel MCP  ──▶  Feedco API  ──▶  Helios Inuvio
```

Každý dotaz asistenta je jedno volání API, takže pro něj platí stejná pravidla a stejné logování jako pro ostatní integrace.

## Připojení

V ukázkách nahraďte `https://vase-adresa/mcp` svou adresou a `VAS_KLIC` svým klíčem.

ChatGPT a Claude se připojují přihlášením: konektor přidáte bez klíče a při prvním použití se otevře přihlašovací stránka Ethel MCP, kde zadáte své jméno a heslo. Claude Code, Cursor, VS Code a ostatní klienti používají klíč v hlavičce. ChatGPT i Claude se připojují z internetu, adresa serveru proto musí být veřejně dostupná přes HTTPS.

### ChatGPT

Vlastní MCP server jde připojit v tarifech, které vlastní konektory dovolují, například v ChatGPT Business.

1. Otevřete <https://chatgpt.com/plugins> a zvolte tlačítko plus a **Add custom MCP server**.
2. Vyplňte název, v části **Connection** zadejte do **Server URL** adresu serveru.
3. Jako ověření zvolte **OAuth**, potvrďte **I understand and want to continue** a **Create as a plugin**.
4. Na přihlašovací stránce Ethel MCP zadejte své jméno a heslo.

Pro celý pracovní prostor přidává konektor správce v **Admin console** přes **Plugins**, **Add** a **Create MCP plugin**. Každý uživatel se pak přihlásí sám. Nástroje, které v Heliosu něco ukládají, si ChatGPT před spuštěním nechá potvrdit.

### Claude

1. Otevřete **Nastavení** a v něm **Konektory**.
2. Zvolte **Přidat vlastní konektor** a jako adresu zadejte adresu serveru. Hlavičky ani OAuth Client ID nevyplňujte.
3. Zvolte **Připojit** a na přihlašovací stránce Ethel MCP zadejte své jméno a heslo.
4. Konektor zapněte v konverzaci.

V týmovém nebo firemním tarifu přidává konektor správce a ostatní se jen přihlásí svým účtem.

Když vám místo účtu nastavíme klíč, přidejte ve 2. kroku do hlaviček požadavku `authorization` s hodnotou `Bearer VAS_KLIC`. Slovo `Bearer` je součást hodnoty.

### Claude Code

V terminálu spusťte:

```
claude mcp add --transport http ethel https://vase-adresa/mcp --header "Authorization: Bearer VAS_KLIC"
```

Příkazem `/mcp` v Claude Code ověříte, že je server připojený.

### Cursor

Soubor `~/.cursor/mcp.json`:

```json
{
  "mcpServers": {
    "ethel": {
      "url": "https://vase-adresa/mcp",
      "headers": {
        "Authorization": "Bearer VAS_KLIC"
      }
    }
  }
}
```

### VS Code

Soubor `.vscode/mcp.json`:

```json
{
  "servers": {
    "ethel": {
      "type": "http",
      "url": "https://vase-adresa/mcp",
      "headers": {
        "Authorization": "Bearer VAS_KLIC"
      }
    }
  }
}
```

### Ostatní klienti

Připojí se každý klient MCP, který umí vzdálený server přes Streamable HTTP a vlastní hlavičku požadavku. Většina z nich čte konfiguraci ve stejném tvaru jako Cursor.

Klient, který vlastní hlavičky neumí, se může připojit přihlášením přes OAuth, pokud se po přihlášení vrací na `localhost`. Jiné návratové adresy server zatím nepovoluje; napište nám, který klient potřebujete.

## Ověření přístupu

Server přijme požadavek jen od přihlášeného uživatele nebo s platným klíčem.

### Přihlášení uživatele

Každý uživatel má vlastní účet se jménem a heslem. Účty zakládá správce serveru, při nasazení my. U každého účtu je nastavené, které nástroje uživatel smí používat; práva z Heliosu se nepřebírají. Změna nástrojů platí hned, uživatel se nemusí znovu přihlašovat.

Přihlašovací stránka ukáže, která aplikace o přístup žádá. Po přihlášení zůstane uživatel připojený 30 dní od posledního použití. Změna hesla nebo zablokování účtu ho odhlásí ze všech aplikací. Po pěti chybných heslech za pět minut se účet na pět minut zablokuje.

Server se po přihlášení vrací jen do ChatGPT, do Clauda a na `localhost`. Jiná aplikace přes přihlašovací stránku přístup nezíská.

### Klíč

Klíč jde poslat v jedné ze dvou hlaviček:

```
Authorization: Bearer VAS_KLIC
X-Api-Key: VAS_KLIC
```

Klíč je jeden pro celý konektor a sdílí ho všichni jeho uživatelé, server je podle něj nerozliší a nabízí jim všechny nástroje nasazení. Zacházejte s ním jako s heslem. Když se dostane mimo firmu, napište nám a vyměníme ho. Pokud všichni vaši uživatelé používají ChatGPT nebo Claude, můžeme klíč vypnout úplně.

## Nástroje

Nástroj je jedna věc, kterou asistent umí v Heliosu udělat. Seznam s popisy a parametry si klient načte ze serveru sám při připojení. Které nástroje máte k dispozici, záleží na nasazení a na nastavení vašeho účtu. Nástroje jde uživatelům přidělovat jednotlivě nebo po oblastech níže.

### Objednávky

| Nástroj | Co dělá |
|---|---|
| `search_orders` | Hledá objednávky podle čísla, zákazníka, firmy, e-mailu, čísla zásilky, data a stavu. |
| `get_order` | Vrátí detail objednávky včetně položek. |
| `list_order_statuses` | Vrátí číselník stavů objednávek. |

### Produkty a sklad

| Nástroj | Co dělá |
|---|---|
| `search_products` | Hledá produkty podle názvu, kódu a EAN. |
| `get_product` | Vrátí detail produktu. |
| `get_stock` | Vrátí stav skladu a prodeje za posledních 30 dní. |

### Organizace, kontakty a aktivity

| Nástroj | Co dělá |
|---|---|
| `search_organizations` | Hledá organizace podle názvu, IČO, DIČ, čísla, města, e-mailu a telefonu. |
| `get_organization` | Vrátí detail organizace: adresu, spojení, kontaktní osoby, otevřené pohledávky a závazky. |
| `search_contacts` | Hledá kontaktní osoby podle jména, e-mailu, telefonu a organizace. |
| `list_activities` | Vrátí aktivity (kontaktní jednání) od nejnovější. |

### Faktury

| Nástroj | Co dělá |
|---|---|
| `search_invoices` | Hledá vydané i přijaté faktury a dobropisy podle čísla, organizace, stavu úhrady a data. |
| `get_invoice` | Vrátí detail faktury s položkami a úhradou. |

### Tiskové formuláře

| Nástroj | Co dělá |
|---|---|
| `search_print_forms` | Hledá formulář podle názvu. |
| `get_print_form_guide` | Vrátí asistentovi návod, jak formuláře upravovat. |
| `get_print_form` | Vrátí přehled formuláře: stránku, pásma a prvky s polohou, textem nebo datovým polem, písmem a barvami. |
| `check_print_form_edits` | Vyzkouší úpravy nanečisto a vrátí změněné prvky a varování. Nic neuloží. |
| `create_print_form_copy` | Uloží upravenou kopii jako nový formulář. |
| `update_print_form_copy` | Provede další úpravy kopie, kterou asistent založil. |

## Tiskové formuláře

Asistent umí upravit vzhled tiskového formuláře z Heliosu. Řeknete mu, který formulář chcete změnit a jak: slovy, obrázkem vzoru nebo podle grafického manuálu. Asistent navrhne úpravy, nechá je zkontrolovat a výsledek uloží jako nový formulář. Originál se nikdy nemění.

Upravit jde:

- text popisků, písmo, velikost, řez, barvu, zarovnání a pozadí,
- polohu a rozměr prvků, viditelnost, barvu a sílu čar, výplň a rámečky,
- výšku pásem,
- přidání popisku, čáry nebo obdélníku a odebrání statických prvků.

Skripty a datové vazby formuláře musí po úpravě zůstat přesně stejné, jinak se nic neuloží. Asistent dostane varování, když prvek přesahuje tiskovou šířku, když se texty nově překrývají nebo když se skryje datový prvek.

Jak úprava vypadá na papíře, ukáže až náhled tisku v Heliosu. Novou kopii proto před použitím zkontrolujte.

## Ukázkové dotazy

- Které vydané faktury jsou po splatnosti a kolik dohromady dělají?
- Najdi objednávku s číslem zásilky [číslo] a řekni mi, v jakém je stavu.
- Kolik kusů produktu [kód] máme skladem a jak se prodával poslední měsíc?
- Co víme o firmě [název]? Kontakty, otevřené pohledávky a poslední jednání.
- Ve formuláři Faktura dej nadpis tmavě modře a patičku zarovnej na střed.

## Bezpečnost a data

- **Co odchází k poskytovateli AI.** Vaše otázka a data, která si asistent pro odpověď vyžádal, například nalezené objednávky nebo detail faktury. Nic dalšího server sám neposílá.
- **Tiskové formuláře.** Odchází přehled prvků: statické texty (mohou obsahovat název a údaje firmy) a názvy datových polí. Obrázky a data dokladů ne.
- **Vypnutí nástrojů.** Jednotlivé nástroje jde vypnout pro celé nasazení nebo jen pro některé uživatele. Obchodník tak může mít objednávky a produkty a účetní faktury; nástroj, který uživatel nemá, asistent v nabídce nevidí a nemůže ho zavolat.
- **Logování.** Každé volání nástroje je v logu serveru s přihlašovacím jménem uživatele (při připojení klíčem jako společný klíč) a dohledatelné v logu API.
- **Jen z povolených adres.** Server odpovídá jen na veřejném jménu, které je pro něj nastavené, a jen přes HTTPS.

## Časté potíže

### Klient hlásí chybu 401

U připojení klíčem klíč chybí nebo nesedí. Zkontrolujte, že hodnota hlavičky začíná slovem `Bearer` a mezerou a že za klíčem není mezera ani konec řádku.

U přihlášení vypršelo nebo bylo zrušené, třeba po změně hesla nebo zablokování účtu. Odpojte konektor a připojte ho znovu.

### Přihlašovací stránka hlásí příliš mnoho neúspěšných pokusů

Po pěti chybných heslech se účet na pět minut zablokuje. Počkejte a zkuste to znovu. Když heslo neznáte, napište správci serveru.

### Klient hlásí chybu 421

Server dostal požadavek na jiné jméno, než jaké má povolené. Použijte přesně tu adresu, kterou jste od nás dostali. Když se adresa změnila, napište nám.

### Konektor je připojený, ale některý nástroj chybí

Nástroj není nastavený pro váš účet, je vypnutý pro celé nasazení, nebo ho váš Helios zatím nepodporuje. Ozvěte se nám a domluvíme doplnění.

### Asistent nenašel záznam, který v Heliosu je

Hledání potřebuje aspoň dva znaky a hledá jen v polích vyjmenovaných u nástroje. Zadejte číslo dokladu, IČO nebo přesnější název.

## Omezení

- Dlouhé texty, například HTML popisy produktů, se zkracují na 2 000 znaků.
- Seznamy se vracejí po stránkách nejvýše po 50 záznamech. Celkový počet server nevrací.
- U formulářů nejde přidat nové datové pole ani obrázek a nejdou měnit skripty, skupiny, tabulky a čárové kódy.
- Přihlášení jde jen účtem Ethel MCP. Přihlášení firemním účtem Microsoft (Entra ID) nebo Google server zatím neumí.
- Při připojení klíčem server nerozlišuje jednotlivé uživatele.
