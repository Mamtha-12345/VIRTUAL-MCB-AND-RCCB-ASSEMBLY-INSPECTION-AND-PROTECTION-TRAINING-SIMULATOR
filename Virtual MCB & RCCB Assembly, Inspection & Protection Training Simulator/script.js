// Global variables
let currentMode = 'assembly';
let assemblyStep = 0;
let draggedElement = null;

// DOM Content Loaded
document.addEventListener('DOMContentLoaded', function() {
    initializeApp();
});

function initializeApp() {
    setupEventListeners();
    updateMode('assembly');
}

// Event Listeners Setup
function setupEventListeners() {
    // Navigation buttons
    document.getElementById('assemblyBtn').addEventListener('click', () => updateMode('assembly'));
    document.getElementById('inspectionBtn').addEventListener('click', () => updateMode('inspection'));
    document.getElementById('protectionBtn').addEventListener('click', () => updateMode('protection'));
    document.getElementById('tutorialBtn').addEventListener('click', () => updateMode('tutorial'));

    // Assembly mode
    setupDragAndDrop();

    // Inspection mode
    document.getElementById('inspectBtn').addEventListener('click', performInspection);

    // Protection mode
    setupProtectionControls();

    // Tutorial mode
    document.getElementById('startQuizBtn').addEventListener('click', startQuiz);
}

// Mode Management
function updateMode(mode) {
    currentMode = mode;

    // Hide all modes
    document.querySelectorAll('.mode').forEach(el => el.classList.remove('active'));

    // Show selected mode
    document.getElementById(mode + 'Mode').classList.add('active');

    // Update navigation buttons
    document.querySelectorAll('.nav-btn').forEach(btn => btn.classList.remove('active'));
    document.getElementById(mode + 'Btn').classList.add('active');
}

// Assembly Mode Functions
function setupDragAndDrop() {
    // Make components draggable
    document.querySelectorAll('.component').forEach(component => {
        component.addEventListener('dragstart', dragStart);
    });

    // Make drop areas accept drops
    document.querySelectorAll('.drag-area').forEach(area => {
        area.addEventListener('dragover', dragOver);
        area.addEventListener('drop', drop);
    });

    // Next step button
    document.getElementById('nextStepBtn').addEventListener('click', nextAssemblyStep);
}

function dragStart(e) {
    draggedElement = e.target;
    e.dataTransfer.effectAllowed = 'move';
}

function dragOver(e) {
    e.preventDefault();
    e.dataTransfer.dropEffect = 'move';
}

function drop(e) {
    e.preventDefault();
    if (draggedElement && e.target.classList.contains('drag-area')) {
        e.target.innerHTML = draggedElement.outerHTML;
        draggedElement.style.display = 'none';
        updateAssemblyProgress();
    }
}

function nextAssemblyStep() {
    const steps = document.querySelectorAll('.step');
    if (assemblyStep < steps.length - 1) {
        steps[assemblyStep].style.display = 'none';
        assemblyStep++;
        steps[assemblyStep].style.display = 'block';
        document.getElementById('assemblyStatus').textContent = `Assembly Progress: ${assemblyStep + 1}/4`;
    }
}

function updateAssemblyProgress() {
    // Simple progress update - could be enhanced
    document.getElementById('assemblyStatus').textContent = `Assembly Progress: ${assemblyStep + 1}/4`;
}

// Inspection Mode Functions
function performInspection() {
    const checkboxes = document.querySelectorAll('#inspectionMode input[type="checkbox"]');
    const checkedCount = Array.from(checkboxes).filter(cb => cb.checked).length;
    const totalCount = checkboxes.length;

    let result = '';
    if (checkedCount === totalCount) {
        result = '✅ Inspection Complete: All checks passed!';
    } else {
        result = `⚠️ Inspection Incomplete: ${checkedCount}/${totalCount} checks completed.`;
    }

    document.getElementById('inspectionResult').textContent = result;
}

// Protection Mode Functions
function setupProtectionControls() {
    // Slider value updates
    document.getElementById('currentSlider').addEventListener('input', updateCurrentValue);
    document.getElementById('leakageSlider').addEventListener('input', updateLeakageValue);

    // Scenario buttons
    document.getElementById('normalBtn').addEventListener('click', () => setScenario('normal'));
    document.getElementById('overloadBtn').addEventListener('click', () => setScenario('overload'));
    document.getElementById('shortCircuitBtn').addEventListener('click', () => setScenario('shortCircuit'));
    document.getElementById('leakageBtn').addEventListener('click', () => setScenario('leakage'));

    // Apply load button
    document.getElementById('applyLoadBtn').addEventListener('click', applyLoad);

    // Reset button
    document.getElementById('resetBtn').addEventListener('click', resetSystem);
}

function updateCurrentValue() {
    const value = document.getElementById('currentSlider').value;
    document.getElementById('currentValue').textContent = value;
}

function updateLeakageValue() {
    const value = document.getElementById('leakageSlider').value;
    document.getElementById('leakageValue').textContent = value;
}

function setScenario(scenario) {
    const currentSlider = document.getElementById('currentSlider');
    const leakageSlider = document.getElementById('leakageSlider');

    switch(scenario) {
        case 'normal':
            currentSlider.value = 5;
            leakageSlider.value = 5;
            break;
        case 'overload':
            currentSlider.value = 15;
            leakageSlider.value = 5;
            break;
        case 'shortCircuit':
            currentSlider.value = 50;
            leakageSlider.value = 5;
            break;
        case 'leakage':
            currentSlider.value = 5;
            leakageSlider.value = 35;
            break;
    }

    updateCurrentValue();
    updateLeakageValue();
}

