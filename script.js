(function () {
  "use strict";

  /* ----------------------------------------------------------
     Data — the 19 letters, in the order given
  ---------------------------------------------------------- */
  const LETTERS = [
    { id: "a",  tif: "ⴰ",  mod: "",  latin: "a",   arabic: "ا"  },
    { id: "b",  tif: "ⴱ",  mod: "",  latin: "b",   arabic: "ب"  },
    { id: "g",  tif: "ⴳ",  mod: "",  latin: "g",   arabic: "گ"  },
    { id: "gw", tif: "ⴳⵯ", mod: "",  latin: "gw",  arabic: "كو" },
    { id: "d",  tif: "ⴷ",  mod: "",  latin: "d",   arabic: "د"  },
    { id: "dd", tif: "ⴹ",  mod: "",  latin: "ḍ",   arabic: "ض"  },
    { id: "e",  tif: "ⴻ",  mod: "",  latin: "e",   arabic: "ـə" },
    { id: "f",  tif: "ⴼ",  mod: "",  latin: "f",   arabic: "ف"  },
    { id: "k",  tif: "ⴽ",  mod: "",  latin: "k",   arabic: "ك"  },
    { id: "kw", tif: "ⴽⵯ", mod: "",  latin: "kw",  arabic: "كو" },
    { id: "h",  tif: "ⵀ",  mod: "",  latin: "h",   arabic: "ه"  },
    { id: "hh", tif: "ⵃ",  mod: "",  latin: "ḥ",   arabic: "ح"  },
    { id: "aa", tif: "ⵄ",  mod: "",  latin: "ʕ",   arabic: "ع"  },
    { id: "kh", tif: "ⵅ",  mod: "",  latin: "kh",  arabic: "خ"  },
    { id: "q",  tif: "ⵇ",  mod: "",  latin: "q",   arabic: "ق"  },
    { id: "i",  tif: "ⵉ",  mod: "",  latin: "i",   arabic: "ي"  },
    { id: "j",  tif: "ⵊ",  mod: "",  latin: "j",   arabic: "ژ"  },
    { id: "l",  tif: "ⵍ",  mod: "",  latin: "l",   arabic: "ل"  },
    { id: "m",  tif: "ⵎ",  mod: "",  latin: "m",   arabic: "م"  },
    { id: "n",  tif: "ⵏ",  mod: "",  latin: "n",   arabic: "ن"  },
    { id: "u",  tif: "ⵓ",  mod: "",  latin: "u",   arabic: "و"  },
    { id: "r",  tif: "ⵔ",  mod: "",  latin: "r",   arabic: "ر"  },
    { id: "rr", tif: "ⵕ",  mod: "",  latin: "ṛ",   arabic: "ر̈"  },
    { id: "gh", tif: "ⵖ",  mod: "",  latin: "gh",  arabic: "غ"  },
    { id: "s",  tif: "ⵙ",  mod: "",  latin: "s",   arabic: "س"  },
    { id: "ss", tif: "ⵚ",  mod: "",  latin: "ṣ",   arabic: "ص"  },
    { id: "sh", tif: "ⵛ",  mod: "",  latin: "š",   arabic: "ش"  },
    { id: "t",  tif: "ⵜ",  mod: "",  latin: "t",   arabic: "ت"  },
    { id: "tt", tif: "ⵟ",  mod: "",  latin: "ṭ",   arabic: "ط"  },
    { id: "w",  tif: "ⵡ",  mod: "",  latin: "w",   arabic: "و"  },
    { id: "y",  tif: "ⵢ",  mod: "",  latin: "y",   arabic: "ي"  },
    { id: "z",  tif: "ⵣ",  mod: "",  latin: "z",   arabic: "ز"  },
    { id: "zz", tif: "ⵥ",  mod: "",  latin: "ẓ",   arabic: "ظ"  },

    { id: "dj",  tif: "ⴵ",  mod: "",  latin: "dj",   arabic: "دج"  },
    { id: "sg",  tif: "ⴴ",  mod: "",  latin: "g",   arabic: "ج"  },/*
    { id: "x",  tif: "ⴶ",  mod: "",  latin: "x",   arabic: "خ̈" },*/
    { id: "p", tif: "ⵒ",  mod: "",  latin: "p",  arabic: "پ" },
    { id: "bb", tif: "ⴲ",  mod: "",  latin: "bʰ",   arabic: "به" },
    { id: "ch", tif: "ⵞ",  mod: "",  latin: "č",   arabic: "چ" },
    { id: "v", tif: "ⵠ",  mod: "",  latin: "v",   arabic: "ڤ" },
    { id: "th", tif: "ⵝ",  mod: "",  latin: "th",   arabic: "ث"  },
  ];

  const STORAGE_KEY = "tifinaghDrillProgress";
  const MASTER_STREAK = 3;

  /* ----------------------------------------------------------
     Persistent progress (per-letter streak + focus flag)
  ---------------------------------------------------------- */
  let progress = loadProgress();
  LETTERS.forEach((l) => {
    if (!progress[l.id]) progress[l.id] = { streak: 0, focus: false };
  });

  function loadProgress() {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      return raw ? JSON.parse(raw) : {};
    } catch (e) {
      return {};
    }
  }

  function saveProgress() {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(progress));
    } catch (e) {
      /* storage unavailable — drill still works, just won't persist */
    }
  }

  /* ----------------------------------------------------------
     Session state (resets on reload)
  ---------------------------------------------------------- */
  const session = { streak: 0, correct: 0, seen: 0 };

  let mode = "read";     // 'read' = glyph -> sound (typing) | 'write' = sound -> glyph (choices)
  let current = null;
  let phase = "answering"; // 'answering' | 'reviewing'

  /* ----------------------------------------------------------
     DOM references
  ---------------------------------------------------------- */
  const glyphDisplay   = document.getElementById("glyph-display");
  const promptLabel    = document.getElementById("prompt-label");
  const answerForm     = document.getElementById("answer-form");
  const answerInput    = document.getElementById("answer-input");
  const choiceGrid     = document.getElementById("choice-grid");
  const feedback       = document.getElementById("feedback");
  const btnContinue    = document.getElementById("btn-continue");
  const continueLabel  = document.getElementById("continue-label");
  const progressGrid   = document.getElementById("progress-grid");
  const focusIndicator = document.getElementById("focus-indicator");
  const statStreak     = document.getElementById("stat-streak");
  const statCorrect    = document.getElementById("stat-correct");
  const statSeen       = document.getElementById("stat-seen");
  const statAccuracy   = document.getElementById("stat-accuracy");
  const modeButtons    = document.querySelectorAll(".mode-btn");
  const resetBtn       = document.getElementById("reset-progress");

  const chipMap = {};

  /* ----------------------------------------------------------
     Helpers
  ---------------------------------------------------------- */
  function glyphHTML(letter) {
    return letter.tif;
  }

  function latinHTML(letter, showArabic = true) {
    if (!showArabic || !letter.arabic) return letter.latin;
    return `${letter.latin}<span class="arabic-hint">(${letter.arabic})</span>`;
  }

  function shuffle(arr) {
    const a = arr.slice();
    for (let i = a.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [a[i], a[j]] = [a[j], a[i]];
    }
    return a;
  }

  function focusedLetters() {
    return LETTERS.filter((l) => progress[l.id].focus);
  }

  function pickNext() {
    let pool = focusedLetters();
    if (pool.length === 0) pool = LETTERS;

    let candidates = pool;
    if (pool.length > 1 && current) {
      candidates = pool.filter((l) => l.id !== current.id);
      if (candidates.length === 0) candidates = pool;
    }

    // Letters with a lower streak are weighted more heavily so
    // recently-missed letters come back around sooner.
    const weights = candidates.map((l) =>
      Math.max(1, MASTER_STREAK + 1 - Math.min(progress[l.id].streak, MASTER_STREAK))
    );
    const total = weights.reduce((a, b) => a + b, 0);
    let r = Math.random() * total;
    for (let i = 0; i < candidates.length; i++) {
      r -= weights[i];
      if (r <= 0) return candidates[i];
    }
    return candidates[candidates.length - 1];
  }

  /* ----------------------------------------------------------
     Rendering a question
  ---------------------------------------------------------- */
  function renderQuestion() {
    current = pickNext();
    phase = "answering";

    feedback.textContent = "";
    feedback.className = "feedback";
    answerInput.classList.remove("is-correct", "is-incorrect");
    answerInput.value = "";
    continueLabel.textContent = "Check";

    if (mode === "read") {
      glyphDisplay.classList.remove("latin-mode");
      glyphDisplay.innerHTML = glyphHTML(current);
      promptLabel.textContent = "Type the sound";

      answerForm.hidden = false;
      choiceGrid.hidden = true;
      choiceGrid.innerHTML = "";

      btnContinue.hidden = false;
      answerInput.disabled = false;
      answerInput.focus();
    } else {
      glyphDisplay.classList.add("latin-mode");
      glyphDisplay.innerHTML = latinHTML(current, true);
      promptLabel.textContent = "Tap the matching glyph";

      answerForm.hidden = true;
      btnContinue.hidden = true; // re-shown once a choice is made
      choiceGrid.hidden = false;
      renderChoices();
    }
  }

  function renderChoices() {
    const distractorPool = LETTERS.filter((l) => l.id !== current.id);
    const distractors = shuffle(distractorPool).slice(0, 3);
    const options = shuffle([current, ...distractors]);

    choiceGrid.innerHTML = "";
    options.forEach((opt) => {
      const btn = document.createElement("button");
      btn.type = "button";
      btn.className = "choice-btn";
      btn.innerHTML = glyphHTML(opt);
      btn.dataset.id = opt.id;
      btn.setAttribute("aria-label", opt.latin);
      btn.addEventListener("click", () => handleChoice(opt, btn));
      choiceGrid.appendChild(btn);
    });
  }

  /* ----------------------------------------------------------
     Answer handling
  ---------------------------------------------------------- */
  function checkTypedAnswer() {
    if (phase !== "answering") return;
    const val = answerInput.value.trim().toLowerCase();
    if (val === "") return;

    const correct = val === current.latin.toLowerCase();
    phase = "reviewing";

    if (correct) {
      answerInput.classList.add("is-correct");
      feedback.textContent = "Correct!";
      feedback.className = "feedback correct";
    } else {
      answerInput.classList.add("is-incorrect");
      feedback.innerHTML = `Not quite — it's <strong class="answer-reveal">${latinHTML(current, true)}</strong>`;
      feedback.className = "feedback incorrect";
    }

    continueLabel.textContent = "Next";
    recordAnswer(correct);
  }

  function handleChoice(opt, btn) {
    if (phase !== "answering") return;
    phase = "reviewing";
    const correct = opt.id === current.id;

    choiceGrid.querySelectorAll(".choice-btn").forEach((b) => {
      b.classList.add("disabled");
      if (b.dataset.id === current.id) b.classList.add("correct");
      if (b === btn && !correct) b.classList.add("incorrect");
    });

    if (correct) {
      feedback.textContent = "Correct!";
      feedback.className = "feedback correct";
    } else {
      feedback.innerHTML = `Not quite — that's <strong class="answer-reveal">${glyphHTML(opt)}</strong>`;
      feedback.className = "feedback incorrect";
    }

    continueLabel.textContent = "Next";
    btnContinue.hidden = false;
    recordAnswer(correct);
  }

  function recordAnswer(isCorrect) {
    session.seen++;
    if (isCorrect) {
      session.correct++;
      session.streak++;
      progress[current.id].streak++;
    } else {
      session.streak = 0;
      progress[current.id].streak = 0;
    }
    saveProgress();
    updateStats();
    updateProgressGrid();
  }

  function advance() {
    if (phase === "answering") {
      if (mode === "read") checkTypedAnswer();
      // in 'write' mode, answering happens via choice click — nothing to do
    } else {
      renderQuestion();
    }
  }

  /* ----------------------------------------------------------
     Stats + progress grid
  ---------------------------------------------------------- */
  function updateStats() {
    statStreak.textContent = session.streak;
    statCorrect.textContent = session.correct;
    statSeen.textContent = session.seen;
    statAccuracy.textContent = session.seen
      ? Math.round((session.correct / session.seen) * 100) + "%"
      : "—";
  }

  function buildProgressGrid() {
    progressGrid.innerHTML = "";
    LETTERS.forEach((l) => {
      const chip = document.createElement("button");
      chip.type = "button";
      chip.className = "progress-chip";
      chip.innerHTML = glyphHTML(l);
      chip.addEventListener("click", () => {
        progress[l.id].focus = !progress[l.id].focus;
        saveProgress();
        updateProgressGrid();
      });
      progressGrid.appendChild(chip);
      chipMap[l.id] = chip;
    });
    updateProgressGrid();
  }

  function updateProgressGrid() {
    LETTERS.forEach((l) => {
      const chip = chipMap[l.id];
      const st = progress[l.id].streak;
      const isFocused = progress[l.id].focus;

      chip.classList.remove("learning", "mastered", "focused");
      if (st >= MASTER_STREAK) chip.classList.add("mastered");
      else if (st >= 1) chip.classList.add("learning");
      if (isFocused) chip.classList.add("focused");

      const status = st >= MASTER_STREAK ? "mastered" : st >= 1 ? "learning" : "new";
      chip.setAttribute(
        "aria-label",
        `${l.latin} — ${status}, ${isFocused ? "focused (tap to remove)" : "tap to focus"}`
      );
    });

    const focusCount = focusedLetters().length;
    focusIndicator.textContent =
      focusCount > 0
        ? `Focus mode: drilling ${focusCount} selected letter${focusCount > 1 ? "s" : ""} — tap again to clear`
        : "Click any glyph to focus your drill on it";
  }

  /* ----------------------------------------------------------
     Event wiring
  ---------------------------------------------------------- */
  answerForm.addEventListener("submit", (e) => e.preventDefault());

  btnContinue.addEventListener("click", advance);

  document.addEventListener("keydown", (e) => {
    if (e.key === "Enter") {
      e.preventDefault();
      advance();
      return;
    }
    if (mode === "write" && phase === "answering" && ["1", "2", "3", "4"].includes(e.key)) {
      const buttons = choiceGrid.querySelectorAll(".choice-btn");
      const idx = parseInt(e.key, 10) - 1;
      if (buttons[idx]) buttons[idx].click();
    }
  });

  modeButtons.forEach((btn) => {
    btn.addEventListener("click", () => {
      if (btn.dataset.mode === mode) return;
      mode = btn.dataset.mode;
      modeButtons.forEach((b) => {
        const active = b === btn;
        b.classList.toggle("active", active);
        b.setAttribute("aria-selected", active ? "true" : "false");
      });
      current = null; // allow repeating the last letter once after switching
      renderQuestion();
    });
  });

  resetBtn.addEventListener("click", () => {
    const ok = window.confirm("Reset all progress and focus selections?");
    if (!ok) return;
    LETTERS.forEach((l) => (progress[l.id] = { streak: 0, focus: false }));
    session.streak = 0;
    session.correct = 0;
    session.seen = 0;
    saveProgress();
    updateStats();
    updateProgressGrid();
    current = null;
    renderQuestion();
  });

  /* ----------------------------------------------------------
     Init
  ---------------------------------------------------------- */
  buildProgressGrid();
  updateStats();
  renderQuestion();
})();
