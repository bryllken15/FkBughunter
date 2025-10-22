// Import Supabase and Gemini modules
import { auth, db } from './supabase-client.js';
import { geminiClient } from './gemini-client.js';
import { gameConfig } from './config.js';

// --- Initialize Supabase (already imported from supabase-client.js) ---

// --- Game Data ---
// Local fallback bug libraries by language and difficulty
const bugLibraries = {
    html: {
        easy: [
            { id: 'html-e-1', buggyCode: "<div class='container>\n  <h1>Welcome</h1>\n</div>", correctSolution: "<div class='container'>", description: 'Missing closing quote in class attribute' },
            { id: 'html-e-2', buggyCode: "<img src='logo.png'>", correctSolution: "<img src='logo.png' alt='Logo'>", description: 'Missing alt attribute' },
            { id: 'html-e-3', buggyCode: "<ul>\n  <li>One\n  <li>Two\n</ul>", correctSolution: "<ul>\n  <li>One</li>\n  <li>Two</li>\n</ul>", description: 'Unclosed <li> tags' },
            { id: 'html-e-4', buggyCode: "<a href=home.html>Home</a>", correctSolution: "<a href='home.html'>Home</a>", description: 'Missing quotes around attribute value' },
            { id: 'html-e-5', buggyCode: "<p>Paragraph<p>Second", correctSolution: "<p>Paragraph</p>", description: 'Unclosed paragraph' },
            { id: 'html-e-6', buggyCode: "<button disabled='false'>Click</button>", correctSolution: "<button>Click</button>", description: 'Boolean attributes should not have false string' }
        ],
        medium: [
            { id: 'html-m-1', buggyCode: "<span><div>Block</div></span>", correctSolution: "<div><span>Block</span></div>", description: 'Invalid block-level inside inline order' },
            { id: 'html-m-2', buggyCode: "<label>Email<input type='email'></label>", correctSolution: "<label for='email'>Email</label>\n<input id='email' type='email'>", description: 'Missing for/id association' },
            { id: 'html-m-3', buggyCode: "<h1>Main</h1>\n<h3>Sub</h3>", correctSolution: "<h1>Main</h1>\n<h2>Sub</h2>", description: 'Heading levels should not skip' },
            { id: 'html-m-4', buggyCode: "<img>", correctSolution: "<img src='image.png' alt='description'>", description: 'Required attributes missing' },
            { id: 'html-m-5', buggyCode: "<button aria-label='close'></button>", correctSolution: "<button aria-label='Close' type='button'></button>", description: 'Type attribute recommended on buttons' }
        ],
        hard: [
            { id: 'html-h-1', buggyCode: "<form>\n  <input name='email' required>\n  <button>Send</button>\n</form>", correctSolution: "<form novalidate>\n  <input name='email' type='email' required>\n  <button type='submit'>Send</button>\n</form>", description: 'Missing input type and button type; demo constraint' },
            { id: 'html-h-2', buggyCode: "<section role='main'>Content</section>", correctSolution: "<main>Content</main>", description: 'Avoid redundant ARIA on native landmark elements' },
            { id: 'html-h-3', buggyCode: "<ul role='list'>\n  <li role='listitem'>A</li>\n</ul>", correctSolution: "<ul>\n  <li>A</li>\n</ul>", description: 'Redundant ARIA roles' }
        ]
    },
    css: {
        easy: [
            { id: 'css-e-1', buggyCode: ".box {\n  color: blue\n  font-size: 16px;\n}", correctSolution: "color: blue;", description: 'Missing semicolon after color' },
            { id: 'css-e-2', buggyCode: ".title {\n  font-weight bold;\n}", correctSolution: "font-weight: bold;", description: 'Missing colon' },
            { id: 'css-e-3', buggyCode: ".card {\n  background: #fff;\n", correctSolution: "}", description: 'Missing closing brace' },
            { id: 'css-e-4', buggyCode: ".btn { padding 10px; }", correctSolution: "padding: 10px;", description: 'Missing colon' },
            { id: 'css-e-5', buggyCode: ".wrap { width: 100p; }", correctSolution: "width: 100px;", description: 'Invalid unit' }
        ],
        medium: [
            { id: 'css-m-1', buggyCode: ".a .b.c { color: red; }\n.b { color: blue; }", correctSolution: ".b.c { color: red; }\n.b { color: blue; }", description: 'Overly specific selector' },
            { id: 'css-m-2', buggyCode: ".grid { display: grid; grid-template-columns: repeat(3) }", correctSolution: "grid-template-columns: repeat(3, 1fr);", description: 'Missing track size' },
            { id: 'css-m-3', buggyCode: ".flex { display: flex; justify-content: space-around; align-items: middle; }", correctSolution: "align-items: center;", description: 'Invalid value for align-items' },
            { id: 'css-m-4', buggyCode: "@media (max-width: 600) { .box { width: 100%; } }", correctSolution: "@media (max-width: 600px) { .box { width: 100%; } }", description: 'Missing px unit in media query' }
        ],
        hard: [
            { id: 'css-h-1', buggyCode: "@keyframes fade {\n  0% { opacity: 0 }\n  100% { opacity: 1 }\n}\n.anim { animation: fade 1s infinite ease-in-out alternate infinite; }", correctSolution: ".anim { animation: fade 1s ease-in-out alternate infinite; }", description: 'Duplicate infinite keyword' },
            { id: 'css-h-2', buggyCode: ".grid { display: grid; grid-template-areas: 'h h' 'm s' 'f f'; }\n.header { grid-area: head; }", correctSolution: ".header { grid-area: h; }", description: 'Area name mismatch' },
            { id: 'css-h-3', buggyCode: ".btn:hover, .btn:focus-visible, .btn:focus { outline: none }", correctSolution: ".btn:hover, .btn:focus-visible { outline: none }", description: 'Avoid removing focus outline broadly' }
        ]
    },
    javascript: {
        easy: [
            { id: 'js-e-1', buggyCode: "function greet(name) {\n  console.log('Hello, ' + name)\n}", correctSolution: "console.log('Hello, ' + name);", description: 'Missing semicolon' },
            { id: 'js-e-2', buggyCode: "if (age = 18) { return 'Adult'; }", correctSolution: "if (age === 18) {", description: 'Assignment instead of comparison' },
            { id: 'js-e-3', buggyCode: "const obj = { a: 1 b: 2 }", correctSolution: "const obj = { a: 1, b: 2 };", description: 'Missing comma' },
            { id: 'js-e-4', buggyCode: "console.log(mesage);", correctSolution: "console.log(message);", description: 'Misspelled variable' },
            { id: 'js-e-5', buggyCode: "for (let i = 0 i < 3; i++) { console.log(i); }", correctSolution: "for (let i = 0; i < 3; i++) {", description: 'Missing semicolon in for' }
        ],
        medium: [
            { id: 'js-m-1', buggyCode: "function getValue() {\n  let v = 10;\n  setTimeout(() => { return v; }, 1000);\n}", correctSolution: "return new Promise(r => setTimeout(() => r(v), 1000));", description: 'Async return misuse' },
            { id: 'js-m-2', buggyCode: "let x = '5px'; x = x + 10;", correctSolution: "x = parseInt(x) + 10;", description: 'Type coercion' },
            { id: 'js-m-3', buggyCode: "const arr = [1,2,3]; arr.push[4];", correctSolution: "arr.push(4);", description: 'Using [] instead of ()' },
            { id: 'js-m-4', buggyCode: "for (var i=0;i<3;i++){ setTimeout(()=>console.log(i),0);} ", correctSolution: "for (let i=0;i<3;i++){ setTimeout(()=>console.log(i),0);} ", description: 'Closure with var' }
        ],
        hard: [
            { id: 'js-h-1', buggyCode: "JSON.parse('{a:1}')", correctSolution: "JSON.parse('{\"a\":1}')", description: 'Invalid JSON quotes inside string' },
            { id: 'js-h-2', buggyCode: "Promise.resolve().then(()=>{ throw 'err' }).catch(()=>{}).then(()=>doThing())", correctSolution: "Promise.resolve().then(()=>doThing()).catch(console.error)", description: 'Improper promise chain order' },
            { id: 'js-h-3', buggyCode: "class A { method(){} } const { method } = new A(); method();", correctSolution: "const a = new A(); a.method();", description: 'Unbound method loses this' }
        ]
    }
};

