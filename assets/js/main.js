(function () {
  var toggle = document.querySelector("[data-nav-toggle]");
  var nav = document.querySelector("[data-nav]");

  if (toggle && nav) {
    toggle.addEventListener("click", function () {
      var open = nav.classList.toggle("is-open");
      toggle.setAttribute("aria-expanded", open ? "true" : "false");
    });

    nav.querySelectorAll("a").forEach(function (link) {
      link.addEventListener("click", function () {
        nav.classList.remove("is-open");
        toggle.setAttribute("aria-expanded", "false");
      });
    });
  }
})();

/* Sticky header shrink on scroll (normale pagina's + homepage fixed header) */
(function () {
  var header = document.querySelector("[data-header]");
  if (!header) return;

  var threshold = 40;
  var ticking = false;

  function update() {
    ticking = false;
    header.classList.toggle("is-shrunk", window.scrollY > threshold);
  }

  function onScroll() {
    if (!ticking) {
      ticking = true;
      window.requestAnimationFrame(update);
    }
  }

  update();
  window.addEventListener("scroll", onScroll, { passive: true });
})();

(function () {
  var root = document.querySelector("[data-verhalen-filters]");
  if (!root) return;

  var tabs = root.querySelectorAll("[data-verhaal-filter]");
  var grid = document.querySelector("[data-verhalen-grid]");

  // Op "Alle" staan de soorten door elkaar, niet per soort achter elkaar.
  if (grid) {
    var buckets = { projecten: [], kennis: [], diensten: [], demos: [], whitepapers: [] };
    Array.prototype.forEach.call(grid.querySelectorAll("[data-verhaal-type]"), function (node) {
      var type = node.getAttribute("data-verhaal-type") || "projecten";
      if (!buckets[type]) buckets[type] = [];
      buckets[type].push(node);
    });
    var mixOrder = ["projecten", "kennis", "diensten", "demos", "whitepapers"];
    var mixed = [];
    var left = true;
    while (left) {
      left = false;
      mixOrder.forEach(function (type) {
        if (buckets[type] && buckets[type].length) {
          mixed.push(buckets[type].shift());
          left = true;
        }
      });
    }
    mixed.forEach(function (node) {
      grid.appendChild(node);
    });
  }
  var empty = document.querySelector("[data-verhalen-empty]");
  var featured = document.querySelector("[data-verhalen-featured]");
  var pager = document.querySelector("[data-verhalen-pager]");
  var dots = pager ? pager.querySelector("[data-verhalen-dots]") : null;
  var searchInput = root.querySelector("[data-verhalen-search]");
  var searchClear = root.querySelector("[data-verhalen-search-clear]");
  var searchEmpty = document.querySelector("[data-verhalen-search-empty]");
  var searchForm = searchInput ? searchInput.closest("form") : null;
  var items = grid ? grid.querySelectorAll("[data-verhaal-type]") : [];
  var pageSize = 6;
  var pageIndex = 0;
  var activeFilter = "all";
  var searchQuery = "";
  var tileMotion = document.body.classList.contains("page-verhalen-test") && !window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  var tilesBooted = false;
  var tileObserver = null;
  var panel = document.getElementById("verhalen-panel");
  var validFilters = ["all", "projecten", "kennis", "diensten", "whitepapers", "demos"];
  var emptyTitle = empty ? empty.querySelector(".verhalen-empty__title") : null;
  var emptyText = empty ? empty.querySelector(".verhalen-empty__text") : null;
  var emptyCopy = {
    whitepapers: {
      title: emptyTitle ? emptyTitle.getAttribute("data-whitepapers-title") || emptyTitle.textContent : "",
      text: emptyText ? emptyText.getAttribute("data-whitepapers-text") || emptyText.textContent : ""
    },
    demos: {
      title: emptyTitle ? emptyTitle.getAttribute("data-demos-title") || "" : "",
      text: emptyText ? emptyText.getAttribute("data-demos-text") || "" : ""
    }
  };

  function setActiveTab(activeFilter) {
    tabs.forEach(function (tab) {
      var isActive = tab.getAttribute("data-verhaal-filter") === activeFilter;
      tab.classList.toggle("is-active", isActive);
      tab.setAttribute("aria-selected", isActive ? "true" : "false");
      // Rollende tabindex: alleen de actieve tab staat in de tabvolgorde, de
      // rest bereik je met de pijltjes. Dat hoort bij role="tablist".
      tab.setAttribute("tabindex", isActive ? "0" : "-1");
      if (isActive && panel) {
        panel.setAttribute("aria-labelledby", tab.id);
      }
    });
  }

  function matchesQuery(item) {
    if (!searchQuery) return true;
    var hay = (item.textContent || "").toLowerCase();
    var words = searchQuery.toLowerCase().split(/\s+/);
    for (var i = 0; i < words.length; i++) {
      if (words[i] && hay.indexOf(words[i]) === -1) return false;
    }
    return true;
  }

  function clearSearchField() {
    searchQuery = "";
    if (searchInput) searchInput.value = "";
    if (searchClear) searchClear.hidden = true;
  }

  function applyFilter(filter, resetSearch) {
    if (validFilters.indexOf(filter) === -1) {
      filter = "all";
    }

    activeFilter = filter;
    if (resetSearch) clearSearchField();

    setActiveTab(filter);

    if (empty) empty.hidden = true;
    if (searchEmpty) searchEmpty.hidden = true;
    if (grid) grid.hidden = false;

    // Uitgelicht blijft altijd zichtbaar (highlight, onafhankelijk van filter)
    if (featured) {
      featured.hidden = false;
    }

    var visibleCount = 0;
    var matched = [];

    items.forEach(function (item) {
      var type = item.getAttribute("data-verhaal-type");
      var show = (filter === "all" || type === filter) && matchesQuery(item);
      if (pager) {
        item.setAttribute("data-page-match", show ? "true" : "false");
        if (show) matched.push(item);
      } else {
        item.hidden = !show;
      }
      if (show) visibleCount += 1;
    });

    if (pager) {
      pageIndex = 0;
      showPage(matched);
    }

    if (searchQuery && visibleCount === 0) {
      if (grid) grid.hidden = true;
      if (pager) pager.hidden = true;
      if (empty) empty.hidden = true;
      if (searchEmpty) searchEmpty.hidden = false;
      return;
    }

    if ((filter === "whitepapers" || filter === "demos") && visibleCount === 0) {
      var featuredHasType = featured && featured.querySelector('[data-verhaal-type="' + filter + '"]');
      if (grid) grid.hidden = true;
      if (!featuredHasType && empty) {
        empty.hidden = false;
        var copy = emptyCopy[filter];
        if (copy && emptyTitle) emptyTitle.textContent = copy.title;
        if (copy && emptyText) emptyText.textContent = copy.text;
      }
    }
  }

  if (tileMotion && grid && "IntersectionObserver" in window) {
    grid.addEventListener("animationend", function (event) {
      if (event.animationName !== "strip-tile-grow") return;
      var tile = event.target.closest(".strip-tile");
      if (!tile) return;
      tile.classList.add("is-settled");
      tile.style.animationDelay = "0ms";
    });

    var pendingGrow = [];
    var growFrame = 0;

    function flushGrow() {
      growFrame = 0;
      var batch = pendingGrow;
      pendingGrow = [];
      batch.sort(function (a, b) {
        if (a === b) return 0;
        return a.compareDocumentPosition(b) & Node.DOCUMENT_POSITION_FOLLOWING ? -1 : 1;
      });
      batch.forEach(function (item, index) {
        growTile(item, index * 90);
        tileObserver.unobserve(item);
      });
    }

    tileObserver = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (!entry.isIntersecting || entry.target.hidden) return;
        if (pendingGrow.indexOf(entry.target) === -1) pendingGrow.push(entry.target);
      });
      if (!growFrame && pendingGrow.length) {
        growFrame = window.requestAnimationFrame(flushGrow);
      }
    }, { rootMargin: "0px 0px -8% 0px", threshold: 0.12 });
  }

  function growTile(item, delay) {
    var tile = item.querySelector(".strip-tile");
    if (!tile || item.hidden) return;
    tile.style.animationDelay = delay + "ms";
    tile.classList.remove("strip-tile--enter");
    tile.classList.add("is-grown");
  }

  function revealTiles(fast) {
    if (!tileMotion) return;
    if (grid) grid.classList.toggle("is-fast", !!fast);
    var visible = [];
    items.forEach(function (item) {
      var tile = item.querySelector(".strip-tile");
      if (!tile) return;
      tile.classList.remove("is-grown", "is-settled");
      tile.classList.add("strip-tile--enter");
      tile.style.animationDelay = "0ms";
      if (tileObserver) tileObserver.unobserve(item);
      if (!item.hidden) visible.push(item);
    });

    window.requestAnimationFrame(function () {
      window.requestAnimationFrame(function () {
        var step = fast ? 45 : 90;
        var queued = 0;
        visible.forEach(function (item) {
          var rect = item.getBoundingClientRect();
          var inView = rect.bottom > 0 && rect.top < window.innerHeight * 0.92;
          if (fast || inView) {
            growTile(item, Math.min(queued * step, fast ? 180 : 400));
            queued += 1;
          } else if (tileObserver) {
            tileObserver.observe(item);
          }
        });
      });
    });
  }

  function showPage(matched) {
    var pages = Math.ceil(matched.length / pageSize);
    if (pages < 1) {
      pager.hidden = true;
      if (dots) dots.innerHTML = "";
      items.forEach(function (item) {
        if (item.getAttribute("data-page-match") !== "true") item.hidden = true;
      });
      return;
    }

    pager.hidden = pages < 2;
    if (pageIndex > pages - 1) pageIndex = pages - 1;
    if (pageIndex < 0) pageIndex = 0;

    var start = pageIndex * pageSize;
    var end = start + pageSize;
    var matchIndex = 0;

    items.forEach(function (item) {
      if (item.getAttribute("data-page-match") !== "true") {
        item.hidden = true;
        return;
      }
      item.hidden = matchIndex < start || matchIndex >= end;
      matchIndex += 1;
    });

    if (tileMotion) {
      revealTiles(tilesBooted);
      tilesBooted = true;
    }

    if (!dots || pages < 2) {
      if (dots) dots.innerHTML = "";
      return;
    }
    dots.innerHTML = "";
    for (var i = 0; i < pages; i++) {
      var current = i === pageIndex;
      var dot = document.createElement("button");
      dot.type = "button";
      dot.className = "strip-pager__dot" + (current ? " is-active" : "");
      dot.setAttribute("role", "tab");
      dot.setAttribute("data-verhalen-page", String(i));
      dot.setAttribute("aria-label", "Pagina " + (i + 1));
      dot.setAttribute("aria-selected", current ? "true" : "false");
      dots.appendChild(dot);
    }
  }

  function matchedItems() {
    var list = [];
    items.forEach(function (item) {
      if (item.getAttribute("data-page-match") === "true") list.push(item);
    });
    return list;
  }

  if (dots) {
    dots.addEventListener("click", function (event) {
      var dot = event.target.closest("[data-verhalen-page]");
      if (!dot) return;
      pageIndex = parseInt(dot.getAttribute("data-verhalen-page"), 10) || 0;
      showPage(matchedItems());
      if (grid && typeof grid.scrollIntoView === "function") {
        var reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
        grid.scrollIntoView({ behavior: reduce ? "auto" : "smooth", block: "start" });
      }
    });
  }

  function selectTab(tab, moveFocus) {
    // Behoud scrollpositie: layoutwissel mag de pagina niet laten springen
    var scrollY = window.scrollY;
    applyFilter(tab.getAttribute("data-verhaal-filter"), true);
    if (moveFocus) tab.focus();
    if (typeof window.scrollTo === "function") {
      window.scrollTo({ top: scrollY, left: 0, behavior: "auto" });
    }
  }

  tabs.forEach(function (tab, index) {
    tab.addEventListener("click", function () {
      selectTab(tab, false);
    });

    // Pijltjes lopen door de tabs, Home en End springen naar de eerste en
    // laatste. De selectie volgt de focus, zoals bij een tablist gebruikelijk.
    tab.addEventListener("keydown", function (event) {
      if (event.altKey || event.ctrlKey || event.metaKey) return;
      var last = tabs.length - 1;
      var next;
      switch (event.key) {
        case "ArrowRight":
        case "ArrowDown":
          next = index === last ? 0 : index + 1;
          break;
        case "ArrowLeft":
        case "ArrowUp":
          next = index === 0 ? last : index - 1;
          break;
        case "Home":
          next = 0;
          break;
        case "End":
          next = last;
          break;
        default:
          return;
      }
      event.preventDefault();
      selectTab(tabs[next], true);
    });
  });

  if (searchForm) {
    searchForm.addEventListener("submit", function (event) {
      event.preventDefault();
    });
  }

  if (searchInput) {
    searchInput.addEventListener("input", function () {
      searchQuery = searchInput.value.trim();
      if (searchClear) searchClear.hidden = searchInput.value.length === 0;
      applyFilter(activeFilter, false);
    });
  }

  if (searchClear) {
    searchClear.addEventListener("click", function () {
      clearSearchField();
      applyFilter(activeFilter, false);
      if (searchInput) searchInput.focus();
    });
  }

  var initialFilter = "all";
  if (window.location.hash) {
    var hashFilter = window.location.hash.replace("#", "");
    if (validFilters.indexOf(hashFilter) !== -1) {
      initialFilter = hashFilter;
    }
  }

  applyFilter(initialFilter);
})();

