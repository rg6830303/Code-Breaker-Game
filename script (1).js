// Game State
let array = new Array(10).fill(null);
let secretPattern = [];
let currentLevel = 1;
let timer = 60;
let timerInterval = null;
let gameActive = false;
let soundEnabled = true;

// Audio Context for sound effects
const audioContext = new (window.AudioContext || window.webkitAudioContext)();

// Initialize game
document.addEventListener('DOMContentLoaded', () => {
    initializeGame();
    setupEventListeners();
});

function initializeGame() {
    array = new Array(10).fill(null);
    generateSecretPattern();
    updateArrayDisplay();
    updatePatternHint();
    updateLevelDisplay();
    resetTimer();
    gameActive = false;
    updateFeedback('Ready to break the code! Click "Start New Game" to begin.');
}

function setupEventListeners() {
    document.getElementById('insertBtn').addEventListener('click', handleInsert);
    document.getElementById('deleteBtn').addEventListener('click', handleDelete);
    document.getElementById('searchBtn').addEventListener('click', handleSearch);
    document.getElementById('resetBtn').addEventListener('click', handleReset);
    document.getElementById('startGameBtn').addEventListener('click', startGame);
    document.getElementById('nextLevelBtn').addEventListener('click', nextLevel);
    document.getElementById('restartBtn').addEventListener('click', restartGame);
    document.getElementById('retryBtn').addEventListener('click', restartGame);
}

function generateSecretPattern() {
    const patternLengths = [2, 3, 3]; // Level 1: 2 digits, Level 2-3: 3 digits
    const length = patternLengths[Math.min(currentLevel - 1, 2)];
    
    secretPattern = [];
    for (let i = 0; i < length; i++) {
        secretPattern.push(Math.floor(Math.random() * 10));
    }
    
    // For level 3, we'll search in reverse
    if (currentLevel === 3) {
        // Pattern needs to be found in reverse order
    }
}

function updatePatternHint() {
    const hintElement = document.getElementById('patternHint');
    if (currentLevel === 3) {
        hintElement.textContent = `[${secretPattern.slice().reverse().join(', ')}] (reverse order)`;
    } else {
        hintElement.textContent = `[${secretPattern.join(', ')}]`;
    }
}

function updateLevelDisplay() {
    document.getElementById('level').textContent = currentLevel;
}

function updateArrayDisplay() {
    const arrayDisplay = document.getElementById('arrayDisplay');
    const indicesDisplay = document.querySelector('.array-indices');
    
    arrayDisplay.innerHTML = '';
    indicesDisplay.innerHTML = '';
    
    for (let i = 0; i < array.length; i++) {
        const cell = document.createElement('div');
        cell.className = 'array-cell';
        cell.id = `cell-${i}`;
        
        if (array[i] !== null) {
            cell.textContent = array[i];
            cell.classList.remove('empty');
        } else {
            cell.classList.add('empty');
        }
        
        arrayDisplay.appendChild(cell);
        
        const indexLabel = document.createElement('div');
        indexLabel.className = 'index-label';
        indexLabel.textContent = `[${i}]`;
        indicesDisplay.appendChild(indexLabel);
    }
}

function handleInsert() {
    if (!gameActive) {
        updateFeedback('Please start the game first!', 'error');
        playSound('error');
        return;
    }
    
    const index = parseInt(document.getElementById('insertIndex').value);
    const value = parseInt(document.getElementById('insertValue').value);
    
    if (isNaN(index) || isNaN(value)) {
        updateFeedback('Please enter valid index and value!', 'error');
        playSound('error');
        return;
    }
    
    if (index < 0 || index >= array.length) {
        updateFeedback(`Index out of bounds! Valid range: 0-${array.length - 1}`, 'error');
        playSound('error');
        return;
    }
    
    if (value < 0 || value > 9) {
        updateFeedback('Value must be between 0 and 9!', 'error');
        playSound('error');
        return;
    }
    
    // Shift elements to the right
    for (let i = array.length - 1; i > index; i--) {
        array[i] = array[i - 1];
    }
    
    // Insert new value
    array[index] = value;
    
    // Animate insertion
    animateInsert(index);
    
    updateFeedback(`Inserted ${value} at index ${index}!`, 'success');
    addHistory(`Inserted ${value} at index ${index}`);
    playSound('insert');
    
    // Check for pattern match after a short delay
    setTimeout(() => {
        checkPatternMatch();
    }, 600);
}

