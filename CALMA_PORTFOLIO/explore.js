// ── Card Data ──
const CARDS = [
  { id: 'compass',  emoji: '🧭', label: 'Compass'  },
  { id: 'map',      emoji: '🗺️', label: 'Map'      },
  { id: 'lantern',  emoji: '🪔', label: 'Lantern'  },
  { id: 'gem',      emoji: '💎', label: 'Gem'       },
  { id: 'scroll',   emoji: '📜', label: 'Scroll'   },
  { id: 'key',      emoji: '🗝️', label: 'Key'      },
  { id: 'feather',  emoji: '🪶', label: 'Feather'  },
  { id: 'crystal',  emoji: '🔮', label: 'Crystal'  },
];

// ── State ──
let state = {
  cards: [],
  flipped: [],
  matched: [],
  moves: 0,
  locked: false,
  started: false,
  timerInterval: null,
  seconds: 0,
};

// ── DOM ──
const boardEl   = document.getElementById('board');
const movesEl   = document.getElementById('moves');
const pairsEl   = document.getElementById('pairs');
const timerEl   = document.getElementById('timer');
const modalEl   = document.getElementById('modal');
const resetBtn  = document.getElementById('resetBtn');
const playAgain = document.getElementById('playAgainBtn');

// ── Utils ──
function shuffle(arr) {
  const a = [...arr];
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}

function pad(n) { return String(n).padStart(2, '0'); }

function formatTime(s) {
  return `${pad(Math.floor(s / 60))}:${pad(s % 60)}`;
}

function getRating(moves, seconds) {
  const score = moves + Math.floor(seconds / 5);
  if (score <= 14) return '★★★';
  if (score <= 22) return '★★☆';
  return '★☆☆';
}

// ── Timer ──
function startTimer() {
  if (state.timerInterval) return;
  state.timerInterval = setInterval(() => {
    state.seconds++;
    timerEl.textContent = formatTime(state.seconds);
  }, 1000);
}

function stopTimer() {
  clearInterval(state.timerInterval);
  state.timerInterval = null;
}

// ── Build Board ──
function buildDeck() {
  return shuffle([...CARDS, ...CARDS].map((c, i) => ({
    ...c,
    uid: `${c.id}-${i}`,
  })));
}

function createCardEl(card) {
  const el = document.createElement('div');
  el.className = 'card';
  el.dataset.uid = card.uid;
  el.dataset.id  = card.id;

  el.innerHTML = `
    <div class="card-inner">
      <div class="card-back">
        <span class="card-back-glyph">◈</span>
      </div>
      <div class="card-front">
        <span class="card-emoji">${card.emoji}</span>
        <span class="card-label">${card.label}</span>
      </div>
    </div>
  `;

  el.addEventListener('click', () => onCardClick(el, card));
  return el;
}

function renderBoard() {
  boardEl.innerHTML = '';
  state.cards.forEach(card => {
    boardEl.appendChild(createCardEl(card));
  });
}

// ── Game Logic ──
function onCardClick(el, card) {
  if (state.locked) return;
  if (el.classList.contains('flipped')) return;
  if (el.classList.contains('matched')) return;

  // Start timer on first click
  if (!state.started) {
    state.started = true;
    startTimer();
  }

  el.classList.add('flipped');
  state.flipped.push({ el, card });

  if (state.flipped.length === 2) {
    state.moves++;
    movesEl.textContent = pad(state.moves);
    checkMatch();
  }
}

function checkMatch() {
  const [a, b] = state.flipped;
  state.locked = true;

  if (a.card.id === b.card.id) {
    // Match!
    setTimeout(() => {
      a.el.classList.add('matched');
      b.el.classList.add('matched');
      state.matched.push(a.card.id);
      pairsEl.textContent = `${state.matched.length}/8`;
      state.flipped = [];
      state.locked = false;

      if (state.matched.length === 8) {
        setTimeout(showWin, 400);
      }
    }, 300);
  } else {
    // No match — flash wrong
    setTimeout(() => {
      a.el.classList.add('wrong');
      b.el.classList.add('wrong');

      setTimeout(() => {
        a.el.classList.remove('flipped', 'wrong');
        b.el.classList.remove('flipped', 'wrong');
        state.flipped = [];
        state.locked = false;
      }, 500);
    }, 600);
  }
}

function showWin() {
  stopTimer();
  document.getElementById('finalMoves').textContent = state.moves;
  document.getElementById('finalTime').textContent  = formatTime(state.seconds);
  document.getElementById('finalRating').textContent = getRating(state.moves, state.seconds);
  modalEl.classList.add('show');
}

// ── Init / Reset ──
function init() {
  stopTimer();
  modalEl.classList.remove('show');
  state = {
    cards: buildDeck(),
    flipped: [],
    matched: [],
    moves: 0,
    locked: false,
    started: false,
    timerInterval: null,
    seconds: 0,
  };
  movesEl.textContent = '00';
  pairsEl.textContent = '0/8';
  timerEl.textContent = '00:00';
  renderBoard();
}

resetBtn.addEventListener('click', init);
playAgain.addEventListener('click', init);

// Boot
init();