function getFallbackBugs(language, difficulty, count = 5) {
    const pool = (bugLibraries[language] && bugLibraries[language][difficulty]) || [];
    const available = [...pool];
    const selected = [];
    while (selected.length < count && available.length > 0) {
        const idx = Math.floor(Math.random() * available.length);
        selected.push(available.splice(idx, 1)[0]);
    }
    return selected.map(b => ({ ...b, ai_generated: false }));
}

function showToast(message) {
    let toast = document.getElementById('bh-toast');
    if (!toast) {
        toast = document.createElement('div');
        toast.id = 'bh-toast';
        toast.style.position = 'fixed';
        toast.style.bottom = '16px';
        toast.style.right = '16px';
        toast.style.background = 'rgba(0,0,0,0.8)';
        toast.style.color = '#fff';
        toast.style.padding = '10px 14px';
        toast.style.borderRadius = '6px';
        toast.style.zIndex = '9999';
        document.body.appendChild(toast);
    }
    toast.textContent = message;
    toast.style.display = 'block';
    setTimeout(() => { toast.style.display = 'none'; }, 3000);
}

// Expose read-only for lessons module (non-breaking)
window.bugLibrariesReadOnly = bugLibraries;


// --- Game State Variables ---
const GAME_STATES = {
    LANGUAGE_SELECT: 'language_select',
    DIFFICULTY_SELECT: 'difficulty_select',
    LOBBY: 'lobby',
    PLAYING: 'playing',
    WIN: 'win',
    LOSS: 'loss'
};