/* Subtiele scroll-reveal op subpagina's (niet op homepage fullpage-scroll) */
(function () {
  if (document.body.classList.contains("page-scroll-preview")) return;
  if (!("IntersectionObserver" in window)) return;
  if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

  var STAGGER_STEP_MS = 90;
  var STAGGER_CAP_MS = 270;
  var CTA_EXTRA_MS = 200;
  var CTA_SELECTOR =
    ".btn, .cta-feature, .cta-feature__actions, .hero-banner__actions, .contact-mail-cta, .sp-actions";

  var sections = document.querySelectorAll(".section, .cta-feature");
  if (!sections.length) return;

  var observer = new IntersectionObserver(
    function (entries) {
      entries.forEach(function (entry) {
        if (!entry.isIntersecting) return;
        entry.target.classList.add("is-visible");
        observer.unobserve(entry.target);
      });
    },
    {
      rootMargin: "0px 0px -10% 0px",
      threshold: 0.1
    }
  );

  var viewportHeight = window.innerHeight || document.documentElement.clientHeight;

  sections.forEach(function (section) {
    var blocks = [];

    Array.prototype.forEach.call(section.children, function (child) {
      // Markup wrappen bijna altijd in .container; unwrappen zodat stagger/CTA-laatst
      // per contentblok werkt i.p.v. één keer per sectie.
      if (child.classList.contains("container")) {
        Array.prototype.forEach.call(child.children, function (inner) {
          blocks.push(inner);
        });
      } else {
        blocks.push(child);
      }
    });

    blocks.forEach(function (el, index) {
      var rect = el.getBoundingClientRect();
      // Above-the-fold blijft zichtbaar: geen .reveal → geen hide-then-show flikkering
      if (rect.top < viewportHeight * 0.9 && rect.bottom > 0) return;

      var delay = Math.min(index * STAGGER_STEP_MS, STAGGER_CAP_MS);
      var isCta =
        (el.matches && el.matches(CTA_SELECTOR)) ||
        (el.querySelector && el.querySelector(CTA_SELECTOR));

      if (isCta) delay += CTA_EXTRA_MS;

      el.classList.add("reveal");
      el.style.transitionDelay = delay + "ms";
      observer.observe(el);
    });
  });
})();

