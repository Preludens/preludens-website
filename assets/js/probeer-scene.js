/* Probeeropdracht 3, "lees mee voor je verstuurt"
   (_includes/varianten/probeer-scene.html). Kopij:
   probeer_varianten.scene.spel in de casusdata. Basis: probeer-kern.js.

   De prompt bestaat uit gewone tekst en stukken waar je op kunt tikken. Een
   stuk is "risico" (hoort er niet in) of "nodig" (kan blijven); aan de
   buitenkant zie je dat verschil niet. Tikken haalt een stuk weg: het wordt
   doorgestreept en zo nodig vervangen door een neutrale omschrijving. Nog
   een tik zet het terug. Elk stuk heeft een eigen reactie.

   Hints komen pas als je vastloopt: na twintig seconden zonder versturen,
   na twee stukken die hadden kunnen blijven, of na een verzonden prompt
   waar nog iets in stond. Dan verschijnt de knop "Geef me een hint"; elke
   klik is concreter (eerst de controlevraag, dan hoeveel er nog staat, dan
   welk stuk).

   Uitkomsten: "meegestuurd" (er stond nog een risico in), "kaal" (veilig,
   maar ook weggehaald wat nodig was) of "goed".

   Meting: demo_start bij de eerste tik; demo_complete met demo_result,
   demo_items (de risico's die bleven staan), demo_value (hoeveel),
   demo_hints (aantal gevraagde hints) en demo_attempt. */