function animateInsert(index) {
    // Animate cells shifting right
    for (let i = index + 1; i < array.length; i++) {
        const cell = document.getElementById(`cell-${i}`);
        if (cell) {
            cell.style.animation = 'slideRight 0.5s ease-out';
        }
    }
    
    // Animate new cell appearing
    setTimeout(() => {
        updateArrayDisplay();
        const newCell = document.getElementById(`cell-${index}`);
        if (newCell) {
            newCell.classList.add('inserting');
        }
    }, 100);
}

function handleDelete() {
    if (!gameActive) {
        updateFeedback('Please start the game first!', 'error');
        playSound('error');
        return;
    }
    
    const index = parseInt(document.getElementById('deleteIndex').value);
    
    if (isNaN(index)) {
        updateFeedback('Please enter a valid index!', 'error');
        playSound('error');
        return;
    }
    
    if (index < 0 || index >= array.length) {
        updateFeedback(`Index out of bounds! Valid range: 0-${array.length - 1}`, 'error');
        playSound('error');
        return;
    }
    
    if (array[index] === null) {
        updateFeedback('No element at this index to delete!', 'error');
        playSound('error');
        return;
    }
    
    const deletedValue = array[index];
    
    // Animate deletion
    animateDelete(index);
    
    // Shift elements to the left
    for (let i = index; i < array.length - 1; i++) {
        array[i] = array[i + 1];
    }
    array[array.length - 1] = null;
    
    updateFeedback(`Deleted element ${deletedValue} at index ${index}.`, 'info');
    addHistory(`Deleted element at index ${index}`);
    playSound('delete');
}

function animateDelete(index) {
    const cell = document.getElementById(`cell-${index}`);
    if (cell) {
        cell.classList.add('deleting');
    }
    
    // Animate cells shifting left
    setTimeout(() => {
        for (let i = index + 1; i < array.length; i++) {
            const cell = document.getElementById(`cell-${i}`);
            if (cell) {
                cell.style.animation = 'slideLeft 0.5s ease-out';
            }
        }
    }, 250);
    
    setTimeout(() => {
        updateArrayDisplay();
    }, 500);
}

function handleSearch() {
    if (!gameActive) {
        updateFeedback('Please start the game first!', 'error');
        playSound('error');
        return;
    }
    
    const patternInput = document.getElementById('patternInput').value.trim();
    
    if (!patternInput) {
        updateFeedback('Please enter a pattern (e.g., 2,1,4)', 'error');
        playSound('error');
        return;
    }
    
    const pattern = patternInput.split(',').map(num => parseInt(num.trim())).filter(num => !isNaN(num));
    
    if (pattern.length === 0) {
        updateFeedback('Enter a valid pattern (e.g., 1,2,3)', 'error');
        playSound('error');
        return;
    }
    
    // Animate search
    animateSearch(pattern);
    
    // Check if pattern matches secret pattern
    let patternMatches = false;
    if (currentLevel === 3) {
        // For level 3, check if pattern matches secret pattern in reverse
        const reversedSecret = [...secretPattern].reverse();
        patternMatches = arraysEqual(pattern, reversedSecret);
    } else {
        patternMatches = arraysEqual(pattern, secretPattern);
    }
    
    if (patternMatches) {
        setTimeout(() => {
            levelComplete();
        }, pattern.length * 300 + 500);
    } else {
        playSound('search');
    }
}