/* Lightbox voor verhaal-screenshots */
(function () {
  var dialog = document.getElementById("verhaal-lightbox");
  if (!dialog || typeof dialog.showModal !== "function") return;

  var image = dialog.querySelector(".lightbox__image");
  var closeBtn = dialog.querySelector("[data-lightbox-close]");
  var lastTrigger = null;

  function openLightbox(trigger) {
    if (!image) return;
    lastTrigger = trigger;
    image.src = trigger.getAttribute("data-lightbox-src") || "";
    image.alt = trigger.getAttribute("data-lightbox-alt") || "";
    dialog.showModal();
    if (closeBtn) closeBtn.focus();
  }

  function closeLightbox() {
    if (!dialog.open) return;
    dialog.close();
  }

  document.addEventListener("click", function (event) {
    var trigger = event.target.closest("[data-lightbox-open]");
    if (!trigger) return;
    event.preventDefault();
    openLightbox(trigger);
  });

  if (closeBtn) {
    closeBtn.addEventListener("click", closeLightbox);
  }

  dialog.addEventListener("click", function (event) {
    if (event.target === dialog) closeLightbox();
  });

  dialog.addEventListener("close", function () {
    if (image) {
      image.removeAttribute("src");
      image.alt = "";
    }
    if (lastTrigger) lastTrigger.focus();
  });
})();

