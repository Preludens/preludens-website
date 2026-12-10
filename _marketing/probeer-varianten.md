# Drie varianten van het probeerblok (format E)

Voor: Jan-Willem
Datum: 10 december 2026
Status: om te vergelijken. Niets is gekozen; de hoofdpagina `/oplossingen/ld-managers/` heeft nog het dilemma met vier knoppen.

Aanleiding: het dilemma in "Probeer eerst één keuze" doet geen recht aan het soort interacties dat we maken. Hieronder drie opdrachten waarin de bezoeker zelf iets doet en de feedback afhangt van wat hij doet. Alle drie gaan over veilig AI-gebruik op het werk, zodat ze aansluiten op de demo AI Wijzer die eronder staat. Een opdracht duurt een halve tot anderhalve minuut.

| | Pagina | Type | In één zin |
|---|---|---|---|
| 1 | `/oplossingen/ld-managers/probeer-1/` | `sleep-prompt` | Sleep notities wel of niet naar een prompt |
| 2 | `/oplossingen/ld-managers/probeer-2/` | `sorteer` | Sleep vijf vragen van collega's naar het goede vak |
| 3 | `/oplossingen/ld-managers/probeer-3/` | `scene` | Tik in een klaarstaande prompt weg wat er niet in hoort |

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

**Wat de bezoeker doet.** Je werkt op de klantenservice, het is 16.40 uur en er moet een antwoord op een klacht weg. De prompt staat klaar. Acht stukken tekst kun je wegtikken; vijf horen er niet in (naam, bedrijf, klantnummer, de korting uit het margeoverzicht, een betalingsachterstand) en drie heeft de assistent nodig. Aan de buitenkant zie je het verschil niet.

**Feedback.** Een weggehaald stuk wordt doorgestreept en zo nodig vervangen door een neutrale omschrijving ("een klant", "een passende tegemoetkoming"), met een reactie per stuk. Haal je de naam weg maar laat je het bedrijf staan, dan wijst de feedback daarop. Haal je iets weg wat nodig was, dan hoor je dat ook. Wie vastloopt, krijgt een hintknop: eerst de controlevraag, dan hoeveel er nog staat, dan welk stuk. Na het versturen zie je wat er meeging.

**Waarom het bij ons past.** Dit is de eindcontrole uit missie 3 van AI Wijzer in het klein, met een verhaal en tijdsdruk in de tekst. Het is de variant die het meest op een scène lijkt. Er wordt getikt, niet gesleept; op een telefoon is dat de prettigste van de drie.

**Wat je meet.** `demo_start` bij de eerste tik. `demo_complete` met `demo_result` (`meegestuurd`, `kaal` of `goed`), `demo_items` (welke risico's bleven staan), `demo_value` (hoeveel), `demo_hints` en `demo_attempt`.

## Voor alle drie

- **Groepsbeeld.** Na afloop staat er "Wat jij daarna ziet": hoe een voorbeeldgroep van elf medewerkers het deed, met de bezoeker erbij, één advies voor de L&D'er en een zin over Prepo. De aantallen zijn verzonnen en staan als voorbeeldgegevens op het scherm.
- **Bediening.** Muis, vinger en toetsenbord. Slepen heeft altijd een alternatief: tikken op een notitie (1), tikken op een vak of de toetsen 1, 2 en 3 (2), Tab en Enter (3). Feedback staat in een live-regio en nooit alleen in kleur. Bij "minder beweging" vervallen de overgangen.
- **Meting.** `casus` gaat mee op elk event. `landing_variant` is `e-sleep-prompt`, `e-sorteer` of `e-scene`, zodat de drie pagina's in GA4 uit elkaar te houden zijn. `demo_type` is gelijk aan het type.
- **Claims.** Elke variant zegt onder het spel dat de opdracht een voorbeeld is en niet uit de demo komt. Er staat geen belofte over compliance in; de afspraken in variant 2 zijn van een verzonnen bedrijf.

## Waar het staat

- Kopij: `probeer_varianten` in `_data/casussen/ld-managers.yml`
- Sjabloon: `_includes/varianten/pagina-e.html` met de parameter `probeer="<sleutel>"`
- Includes: `_includes/varianten/probeer-sleep-prompt.html`, `probeer-sorteer.html`, `probeer-scene.html` en `probeer-groep.html` (uitkomst en groepsbeeld)
- Gedrag: `assets/js/probeer-kern.js` (slepen, groepsbeeld, meting) en `assets/js/probeer-<type>.js`; alleen geladen op een pagina met zo'n opdracht
- Stijl: `_sass/components/_probeer.scss`

Een variant kiezen voor de hoofdpagina: kopieer het blok van die variant uit `probeer_varianten` over `type`, `titel`, `lead`, `claim` en `spel` van `probeer` heen. `demo` en `terug` blijven staan. De knop in de hero heet nu "Probeer eerst één keuze"; bij een sleepopdracht past "Probeer eerst één opdracht" beter.

## Nog open

- Mag Sanne "ziek" zijn in variant 1, of liever een ander voorbeeld van een gevoelig gegeven?
- De verwijzingen "missie 2" en "missie 3" in de uitkomsten van variant 1 en 3 kloppen met de demopagina; controleren als de demo verandert.
- Als een variant wint: het groepsbeeld vullen met echte, geanonimiseerde aantallen zodra die er zijn, of het als voorbeeld laten staan.