let gameState = GAME_STATES.LANGUAGE_SELECT;
let currentLanguage = 'javascript';
let currentScore = 0;
let currentTime = 30;
let timerInterval = null;
let currentBugIndex = 0;
let gameUserId = null; // Store logged-in user's ID
let currentDifficulty = 'easy';
let currentSessionId = null;
let sessionStartTime = null;
let aiGeneratedBugs = [];
let hintAttempts = 0;
let currentBug = null;
let currentRound = 1;
let consecutiveWins = 0;
let totalCoinsEarned = 0;
let sessionData = {
    bugs_solved: 0,
    bugs_failed: 0,
    total_time: 0,
    average_solve_time: 0,
    difficulty_level: 'easy',
    bug_attempts: []
};

// --- DOM Element Variables ---
let timerElement, scoreElement, codeSnippetElement, userSolutionElement,
    submitButton, feedbackElement, gameArea, hintButton, hintDisplay, hintText;
    
// New screen elements
let languageScreen, difficultyScreen, lobbyScreen, winScreen, gameOverScreen;
let languageCards, difficultyCards, lobbyStartButton, continueButton, playAgainButton;
let backToDashboardBtn, backToDashboardBtn2;
let lobbyLanguage, lobbyDifficulty, lobbyTime, lobbyCoins, lobbyPlayerCoins;
let winBugsSolved, winCoinsEarned, winTimeTaken;
let lossBugsSolved, lossCoinsEarned, lossSessionTime;

// --- Game Functions --- (Definitions can stay global)

function normalizeCode(code) {
    return code.replace(/\s+/g, ' ').trim();
}

// --- New Game Flow Functions ---

function showLanguageSelection() {
    hideAllScreens();
    languageScreen.classList.add('active');
    gameState = GAME_STATES.LANGUAGE_SELECT;
}

function selectLanguage(language) {
    currentLanguage = language;
    showDifficultySelection();
}

function showDifficultySelection() {
    hideAllScreens();
    difficultyScreen.classList.add('active');
    gameState = GAME_STATES.DIFFICULTY_SELECT;
}

