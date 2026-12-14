/* Gedeelde basis voor de drie probeeropdrachten op de landingspagina's van
   format E (_includes/varianten/probeer-sleep-prompt.html, -sorteer.html en
   -scene.html). Alleen geladen op een pagina die zo'n opdracht heeft, vóór
   het script van de opdracht zelf.

   window.preludensProbeer:
   - track(event, params)   via window.preludensTrack, met casus erbij
   - data(root)             de kopij van de opdracht (JSON uit de include)
   - sleepbaar(el, opties)  slepen met muis, vinger of pen
   - rijen(lijst, rijen)    het groepsbeeld: een balk per regel
   - klaar(root, kop, body) toon uitkomst en groepsbeeld, focus op de kop
   - opnieuw(root)          verberg ze weer
   - vul(tekst, waarden)    "{n} van {totaal}" invullen

   Meting (zie _marketing/probeer-varianten.md):
   | demo_start    | casus, demo_type, demo_position                         |
   | demo_complete | casus, demo_type, demo_position, demo_result,           |
   |               | demo_value, demo_attempt, per opdracht nog demo_items   |
   |               | of demo_hints                                           |
   demo_type is "sleep-prompt", "sorteer" of "scene". */
(function () {
  var site = window.preludensSite || {};
  var casus = site.casus || document.body.getAttribute("data-casus") || "";
  var reduceMotion = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  function track(event, params) {
    params = params || {};
    params.casus = casus;
    if (typeof window.preludensTrack === "function") {
      window.preludensTrack(event, params);
    } else {
      window.dataLayer = window.dataLayer || [];
      params.event = event;
      window.dataLayer.push(params);
    }
  }

  function data(root) {
    var el = root.querySelector("[data-pb-data]");
    try { return JSON.parse(el.textContent); } catch (e) { return null; }
  }

  function vul(tekst, waarden) {
    return String(tekst || "").replace(/\{(\w+)\}/g, function (m, sleutel) {
      return waarden && waarden[sleutel] !== undefined ? waarden[sleutel] : m;
    });
  }

  /* Slepen met pointer events, zodat muis, vinger en pen hetzelfde doen. Een
     beweging telt pas als slepen na zes pixels; daaronder blijft het een
     klik, en die handelt de opdracht zelf af (tikken is het alternatief voor
     slepen). Het element volgt de aanwijzer met transform en blijft in de
     documentstroom, dus er verspringt niets.

     opties:
     - binnen     het element waarbinnen doelen ([data-drop]) gezocht worden
     - mag()      false: nu niet slepen
     - start()    het slepen begint
     - boven(doel) het doel onder de aanwijzer wisselt (of null)
     - los(doel)  losgelaten boven een doel, of null */
  function sleepbaar(el, opties) {
    var actief = false;
    var bezig = false;
    var id = null;
    var x0 = 0;
    var y0 = 0;
    var doel = null;
    var slik = false;

    function onder(event) {
      var raak = document.elementFromPoint(event.clientX, event.clientY);
      var kandidaat = raak && raak.closest ? raak.closest("[data-drop]") : null;
      if (kandidaat && opties.binnen && !opties.binnen.contains(kandidaat)) kandidaat = null;
      return kandidaat;
    }

    function zetDoel(nieuw) {
      if (nieuw === doel) return;
      if (doel) doel.classList.remove("is-doel");
      doel = nieuw;
      if (doel) doel.classList.add("is-doel");
      if (opties.boven) opties.boven(doel);
    }

    function stop() {
      actief = false;
      bezig = false;
      el.classList.remove("is-sleep");
      el.style.transform = "";
      if (opties.binnen) opties.binnen.classList.remove("is-slepen");
      if (doel) doel.classList.remove("is-doel");
    }

    el.addEventListener("pointerdown", function (event) {
      if (event.button !== undefined && event.button > 0) return;
      if (opties.mag && !opties.mag()) return;
      actief = true;
      bezig = false;
      id = event.pointerId;
      x0 = event.clientX;
      y0 = event.clientY;
      doel = null;
      /* Meteen vastpakken: een snelle beweging verlaat het element al vóór
         de eerste pointermove, en dan komt er hier niets meer binnen. */
      try { el.setPointerCapture(id); } catch (e) { /* zonder capture: alleen trage bewegingen */ }
    });

    el.addEventListener("pointermove", function (event) {
      if (!actief || event.pointerId !== id) return;
      var dx = event.clientX - x0;
      var dy = event.clientY - y0;
      if (!bezig) {
        if (Math.abs(dx) + Math.abs(dy) < 6) return;
        bezig = true;
        el.classList.add("is-sleep");
        if (opties.binnen) opties.binnen.classList.add("is-slepen");
        if (opties.start) opties.start();
      }
      el.style.transform = "translate(" + dx + "px," + dy + "px)";
      zetDoel(onder(event));
      event.preventDefault();
    });

    el.addEventListener("pointerup", function (event) {
      if (!actief || event.pointerId !== id) return;
      var sleepte = bezig;
      var raak = sleepte ? onder(event) : null;
      stop();
      if (!sleepte) return;
      slik = true;
      window.setTimeout(function () { slik = false; }, 0);
      opties.los(raak);
      doel = null;
    });

    el.addEventListener("pointercancel", function () {
      stop();
      doel = null;
    });

    /* Na een sleepbeweging volgt nog een klik op hetzelfde element; die mag
       niet ook als tik tellen. */
    el.addEventListener("click", function (event) {
      if (!slik) return;
      slik = false;
      event.preventDefault();
      event.stopImmediatePropagation();
    }, true);
  }

  /* Het groepsbeeld: per regel een label, een balk en "n van totaal". De
     balk is neutraal; goud is alleen de regel waar jij bij hoort, en dat
     staat er ook in woorden bij. */
  function rijen(lijst, items, jijTekst) {
    lijst.innerHTML = "";
    items.forEach(function (item) {
      var li = document.createElement("li");
      li.className = "pb-rij" + (item.jij ? " pb-rij--jij" : "");
      var label = document.createElement("span");
      label.className = "pb-rij__label";
      label.textContent = item.label;
      if (item.jij) {
        var jij = document.createElement("span");
        jij.className = "pb-rij__jij";
        jij.textContent = jijTekst || "jij ook";
        label.appendChild(document.createTextNode(" "));
        label.appendChild(jij);
      }
      var balk = document.createElement("span");
      balk.className = "pb-rij__balk";
      balk.setAttribute("aria-hidden", "true");
      var vulling = document.createElement("i");
      vulling.style.setProperty("--deel", (item.n / item.totaal).toFixed(3));
      balk.appendChild(vulling);
      var n = document.createElement("span");
      n.className = "pb-rij__n";
      n.textContent = item.n + " van " + item.totaal;
      li.appendChild(label);
      li.appendChild(balk);
      li.appendChild(n);
      lijst.appendChild(li);
    });
  }

  /* kop: tekst. body: een lijst van [klasse, tekst] of DOM-nodes. */
  function klaar(root, kop, body) {
    var uitkomst = root.querySelector("[data-outcome]");
    var titel = root.querySelector("[data-outcome-title]");
    var inhoud = root.querySelector("[data-outcome-body]");
    var groep = root.querySelector("[data-group]");
    titel.textContent = kop;
    inhoud.innerHTML = "";
    (body || []).forEach(function (deel) {
      if (!deel) return;
      if (deel.nodeType) { inhoud.appendChild(deel); return; }
      var p = document.createElement("p");
      if (deel[0]) p.className = deel[0];
      p.textContent = deel[1];
      inhoud.appendChild(p);
    });
    root.classList.add("is-klaar");
    uitkomst.hidden = false;
    if (groep) groep.hidden = false;
    titel.focus({ preventScroll: true });
    var rect = uitkomst.getBoundingClientRect();
    if (rect.top < 0 || rect.top > window.innerHeight * 0.7) {
      uitkomst.scrollIntoView({ behavior: reduceMotion ? "auto" : "smooth", block: "center" });
    }
  }

  function opnieuw(root) {
    root.classList.remove("is-klaar");
    root.removeAttribute("data-result-state");
    root.querySelector("[data-outcome]").hidden = true;
    var groep = root.querySelector("[data-group]");
    if (groep) groep.hidden = true;
    /* De uitkomst stond gecentreerd in beeld; nu hij weg is, kan het
       speelvlak boven de rand staan. */
    var rect = root.getBoundingClientRect();
    if (rect.top < 0) root.scrollIntoView({ behavior: reduceMotion ? "auto" : "smooth", block: "start" });
  }

  function label(klasse, tekst) {
    var span = document.createElement("span");
    span.className = klasse;
    span.textContent = tekst;
    return span;
  }

  window.preludensProbeer = {
    track: track,
    data: data,
    vul: vul,
    sleepbaar: sleepbaar,
    rijen: rijen,
    klaar: klaar,
    opnieuw: opnieuw,
    label: label,
    reduceMotion: reduceMotion
  };
})();