function applyLoad() {
    const current = parseFloat(document.getElementById('currentSlider').value);
    const mcbRating = parseFloat(document.getElementById('mcbRating').value);
    const leakage = parseFloat(document.getElementById('leakageSlider').value);
    const rccbRating = parseFloat(document.getElementById('rccbRating').value);

    let status = '';
    let explanation = '';
    let tripped = false;

    // Check for overload/short circuit
    if (current > mcbRating) {
        status = 'MCB TRIPPED ⚠️';
        explanation = `Overload detected: ${current}A exceeds MCB rating of ${mcbRating}A`;
        tripped = true;
        animateTrip('mcb');
    }
    // Check for earth leakage
    else if (leakage > rccbRating) {
        status = 'RCCB TRIPPED ⚡';
        explanation = `Earth leakage detected: ${leakage}mA exceeds RCCB sensitivity of ${rccbRating}mA`;
        tripped = true;
        animateTrip('rccb');
    }
    else {
        status = 'System Running Normally ✅';
        explanation = 'All parameters within safe limits';
        animateNormal();
    }

    document.getElementById('status').innerHTML = status;
    document.getElementById('explanation').textContent = explanation;
}

function animateTrip(component) {
    const rect = document.getElementById(component + 'Rect');
    const circle = document.getElementById(component + 'Switch');

    rect.classList.add('trip-animation');
    circle.setAttribute('fill', '#e74c3c');

    // Animate wires
    document.querySelectorAll('#circuitDiagram line').forEach(line => {
        line.classList.remove('current-flow');
    });

    setTimeout(() => {
        rect.classList.remove('trip-animation');
    }, 1000);
}

function animateNormal() {
    // Reset component colors
    document.getElementById('mcbRect').setAttribute('fill', '#4caf50');
    document.getElementById('rccbRect').setAttribute('fill', '#2196f3');
    document.getElementById('mcbSwitch').setAttribute('fill', '#fff');
    document.getElementById('rccbSwitch').setAttribute('fill', '#fff');

    // Animate current flow
    document.querySelectorAll('#circuitDiagram line').forEach(line => {
        line.classList.add('current-flow');
    });

    setTimeout(() => {
        document.querySelectorAll('#circuitDiagram line').forEach(line => {
            line.classList.remove('current-flow');
        });
    }, 2000);
}

function resetSystem() {
    // Reset sliders
    document.getElementById('currentSlider').value = 5;
    document.getElementById('leakageSlider').value = 10;
    updateCurrentValue();
    updateLeakageValue();

    // Reset status
    document.getElementById('status').innerHTML = 'System Reset – Ready for Operation';
    document.getElementById('explanation').textContent = '';

    // Reset component colors
    document.getElementById('mcbRect').setAttribute('fill', '#4caf50');
    document.getElementById('rccbRect').setAttribute('fill', '#2196f3');
    document.getElementById('mcbSwitch').setAttribute('fill', '#fff');
    document.getElementById('rccbSwitch').setAttribute('fill', '#fff');

    // Remove animations
    document.querySelectorAll('#circuitDiagram line').forEach(line => {
        line.classList.remove('current-flow');
    });
}

// Tutorial Mode Functions
function startQuiz() {
    const questions = [
        {
            question: "What does MCB stand for?",
            options: ["Miniature Circuit Breaker", "Main Control Board", "Magnetic Current Breaker", "Motor Control Box"],
            correct: 0
        },
        {
            question: "What does RCCB protect against?",
            options: ["Overload only", "Short circuit only", "Earth leakage", "Voltage spikes"],
            correct: 2
        },
        {
            question: "When should an MCB trip?",
            options: ["Normal operation", "Overload or short circuit", "Earth leakage", "Power surge"],
            correct: 1
        }
    ];

    let score = 0;
    let currentQuestion = 0;

    function showQuestion() {
        if (currentQuestion >= questions.length) {
            showResult();
            return;
        }

        const q = questions[currentQuestion];
        const quizHtml = `
            <h3>Question ${currentQuestion + 1}:</h3>
            <p>${q.question}</p>
            ${q.options.map((option, index) =>
                `<button class="quiz-option" onclick="answerQuiz(${index})">${option}</button>`
            ).join('')}
        `;

        document.querySelector('.tutorial-content').innerHTML = quizHtml;
    }

    function showResult() {
        const percentage = Math.round((score / questions.length) * 100);
        const resultHtml = `
            <h3>Quiz Complete!</h3>
            <p>Your score: ${score}/${questions.length} (${percentage}%)</p>
            <p>${percentage >= 70 ? 'Great job! You have a good understanding.' : 'Review the tutorial content and try again.'}</p>
            <button onclick="resetQuiz()">Take Quiz Again</button>
        `;
        document.querySelector('.tutorial-content').innerHTML = resultHtml;
    }

    window.answerQuiz = function(answer) {
        if (answer === questions[currentQuestion].correct) {
            score++;
        }
        currentQuestion++;
        showQuestion();
    };

    window.resetQuiz = function() {
        score = 0;
        currentQuestion = 0;
        startQuiz();
    };

    showQuestion();
}

// Utility Functions
function showMessage(message, type = 'info') {
    // Simple alert for now - could be enhanced with toast notifications
    alert(message);
}