function animateSearch(pattern) {
    const arrayValues = array.filter(val => val !== null);
    
    // Clear previous highlights
    array.forEach((val, idx) => {
        const cell = document.getElementById(`cell-${idx}`);
        if (cell) {
            cell.classList.remove('highlight', 'match');
        }
    });
    
    // Animate searching through the array
    let searchIndex = 0;
    const searchInterval = setInterval(() => {
        // Clear previous highlights
        array.forEach((val, idx) => {
            const cell = document.getElementById(`cell-${idx}`);
            if (cell) {
                cell.classList.remove('highlight');
            }
        });
        
        if (searchIndex < array.length) {
            const cell = document.getElementById(`cell-${searchIndex}`);
            if (cell && array[searchIndex] !== null) {
                cell.classList.add('highlight');
            }
            searchIndex++;
        } else {
            clearInterval(searchInterval);
            
            // Check for pattern match and highlight
            const matchIndex = findPatternInArray(pattern);
            if (matchIndex !== -1) {
                for (let i = 0; i < pattern.length; i++) {
                    const cell = document.getElementById(`cell-${matchIndex + i}`);
                    if (cell) {
                        setTimeout(() => {
                            cell.classList.add('match');
                        }, i * 100);
                    }
                }
                updateFeedback(`Pattern [${pattern.join(', ')}] found at index ${matchIndex}!`, 'success');
            } else {
                updateFeedback(`Pattern [${pattern.join(', ')}] not found in the array!`, 'error');
            }
        }
    }, 150);
}

function findPatternInArray(pattern) {
    // Normal search - find pattern in array
    for (let i = 0; i <= array.length - pattern.length; i++) {
        let match = true;
        for (let j = 0; j < pattern.length; j++) {
            if (array[i + j] !== pattern[j]) {
                match = false;
                break;
            }
        }
        if (match) {
            return i;
        }
    }
    
    return -1;
}

function checkPatternMatch() {
    // Check if the current array contains the secret pattern
    let patternToFind = secretPattern;
    
    if (currentLevel === 3) {
        // For level 3, we need to find the pattern in reverse order in the array
        // So we search for the reversed secret pattern
        patternToFind = [...secretPattern].reverse();
    }
    
    const matchIndex = findPatternInArray(patternToFind);
    
    if (matchIndex !== -1) {
        // Highlight the matching pattern
        for (let i = 0; i < patternToFind.length; i++) {
            const cell = document.getElementById(`cell-${matchIndex + i}`);
            if (cell) {
                setTimeout(() => {
                    cell.classList.add('match');
                }, i * 100);
            }
        }
        
        setTimeout(() => {
            levelComplete();
        }, patternToFind.length * 100 + 300);
    }
}


function levelComplete() {
    gameActive = false;
    clearInterval(timerInterval);
    
    const timeUsed = 60 - timer;
    const victoryMessage = `You cracked the code in ${timeUsed} seconds!`;
    document.getElementById('victoryMessage').textContent = victoryMessage;
    document.getElementById('victoryModal').classList.add('show');
    
    playSound('victory');
    updateFeedback('🎉 Level Complete! 🎉', 'success');
}

function nextLevel() {
    document.getElementById('victoryModal').classList.remove('show');
    currentLevel++;
    
    if (currentLevel > 3) {
        updateFeedback('Congratulations! You completed all levels!', 'success');
        currentLevel = 1;
    }
    
    initializeGame();
    startGame();
}

function restartGame() {
    document.getElementById('victoryModal').classList.remove('show');
    document.getElementById('gameOverModal').classList.remove('show');
    currentLevel = 1;
    initializeGame();
}

function startGame() {
    gameActive = true;
    array = new Array(10).fill(null);
    updateArrayDisplay();
    resetTimer();
    startTimer();
    updateFeedback('Game started! Insert digits to find the secret pattern!', 'info');
    playSound('start');
}

function resetTimer() {
    timer = 60;
    document.getElementById('timer').textContent = timer;
}

