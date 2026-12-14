/* Probeeropdracht 3, "lees mee voor je verstuurt"
   (_includes/varianten/probeer-scene.html). Kopij:
   probeer_varianten.scene.spel in de casusdata. Basis: probeer-kern.js
   (meting, kopij, invullen); uitkomst en groepskader tekent dit script zelf.

   De prompt bestaat uit gewone tekst en stukken waar je op kunt tikken. Een
   stuk is "risico" (hoort er niet in), "nodig" (moet blijven) of "combi"
   (functie en vestiging: elk apart kan, samen wijzen ze één persoon aan).
   Aan de buitenkant zie je dat verschil niet. Tikken haalt een stuk weg: het
   wordt doorgestreept en zo nodig vervangen door een neutrale omschrijving.
   Nog een tik zet het terug.

   Vóór het versturen is er geen oordeel. Er loopt alleen een teller mee
   ("2 stukken weggehaald"). Wie 25 seconden niets doet, krijgt één keer een
   controlevraag te zien; die zegt niets over wat goed of fout is.

   Na het versturen:
   - "goed"        niets herkenbaars of gevoeligs meer, alles wat nodig was staat er
   - "kaal"        niets herkenbaars of gevoeligs meer, maar ook iets weg wat nodig was
   - "herkenbaar"  naam en nummer zijn weg, functie en vestiging staan er allebei nog
   - "meegestuurd" er stond nog een ander risico in
   De assistent antwoordt naar wat hij kreeg (goed, vaag of zakelijk), en
   elk stuk krijgt uitleg bij wat je ermee deed.

   Meting: demo_start bij de eerste tik; demo_complete met demo_result,
   demo_items (wat ten onrechte bleef staan), demo_value (hoeveel),
   demo_hints (0 of 1) en demo_attempt. */
