# Drie varianten van het probeerblok (format E)

Voor: Jan-Willem
Datum: 10 december 2026
Status: variant 3 is gekozen en staat op de hoofdpagina `/oplossingen/ld-managers/` en op `/rollen/`. Varianten 1 en 2 staan er nog om te vergelijken.

Aanleiding: het dilemma in "Probeer eerst één keuze" doet geen recht aan het soort interacties dat we maken. Hieronder drie opdrachten waarin de bezoeker zelf iets doet en de feedback afhangt van wat hij doet. Alle drie gaan over veilig AI-gebruik op het werk, zodat ze aansluiten op de demo AI Wijzer die eronder staat. Een opdracht duurt een halve tot anderhalve minuut.

| | Pagina | Type | In één zin |
|---|---|---|---|
| 1 | `/oplossingen/ld-managers/probeer-1/` | `sleep-prompt` | Sleep notities wel of niet naar een prompt |
| 2 | `/oplossingen/ld-managers/probeer-2/` | `sorteer` | Sleep vijf vragen van collega's naar het goede vak |
| 3 | `/oplossingen/ld-managers/probeer-3/` | `scene` | Tik in een klaarstaande prompt weg wat er niet in hoort, als strip |

De drie pagina's zijn verder gelijk aan de hoofdpagina en staan op noindex. De demo-knop en het blok "Bedankt voor het spelen" werken op alle drie.

## 1. Bouw de prompt

**Wat de bezoeker doet.** Je bent teamleider en bereidt een lastig gesprek voor met Sanne, de enige planner op je vestiging. Op je notitieblok liggen zeven notities: naam, functie, vestiging, twee versies van de achtergrond (ziekte, of "een lange afwezigheid"), het onderwerp en je vraag. Je sleept naar de prompt wat de assistent nodig heeft, en verstuurt.

**Feedback.** Twee meters lopen mee: wat de assistent weet, en wie er herkenbaar is. De tekst eronder verandert met de combinatie. Functie alleen is geen probleem; functie en vestiging samen wijzen één persoon aan, ook zonder naam; komt de ziekte erbij, dan zegt de feedback dat. Na het versturen volgt een van vijf uitkomsten, met wat de assistent antwoordt. Wie niet goed uitkomt, krijgt een hint en kan zijn prompt aanpassen.

**Waarom het bij ons past.** Dit is het leerdoel uit missie 2 van AI Wijzer (verbanden tussen gegevens), als opdracht in plaats van als uitleg. Er is niet één fout antwoord: er zijn combinaties, en de speler ontdekt zelf waar de grens ligt. De veilige uitweg (niets invullen) levert geen bruikbaar antwoord op, dus er valt echt iets af te wegen.

**Wat je meet.** `demo_start` bij de eerste notitie. `demo_complete` met `demo_result` (`herkenbaar-gevoelig`, `herkenbaar`, `gevoelig`, `te-weinig` of `goed`), `demo_items` (welke notities in de prompt stonden), `demo_value` (hoeveel) en `demo_attempt`.

## 2. Vijf vragen, drie afspraken

**Wat de bezoeker doet.** Een voorbeeldbedrijf heeft drie afspraken over AI. Vijf collega's komen langs met een vraag: een vacaturetekst inkorten, een conceptjaarplan samenvatten, cv's rangschikken, een klacht met naam en ordernummer beantwoorden, een wetsartikel laten uitleggen. Je sleept elke vraag naar een van drie vakken: elke AI-tool, interne assistent, eerst navragen.

**Feedback.** Elke combinatie van vraag en vak heeft een eigen reactie, vijftien in totaal. Ook wie te voorzichtig is, krijgt dat te horen ("wie alles navraagt, komt niet meer aan zijn werk toe"). Een verkeerd vak stuurt de kaart terug. Na twee missers op dezelfde vraag licht de afspraak op die erbij hoort. De klacht is de lastige: de interne assistent is de goede tool, maar de naam van de klant staat er nog in.

**Waarom het bij ons past.** Het dichtst bij een bestaande MicroGame-vorm (sorteren), met onze feedback op elke keuze en hints pas als je vastloopt. Het laat ook zien wat we met eigen beleid van een klant doen: de drie afspraken zijn verzonnen, en dat staat erbij.

**Wat je meet.** `demo_start` bij de eerste poging. Per poging `question_answer` met `question_id` (bijvoorbeeld `sorteer-ai-vragen-klacht`), `answer` (het vak), `question_type` `sorteer`, `answer_order` en `answer_result` (`goed`, `kan` of `mis`). Aan het eind `demo_complete` met `demo_result` (bijvoorbeeld `3-van-5`), `demo_value` (in één keer goed) en `demo_attempt`.

## 3. Lees mee voor je verstuurt

Gekozen voor de hoofdpagina (`/oplossingen/ld-managers/` en `/rollen/`). Op 10 december herschreven na de opmerkingen van Jan-Willem: stripsfeer, drie zichtbare stappen, feedback pas na het versturen, een kleiner kader voor de L&D'er, en een HR-situatie in plaats van de klantenservice.

**Wat de bezoeker doet.** Je bent teamleider. Morgen heb je een gesprek met Mirjam, die zich vaak ziek meldt, en je vraagt de AI-assistent om hulp. De prompt staat klaar in een tekstballon. Drie stappen: lees de prompt, haal weg wat eruit moet, verstuur. Tien stukken kun je wegtikken. Vijf horen er niet in (naam, personeelsnummer, de migraine, haar beoordeling, de klacht van collega Ruben), drie heeft de assistent nodig (je vraag, de ziekmeldingen, de toon) en twee zijn alleen samen een probleem: "onze enige roostermaker" en "op de vestiging Amersfoort". Aan de buitenkant zie je het verschil niet.