function selectDifficulty(difficulty) {
    currentDifficulty = difficulty;
    showGameLobby();
}

function showGameLobby() {
    hideAllScreens();
    lobbyScreen.classList.add('active');
    gameState = GAME_STATES.LOBBY;
    
    // Update lobby info
    if (lobbyLanguage) lobbyLanguage.textContent = currentLanguage.charAt(0).toUpperCase() + currentLanguage.slice(1);
    if (lobbyDifficulty) lobbyDifficulty.textContent = currentDifficulty.charAt(0).toUpperCase() + currentDifficulty.slice(1);
    if (lobbyTime) lobbyTime.textContent = gameConfig.difficulties[currentDifficulty].timeLimit + 's';
    if (lobbyCoins) lobbyCoins.textContent = gameConfig.rewards[currentDifficulty];
    
    // Load player coins
    loadPlayerCoins();
}

async function loadPlayerCoins() {
    if (gameUserId && lobbyPlayerCoins) {
        try {
            const { data: userProfile } = await db.getUserProfile(gameUserId);
            lobbyPlayerCoins.textContent = userProfile?.coins || 0;
        } catch (error) {
            console.error('Error loading player coins:', error);
            lobbyPlayerCoins.textContent = '0';
        }
    }
}

async function startGameFromLobby() {
    // Show loading state
    if (lobbyStartButton) {
        lobbyStartButton.textContent = 'Loading challenges...';
        lobbyStartButton.disabled = true;
    }
    
    // Try to load AI bugs first
    const success = await loadAIBugs();
    
    if (!success || aiGeneratedBugs.length === 0) {
        // AI failed - block play
        alert('Unable to load challenges. The AI service is currently unavailable. Please try again later.');
        if (lobbyStartButton) {
            lobbyStartButton.textContent = 'Start Game';
            lobbyStartButton.disabled = false;
        }
        return;
    }
    
    // AI succeeded - start game
    hideAllScreens();
    gameArea.classList.add('active');
    gameState = GAME_STATES.PLAYING;
    startGame();
}

async function handleWin() {
    hideAllScreens();
    winScreen.classList.add('active');
    gameState = GAME_STATES.WIN;
    
    // Save session data
    await saveSessionData();
    
    // Update win screen stats
    if (winBugsSolved) winBugsSolved.textContent = sessionData.bugs_solved;
    if (winCoinsEarned) winCoinsEarned.textContent = totalCoinsEarned;
    if (winTimeTaken) winTimeTaken.textContent = (gameConfig.difficulties[currentDifficulty].timeLimit - currentTime) + 's';
    
    consecutiveWins++;
    currentRound++;
}

async function handleLoss() {
    hideAllScreens();
    gameOverScreen.classList.add('active');
    gameState = GAME_STATES.LOSS;
    
    // Save session data
    await saveSessionData();
    
    // Update loss screen stats
    if (lossBugsSolved) lossBugsSolved.textContent = sessionData.bugs_solved;
    if (lossCoinsEarned) lossCoinsEarned.textContent = totalCoinsEarned;
    if (lossSessionTime) lossSessionTime.textContent = Math.floor((Date.now() - sessionStartTime) / 1000) + 's';
}

async function continueToNextRound() {
    // Reset for next round
    currentBugIndex = 0;
    hintAttempts = 0;
    currentTime = gameConfig.difficulties[currentDifficulty].timeLimit;
    
    // Load new AI bugs for next round
    const success = await loadAIBugs();
    if (success) {
        showGameLobby();
    } else {
        alert('Unable to load challenges for the next round. Please try again later.');
    }
}

function returnToDashboard() {
    window.location.href = '/dashboard.html';
}

function hideAllScreens() {
    const screens = [languageScreen, difficultyScreen, lobbyScreen, gameArea, winScreen, gameOverScreen];
    screens.forEach(screen => {
        if (screen) screen.classList.remove('active');
    });
}

