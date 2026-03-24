let TOTAL_QUESTIONS = 1;
const CIRCUMFERENCE = 2 * Math.PI * 75; // Pre-calculate pie sweep total length (471.24)

let counts = { A: 0, B: 0, C: 0 };
let savedQuizzes = [];
let activeQuiz = null;
let currentQIndex = 0;
let quizScores = { A: 0, B: 0, C: 0 };

const ui = {
    valA: document.getElementById('val-A'),
    valB: document.getElementById('val-B'),
    valC: document.getElementById('val-C'),
    wiperA: document.getElementById('wiper-A'),
    wiperB: document.getElementById('wiper-B'),
    wiperC: document.getElementById('wiper-C'),
    outcome: document.getElementById('outcome-text'),
    btnRandom: document.getElementById('btn-random'),
    btnQuiz: document.getElementById('btn-quiz'), // Original simulation builder
    
    // Quiz launching elements
    btnShowQuizSelector: document.getElementById('btn-show-quiz-selector'),
    quizSelectorDialog: document.getElementById('quiz-selector-dialog'),
    btnCloseSelector: document.getElementById('btn-close-selector'),
    quizSelect: document.getElementById('quiz-select'),
    btnStartQuiz: document.getElementById('btn-start-quiz'),
    
    // Quiz dialog elements
    quizDialog: document.getElementById('quiz-dialog'),
    quizDialogTitle: document.getElementById('quiz-dialog-title'),
    btnCancelQuiz: document.getElementById('btn-cancel-quiz'),
    btnNextQ: document.getElementById('btn-next-q'),
    qText: document.getElementById('q-text'),
    optA: document.getElementById('opt-A'),
    optB: document.getElementById('opt-B'),
    optC: document.getElementById('opt-C'),
    qProgress: document.getElementById('q-progress')
};

function loadQuizzes() {
    savedQuizzes = JSON.parse(localStorage.getItem('quizzes') || '[]');
    if (savedQuizzes.length > 0) {
        ui.quizSelect.innerHTML = '<option value="">-- Select an active Quiz --</option>';
        savedQuizzes.forEach(q => {
            let opt = document.createElement('option');
            opt.value = q.id;
            opt.innerText = q.title;
            ui.quizSelect.appendChild(opt);
        });
    } else {
        ui.quizSelect.innerHTML = '<option value="">-- No Quizzes active --</option>';
    }
}

function handleRandomize() {
    // For debug randomization
    TOTAL_QUESTIONS = 10;
    let remain = TOTAL_QUESTIONS;
    let a = Math.floor(Math.random() * (remain + 1));
    remain -= a;
    let b = Math.floor(Math.random() * (remain + 1));
    remain -= b;
    let c = remain;
    
    let arr = [a, b, c].sort(() => Math.random() - 0.5);
    updateData(arr[0], arr[1], arr[2]);
}

function handleQuizSimulation() {
    let a = 0, b = 0, c = 0;
    let curr = 0;
    TOTAL_QUESTIONS = 11;
    
    // Mocking an older system loading state
    ui.btnQuiz.disabled = true;
    ui.btnRandom.disabled = true;
    ui.btnShowQuizSelector.disabled = true;
    ui.btnQuiz.style.cursor = 'wait';
    document.body.style.cursor = 'wait';
    
    updateData(0, 0, 0, false);

    let interval = setInterval(() => {
        if(curr >= TOTAL_QUESTIONS) {
            clearInterval(interval);
            ui.btnQuiz.disabled = false;
            ui.btnRandom.disabled = false;
            ui.btnShowQuizSelector.disabled = false;
            ui.btnQuiz.style.cursor = 'default';
            document.body.style.cursor = 'default';
            
            updateData(a, b, c, true); 
            return;
        }
        
        let r = Math.random();
        if(r < 0.33) a++;
        else if(r < 0.66) b++;
        else c++;
        
        curr++;
        updateData(a, b, c, false);
        ui.outcome.innerText = `Querying dataset (${curr}/${TOTAL_QUESTIONS})...`;
        
    }, 450);
}

// Dialog Logic
ui.btnShowQuizSelector.addEventListener('click', () => {
    loadQuizzes();
    ui.quizSelectorDialog.style.display = 'flex';
});

