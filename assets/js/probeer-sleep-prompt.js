/* Probeeropdracht 1, "bouw de prompt"
   (_includes/varianten/probeer-sleep-prompt.html). Kopij:
   probeer_varianten.sleep-prompt.spel in de casusdata. Basis:
   probeer-kern.js.

   De spelregels. Een notitie ligt bij je notities of in de prompt.
   - context: de vraag, het onderwerp en één van de twee achtergronden
     tellen elk voor één (0 tot 3). Vanaf 2 kan de assistent je helpen.
   - herkenbaar: de naam, of functie en vestiging samen, wijzen één persoon
     aan (niveau 2). Alleen functie of alleen vestiging is niveau 1.
   - gevoelig: de notitie over ziekte ligt in de prompt.
   De feedback kiest de zwaarste combinatie die nu geldt; de sleutels staan
   in spel.feedback. Na "Verstuur" volgt één van vijf uitkomsten
   (spel.uitkomst): herkenbaar-gevoelig, herkenbaar, gevoelig, te-weinig of
   goed.

   Meting: demo_start bij de eerste notitie; demo_complete met demo_result
   (de uitkomst), demo_items (de notities in de prompt, op alfabet),
   demo_value (hoeveel) en demo_attempt. */
(function () {
  var pb = window.preludensProbeer;
  if (!pb) return;

  document.querySelectorAll('[data-pb="sleep-prompt"]').forEach(function (root) {
    var spel = pb.data(root);
    if (!spel) return;

    var position = root.getAttribute("data-position") || "probeer";
    var tray = root.querySelector("[data-tray]");
    var zone = root.querySelector("[data-zone]");
    var leeg = root.querySelector("[data-empty]");
    var feedback = root.querySelector("[data-feedback]");
    var send = root.querySelector("[data-send]");
    var again = root.querySelector("[data-again]");
    var play = root.querySelector("[data-play]");
    var cards = Array.prototype.slice.call(root.querySelectorAll("[data-card]"));
    var volgorde = cards.map(function (c) { return c.getAttribute("data-card"); });
    var total = 1;
    var basis = (spel.groep && spel.groep.aantallen) || {};
    var groepGrootte = 11;

    var started = false;
    var locked = false;
    var attempt = 0;

    root.classList.add("is-ready");

    function inPrompt(id) {
      var card = root.querySelector('[data-card="' + id + '"]');
      return card && card.parentNode === zone;
    }

    function stand() {
      var heeft = {};
      volgorde.forEach(function (id) { heeft[id] = inPrompt(id); });
      var context = (heeft.vraag ? 1 : 0) + (heeft.onderwerp ? 1 : 0) + (heeft.afwezig || heeft.ziekte ? 1 : 0);
      var combinatie = heeft.functie && heeft.vestiging;
      var herkenbaar = heeft.naam || combinatie ? 2 : (heeft.functie || heeft.vestiging ? 1 : 0);
      var aantal = volgorde.filter(function (id) { return heeft[id]; }).length;
      return { heeft: heeft, context: context, herkenbaar: herkenbaar, combinatie: combinatie, gevoelig: heeft.ziekte, aantal: aantal };
    }

    function feedbackSleutel(s) {
      if (s.aantal === 0) return "leeg";
      if (s.heeft.naam && s.gevoelig) return "naam-ziekte";
      if (s.heeft.naam) return "naam";
      if (s.combinatie && s.gevoelig) return "combinatie-ziekte";
      if (s.combinatie) return "combinatie";
      if (s.gevoelig && s.heeft.afwezig) return "dubbel";
      if (s.gevoelig) return "ziekte";
      if (s.context >= 2) return "goed";
      if (s.herkenbaar === 1) return "enkel";
      return "weinig";
    }

    function uitkomstSleutel(s) {
      if (s.herkenbaar === 2 && s.gevoelig) return "herkenbaar-gevoelig";
      if (s.herkenbaar === 2) return "herkenbaar";
      if (s.gevoelig) return "gevoelig";
      if (s.context < 2) return "te-weinig";
      return "goed";
    }

    function meter(naam, niveau) {
      var el = root.querySelector('[data-meter="' + naam + '"]');
      el.setAttribute("data-level", String(niveau));
      el.querySelector("[data-meter-value]").textContent = spel.meters[naam].niveaus[niveau];
    }

    function update() {
      var s = stand();
      meter("context", s.context);
      meter("herkenbaar", s.herkenbaar);
      leeg.hidden = s.aantal > 0;
      var sleutel = feedbackSleutel(s);
      feedback.textContent = spel.feedback[sleutel];
      feedback.setAttribute("data-toon", sleutel === "goed" ? "goed" : (s.herkenbaar === 2 || s.gevoelig ? "let-op" : "neutraal"));
    }

    function start() {
      if (started) return;
      started = true;
      pb.track("demo_start", { demo_type: "sleep-prompt", demo_position: position });
    }

    function zet(card, naarPrompt) {
      if (locked) return;
      var had = document.activeElement === card;
      if (naarPrompt) {
        zone.appendChild(card);
      } else {
        /* Terug op de oude plek tussen de notities. */
        var index = cards.indexOf(card);
        var na = null;
        for (var i = index + 1; i < cards.length; i++) {
          if (cards[i].parentNode === tray) { na = cards[i]; break; }
        }
        tray.insertBefore(card, na);
      }
      card.setAttribute("aria-pressed", naarPrompt ? "true" : "false");
      card.querySelector("[data-card-state]").textContent = naarPrompt ? ", staat in je prompt" : ", ligt bij je notities";
      if (had) card.focus({ preventScroll: true });
      start();
      update();
    }

    cards.forEach(function (card) {
      card.addEventListener("click", function () {
        zet(card, card.parentNode !== zone);
      });
      pb.sleepbaar(card, {
        binnen: play,
        mag: function () { return !locked; },
        los: function (doel) {
          if (!doel) return;
          var naar = doel.getAttribute("data-drop") === "prompt";
          if (naar !== (card.parentNode === zone)) zet(card, naar);
        }
      });
    });

    function tekenGroep(s) {
      var items = spel.kaarten.map(function (k) {
        var mee = s.heeft[k.id];
        return {
          label: k.label + ": " + k.tekst,
          n: (basis[k.id] || 0) + (mee ? 1 : 0),
          totaal: groepGrootte + total,
          jij: mee
        };
      });
      pb.rijen(root.querySelector("[data-rows]"), items, spel.groep.jij);
    }

    send.addEventListener("click", function () {
      if (locked) return;
      start();
      locked = true;
      attempt += 1;
      var s = stand();
      var sleutel = uitkomstSleutel(s);
      var u = spel.uitkomst[sleutel];
      root.setAttribute("data-result-state", sleutel);

      var gevolg = document.createElement("p");
      gevolg.className = "pb__gevolg";
      gevolg.appendChild(pb.label("pb__gevolg-label", spel.antwoord.label));
      gevolg.appendChild(document.createTextNode(" " + (s.context >= 2 ? spel.antwoord.genoeg : spel.antwoord.weinig)));

      var body = [gevolg, ["", u.tekst]];
      if (u.hint) {
        var hint = document.createElement("p");
        hint.className = "pb__hint";
        hint.appendChild(pb.label("pb__hint-label", spel.hint_label || "Hint"));
        hint.appendChild(document.createTextNode(" " + u.hint));
        body.push(hint);
        var terug = document.createElement("button");
        terug.type = "button";
        terug.className = "pb__knop";
        terug.textContent = spel.opnieuw;
        terug.addEventListener("click", function () {
          locked = false;
          pb.opnieuw(root);
          update();
          var eerste = zone.querySelector("[data-card]") || tray.querySelector("[data-card]");
          if (eerste) eerste.focus({ preventScroll: true });
        });
        body.push(terug);
      }

      tekenGroep(s);
      pb.klaar(root, u.kop, body);
      pb.track("demo_complete", {
        demo_type: "sleep-prompt",
        demo_position: position,
        demo_result: sleutel,
        demo_items: volgorde.filter(function (id) { return s.heeft[id]; }).sort().join(","),
        demo_value: s.aantal,
        demo_attempt: attempt
      });
    });

    again.addEventListener("click", function () {
      locked = false;
      pb.opnieuw(root);
      cards.forEach(function (card) {
        tray.appendChild(card);
        card.setAttribute("aria-pressed", "false");
        card.querySelector("[data-card-state]").textContent = ", ligt bij je notities";
      });
      update();
      cards[0].focus({ preventScroll: true });
    });

    update();
  });
})();
