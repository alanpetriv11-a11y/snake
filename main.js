document.addEventListener('DOMContentLoaded', () => {
    const game = new SnakeGame('game-canvas');
    const ads = new AdManager('ad-container');
    
    const uiLayer = document.getElementById('ui-layer');
    const startupPopup = document.getElementById('startup-popup');
    const gameoverPopup = document.getElementById('gameover-popup');
    const hud = document.getElementById('hud');
    const currentScoreEl = document.getElementById('current-score');
    const finalScoreEl = document.getElementById('final-score');
    
    let currentState = 'MENU'; 
    let selectedOption = 'yes'; 
    let isAdPaused = false;

    const resumeOverlay = document.getElementById('resume-overlay');

    game.init();
    game.onGameOver = (score) => {
        showGameOver(score);
    };

    window.addEventListener('adPaused', () => {
        isAdPaused = true;
        resumeOverlay.classList.remove('hidden');
    });

    window.addEventListener('adResumed', () => {
        isAdPaused = false;
        resumeOverlay.classList.add('hidden');
    });

    resumeOverlay.addEventListener('click', () => {
        if (isAdPaused) {
            ads.resumeAd();
        }
    });

    window.addEventListener('scoreUpdate', (e) => {
        currentScoreEl.textContent = e.detail;
    });

    window.addEventListener('keydown', (e) => {
        const key = e.key;

        if (currentState === 'AD' && isAdPaused && key === 'Enter') {
            ads.resumeAd();
            return;
        }

        if (currentState === 'MENU' || currentState === 'GAMEOVER') {
            if (key === 'ArrowUp' || key === 'ArrowDown' || key === 'ArrowLeft' || key === 'ArrowRight') {
                toggleSelection();
            } else if (key === 'Enter') {
                if (selectedOption === 'yes') {
                    startGameFlow();
                } else {
                    exitGame();
                }
            } else if (key === 'Backspace') {
                exitGame();
            }
        } else if (currentState === 'GAME') {
            game.handleInput(key);
            if (key === 'Backspace') {
            }
        }
    });

    function toggleSelection() {
        const activePopup = currentState === 'MENU' ? startupPopup : gameoverPopup;
        const options = activePopup.querySelectorAll('.option');
        
        selectedOption = selectedOption === 'yes' ? 'no' : 'yes';
        
        options.forEach(opt => {
            if (opt.dataset.value === selectedOption) {
                opt.classList.add('active');
            } else {
                opt.classList.remove('active');
            }
        });
    }

    async function startGameFlow() {
        currentState = 'AD';
        
        startupPopup.classList.add('hidden');
        gameoverPopup.classList.add('hidden');
        
        try {
            await ads.playAd();
        } catch (err) {
            console.error('Ad failed to play:', err);
        }

        currentState = 'GAME';
        hud.classList.remove('hidden');
        currentScoreEl.textContent = '0';
        game.reset();
        game.start();
    }

    function showGameOver(score) {
        currentState = 'GAMEOVER';
        hud.classList.add('hidden');
        finalScoreEl.textContent = `Score: ${score}`;
        gameoverPopup.classList.remove('hidden');
        selectedOption = 'yes'; 
        
        const options = gameoverPopup.querySelectorAll('.option');
        options.forEach(opt => {
            if (opt.dataset.value === 'yes') opt.classList.add('active');
            else opt.classList.remove('active');
        });
    }

    function exitGame() {
        window.location.href = 'https://play.works/';
    }
});
