# Format E voor de landingspagina's

Voor: Jan-Willem
Datum: 9 december 2026
Status: eerste versie, op `main`. Niets op `production`.

Format E is de opvolger van format D, voor de landingspagina's uit de marketingstrategie 2027 (SharePoint CRM › Marketing › Marketing Strategie). D blijft ongewijzigd staan voor de zes bestaande pagina's.

- Sjabloon: `_includes/varianten/pagina-e.html`
- Stijl: `_sass/components/_landing-e.scss`, gedrag: `assets/js/landing-e.js` (vaste knop op een telefoon)
- Kopij per casus: `_data/casussen/<casus>.yml`
- Prijzen voor alle casussen: `_data/varianten.yml` onder `prijzen` (een casus kan ze overschrijven)

## Wat anders is dan D

| Blok | D | E |
|---|---|---|
| Hero | Probleem in hun woorden, lange lead | Zoekvraag in de kop (met "e-learning"), korte lead, drie beloftes (prijs, doorlooptijd, LMS). Hoofdknop: gratis kennismaking |
| Vertrouwen | Pas onderaan | Logo's direct onder de hero |
| Rolkeuze | Altijd | Experiment: een pagina zonder (één probleemblok met vraag) en een variant met (`rolkeuze=true`, onder `/rollen/`, op noindex) |
| Uitdagen, activeren, motiveren | Ontbreekt | Drie kaarten met een voorbeeld uit de casus |
| Hoe het werkt | Plekhouders | GameStorm, ontwerp en bouw, in je eigen LMS, met doorlooptijd |
| Prijzen | Bewust weggelaten (12 nov) | GameStorm € 500, basismodule € 2.000, premium module € 3.000 (akkoord 9 dec) |
| Bewijs | Plekhouders zichtbaar | Alleen wat op de site staat; een leeg veld laat het blok weg |
| Afsluiting | Kennismaking + formulier | Gratis kennismaking van een half uur, met wat je eraan hebt; daaronder het formulier |
| Telefoon | — | Vaste knop "Plan een gratis kennismaking" onderaan, zodra de hero uit beeld is |

Meting: alle events van D blijven. `landing_variant` is `e` of `e-rollen`, zodat de twee varianten in GA4 uit elkaar te houden zijn. De vaste knop meet als `cta_click` met `cta_position: sticky`.

## Pagina's

- L&D-managers: `/oplossingen/ld-managers/` (zonder rolkeuze, indexeerbaar) en `/oplossingen/ld-managers/rollen/` (met rolkeuze, noindex)
- Gemeenten en overheid: volgt
- Vakopleiders die monteurs opleiden: volgt

## Probeerblok: drie varianten om te vergelijken

Naast het dilemma staan er drie sleepopdrachten klaar op `/oplossingen/ld-managers/probeer-1/`, `-2/` en `-3/` (noindex). Zie `_marketing/probeer-varianten.md`.

## Nog open

- Klopt het dat de intake bij een training van een uur gratis is, naast de GameStorm van € 500? (prijsnoot)
- Prijzen inclusief of exclusief btw?
- De beloftes in de kennismaking ("je gaat niet met lege handen weg") laten checken door Jan-Willem en Daan.