(function () {
  var pb = window.preludensProbeer;
  if (!pb) return;

  document.querySelectorAll('[data-pb="scene"]').forEach(function (root) {
    var spel = pb.data(root);
    if (!spel) return;

    var position = root.getAttribute("data-position") || "probeer";
    var feedback = root.querySelector("[data-feedback]");
    var hintEl = root.querySelector("[data-hint]");
    var hintButton = root.querySelector("[data-hint-button]");
    var send = root.querySelector("[data-send]");
    var again = root.querySelector("[data-again]");
    var frags = Array.prototype.slice.call(root.querySelectorAll("[data-frag]"));
    var stukken = {};
    spel.prompt.forEach(function (p) { if (p.id) stukken[p.id] = p; });
    var basis = (spel.groep && spel.groep.aantallen) || {};
    var groepGrootte = 11;

    var started = false;
    var locked = false;
    var attempt = 0;
    var hints = 0;
    var onnodig = 0;
    var timer = null;

    root.classList.add("is-ready");

    function weg(el) { return el.classList.contains("is-weg"); }
    function vanId(id) { return root.querySelector('[data-frag="' + id + '"]'); }

    function over(soort, weggehaald) {
      return frags.filter(function (el) {
        return stukken[el.getAttribute("data-frag")].soort === soort && weg(el) === weggehaald;
      });
    }

    function biedHint() {
      hintButton.hidden = false;
    }

    function start() {
      if (started) return;
      started = true;
      pb.track("demo_start", { demo_type: "scene", demo_position: position });
      timer = window.setTimeout(biedHint, 20000);
    }

    function wisHint() {
      hintEl.hidden = true;
      hintEl.textContent = "";
      frags.forEach(function (el) { el.classList.remove("is-hint"); });
    }

    function zet(el, haalWeg) {
      var stuk = stukken[el.getAttribute("data-frag")];
      el.classList.toggle("is-weg", haalWeg);
      el.setAttribute("aria-pressed", haalWeg ? "true" : "false");
      var nieuw = el.querySelector(".pb-frag__nieuw");
      if (nieuw) nieuw.hidden = !haalWeg;
      el.querySelector("[data-frag-state]").textContent = haalWeg ? " (weggehaald)" : "";
    }

    function tik(el) {
      if (locked) return;
      start();
      wisHint();
      var id = el.getAttribute("data-frag");
      var stuk = stukken[id];
      var haalWeg = !weg(el);
      zet(el, haalWeg);

      var tekst;
      if (haalWeg) {
        tekst = stuk.reactie;
        if (stuk.soort === "nodig") {
          tekst += spel.feedback.nodig_terug;
          onnodig += 1;
          if (onnodig >= 2) biedHint();
        }
        if (id === "naam" && vanId("bedrijf") && !weg(vanId("bedrijf"))) tekst += spel.feedback.naam_zonder_bedrijf;
      } else {
        tekst = stuk.soort === "nodig" ? spel.feedback.terug_nodig : spel.feedback.terug;
      }
      feedback.textContent = tekst;
      feedback.setAttribute("data-toon", haalWeg && stuk.soort === "risico" ? "goed" : "neutraal");
    }

    frags.forEach(function (el) {
      el.setAttribute("role", "button");
      el.setAttribute("tabindex", "0");
      el.setAttribute("aria-pressed", "false");
      el.addEventListener("click", function () { tik(el); });
      el.addEventListener("keydown", function (event) {
        if (event.key !== "Enter" && event.key !== " ") return;
        event.preventDefault();
        tik(el);
      });
    });

    hintButton.addEventListener("click", function () {
      var rest = over("risico", false);
      var tekst;
      wisHint();
      if (!rest.length) {
        tekst = spel.hints[3];
      } else if (hints === 0) {
        tekst = spel.hints[0];
      } else if (hints === 1) {
        tekst = pb.vul(spel.hints[1], { n: rest.length });
      } else {
        tekst = spel.hints[2];
        rest[0].classList.add("is-hint");
      }
      hints += 1;
      hintEl.textContent = "";
      hintEl.appendChild(pb.label("pb__hint-label", "Hint"));
      hintEl.appendChild(document.createTextNode(" " + tekst));
      hintEl.hidden = false;
    });

    function naam(el) { return stukken[el.getAttribute("data-frag")].naam; }

    function terugKnop() {
      var knop = document.createElement("button");
      knop.type = "button";
      knop.className = "pb__knop";
      knop.textContent = spel.opnieuw;
      knop.addEventListener("click", function () {
        locked = false;
        pb.opnieuw(root);
        biedHint();
        frags[0].focus({ preventScroll: true });
      });
      return knop;
    }

    send.addEventListener("click", function () {
      if (locked) return;
      start();
      window.clearTimeout(timer);
      locked = true;
      attempt += 1;
      wisHint();

      var rest = over("risico", false);
      var gemist = over("nodig", true);
      var sleutel = rest.length ? "meegestuurd" : (gemist.length ? "kaal" : "goed");
      var u = spel.uitkomst[sleutel];
      var body = [];
      root.setAttribute("data-result-state", sleutel);

      if (sleutel === "meegestuurd") {
        var lijst = document.createElement("ul");
        lijst.className = "pb__lijst";
        rest.forEach(function (el) {
          var li = document.createElement("li");
          li.textContent = naam(el);
          lijst.appendChild(li);
        });
        body.push(lijst);
        body.push(["", u.tekst]);
        body.push(terugKnop());
      } else if (sleutel === "kaal") {
        body.push(["", pb.vul(u.tekst, { lijst: gemist.map(naam).join(", ") })]);
        body.push(terugKnop());
      } else {
        body.push(["", u.tekst]);
      }

      var items = frags.filter(function (el) {
        return stukken[el.getAttribute("data-frag")].soort === "risico";
      }).map(function (el) {
        var id = el.getAttribute("data-frag");
        var staat = !weg(el);
        var label = naam(el);
        return {
          label: label.charAt(0).toUpperCase() + label.slice(1),
          n: (basis[id] || 0) + (staat ? 1 : 0),
          totaal: groepGrootte + 1,
          jij: staat
        };
      });
      pb.rijen(root.querySelector("[data-rows]"), items, spel.groep.jij);
      pb.klaar(root, u.kop, body);
      pb.track("demo_complete", {
        demo_type: "scene",
        demo_position: position,
        demo_result: sleutel,
        demo_items: rest.map(function (el) { return el.getAttribute("data-frag"); }).join(","),
        demo_value: rest.length,
        demo_hints: hints,
        demo_attempt: attempt
      });
    });

    again.addEventListener("click", function () {
      locked = false;
      hints = 0;
      onnodig = 0;
      pb.opnieuw(root);
      wisHint();
      hintButton.hidden = true;
      frags.forEach(function (el) { zet(el, false); });
      feedback.textContent = spel.feedback.start;
      feedback.removeAttribute("data-toon");
      frags[0].focus({ preventScroll: true });
    });
  });
})();
