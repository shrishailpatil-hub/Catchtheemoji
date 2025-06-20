const emojis = ['😺', '🐸', '👾', '🎯', '🚀', '🍕'];
let targetEmoji = '😺', isMulti = false;
let score = 0, combo = 0, timeLeft = 60, speed = 2000, interval, timerInt, turn = 1, scores = [0, 0];

const elements = {
    picker: document.getElementById('emoji-picker'),
    singleBtn: document.getElementById('single-btn'),
    multiBtn: document.getElementById('multi-btn'),
    info: document.getElementById('game-area'),
    scoreEl: document.getElementById('score'),
    bestEl: document.getElementById('best-score'),
    comboEl: document.getElementById('combo'),
    timerEl: document.getElementById('timer'),
    container: document.getElementById('game-container'),
    target: document.getElementById('target'),
    gameOver: document.getElementById('game-over'),
    finalText: document.getElementById('final-text'),
    hitSound: document.getElementById('hit-sound'),
    missSound: document.getElementById('miss-sound'),
    turnPopup: document.getElementById('turn-popup'),
    turnText: document.getElementById('turn-text')
};

// Build emoji selector
emojis.forEach(e => {
    const span = document.createElement('span');
    span.textContent = e;
    span.onclick = () => {
        document.querySelectorAll('.emoji-picker span').forEach(s => s.classList.remove('selected'));
        span.classList.add('selected');
        targetEmoji = e;
    };
    if (e === '😺') span.classList.add('selected');
    elements.picker.appendChild(span);
});

// Choose mode
elements.singleBtn.onclick = () => toggleMode(false);
elements.multiBtn.onclick = () => toggleMode(true);

function toggleMode(multi) {
    isMulti = multi;
    [elements.singleBtn, elements.multiBtn].forEach(b => b.classList.remove('selected'));
    (multi ? elements.multiBtn : elements.singleBtn).classList.add('selected');
    startGame();
}

function moveTarget() {
    const x = Math.random() * (elements.container.clientWidth - 50);
    const y = Math.random() * (elements.container.clientHeight - 50);
    elements.target.style.left = `${x}px`;
    elements.target.style.top = `${y}px`;
}

function showPoints(x, y, pts) {
    const p = document.createElement('div');
    p.textContent = `+${pts}`;
    p.className = 'point-float';
    p.style.left = `${x}px`; p.style.top = `${y}px`;
    elements.container.appendChild(p);
    setTimeout(() => p.remove(), 800);
}

function showTurnPopup(currentTurn) {
    const playerText = currentTurn === 1 ? "Player 1's Turn" : "Player 2's Turn";
    elements.turnText.textContent = playerText;
    elements.turnPopup.style.display = 'flex';
    setTimeout(() => {
        elements.turnPopup.style.display = 'none';
    }, 1500);
}

function clickHandler(e) {
    if (e.target !== elements.target) {
        combo = 0; elements.missSound?.play();
        if (isMulti) {
            turn = 3 - turn;
            showTurnPopup(turn);
        }
        elements.comboEl.textContent = `Combo: x0`;
        return;
    }

    const pts = Math.floor(Math.random() * 11) + 5 + combo * 2;
    combo++;
    elements.comboEl.textContent = `Combo: x${combo}`;
    showPoints(e.offsetX, e.offsetY, pts);
    elements.hitSound?.play();

    if (!isMulti) {
        score += pts;
        elements.scoreEl.textContent = score;
    } else {
        scores[turn - 1] += pts;
        elements.scoreEl.textContent = `P1:${scores[0]} P2:${scores[1]}`;
    }

    if (pts > 50) {
        clearInterval(interval); speed = Math.max(600, speed - 200);
        interval = setInterval(moveTarget, speed);
    }

    elements.target.textContent = targetEmoji;
    moveTarget();
}

elements.container.addEventListener('click', clickHandler);

function startGame() {
    clearInterval(interval); clearInterval(timerInt);
    score = combo = 0; scores = [0, 0]; timeLeft = 60; speed = 2000; turn = 1;
    elements.scoreEl.textContent = isMulti ? `P1:0 P2:0` : 0;
    elements.comboEl.textContent = `Combo: x0`;
    elements.timerEl.textContent = timeLeft;
    elements.target.textContent = targetEmoji;
    elements.info.style.display = 'block';
    elements.target.style.display = 'block';
    elements.gameOver.style.display = 'none';

    if (isMulti) showTurnPopup(turn);

    interval = setInterval(moveTarget, speed);
    timerInt = setInterval(() => {
        timeLeft--;
        elements.timerEl.textContent = timeLeft;
        if (timeLeft <= 0) {
            clearInterval(interval);
            clearInterval(timerInt);
            endGame();
        }
    }, 1000);
}

function endGame() {
    elements.target.style.display = 'none';
    elements.gameOver.style.display = 'flex';
    if (isMulti) {
        elements.finalText.textContent = scores[0] === scores[1]
            ? `Tie: ${scores[0]}`
            : scores[0] > scores[1]
                ? `Player 1 wins: ${scores[0]} to ${scores[1]}`
                : `Player 2 wins: ${scores[1]} to ${scores[0]}`;
    } else {
        elements.finalText.textContent = `Your score: ${score}`;
        const best = +localStorage.getItem('bestScore') || 0;
        if (score > best) localStorage.setItem('bestScore', score);
        elements.bestEl.textContent = Math.max(score, best);
    }
}

// Load best score
elements.bestEl.textContent = localStorage.getItem('bestScore') || 0;