async function loadAIBugs() {
    try {
        // Determine category based on difficulty
        const categoryMap = { easy: 'syntax', medium: 'logic', hard: 'scope' };
        const category = categoryMap[currentDifficulty] || 'syntax';
        
        aiGeneratedBugs = await geminiClient.generateMultipleBugs(5, currentDifficulty, category, currentLanguage);
        if (!aiGeneratedBugs || aiGeneratedBugs.length === 0) throw new Error('AI returned empty');
        console.log(`Loaded ${aiGeneratedBugs.length} AI bugs for ${currentLanguage} (${currentDifficulty})`);
        return true;
    } catch (error) {
        console.warn('AI unavailable, using local fallback:', error?.message || error);
        aiGeneratedBugs = getFallbackBugs(currentLanguage, currentDifficulty, 5);
        if (aiGeneratedBugs.length > 0) {
            showToast('Playing with local challenges (AI unavailable).');
            console.log(`Loaded ${aiGeneratedBugs.length} local fallback bugs for ${currentLanguage} (${currentDifficulty})`);
            return true;
        }
        return false;
    }
}

async function displayBug() {
    if (!codeSnippetElement || !userSolutionElement || !feedbackElement) return;
    
    // Hide hint display
    if (hintDisplay) hintDisplay.style.display = 'none';
    hintAttempts = 0;
    
    // Check if we have AI bugs
    if (aiGeneratedBugs.length === 0) {
        // No more bugs - round complete
        handleWin();
        return;
    }
    
    // Use AI-generated bug
    currentBug = aiGeneratedBugs.shift(); // Remove from array
    currentBug.ai_generated = true;
    console.log('Displaying AI bug:', currentBug);
    
    codeSnippetElement.textContent = currentBug.buggyCode;
    userSolutionElement.value = '';
    feedbackElement.textContent = '';
    feedbackElement.className = '';
    
    // Reset hint button
    if (hintButton) {
        hintButton.disabled = false;
        hintButton.textContent = 'Get Hint';
    }
}

function updateTimerDisplay() {
     if (!timerElement) return; // Guard clause
    timerElement.textContent = `Time Left: ${currentTime}s`;
}

function updateScoreDisplay() {
     if (!scoreElement) return; // Guard clause
    scoreElement.textContent = `Score: ${currentScore}`;
}

function startTimer() {
    clearInterval(timerInterval);
    currentTime = gameConfig.difficulties[currentDifficulty].timeLimit;
    updateTimerDisplay();
    timerInterval = setInterval(() => {
        currentTime--;
        updateTimerDisplay();
        if (currentTime <= 0) {
            clearInterval(timerInterval);
            handleLoss();
        }
    }, 1000);
}

async function checkSolution() {
    if (!userSolutionElement || !feedbackElement || !currentBug) return;

    const userSolution = normalizeCode(userSolutionElement.value);
    const correctSolution = normalizeCode(currentBug.correctSolution);
    const isCorrect = userSolution === correctSolution;
    
    // Record attempt
    const attemptData = {
        bug_id: currentBug.id || `bug_${Date.now()}`,
        solved: isCorrect,
        time_taken: 30 - currentTime,
        attempts_count: hintAttempts + 1,
        ai_generated: currentBug.ai_generated || false
    };
    
    sessionData.bug_attempts.push(attemptData);

    if (isCorrect) {
        currentScore++;
        sessionData.bugs_solved++;
        
        // Calculate coins earned
        const baseCoins = gameConfig.rewards[currentDifficulty];
        const speedBonus = (gameConfig.difficulties[currentDifficulty].timeLimit - currentTime) < gameConfig.rewards.speedBonusThreshold ? 
            gameConfig.rewards.speedBonus : 0;
        const totalCoins = baseCoins + speedBonus;
        totalCoinsEarned += totalCoins;
        
        updateScoreDisplay();
        feedbackElement.textContent = `Correct! +${totalCoins} coins earned!`;
        feedbackElement.className = 'feedback-correct';
        
        // Update user coins in database
        if (gameUserId) {
            try {
                const { data: userProfile } = await db.getUserProfile(gameUserId);
                const newCoins = (userProfile?.coins || 0) + totalCoins;
                await db.updateUserProfile(gameUserId, { coins: newCoins });
            } catch (error) {
                console.error('Error updating user coins:', error);
            }
        }
        
        clearInterval(timerInterval);
        setTimeout(async () => {
            currentBugIndex++;
            if (aiGeneratedBugs.length > 0) {
                await displayBug();
                 startTimer();
            } else {
                // Round completed successfully
                handleWin();
            }
        }, 1000);
    } else {
        feedbackElement.textContent = "Incorrect. Try again!";
        feedbackElement.className = 'feedback-incorrect';
    }
}