function startTimer() {
    if (timerInterval) {
        clearInterval(timerInterval);
    }
    
    timerInterval = setInterval(() => {
        timer--;
        document.getElementById('timer').textContent = timer;
        
        if (timer <= 0) {
            clearInterval(timerInterval);
            gameActive = false;
            document.getElementById('gameOverModal').classList.add('show');
            playSound('error');
            updateFeedback('Time\'s up! Game Over.', 'error');
        }
    }, 1000);
}

function handleReset() {
    if (!gameActive) {
        updateFeedback('Please start the game first!', 'error');
        return;
    }
    
    array = new Array(10).fill(null);
    updateArrayDisplay();
    updateFeedback('Array reset!', 'info');
    playSound('delete');
}

function updateFeedback(message, type = 'info') {
    const feedbackElement = document.getElementById('feedback');
    feedbackElement.textContent = message;
    feedbackElement.className = `feedback-message ${type}`;
}

function addHistory(message) {
    const historyElement = document.getElementById('history');
    const historyItem = document.createElement('div');
    historyItem.className = 'history-item';
    historyItem.textContent = `• ${new Date().toLocaleTimeString()}: ${message}`;
    historyElement.insertBefore(historyItem, historyElement.firstChild);
    
    // Keep only last 10 items
    while (historyElement.children.length > 10) {
        historyElement.removeChild(historyElement.lastChild);
    }
}

function arraysEqual(arr1, arr2) {
    if (arr1.length !== arr2.length) return false;
    for (let i = 0; i < arr1.length; i++) {
        if (arr1[i] !== arr2[i]) return false;
    }
    return true;
}

// Sound Effects
function playSound(type) {
    if (!soundEnabled) return;
    
    const oscillator = audioContext.createOscillator();
    const gainNode = audioContext.createGain();
    
    oscillator.connect(gainNode);
    gainNode.connect(audioContext.destination);
    
    gainNode.gain.setValueAtTime(0.1, audioContext.currentTime);
    gainNode.gain.exponentialRampToValueAtTime(0.01, audioContext.currentTime + 0.2);
    
    switch (type) {
        case 'insert':
            oscillator.frequency.setValueAtTime(440, audioContext.currentTime);
            oscillator.frequency.exponentialRampToValueAtTime(880, audioContext.currentTime + 0.1);
            break;
        case 'delete':
            oscillator.frequency.setValueAtTime(880, audioContext.currentTime);
            oscillator.frequency.exponentialRampToValueAtTime(440, audioContext.currentTime + 0.1);
            break;
        case 'search':
            oscillator.frequency.setValueAtTime(523, audioContext.currentTime);
            break;
        case 'victory':
            // Victory fanfare
            playVictorySound();
            return;
        case 'error':
            oscillator.frequency.setValueAtTime(200, audioContext.currentTime);
            oscillator.frequency.exponentialRampToValueAtTime(150, audioContext.currentTime + 0.2);
            break;
        case 'start':
            oscillator.frequency.setValueAtTime(330, audioContext.currentTime);
            oscillator.frequency.exponentialRampToValueAtTime(440, audioContext.currentTime + 0.15);
            break;
    }
    
    oscillator.start(audioContext.currentTime);
    oscillator.stop(audioContext.currentTime + 0.2);
}

function playVictorySound() {
    const notes = [523, 659, 784, 1047]; // C, E, G, C
    notes.forEach((freq, index) => {
        setTimeout(() => {
            const oscillator = audioContext.createOscillator();
            const gainNode = audioContext.createGain();
            
            oscillator.connect(gainNode);
            gainNode.connect(audioContext.destination);
            
            oscillator.frequency.setValueAtTime(freq, audioContext.currentTime);
            gainNode.gain.setValueAtTime(0.2, audioContext.currentTime);
            gainNode.gain.exponentialRampToValueAtTime(0.01, audioContext.currentTime + 0.3);
            
            oscillator.start(audioContext.currentTime);
            oscillator.stop(audioContext.currentTime + 0.3);
        }, index * 100);
    });
}