/* Projecten onder Uit de praktijk: cirkels wisselen de slide. */
(function () {
  var roots = document.querySelectorAll("[data-sp-case]");
  if (!roots.length) return;

  roots.forEach(function (root) {
    var slides = Array.prototype.slice.call(root.querySelectorAll("[data-sp-case-slide]"));

    function show(index) {
      slides.forEach(function (slide, i) {
        var on = i === index;
        slide.classList.toggle("is-active", on);
        slide.inert = !on;
        slide.setAttribute("aria-hidden", on ? "false" : "true");
      });
      root.querySelectorAll("[data-sp-case-dot]").forEach(function (dot) {
        var on = Number(dot.getAttribute("data-sp-case-dot")) === index;
        dot.classList.toggle("is-active", on);
        dot.setAttribute("aria-selected", on ? "true" : "false");
      });
    }

    root.addEventListener("click", function (event) {
      var dot = event.target.closest("[data-sp-case-dot]");
      if (!dot || !root.contains(dot)) return;
      show(Number(dot.getAttribute("data-sp-case-dot")) || 0);
    });
  });
})();

/* Video's: de gouden afspeelknop over de poster. De knop staat in de HTML maar
   blijft verborgen tot hij hier bruikbaar wordt gemaakt — zonder JavaScript
   houdt de bezoeker de eigen bedieningsbalk van de browser. Na afloop komt hij
   terug, zodat je met één klik opnieuw kunt kijken. */
