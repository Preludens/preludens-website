/* Probeeropdracht 2, "vijf vragen, drie afspraken"
   (_includes/varianten/probeer-sorteer.html). Kopij:
   probeer_varianten.sorteer.spel in de casusdata. Basis: probeer-kern.js.

   Eén vraag tegelijk. Sleep hem naar een vak, tik op een vak of toets 1, 2
   of 3. Elke combinatie van vraag en vak heeft een reactie met een oordeel:
   - goed  het vak dat bij de afspraken hoort; de kaart blijft liggen;
   - kan   mag ook (voorzichtiger dan nodig); de kaart blijft liggen, maar
           telt niet als in één keer goed;
   - mis   de kaart gaat terug. Na twee missers op dezelfde vraag licht de
           afspraak op die erbij hoort, met een hint.

   Meting: demo_start bij de eerste poging; per poging question_answer
   (question_id, answer, question_type "sorteer", answer_order,
   answer_result); na de laatste vraag demo_complete met demo_result
   ("3-van-5"), demo_value (in één keer goed) en demo_attempt. */
(function () {
  var pb = window.preludensProbeer;
  if (!pb) return;

  document.querySelectorAll('[data-pb="sorteer"]').forEach(function (root) {
    var spel = pb.data(root);
    if (!spel) return;

    var position = root.getAttribute("data-position") || "probeer";
    var play = root.querySelector("[data-play]");
    var deck = root.querySelector("[data-deck]");
    var counter = root.querySelector("[data-counter]");
    var feedback = root.querySelector("[data-feedback]");
    var again = root.querySelector("[data-again]");
    var controls = root.querySelector("[data-controls]");
    var bins = Array.prototype.slice.call(root.querySelectorAll("[data-bin]"));
    var cards = Array.prototype.slice.call(deck.querySelectorAll("[data-card]"));
    var rules = root.querySelectorAll("[data-rule]");
    var basis = (spel.groep && spel.groep.aantallen) || {};
    var groepGrootte = 11;

    var index = 0;
    var tries = 0;
    var started = false;
    var attempt = 0;
    var eersteKeer = {};

    root.classList.add("is-ready");

    function kaart() { return spel.kaarten[index]; }
    function bak(id) { return spel.bakken.filter(function (b) { return b.id === id; })[0]; }

    function toon() {
      cards.forEach(function (el, i) { el.hidden = i !== index; });
      rules.forEach(function (r) { r.classList.remove("is-hint"); });
      var klaar = index >= spel.kaarten.length;
      deck.hidden = klaar;
      counter.textContent = klaar ? "" : pb.vul(spel.teller, { n: index + 1, totaal: spel.kaarten.length });
      bins.forEach(function (b) { b.disabled = klaar; });
    }

    function zeg(oordeel, wie, tekst, hint) {
      feedback.innerHTML = "";
      feedback.setAttribute("data-toon", oordeel);
      var kop = document.createElement("p");
      kop.className = "pb__oordeel";
      kop.appendChild(pb.label("pb__oordeel-merk", spel.oordelen[oordeel]));
      kop.appendChild(document.createTextNode(" " + wie));
      var p = document.createElement("p");
      p.textContent = tekst;
      feedback.appendChild(kop);
      feedback.appendChild(p);
      if (hint) {
        var h = document.createElement("p");
        h.className = "pb__hint";
        h.textContent = hint;
        feedback.appendChild(h);
      }
    }

    function start() {
      if (started) return;
      started = true;
      attempt += 1;
      pb.track("demo_start", { demo_type: "sorteer", demo_position: position });
    }

    function einde() {
      var goed = spel.kaarten.filter(function (k) { return eersteKeer[k.id]; }).length;
      var totaal = spel.kaarten.length;
      var items = spel.kaarten.map(function (k) {
        return {
          label: k.kort + " (" + k.wie.split(",")[0] + ")",
          n: (basis[k.id] || 0) + (eersteKeer[k.id] ? 1 : 0),
          totaal: groepGrootte + 1,
          jij: !!eersteKeer[k.id]
        };
      });
      pb.rijen(root.querySelector("[data-rows]"), items, spel.groep.jij);
      controls.hidden = true;
      root.setAttribute("data-result-state", goed === totaal ? "alles" : "deels");
      pb.klaar(root, pb.vul(spel.uitkomst.kop, { n: goed, totaal: totaal }), [
        ["", goed === totaal ? spel.uitkomst.alles : spel.uitkomst.deels]
      ]);
      pb.track("demo_complete", {
        demo_type: "sorteer",
        demo_position: position,
        demo_result: goed + "-van-" + totaal,
        demo_value: goed,
        demo_attempt: attempt
      });
    }

    function plaats(binId) {
      if (index >= spel.kaarten.length) return;
      var k = kaart();
      var r = k.reacties[binId];
      if (!r) return;
      start();
      tries += 1;
      pb.track("question_answer", {
        question_id: spel.id + "-" + k.id,
        answer: binId,
        question_type: "sorteer",
        answer_order: tries,
        answer_result: r.oordeel
      });

      if (r.oordeel === "mis") {
        var hint = "";
        if (tries >= 2) {
          hint = pb.vul(spel.hint, { n: k.afspraak });
          rules.forEach(function (rule) {
            rule.classList.toggle("is-hint", rule.getAttribute("data-rule") === String(k.afspraak));
          });
        }
        zeg("mis", k.wie, r.tekst, hint);
        var el = cards[index];
        if (!pb.reduceMotion) {
          el.classList.remove("is-terug");
          void el.offsetWidth;
          el.classList.add("is-terug");
        }
        return;
      }

      eersteKeer[k.id] = tries === 1 && r.oordeel === "goed";
      zeg(r.oordeel, k.wie, r.tekst, "");
      var binEl = root.querySelector('[data-bin="' + binId + '"]');
      var inhoud = binEl.querySelector("[data-bin-content]");
      var tag = document.createElement("span");
      tag.className = "pb-bak__kaart";
      tag.textContent = k.wie.split(",")[0];
      var sr = document.createElement("span");
      sr.className = "sr-only";
      sr.textContent = " ligt hier. ";
      tag.appendChild(sr);
      inhoud.appendChild(tag);

      index += 1;
      tries = 0;
      toon();
      if (index >= spel.kaarten.length) einde();
    }

    bins.forEach(function (b) {
      b.addEventListener("click", function () { plaats(b.getAttribute("data-bin")); });
    });

    cards.forEach(function (el) {
      pb.sleepbaar(el, {
        binnen: play,
        mag: function () { return index < spel.kaarten.length; },
        los: function (doel) {
          if (doel && doel.hasAttribute("data-bin")) plaats(doel.getAttribute("data-bin"));
        }
      });
    });

    /* 1, 2 en 3 kiezen een vak, zolang de focus binnen de opdracht ligt. */
    root.addEventListener("keydown", function (event) {
      if (event.altKey || event.ctrlKey || event.metaKey) return;
      var n = parseInt(event.key, 10);
      if (!n || n > bins.length) return;
      event.preventDefault();
      plaats(bins[n - 1].getAttribute("data-bin"));
    });

    again.addEventListener("click", function () {
      pb.opnieuw(root);
      index = 0;
      tries = 0;
      started = false;
      eersteKeer = {};
      feedback.innerHTML = "";
      feedback.removeAttribute("data-toon");
      controls.hidden = false;
      root.querySelectorAll("[data-bin-content]").forEach(function (c) { c.innerHTML = ""; });
      toon();
      bins[0].focus({ preventScroll: true });
    });

    toon();
  });
})();
