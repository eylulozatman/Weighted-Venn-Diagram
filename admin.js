let questions = [];

function renderQuestions() {
    const container = document.getElementById('questions-container');
    container.innerHTML = '';
    
    questions.forEach((q, idx) => {
        let block = document.createElement('div');
        block.style.border = "1px solid #7f9db9";
        block.style.background = "#fff";
        block.style.padding = "10px";
        block.style.marginBottom = "10px";
        
        block.innerHTML = `
            <div style="font-weight:bold; margin-bottom:8px; display:flex; justify-content:space-between; align-items:center;">
                Record #${idx + 1}
                <button onclick="removeQ(${idx})" style="color:red; font-size:10px; padding:2px 6px;">Delete</button>
            </div>
            
            <input type="text" placeholder="Enter Question Prompt" value="${q.text}" oninput="updateQ(${idx}, 'text', this.value)" style="width:100%; border:1px inset #dcdcdc; font-family:Tahoma; font-size:11px; margin-bottom:10px; padding:3px; box-sizing:border-box;">
            
            <div style="display:flex; flex-direction:column; gap:4px;">
                <div style="display:flex; align-items:center;">
                    <span style="width:70px; font-weight:bold;">Option (A):</span> 
                    <input type="text" value="${q.options.A}" oninput="updateQ(${idx}, 'A', this.value)" style="flex-grow:1; border:1px solid #7f9db9; font-family:Tahoma; font-size:11px; padding:2px;">
                </div>
                <div style="display:flex; align-items:center;">
                    <span style="width:70px; font-weight:bold;">Option (B):</span> 
                    <input type="text" value="${q.options.B}" oninput="updateQ(${idx}, 'B', this.value)" style="flex-grow:1; border:1px solid #7f9db9; font-family:Tahoma; font-size:11px; padding:2px;">
                </div>
                <div style="display:flex; align-items:center;">
                    <span style="width:70px; font-weight:bold;">Option (C):</span> 
                    <input type="text" value="${q.options.C}" oninput="updateQ(${idx}, 'C', this.value)" style="flex-grow:1; border:1px solid #7f9db9; font-family:Tahoma; font-size:11px; padding:2px;">
                </div>
            </div>
        `;
        container.appendChild(block);
    });
    
    // Auto scroll bottom
    container.scrollTop = container.scrollHeight;
}

window.removeQ = function(idx) {
    questions.splice(idx, 1);
    renderQuestions();
}

window.updateQ = function(idx, field, val) {
    if (field === 'text') {
        questions[idx].text = val;
    } else {
        questions[idx].options[field] = val;
    }
}

document.getElementById('btn-add-q').addEventListener('click', () => {
    questions.push({ text: '', options: { A: '', B: '', C: '' } });
    renderQuestions();
});

document.getElementById('btn-save').addEventListener('click', () => {
    const title = document.getElementById('quiz-title').value.trim();
    if (!title) {
        alert("System Error: Quiz Title is required.");
        return;
    }
    if (questions.length === 0) {
        alert("System Error: You must define at least one Question Record.");
        return;
    }
    
    for (let i = 0; i < questions.length; i++) {
        let q = questions[i];
        if (!q.text || !q.options.A || !q.options.B || !q.options.C) {
            alert(`System Error: Question Record #${i + 1} is missing data parameters.`);
            return;
        }
    }
    
    // Save to LocalStorage DB
    let quizzes = JSON.parse(localStorage.getItem('quizzes') || '[]');
    quizzes.push({
        id: 'quiz_v' + Date.now(),
        title: title,
        questions: questions
    });
    localStorage.setItem('quizzes', JSON.stringify(quizzes));
    
    alert(`Success: [${title}] committed to database cache.`);
    
    // Reset inputs
    document.getElementById('quiz-title').value = '';
    questions = [{ text: '', options: { A: '', B: '', C: '' } }];
    renderQuestions();
});

// Initialize with 1 empty form on boot
questions.push({ text: '', options: { A: '', B: '', C: '' } });
renderQuestions();
