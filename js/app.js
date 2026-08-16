(function () {
  "use strict";

  /* ---------------------------------------------------------
   * Pronunciation (Web Speech API)
   * --------------------------------------------------------- */
  var greekVoice = null;

  function pickGreekVoice() {
    if (!("speechSynthesis" in window)) return;
    var voices = window.speechSynthesis.getVoices();
    greekVoice = voices.find(function (v) { return v.lang === "el-GR"; }) ||
      voices.find(function (v) { return v.lang && v.lang.indexOf("el") === 0; }) ||
      null;
  }

  if ("speechSynthesis" in window) {
    pickGreekVoice();
    window.speechSynthesis.onvoiceschanged = pickGreekVoice;
  }

  function speakGreek(text) {
    if (!("speechSynthesis" in window)) {
      alert("La synthèse vocale n'est pas prise en charge par ce navigateur.");
      return;
    }
    window.speechSynthesis.cancel();
    var utter = new SpeechSynthesisUtterance(text);
    utter.lang = "el-GR";
    if (greekVoice) utter.voice = greekVoice;
    utter.rate = 0.85;
    window.speechSynthesis.speak(utter);
  }

  /* ---------------------------------------------------------
   * Tabs
   * --------------------------------------------------------- */
  var tabButtons = document.querySelectorAll(".tab-btn");
  var views = document.querySelectorAll(".view");

  tabButtons.forEach(function (btn) {
    btn.addEventListener("click", function () {
      tabButtons.forEach(function (b) {
        b.classList.remove("active");
        b.setAttribute("aria-selected", "false");
      });
      btn.classList.add("active");
      btn.setAttribute("aria-selected", "true");

      var target = btn.getAttribute("data-view");
      views.forEach(function (v) { v.classList.remove("active"); });
      document.getElementById("view-" + target).classList.add("active");
    });
  });

  /* ---------------------------------------------------------
   * Categories
   * --------------------------------------------------------- */
  var categories = Array.from(new Set(VOCAB.map(function (w) { return w.category; }))).sort(
    function (a, b) { return a.localeCompare(b, "fr"); }
  );

  var categoryFilter = document.getElementById("category-filter");
  var fcCategoryFilter = document.getElementById("fc-category-filter");

  categories.forEach(function (cat) {
    var count = VOCAB.filter(function (w) { return w.category === cat; }).length;
    var opt1 = document.createElement("option");
    opt1.value = cat;
    opt1.textContent = cat + " (" + count + ")";
    categoryFilter.appendChild(opt1);

    var opt2 = opt1.cloneNode(true);
    fcCategoryFilter.appendChild(opt2);
  });

  /* ---------------------------------------------------------
   * List view
   * --------------------------------------------------------- */
  var tbody = document.getElementById("vocab-tbody");
  var searchInput = document.getElementById("search-input");
  var resultCount = document.getElementById("result-count");

  function normalize(str) {
    return str.toLowerCase().normalize("NFD").replace(/[̀-ͯ]/g, "");
  }

  function renderList() {
    var query = normalize(searchInput.value.trim());
    var cat = categoryFilter.value;

    var filtered = VOCAB.filter(function (w) {
      if (cat && w.category !== cat) return false;
      if (!query) return true;
      return normalize(w.en).indexOf(query) !== -1 ||
        normalize(w.fr).indexOf(query) !== -1 ||
        normalize(w.gr).indexOf(query) !== -1 ||
        normalize(w.translit).indexOf(query) !== -1;
    });

    resultCount.textContent = filtered.length + " / " + VOCAB.length + " mots";

    var rows = filtered.map(function (w) {
      return (
        '<tr>' +
        '<td class="gr-word">' + escapeHtml(w.gr) + '</td>' +
        '<td class="translit-cell">' + escapeHtml(w.translit) + '<span class="ipa">/' + escapeHtml(w.ipa) + '/</span></td>' +
        '<td>' + escapeHtml(w.en) + '</td>' +
        '<td>' + escapeHtml(w.fr) + '</td>' +
        '<td><span class="cat-pill">' + escapeHtml(w.category) + '</span></td>' +
        '<td><button class="speak-icon-btn" data-word="' + escapeHtml(w.gr) + '" title="Écouter" aria-label="Écouter la prononciation de ' + escapeHtml(w.gr) + '">🔊</button></td>' +
        '</tr>'
      );
    });

    tbody.innerHTML = rows.join("");
  }

  function escapeHtml(str) {
    return String(str)
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;");
  }

  tbody.addEventListener("click", function (e) {
    var btn = e.target.closest(".speak-icon-btn");
    if (!btn) return;
    speakGreek(btn.getAttribute("data-word"));
  });

  searchInput.addEventListener("input", renderList);
  categoryFilter.addEventListener("change", renderList);

  renderList();

  /* ---------------------------------------------------------
   * Flashcards
   * --------------------------------------------------------- */
  var fcState = {
    deck: VOCAB.slice(),
    index: 0,
    direction: "gr-front",
    theme: "grec",
    known: JSON.parse(localStorage.getItem("greek625-known") || "{}")
  };

  var flashcardEl = document.getElementById("flashcard");
  var fcDirectionSel = document.getElementById("fc-direction");
  var fcThemeSel = document.getElementById("fc-theme");
  var fcShuffleBtn = document.getElementById("fc-shuffle");
  var fcPrevBtn = document.getElementById("fc-prev");
  var fcNextBtn = document.getElementById("fc-next");
  var fcFlipBtn = document.getElementById("fc-flip");
  var fcKnowBtn = document.getElementById("fc-know");
  var fcDontKnowBtn = document.getElementById("fc-dontknow");
  var fcProgress = document.getElementById("fc-progress");
  var fcProgressFill = document.getElementById("fc-progress-fill");

  var savedTheme = localStorage.getItem("greek625-theme");
  if (savedTheme) {
    fcState.theme = savedTheme;
    fcThemeSel.value = savedTheme;
    flashcardEl.setAttribute("data-theme", savedTheme);
  }

  function applyFilter() {
    var cat = fcCategoryFilter.value;
    fcState.deck = cat ? VOCAB.filter(function (w) { return w.category === cat; }) : VOCAB.slice();
    fcState.index = 0;
    renderCard();
  }

  function shuffleDeck() {
    var deck = fcState.deck;
    for (var i = deck.length - 1; i > 0; i--) {
      var j = Math.floor(Math.random() * (i + 1));
      var tmp = deck[i]; deck[i] = deck[j]; deck[j] = tmp;
    }
    fcState.index = 0;
    flashcardEl.classList.remove("flipped");
    renderCard();
  }

  function currentWord() {
    return fcState.deck[fcState.index];
  }

  function renderCard() {
    var deck = fcState.deck;
    if (deck.length === 0) {
      document.getElementById("fc-word-front").textContent = "Aucun mot";
      document.getElementById("fc-sub-front").textContent = "";
      return;
    }
    if (fcState.index >= deck.length) fcState.index = 0;
    if (fcState.index < 0) fcState.index = deck.length - 1;

    var w = currentWord();
    var dir = fcState.direction;

    var frontMain, frontSub, backMain, backTranslit, backIpa;

    if (dir === "gr-front") {
      frontMain = w.gr;
      frontSub = "";
      backMain = w.gr;
      backTranslit = w.translit;
      backIpa = w.ipa;
    } else if (dir === "en-front") {
      frontMain = w.en;
      frontSub = "🇬🇧 Anglais";
      backMain = w.gr;
      backTranslit = w.translit;
      backIpa = w.ipa;
    } else {
      frontMain = w.fr;
      frontSub = "🇫🇷 Français";
      backMain = w.gr;
      backTranslit = w.translit;
      backIpa = w.ipa;
    }

    document.getElementById("fc-badge-front").textContent = w.category;
    document.getElementById("fc-badge-back").textContent = w.category;
    document.getElementById("fc-word-front").textContent = frontMain;
    document.getElementById("fc-sub-front").textContent = frontSub;
    document.getElementById("fc-word-back").textContent = backMain;
    document.getElementById("fc-translit-back").textContent = backTranslit;
    document.getElementById("fc-ipa-back").textContent = "/" + backIpa + "/";
    document.getElementById("fc-en-back").textContent = w.en;
    document.getElementById("fc-fr-back").textContent = w.fr;

    flashcardEl.classList.remove("flipped");

    fcProgress.textContent = "Carte " + (fcState.index + 1) + " / " + deck.length +
      (fcState.known[w.id] ? " · ✅ connue" : "");
    fcProgressFill.style.width = ((fcState.index + 1) / deck.length * 100) + "%";
  }

  function nextCard() {
    fcState.index++;
    renderCard();
  }
  function prevCard() {
    fcState.index--;
    renderCard();
  }
  function flipCard() {
    flashcardEl.classList.toggle("flipped");
  }

  flashcardEl.addEventListener("click", function (e) {
    if (e.target.closest(".speak-btn")) return;
    flipCard();
  });
  flashcardEl.addEventListener("keydown", function (e) {
    if (e.key === "Enter" || e.key === " ") { e.preventDefault(); flipCard(); }
  });

  document.getElementById("fc-speak-front").addEventListener("click", function (e) {
    e.stopPropagation();
    speakGreek(currentWord().gr);
  });
  document.getElementById("fc-speak-back").addEventListener("click", function (e) {
    e.stopPropagation();
    speakGreek(currentWord().gr);
  });

  fcFlipBtn.addEventListener("click", flipCard);
  fcPrevBtn.addEventListener("click", prevCard);
  fcNextBtn.addEventListener("click", nextCard);
  fcShuffleBtn.addEventListener("click", shuffleDeck);
  fcCategoryFilter.addEventListener("change", applyFilter);

  fcDirectionSel.addEventListener("change", function () {
    fcState.direction = fcDirectionSel.value;
    renderCard();
  });

  fcThemeSel.addEventListener("change", function () {
    fcState.theme = fcThemeSel.value;
    flashcardEl.setAttribute("data-theme", fcState.theme);
    localStorage.setItem("greek625-theme", fcState.theme);
  });

  fcKnowBtn.addEventListener("click", function () {
    fcState.known[currentWord().id] = true;
    localStorage.setItem("greek625-known", JSON.stringify(fcState.known));
    nextCard();
  });
  fcDontKnowBtn.addEventListener("click", function () {
    delete fcState.known[currentWord().id];
    localStorage.setItem("greek625-known", JSON.stringify(fcState.known));
    nextCard();
  });

  document.addEventListener("keydown", function (e) {
    var flashView = document.getElementById("view-flashcards");
    if (!flashView.classList.contains("active")) return;
    if (document.activeElement === searchInput) return;

    if (e.key === "ArrowRight") { nextCard(); }
    else if (e.key === "ArrowLeft") { prevCard(); }
    else if (e.key === " " || e.code === "Space") {
      if (document.activeElement.tagName === "SELECT" || document.activeElement.tagName === "BUTTON") return;
      e.preventDefault();
      flipCard();
    } else if (e.key.toLowerCase() === "v") {
      speakGreek(currentWord().gr);
    }
  });

  renderCard();
})();
