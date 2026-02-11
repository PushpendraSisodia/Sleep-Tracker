// --- 1. Real-time Clock ---
function updateClock() {
    const now = new Date();
    let hours = now.getHours();
    const minutes = String(now.getMinutes()).padStart(2, '0');
    const ampm = hours >= 12 ? 'PM' : 'AM';
    hours = hours % 12;
    hours = hours ? hours : 12; // 0 ko 12 banana
    document.getElementById('clock').innerText = `${hours}:${minutes} ${ampm}`;
}
setInterval(updateClock, 1000);
updateClock();

// --- 2. Theme Toggle ---
function toggleTheme() {
    document.body.classList.toggle('dark-mode');
}

// --- 3. Sleep Tracker Logic ---
let tracking = false;
let startTime;
let timerInterval;

const trackBtn = document.getElementById('track-btn');
const statusText = document.getElementById('status-text');
const timerDisplay = document.getElementById('timer-display');
const subText = document.getElementById('sub-text');

function toggleSleepTracking() {
    if (!tracking) {
        // Start Tracking
        tracking = true;
        startTime = Date.now();
        trackBtn.innerText = "⏹ Stop & Save";
        trackBtn.style.backgroundColor = "#ff4757"; // Red for stop
        statusText.innerText = "Good Night...";
        subText.innerText = "Monitoring sleep cycles & heart rate.";
        timerDisplay.style.display = "block";
        
        // Timer Loop
        timerInterval = setInterval(() => {
            const elapsed = Date.now() - startTime;
            const diff = new Date(elapsed);
            const h = String(diff.getUTCHours()).padStart(2, '0');
            const m = String(diff.getUTCMinutes()).padStart(2, '0');
            const s = String(diff.getUTCSeconds()).padStart(2, '0');
            timerDisplay.innerText = `${h}:${m}:${s}`;
        }, 1000);

    } else {
        // Stop Tracking
        tracking = false;
        clearInterval(timerInterval);
        const endTime = Date.now();
        const durationMs = endTime - startTime;
        
        saveSleepLog(durationMs); // Save Data
        
        // Reset UI
        trackBtn.innerText = "▶ Start Sleep";
        trackBtn.style.backgroundColor = ""; // Reset color
        statusText.innerText = "Personal sleep \n tracking.";
        subText.innerText = "Achieve better sleep patterns.";
        timerDisplay.style.display = "none";
    }
}

// --- 4. Data Persistence & Stats ---
function saveSleepLog(durationMs) {
    const seconds = Math.floor((durationMs / 1000) % 60);
    const minutes = Math.floor((durationMs / (1000 * 60)) % 60);
    const hours = Math.floor((durationMs / (1000 * 60 * 60)) % 24);

    const durationText = `${hours}h ${minutes}m ${seconds}s`;
    const date = new Date().toLocaleDateString();

    const log = { date, duration: durationText, rawMs: durationMs };
    
    // Get existing logs or empty array
    let logs = JSON.parse(localStorage.getItem('sleepLogs')) || [];
    logs.unshift(log); // Add new log to top
    if(logs.length > 5) logs.pop(); // Keep only last 5
    localStorage.setItem('sleepLogs', JSON.stringify(logs));

    renderLogs();
    updateStats(hours); // Calculate score based on hours
}

function renderLogs() {
    const list = document.getElementById('sleep-log-list');
    const logs = JSON.parse(localStorage.getItem('sleepLogs')) || [];
    
    list.innerHTML = "";
    if (logs.length === 0) {
        list.innerHTML = "<li class='empty-msg'>No logs yet. Try tracking!</li>";
        return;
    }

    logs.forEach(log => {
        const li = document.createElement('li');
        li.innerHTML = `<span>${log.date}</span> <b>${log.duration}</b>`;
        list.appendChild(li);
    });
}

// Calculate "Quality" based on duration (Goal: 8 hours)
function updateStats(hours) {
    // Logic: 8 hours = 100%, less is lower
    let score = Math.min(100, Math.floor((hours / 8) * 100));
    // For demo: if duration is super short (seconds), give random low score
    if(hours === 0) score = Math.floor(Math.random() * 30) + 10; 

    document.getElementById('quality-score').innerText = `${score}%`;
    
    // Update chart css gradient
    const chart = document.getElementById('quality-circle');
    const color = document.body.classList.contains('dark-mode') ? '#fff' : '#1a1a1a';
    chart.style.background = `conic-gradient(${color} ${score}%, transparent 0%)`;
}

// Clear Data Button
document.getElementById('clear-data').addEventListener('click', () => {
    if(confirm("Delete all sleep history?")) {
        localStorage.removeItem('sleepLogs');
        renderLogs();
        document.getElementById('quality-score').innerText = "--%";
        document.getElementById('quality-circle').style.background = "none";
    }
});

// --- 5. Relax Mode (Simple Breathing Animation) ---
function startBreathing() {
    const circle = document.getElementById('breath-circle');
    if(circle.classList.contains('breathing-active')) {
        circle.classList.remove('breathing-active');
    } else {
        circle.classList.add('breathing-active');
        setTimeout(() => {
            circle.classList.remove('breathing-active');
        }, 5000); // 5 sec breath
    }
}

// Initial Load
renderLogs();