// --- Hint Function ---
async function getHint() {
    if (!currentBug || !hintDisplay || !hintText) return;
    
    try {
        hintAttempts++;
        const hint = await geminiClient.generateHint(currentBug.buggyCode, hintAttempts - 1);
        
        hintText.textContent = hint;
        hintDisplay.style.display = 'block';
        
        if (hintAttempts >= gameConfig.difficulties[currentDifficulty].hintAfterAttempts) {
            hintButton.disabled = true;
            hintButton.textContent = 'No more hints';
        }
    } catch (error) {
        console.error('Error generating hint:', error);
        hintText.textContent = "Look carefully at the syntax and logic.";
        hintDisplay.style.display = 'block';
    }
}

async function startGame() {
    console.log("Starting game:", currentLanguage, currentDifficulty);
    
    // Reset game state
    currentScore = 0;
    currentBugIndex = 0;
    sessionStartTime = Date.now();
    totalCoinsEarned = 0;
    sessionData = {
        language: currentLanguage,
        bugs_solved: 0,
        bugs_failed: 0,
        total_time: 0,
        average_solve_time: 0,
        difficulty_level: currentDifficulty,
        bug_attempts: []
    };
    
    // AI bugs already loaded in startGameFromLobby()
    // Just display first bug
    updateScoreDisplay();
    updateTimerDisplay();

    await displayBug();
    startTimer();
}

async function saveSessionData() {
    if (!gameUserId) return;
    
    // Calculate session statistics
    const sessionEndTime = Date.now();
    const totalSessionTime = Math.floor((sessionEndTime - sessionStartTime) / 1000);
    
    sessionData.total_time = totalSessionTime;
    sessionData.bugs_failed = sessionData.bug_attempts.length - sessionData.bugs_solved;
    sessionData.average_solve_time = sessionData.bugs_solved > 0 ? 
        totalSessionTime / sessionData.bugs_solved : 0;
    
    try {
        const { data: session, error: sessionError } = await db.saveGameplaySession({
            user_id: gameUserId,
            ...sessionData
        });
        
        if (sessionError) throw sessionError;
        
        currentSessionId = session.id;
        
        // Save individual bug attempts
        for (const attempt of sessionData.bug_attempts) {
            await db.saveBugAttempt({
                session_id: currentSessionId,
                ...attempt
            });
        }
        
        console.log('Session saved successfully');
    } catch (error) {
        console.error('Error saving session:', error);
    }
}


// --- Authentication Check ---
auth.onAuthStateChange((event, session) => {
    console.log("Auth state changed on Bug Hunter page:", event);
    if (session?.user) {
        // User is signed in.
        console.log("User is logged in:", session.user.id);
        gameUserId = session.user.id;
        // Initialize the game now that we know the user is authenticated
        initializeBugHunterGame(session.user.id);

        // Make the game container visible if using the loading message pattern
        if (window.showGameContainer) {
            window.showGameContainer();
        }

    } else {
        // User is signed out.
        console.log("User is not logged in. Redirecting to index.html.");
        // Redirect them to the login page
        window.location.replace('/index.html');
    }
});