**Vorm.** Een strip: een beeldpaneel uit de demo AI Wijzer met vertelkaders, de prompt als tekstballon, en na het versturen een tweede rij panelen. Geen navy speelvlak, geen labels of pillen.

**Feedback.** Tijdens het wegtikken is er geen oordeel. Een weggehaald stuk wordt doorgestreept en zo nodig vervangen ("een medewerker", "Het team vangt haar diensten op"); er loopt alleen een teller mee. Wie 25 seconden niets doet, krijgt één keer een controlevraag, die niets zegt over goed of fout. Na het versturen volgt de uitkomst in een eigen paneel:

- een vertelkader met wat er gebeurde: `goed`, `kaal` (niets herkenbaars meer, maar ook weg wat nodig was), `herkenbaar` (geen naam of nummer, wel functie en vestiging samen) of `meegestuurd`;
- wat de assistent antwoordt. Dat hangt af van wat hij kreeg: een bruikbare opbouw, een wedervraag (vraag of situatie weg), of een zakelijke opbouw (toon weg);
- per stuk één regel uitleg bij wat je ermee deed, met bovenaan wat anders had gekund. Functie en vestiging krijgen samen één regel, in vier versies.

Daarna "Probeer opnieuw"; dat zet alles terug.

**Kader voor de L&D'er.** Onder de uitkomst, buiten de strip: "Wat jij als L&D'er in Prepo ziet", met drie regels van een verzonnen groep van twaalf en één advies. Dat het een voorbeeld is, staat in de eerste zin. De bezoeker telt er niet meer in mee.

**Wat je meet.** `demo_start` bij de eerste tik. `demo_complete` met `demo_result` (`goed`, `kaal`, `herkenbaar` of `meegestuurd`), `demo_items` (wat ten onrechte bleef staan, bijvoorbeeld `gezondheid,functie+vestiging`), `demo_value` (hoeveel), `demo_hints` (0 of 1: is de controlevraag getoond) en `demo_attempt`.

## Voor alle drie

- **Groepsbeeld (variant 1 en 2).** Na afloop staat er "Wat jij daarna ziet": hoe een voorbeeldgroep van elf medewerkers het deed, met de bezoeker erbij, één advies voor de L&D'er en een zin over Prepo. De aantallen zijn verzonnen en staan als voorbeeldgegevens op het scherm. Variant 3 heeft een eigen, kleiner kader (zie daar).
- **Bediening.** Muis, vinger en toetsenbord. Slepen heeft altijd een alternatief: tikken op een notitie (1), tikken op een vak of de toetsen 1, 2 en 3 (2), Tab en Enter (3). Feedback staat in een live-regio en nooit alleen in kleur. In variant 3 staat de toetsenbordinstructie alleen voor schermlezers in de pagina. Bij "minder beweging" vervallen de overgangen.
- **Meting.** `casus` gaat mee op elk event. `landing_variant` is `e-sleep-prompt`, `e-sorteer` of `e-scene`, zodat de drie pagina's in GA4 uit elkaar te houden zijn. `demo_type` is gelijk aan het type.
- **Claims.** Elke variant zegt onder het spel dat de opdracht een voorbeeld is en niet uit de demo komt. Er staat geen belofte over compliance in; de afspraken in variant 2 zijn van een verzonnen bedrijf.

## Waar het staat

- Kopij: `probeer_varianten` in `_data/casussen/ld-managers.yml`
- Sjabloon: `_includes/varianten/pagina-e.html` met de parameter `probeer="<sleutel>"`
- Includes: `_includes/varianten/probeer-sleep-prompt.html`, `probeer-sorteer.html`, `probeer-scene.html` en `probeer-groep.html` (uitkomst en groepsbeeld van variant 1 en 2; variant 3 heeft die in de eigen include)
- Gedrag: `assets/js/probeer-kern.js` (slepen, groepsbeeld, meting) en `assets/js/probeer-<type>.js`; alleen geladen op een pagina met zo'n opdracht
- Stijl: `_sass/components/_probeer.scss`

Een variant kiezen voor de hoofdpagina: kopieer het blok van die variant uit `probeer_varianten` over `type`, `titel`, `lead`, `claim` en `spel` van `probeer` heen. `demo` en `terug` blijven staan. De pagina's geven de variant nu mee met `probeer="scene"`; de knop in de hero heet "Probeer eerst één opdracht".

## Nog open

- Mag Sanne "ziek" zijn in variant 1, of liever een ander voorbeeld van een gevoelig gegeven?
- De verwijzingen "missie 2" en "missie 3" in de uitkomsten van variant 1 en 3 kloppen met de demopagina; controleren als de demo verandert.
- Variant 3: mag Mirjam migraine hebben, en klopt de uitleg per stuk met hoe jullie het in AI Wijzer zeggen? De teksten zijn een eerste versie om samen door te lopen.
- Variant 3 gebruikt beelden uit AI Wijzer, waarop een man achter de laptop zit. Een eigen beeld van een teamleider past beter als de strip blijft.
- Als een variant wint: het groepsbeeld vullen met echte, geanonimiseerde aantallen zodra die er zijn, of het als voorbeeld laten staan.
