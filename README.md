# MegaText

Jednoduchý nástroj pro zobrazení krátkého textu nebo odpočtu přes celou obrazovku. Hodí se například pro Wi-Fi heslo, URL adresu, krátkou zprávu nebo instrukci čitelnou z větší vzdálenosti. Odpočet se hodí třeba při práci ve třídě.

## Funkce

- automatické přizpůsobení velikosti textu obrazovce;
- zachování ručně vložených řádků;
- rychlé smazání celého textu s možností obnovení;
- světlý a tmavý režim;
- režim pro dyslektiky s písmem OpenDyslexic;
- režim celé obrazovky;
- odpočet po zadanou dobu nebo do určitého času;
- QR kódy pro webové adresy a dočasné krátké odkazy;
- ovládání na počítači i mobilu;
- offline provoz po prvním načtení;
- bez účtu a analytiky.

Text se ukládá pouze do `sessionStorage`, takže přežije obnovení stránky, ale po zavření karty se neuchovává. Motiv, zvolená maximální velikost písma a stav režimu pro dyslektiky se ukládají do `localStorage`.

## Rychlé smazání textu

Ikona koše vlevo dole smaže celý text. U QR kódu smaže adresu a vrátí vás do prázdného editoru. Smazaný obsah můžete do osmi sekund obnovit tlačítkem **Vrátit smazání**.

## Režim pro dyslektiky

V nastavení pod ozubeným kolečkem klikněte na **Režim pro dyslektiky**. Rozepsaný text se hned zobrazí písmem [OpenDyslexic](https://opendyslexic.org/). Dalším kliknutím se vrátíte k výchozímu písmu. MegaText si volbu zapamatuje a písmo je dostupné i offline po prvním načtení aplikace.

## Odpočet

Kliknutím na **ikonu stopek** vlevo od ozubeného kolečka otevřete odpočet.

- V režimu **Po zadanou dobu** tlačítka **5 min**, **10 min** a **15 min** spustí odpočet rovnou. Vlastní délku nastavíte v minutách a sekundách.
- V režimu **Do určitého času** zadejte například 10:45. Pokud už tento čas dnes uplynul, odpočet poběží do zítřka.

Vlastní délku nebo čas konce potvrďte tlačítkem **Spustit na celé obrazovce**. Po doběhnutí se `0:00` zbarví modře a zůstane na obrazovce. Tlačítkem **Ukončit odpočet** nebo klávesou **Esc** se vrátíte k rozepsanému textu.

## QR kódy a krátké odkazy

Když začnete webovou adresu zavináčem, například `@manena.info`, MegaText zobrazí QR kód. Dlouhou adresu můžete zkrátit na 10 minut. Kliknutím na QR kód nebo adresu je můžete zvětšit přes celou obrazovku. Zvětšení zavřete křížkem nebo klávesou Esc.

Kliknutím na **Zkrátit adresu na 10 minut** vytvoříte odkaz na `zuvu.cz`. QR kód dál vede na původní adresu. Tlačítkem **Zpět k textu** zavřete QR zobrazení a vrátíte se k adrese v editoru.

QR kód se vytváří v prohlížeči a funguje i offline po prvním načtení. Zkrácení adresy vyžaduje připojení k internetu. MegaText při něm použije Cloudflare Turnstile a odešle cílovou adresu zkracovači.

## Vývoj

MegaText není potřeba instalovat ani sestavovat. Pokud si ho stáhnete do počítače a chcete využívat všechny funkce včetně provozu offline, spusťte ho přes jednoduchý lokální webový server. Ve složce s aplikací můžete použít například příkaz `python3 -m http.server 8080`. Pouhé otevření souboru `index.html` nemusí offline režim správně aktivovat.

## ❤️ Podpora

MegaText je zdarma a bez reklam. Pokud vám dává smysl, můžete [podpořit jeho provoz a další vývoj](https://manena.info/podporit/).

## Autoři

Vytvořil, provozuje a vyvíjí [Václav Maněna](https://manena.info). S vývojem a designem pomáhá hlavně [Tomáš Musiol](https://www.musiol.cz).