(function () {
  var pb = window.preludensProbeer;
  if (!pb) return;

  document.querySelectorAll('[data-pb="scene"]').forEach(function (root) {
    var spel = pb.data(root);
    if (!spel) return;

    var position = root.getAttribute("data-position") || "probeer";
    var status = root.querySelector("[data-status]");
    var hintEl = root.querySelector("[data-hint]");
    var send = root.querySelector("[data-send]");
    var sent = root.querySelector("[data-sent]");
    var again = root.querySelector("[data-again]");
    var outcome = root.querySelector("[data-outcome]");
    var outcomeTitle = root.querySelector("[data-outcome-title]");
    var outcomeReply = root.querySelector("[data-outcome-reply]");
    var outcomeAfter = root.querySelector("[data-outcome-after]");
    var outcomeBody = root.querySelector("[data-outcome-body]");
    var group = root.querySelector("[data-group]");
    var frags = Array.prototype.slice.call(root.querySelectorAll("[data-frag]"));
    var stukken = spel.prompt.filter(function (p) { return p.id; });

    var started = false;
    var locked = false;
    var attempt = 0;
    var hints = 0;
    var timer = null;

    root.classList.add("is-ready");

    function el(id) { return root.querySelector('[data-frag="' + id + '"]'); }
    function weg(id) { return el(id).classList.contains("is-weg"); }

    function teller() {
      var n = frags.filter(function (f) { return f.classList.contains("is-weg"); }).length;
      status.textContent = n === 0 ? spel.status.geen : (n === 1 ? spel.status.een : pb.vul(spel.status.meer, { n: n }));
    }

    function wisHint() {
      window.clearTimeout(timer);
      hintEl.hidden = true;
      hintEl.textContent = "";
    }

    /* Eén keer per poging, na 25 seconden zonder tik. */
    function wacht() {
      window.clearTimeout(timer);
      if (locked || hints > 0) return;
      timer = window.setTimeout(function () {
        if (locked) return;
        hints = 1;
        hintEl.textContent = spel.hint;
        hintEl.hidden = false;
      }, 25000);
    }

    function start() {
      if (started) return;
      started = true;
      pb.track("demo_start", { demo_type: "scene", demo_position: position });
    }

    function zet(f, haalWeg) {
      f.classList.toggle("is-weg", haalWeg);
      f.setAttribute("aria-pressed", haalWeg ? "true" : "false");
      var nieuw = f.querySelector(".pb-frag__nieuw");
      if (nieuw) nieuw.hidden = !haalWeg;
      f.querySelector("[data-frag-state]").textContent = haalWeg ? " (" + spel.weg_label + ")" : "";
    }

    function tik(f) {
      if (locked) return;
      start();
      hintEl.hidden = true;
      zet(f, !f.classList.contains("is-weg"));
      teller();
      wacht();
    }

    function slot(dicht) {
      locked = dicht;
      root.classList.toggle("is-klaar", dicht);
      frags.forEach(function (f) {
        f.setAttribute("tabindex", dicht ? "-1" : "0");
        if (dicht) f.setAttribute("aria-disabled", "true");
        else f.removeAttribute("aria-disabled");
      });
      send.hidden = dicht;
      sent.hidden = !dicht;
    }

    frags.forEach(function (f) {
      f.setAttribute("role", "button");
      f.setAttribute("tabindex", "0");
      f.setAttribute("aria-pressed", "false");
      f.addEventListener("click", function () { tik(f); });
      f.addEventListener("keydown", function (event) {
        if (event.key !== "Enter" && event.key !== " ") return;
        event.preventDefault();
        tik(f);
      });
    });

    /* De klok voor de controlevraag loopt pas als het blok in beeld is. */
    if ("IntersectionObserver" in window) {
      var kijk = new IntersectionObserver(function (entries) {
        if (!entries[0].isIntersecting) return;
        kijk.disconnect();
        wacht();
      }, { threshold: 0.4 });
      kijk.observe(root.querySelector("[data-play]"));
    }

    function regel(kop, tekst) {
      var li = document.createElement("li");
      var sterk = document.createElement("strong");
      sterk.textContent = kop;
      li.appendChild(sterk);
      li.appendChild(document.createTextNode(" " + tekst));
      return li;
    }

    function lijst(titel, regels) {
      var deel = document.createDocumentFragment();
      var kop = document.createElement("h3");
      kop.className = "pb-stukken__kop";
      kop.textContent = titel;
      var ul = document.createElement("ul");
      ul.className = "pb-stukken";
      regels.forEach(function (r) { ul.appendChild(r); });
      deel.appendChild(kop);
      deel.appendChild(ul);
      return deel;
    }

    send.addEventListener("click", function () {
      if (locked) return;
      start();
      wisHint();
      attempt += 1;
      slot(true);

      var functieStaat = !weg("functie");
      var vestigingStaat = !weg("vestiging");
      var samen = functieStaat && vestigingStaat;
      var direct = !weg("naam") || !weg("nummer");
      var herkenbaar = direct || samen;

      var rest = stukken.filter(function (p) { return p.soort === "risico" && !weg(p.id); });
      var gemist = stukken.filter(function (p) { return p.soort === "nodig" && weg(p.id); });
      var blijft = rest.map(function (p) { return p.id; });
      if (samen) blijft.push("functie+vestiging");

      var sleutel;
      if (!blijft.length) sleutel = gemist.length ? "kaal" : "goed";
      else if (!direct && samen) sleutel = "herkenbaar";
      else sleutel = "meegestuurd";

      var antwoord = "goed";
      if (weg("vraag") || weg("situatie")) antwoord = "vaag";
      else if (weg("toon")) antwoord = "zakelijk";

      var u = spel.uitkomst[sleutel];
      outcomeTitle.textContent = sleutel === "meegestuurd" && antwoord === "vaag" ? u.kop_vaag : u.kop;
      outcomeReply.textContent = spel.uitkomst.antwoord[antwoord];
      outcomeAfter.textContent = u.na || "";
      outcomeAfter.hidden = !u.na;
      root.querySelectorAll("[data-outcome-img]").forEach(function (img) {
        img.hidden = img.getAttribute("data-outcome-img") !== sleutel;
      });

      /* Per stuk: wat je ermee deed en wat dat betekent. Functie en
         vestiging krijgen samen één regel, op de plek van de functie. */
      var anders = [];
      var klopt = [];
      stukken.forEach(function (p) {
        if (p.id === "vestiging") return;
        if (p.id === "functie") {
          var c = spel.combi[samen ? "beide_staan" : (functieStaat ? "functie_staat" : (vestigingStaat ? "vestiging_staat" : "beide_weg"))];
          (samen ? anders : klopt).push(regel(c.kop, c.tekst));
          return;
        }
        var staat = !weg(p.id);
        var fout = p.soort === "risico" ? staat : !staat;
        var tekst = staat ? p.staat : p.weg;
        if (staat && herkenbaar && p.staat_herkenbaar) tekst = p.staat_herkenbaar;
        (fout ? anders : klopt).push(regel(pb.vul(staat ? spel.stuk.staat : spel.stuk.weg, { naam: p.naam }), tekst));
      });

      var t = spel.uitkomst.stukken;
      outcomeBody.innerHTML = "";
      if (anders.length) outcomeBody.appendChild(lijst(t.anders, anders));
      if (klopt.length) outcomeBody.appendChild(lijst(anders.length ? t.rest : t.alle, klopt));

      root.setAttribute("data-result-state", sleutel);
      outcome.hidden = false;
      group.hidden = false;
      outcomeTitle.focus({ preventScroll: true });
      outcome.scrollIntoView({ behavior: pb.reduceMotion ? "auto" : "smooth", block: "start" });

      pb.track("demo_complete", {
        demo_type: "scene",
        demo_position: position,
        demo_result: sleutel,
        demo_items: blijft.join(","),
        demo_value: blijft.length,
        demo_hints: hints,
        demo_attempt: attempt
      });
    });

    again.addEventListener("click", function () {
      outcome.hidden = true;
      group.hidden = true;
      root.removeAttribute("data-result-state");
      hints = 0;
      slot(false);
      frags.forEach(function (f) { zet(f, false); });
      teller();
      wisHint();
      wacht();
      frags[0].focus({ preventScroll: true });
      root.scrollIntoView({ behavior: pb.reduceMotion ? "auto" : "smooth", block: "start" });
    });
  });
})();