ui.btnCloseSelector.addEventListener('click', () => {
    ui.quizSelectorDialog.style.display = 'none';
});

ui.btnStartQuiz.addEventListener('click', () => {
    const selId = ui.quizSelect.value;
    if (!selId) return alert("System requires a valid quiz selection.");
    
    activeQuiz = savedQuizzes.find(q => q.id === selId);
    if (!activeQuiz) return;
    
    ui.quizSelectorDialog.style.display = 'none'; // close selector
    
    TOTAL_QUESTIONS = Math.max(1, activeQuiz.questions.length);
    quizScores = { A: 0, B: 0, C: 0 };
    currentQIndex = 0;
    
    updateData(0, 0, 0, false);
    ui.outcome.innerText = "Execution in progress...";
    
    ui.quizDialogTitle.innerText = activeQuiz.title;
    ui.quizDialog.style.display = 'flex';
    
    renderCurrentQuestion();
});

function renderCurrentQuestion() {
    const q = activeQuiz.questions[currentQIndex];
    ui.qText.innerText = q.text;
    ui.optA.innerText = q.options.A;
    ui.optB.innerText = q.options.B;
    ui.optC.innerText = q.options.C;
    ui.qProgress.innerText = `Record ${currentQIndex + 1} of ${TOTAL_QUESTIONS}`;
    
    const radios = document.getElementsByName('q-option');
    radios.forEach(r => r.checked = false);
}

ui.btnNextQ.addEventListener('click', () => {
    const radios = document.getElementsByName('q-option');
    let selected = null;
    radios.forEach(r => { if(r.checked) selected = r.value; });
    
    if (!selected) return alert("System requires an option selection to proceed.");
    
    quizScores[selected]++;
    currentQIndex++;
    
    if (currentQIndex < activeQuiz.questions.length) {
        renderCurrentQuestion();
    } else {
        ui.quizDialog.style.display = 'none';
        updateData(quizScores.A, quizScores.B, quizScores.C, true);
    }
});

ui.btnCancelQuiz.addEventListener('click', () => {
    ui.quizDialog.style.display = 'none';
    ui.outcome.innerText = "Execution aborted.";
});

function updateData(a, b, c, showOutcome = true) {
    counts = { A: a, B: b, C: c };
    
    ui.valA.innerText = a + " / " + TOTAL_QUESTIONS;
    ui.valB.innerText = b + " / " + TOTAL_QUESTIONS;
    ui.valC.innerText = c + " / " + TOTAL_QUESTIONS;
    
    updateWipers();
    
    if (showOutcome) {
        updateOutcome();
    }
}

function updateWipers() {
    const keys = ['A', 'B', 'C'];
    keys.forEach(k => {
        let val = counts[k];
        let pct = val / TOTAL_QUESTIONS;
        let dash = pct * CIRCUMFERENCE; 
        
        ui[`wiper${k}`].setAttribute('stroke-dasharray', `${dash} ${CIRCUMFERENCE}`);
    });
}

function updateOutcome() {
    let { A, B, C } = counts;
    let resultText = "System Idle.";

    if (A===0 && B===0 && C===0) {
        resultText = "No data active.";
    } else if (A > B && A > C) {
        resultText = "Dominant: Sector A";
    } else if (B > A && B > C) {
        resultText = "Dominant: Sector B";
    } else if (C > A && C > B) {
        resultText = "Dominant: Sector C";
    } else if (A === B && A > C) {
        resultText = "Cluster: A + B";
    } else if (A === C && A > B) {
        resultText = "Cluster: A + C";
    } else if (B === C && B > A) {
        resultText = "Cluster: B + C";
    } else {
        resultText = "Balanced: A + B + C";
    }

    ui.outcome.innerText = resultText;
    
    let toggle = false;
    let blinkInterval = setInterval(() => {
        ui.outcome.style.color = toggle ? '#0033d5' : 'transparent';
        toggle = !toggle;
    }, 120);
    setTimeout(() => {
        clearInterval(blinkInterval);
        ui.outcome.style.color = '#0033d5';
    }, 400); 
}

ui.btnRandom.addEventListener('click', handleRandomize);
ui.btnQuiz.addEventListener('click', handleQuizSimulation);

loadQuizzes();
updateData(0,0,0, true);