(function () {
  var frames = document.querySelectorAll("[data-sp-video]");
  if (!frames.length) return;

  frames.forEach(function (frame) {
    var video = frame.querySelector("video");
    var button = frame.querySelector("[data-sp-video-play]");
    if (!video || !button) return;

    frame.classList.add("is-ready");
    /* Tot de eerste klik is de gouden knop de hele bediening; de balk van de
       browser zou er alleen onder liggen te wachten. Zodra er gespeeld wordt,
       komt hij terug. */
    video.removeAttribute("controls");

    button.addEventListener("click", function () {
      var started = video.play();
      if (started && started.catch) {
        started.catch(function () {
          frame.classList.remove("is-playing");
        });
      }
    });

    video.addEventListener("play", function () {
      video.setAttribute("controls", "controls");
      frame.classList.add("is-playing");
    });

    video.addEventListener("ended", function () {
      frame.classList.remove("is-playing");
    });
  });
})();

/* Stille lus (panels/loop.html): speelt alleen zolang hij in beeld is. Wie op
   pauze klikt, houdt pauze. Bij "minder beweging" start hij pas op een klik. */
(function () {
  var frames = document.querySelectorAll("[data-sp-loop]");
  if (!frames.length) return;
  var reduced = window.matchMedia("(prefers-reduced-motion: reduce)");

  frames.forEach(function (frame) {
    var video = frame.querySelector("video");
    var button = frame.querySelector(".sp-loop__toggle");
    if (!video || !button) return;
    var wanted = !reduced.matches && "IntersectionObserver" in window;
    var visible = false;

    video.removeAttribute("controls");
    video.muted = true;
    button.hidden = false;

    function sync() {
      var playing = !video.paused;
      frame.classList.toggle("is-playing", playing);
      button.setAttribute("aria-label", button.getAttribute(playing ? "data-label-pause" : "data-label-play"));
    }

    function play() {
      var started = video.play();
      if (started && started.catch) started.catch(sync);
    }

    video.addEventListener("play", sync);
    video.addEventListener("pause", sync);

    button.addEventListener("click", function () {
      wanted = video.paused;
      if (wanted) play();
      else video.pause();
    });

    if ("IntersectionObserver" in window) {
      new IntersectionObserver(function (entries) {
        visible = entries[entries.length - 1].isIntersecting;
        if (visible && wanted) play();
        else if (!visible) video.pause();
      }, { threshold: 0.35 }).observe(frame);
    }
  });
})();