// --- Initialization Function --- (Called only when user is logged in)
function initializeBugHunterGame(uid) {
    console.log("Initializing Bug Hunter Game UI and Logic...");
    gameUserId = uid; // Store user ID

    // Assign DOM Elements now
    timerElement = document.getElementById('timer');
    scoreElement = document.getElementById('score');
    codeSnippetElement = document.getElementById('code-snippet');
    userSolutionElement = document.getElementById('user-solution');
    submitButton = document.getElementById('submit-button');
    feedbackElement = document.getElementById('feedback');
    gameArea = document.getElementById('game-area');
    hintButton = document.getElementById('hint-button');
    hintDisplay = document.getElementById('hint-display');
    hintText = document.getElementById('hint-text');
    
    // New screen elements
    languageScreen = document.getElementById('language-screen');
    difficultyScreen = document.getElementById('difficulty-screen');
    lobbyScreen = document.getElementById('lobby-screen');
    winScreen = document.getElementById('win-screen');
    gameOverScreen = document.getElementById('game-over-screen');
    
    // New button elements
    lobbyStartButton = document.getElementById('lobby-start-button');
    continueButton = document.getElementById('continue-button');
    playAgainButton = document.getElementById('play-again-button');
    backToDashboardBtn = document.getElementById('back-to-dashboard-btn');
    backToDashboardBtn2 = document.getElementById('back-to-dashboard-btn-2');
    
    // New info elements
    lobbyLanguage = document.getElementById('lobby-language');
    lobbyDifficulty = document.getElementById('lobby-difficulty');
    lobbyTime = document.getElementById('lobby-time');
    lobbyCoins = document.getElementById('lobby-coins');
    lobbyPlayerCoins = document.getElementById('lobby-player-coins');
    winBugsSolved = document.getElementById('win-bugs-solved');
    winCoinsEarned = document.getElementById('win-coins-earned');
    winTimeTaken = document.getElementById('win-time-taken');
    lossBugsSolved = document.getElementById('loss-bugs-solved');
    lossCoinsEarned = document.getElementById('loss-coins-earned');
    lossSessionTime = document.getElementById('loss-session-time');
    
    // Language and difficulty cards
    languageCards = document.querySelectorAll('.language-card');
    difficultyCards = document.querySelectorAll('.difficulty-card');

    // --- CRITICAL: Check if all elements were found ---
     if (!timerElement || !scoreElement || !codeSnippetElement || !userSolutionElement ||
        !submitButton || !feedbackElement || !gameArea || !languageScreen || 
        !difficultyScreen || !lobbyScreen || !winScreen || !gameOverScreen) {
        console.error("FATAL: One or more required Bug Hunter game elements not found in the HTML! Check IDs.");
        document.body.innerHTML = '<h1>Error loading game UI. Required element missing. Check console.</h1>';
        return;
    }

    // --- Add Event Listeners ---
    submitButton.addEventListener('click', checkSolution);
    if (hintButton) hintButton.addEventListener('click', getHint);
    
    // New event listeners
    if (lobbyStartButton) lobbyStartButton.addEventListener('click', startGameFromLobby);
    if (continueButton) continueButton.addEventListener('click', continueToNextRound);
    if (playAgainButton) playAgainButton.addEventListener('click', showDifficultySelection);
    if (backToDashboardBtn) backToDashboardBtn.addEventListener('click', returnToDashboard);
    if (backToDashboardBtn2) backToDashboardBtn2.addEventListener('click', returnToDashboard);
    
    // Language card selection
    languageCards.forEach(card => {
        card.addEventListener('click', () => {
            const language = card.dataset.language;
            selectLanguage(language);
        });
    });
    
    // Difficulty card selection
    difficultyCards.forEach(card => {
        card.addEventListener('click', () => {
            const difficulty = card.dataset.difficulty;
            selectDifficulty(difficulty);
        });
    });

    // Enter key submission
    userSolutionElement.addEventListener('keydown', (event) => {
        if (event.key === 'Enter' && !event.shiftKey) {
            event.preventDefault();
            checkSolution();
        }
    });

    // --- Initial UI Setup ---
    hideAllScreens();
    showLanguageSelection();

    console.log("Bug Hunter Game Initialized Successfully.");
}

// --- End of script ---
