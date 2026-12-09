/* Format E (_includes/varianten/pagina-e.html): de vaste knop onderaan op
   een telefoon. Zichtbaar zodra de hero uit beeld is, verborgen zolang de
   afsluiting (kennismaking en formulier) in beeld is. Het klikken zelf meet
   tracking.js al als cta_click met cta_position "sticky". */
(function () {
  var sticky = document.querySelector("[data-lv-sticky]");
  var hero = document.getElementById("hero");
  var slot = document.getElementById("afspraak");
  var form = document.getElementById("actie");
  if (!sticky || !hero || !("IntersectionObserver" in window)) return;

  var heroVisible = true;
  var endVisible = false;

  function update() {
    sticky.hidden = heroVisible || endVisible;
  }

  new IntersectionObserver(function (entries) {
    heroVisible = entries[0].isIntersecting;
    update();
  }).observe(hero);

  var seen = {};
  var end = new IntersectionObserver(function (entries) {
    entries.forEach(function (e) { seen[e.target.id] = e.isIntersecting; });
    endVisible = !!(seen.afspraak || seen.actie);
    update();
  });
  if (slot) end.observe(slot);
  if (form) end.observe(form);
})();
