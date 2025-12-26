
document.addEventListener('DOMContentLoaded', function() {
    const startBtn = document.getElementById('startBtn');
    const stopBtn = document.getElementById('stopBtn');
    const lapBtn = document.getElementById('lapBtn');
    const resetBtn = document.getElementById('resetBtn');
    
    const hoursElement = document.getElementById('hours');
    const minutesElement = document.getElementById('minutes');
    const secondsElement = document.getElementById('seconds');
    
    const hoursCircle = document.getElementById('hours-circle');
    const minutesCircle = document.getElementById('minutes-circle');
    const secondsCircle = document.getElementById('seconds-circle');
    
    const lapsContainer = document.getElementById('lapsContainer');
    const lapList = document.getElementById('lapList');
    
    let startTime = 0;
    let elapsedTime = 0;
    let timerInterval = null;
    let isRunning = false;
    let lapTimes = [];
    let lapCount = 0;
    let lastLapTime = 0;
    
    const circumference = 327; 
    
    function formatTime(num) {
        return num < 10 ? '0' + num : num.toString();
    }
    
    function updateDisplay() {
        const hours = Math.floor(elapsedTime / 3600000);
        const minutes = Math.floor((elapsedTime % 3600000) / 60000);
        const seconds = Math.floor((elapsedTime % 60000) / 1000);
        const milliseconds = elapsedTime % 1000;
        
        hoursElement.textContent = formatTime(hours);
        minutesElement.textContent = formatTime(minutes);
        secondsElement.textContent = formatTime(seconds);
        
        updateCircleProgress();
    }
    
    function updateCircleProgress() {
        const hours = Math.floor(elapsedTime / 3600000);
        const minutes = Math.floor((elapsedTime % 3600000) / 60000);
        const seconds = Math.floor((elapsedTime % 60000) / 1000);
        
        const hoursProgress = (hours % 24) / 24;
        const hoursDashOffset = circumference - (hoursProgress * circumference);
        hoursCircle.style.strokeDasharray = `${circumference - hoursDashOffset} ${circumference}`;
        
        const minutesProgress = minutes / 60;
        const minutesDashOffset = circumference - (minutesProgress * circumference);
        minutesCircle.style.strokeDasharray = `${circumference - minutesDashOffset} ${circumference}`;
        
        const secondsProgress = seconds / 60;
        const secondsDashOffset = circumference - (secondsProgress * circumference);
        secondsCircle.style.strokeDasharray = `${circumference - secondsDashOffset} ${circumference}`;
    }
    
    function startTimer() {
        if (isRunning) return;
        
        isRunning = true;
        startTime = Date.now() - elapsedTime;
        
        timerInterval = setInterval(function() {
            elapsedTime = Date.now() - startTime;
            updateDisplay();
        }, 10); 
        
        startBtn.disabled = true;
        stopBtn.disabled = false;
        lapBtn.disabled = false;
    }
    
    function stopTimer() {
        if (!isRunning) return;
        
        isRunning = false;
        clearInterval(timerInterval);
        
        startBtn.disabled = false;
        stopBtn.disabled = true;
        lapBtn.disabled = true;
    }
    
    function resetTimer() {
        stopTimer();
        
        elapsedTime = 0;
        lapTimes = [];
        lapCount = 0;
        lastLapTime = 0;
        
        hoursElement.textContent = '00';
        minutesElement.textContent = '00';
        secondsElement.textContent = '00';
        
        hoursCircle.style.strokeDasharray = `0 ${circumference}`;
        minutesCircle.style.strokeDasharray = `0 ${circumference}`;
        secondsCircle.style.strokeDasharray = `0 ${circumference}`;
        
        lapList.innerHTML = '';
        lapsContainer.style.display = 'none';
        
        startBtn.disabled = false;
        stopBtn.disabled = true;
        lapBtn.disabled = true;
    }
    
    function recordLap() {
        if (!isRunning) return;
        
        lapCount++;
        
        const currentLapTime = elapsedTime - lastLapTime;
        lastLapTime = elapsedTime;
        
        const lapHours = Math.floor(elapsedTime / 3600000);
        const lapMinutes = Math.floor((elapsedTime % 3600000) / 60000);
        const lapSeconds = Math.floor((elapsedTime % 60000) / 1000);
        const lapMilliseconds = Math.floor((elapsedTime % 1000) / 10);
        
        const currentHours = Math.floor(currentLapTime / 3600000);
        const currentMinutes = Math.floor((currentLapTime % 3600000) / 60000);
        const currentSeconds = Math.floor((currentLapTime % 60000) / 1000);
        const currentMilliseconds = Math.floor((currentLapTime % 1000) / 10);
        
        const lapItem = document.createElement('div');
        lapItem.className = 'lap-item';
        
        lapItem.innerHTML = `
            <span class="lap-number">Lap #${lapCount}</span>
            <span class="lap-time">
                ${formatTime(lapHours)}:${formatTime(lapMinutes)}:${formatTime(lapSeconds)}.${formatTime(lapMilliseconds)}
                <span style="color: #4ecdc4; margin-left: 5px;">
                    (+${formatTime(currentMinutes)}:${formatTime(currentSeconds)}.${formatTime(currentMilliseconds)})
                </span>
            </span>
        `;
        
        lapList.insertBefore(lapItem, lapList.firstChild);
        
        lapsContainer.style.display = 'block';
        
        lapTimes.push({
            lapNumber: lapCount,
            totalTime: elapsedTime,
            lapTime: currentLapTime,
            timestamp: new Date().toLocaleTimeString()
        });
    }
    
    startBtn.addEventListener('click', startTimer);
    stopBtn.addEventListener('click', stopTimer);
    resetBtn.addEventListener('click', resetTimer);
    lapBtn.addEventListener('click', recordLap);
    
    document.addEventListener('keydown', function(event) {
        if (event.code === 'Space') {
            event.preventDefault(); // 防止页面滚动
            if (isRunning) {
                stopTimer();
            } else {
                startTimer();
            }
        }
        
        if (event.code === 'KeyL' && isRunning) {
            recordLap();
        }
        
        if (event.code === 'KeyR') {
            resetTimer();
        }
    });
    
    let touchStartTime = 0;
    let touchTimer = null;
    
    document.addEventListener('touchstart', function(event) {
        touchStartTime = Date.now();
        touchTimer = setTimeout(function() {
            resetTimer();
        }, 2000);
    });
    
    document.addEventListener('touchend', function(event) {
        clearTimeout(touchTimer);
        
        const touchDuration = Date.now() - touchStartTime;
        
        if (touchDuration < 500) {
            if (isRunning) {
                stopTimer();
            } else {
                startTimer();
            }
        }
    });
    
    function init() {
        hoursCircle.style.strokeDasharray = `0 ${circumference}`;
        minutesCircle.style.strokeDasharray = `0 ${circumference}`;
        secondsCircle.style.strokeDasharray = `0 ${circumference}`;
        
        stopBtn.disabled = true;
        lapBtn.disabled = true;
        
        console.log('Circular Stopwatch initialized!');
        console.log('Controls:');
        console.log('- Space: Start/Stop');
        console.log('- L: Record Lap (while running)');
        console.log('- R: Reset');
        console.log('- Click/Tap: Start/Stop');
        console.log('- Long Press (2s): Reset');
    }
    
    init();
});