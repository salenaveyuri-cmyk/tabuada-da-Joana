let used = [];
let ac = 0, er = 0, times = [];
let x, y;
let start, timerInt, locked = false;

let tableQueue = [];
let retryQueue = []; // {x,y,availableAt}
const REVIEW_DELAY = 2 * 60 * 1000; // 2 minutos

const q = qid('q'), ans = qid('ans'), fb = qid('fb');

function qid(i) {
  return document.getElementById(i);
}

/* ---------------------------
   TABUADAS 1–10 EM RODÍZIO
----------------------------*/
function buildTableQueue() {
  tableQueue = [];
  for (let i = 1; i <= 10; i++) tableQueue.push(i);

  // embaralhar simples (Fisher-Yates)
  for (let i = tableQueue.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [tableQueue[i], tableQueue[j]] = [tableQueue[j], tableQueue[i]];
  }
}

function nextTable() {
  if (tableQueue.length === 0) buildTableQueue();
  return tableQueue.shift();
}

/* ---------------------------
   ESCOLHA DE PERGUNTA
----------------------------*/
function pickQuestion() {
  const now = Date.now();

  // tenta pegar erro antigo primeiro
  for (let i = 0; i < retryQueue.length; i++) {
    if (retryQueue[i].availableAt <= now) {
      const item = retryQueue.splice(i, 1)[0];
      return { x: item.x, y: item.y };
    }
  }

  // senão usa rotação de tabuadas
  x = nextTable();
  y = 1 + Math.floor(Math.random() * 10);

  return { x, y };
}

/* ---------------------------
   COUNTDOWN
----------------------------*/
function countdown(seconds, callback) {
  let remaining = seconds;
  q.textContent = `Próxima em ${remaining}s...`;
  ans.value = '';
  fb.textContent = '';

  clearInterval(timerInt);

  timerInt = setInterval(() => {
    remaining--;
    if (remaining <= 0) {
      clearInterval(timerInt);
      callback();
    } else {
      q.textContent = `Próxima em ${remaining}s...`;
    }
  }, 1000);
}

/* ---------------------------
   NOVA QUESTÃO
----------------------------*/
function pick() {
  locked = false;

  const qst = pickQuestion();
  x = qst.x;
  y = qst.y;

  q.textContent = `${x} × ${y} = ?`;
  ans.value = '';
  ans.focus();
  fb.textContent = '';

  start = performance.now();

  clearInterval(timerInt);
  timerInt = setInterval(() => {
    qid('timer').textContent =
      ((performance.now() - start) / 1000).toFixed(2) + ' s';
  }, 50);
}

/* ---------------------------
   VERIFICAR RESPOSTA
----------------------------*/
function verify() {
  if (locked) return;
  locked = true;

  clearInterval(timerInt);

  const t = (performance.now() - start) / 1000;
  const v = Number(ans.value);

  if (v === x * y) {
    ac++;
    times.push(t);
    fb.className = 'ok';
    fb.textContent = '🎉 Parabéns!';
  } else {
    er++;
    fb.className = 'bad';
    fb.textContent = 'Resposta correta: ' + (x * y);

    // joga erro pra revisão futura
    retryQueue.push({
      x,
      y,
      availableAt: Date.now() + REVIEW_DELAY
    });
  }

  qid('a').textContent = ac;
  qid('e').textContent = er;

  qid('b').textContent = localStorage.best
    ? Number(localStorage.best).toFixed(2) + ' s'
    : '--';

  qid('m').textContent = times.length
    ? (times.reduce((a, b) => a + b, 0) / times.length).toFixed(2) + ' s'
    : '--';

  if (!localStorage.best || t < Number(localStorage.best)) {
    localStorage.best = t;
  }

  // espera 5s antes da próxima
  countdown(5, pick);
}

/* ---------------------------
   INIT
----------------------------*/
qid('btn').onclick = verify;

ans.addEventListener('keydown', e => {
  if (e.key === 'Enter') verify();
});

buildTableQueue();
countdown(5, pick);