/* ========================================
   GAME STATE MANAGEMENT
   ======================================== */

const gameState = {
    currentLevel: 0,
    musicEnabled: false,
    level1: {
        tapsRequired: 10,
        currentTaps: 0
    },
    level2: {
        messagesRevealed: 0,
        requiredReveals: 4
    },
    level3: {
        memoriesUnlocked: 0,
        requiredUnlocks: 4
    },
    level4: {
        achievementsUnlocked: 0
    }
};

const screens = [
    'startScreen',
    'level1',
    'level2',
    'level3',
    'level4',
    'level5',
    'celebrationScreen'
];

/* ========================================
   INITIALIZATION
   ======================================== */

document.addEventListener('DOMContentLoaded', () => {
    // Small delay to ensure DOM is fully ready
    setTimeout(() => {
        initializeGame();
        setupEventListeners();
        generateHearts();
        setupProposalButtons();
        createAchievementObservers();
        console.log('✅ Game initialized successfully!');
    }, 100);
});

function initializeGame() {
    // Show start screen
    showScreen(0);
    
    // Initialize confetti canvas
    initConfetti();
}

function setupEventListeners() {
    // Start button - use both click and touch
    const startBtn = document.getElementById('startBtn');
    if (startBtn) {
        startBtn.addEventListener('click', (e) => {
            e.stopPropagation();
            nextLevel();
        });
        startBtn.addEventListener('touchend', (e) => {
            e.stopPropagation();
            nextLevel();
        });
    }

    // Music toggle
    const musicBtn = document.getElementById('musicBtn');
    if (musicBtn) {
        musicBtn.addEventListener('click', (e) => {
            e.stopPropagation();
            toggleMusic();
        });
        musicBtn.addEventListener('touchend', (e) => {
            e.stopPropagation();
            toggleMusic();
        });
    }

    // Play again button
    const playAgainBtn = document.getElementById('playAgainBtn');
    if (playAgainBtn) {
        playAgainBtn.addEventListener('click', (e) => {
            e.stopPropagation();
            resetGame();
        });
        playAgainBtn.addEventListener('touchend', (e) => {
            e.stopPropagation();
            resetGame();
        });
    }

    // Level 1 - Heart taps
    const heartsContainer = document.getElementById('heartsContainer');
    if (heartsContainer) {
        heartsContainer.addEventListener('click', handleHeartTap);
        heartsContainer.addEventListener('touchend', handleHeartTap);
    }

    // Level 2 - Message reveals
    const messagesContainer = document.getElementById('messagesContainer');
    if (messagesContainer) {
        messagesContainer.addEventListener('click', handleMessageTap);
        messagesContainer.addEventListener('touchend', handleMessageTap);
    }

    // Level 3 - Memory unlocks
    const memoriesCarousel = document.getElementById('memoriesCarousel');
    if (memoriesCarousel) {
        memoriesCarousel.addEventListener('click', handleMemoryTap);
        memoriesCarousel.addEventListener('touchend', handleMemoryTap);
    }

    console.log('✅ Event listeners attached');
}

/* ========================================
   SCREEN MANAGEMENT
   ======================================== */

function showScreen(screenIndex) {
    // Remove all active screens
    document.querySelectorAll('.screen').forEach((screen, index) => {
        screen.classList.remove('active', 'exit-left', 'exit-right');
        if (index < screenIndex) {
            screen.classList.add('exit-left');
        } else if (index > screenIndex) {
            screen.classList.add('exit-right');
        }
    });

    // Show current screen
    setTimeout(() => {
        document.getElementById(screens[screenIndex]).classList.add('active');
        
        // Trigger achievements animation only when Level 4 becomes active
        if (screenIndex === 4) {
            setTimeout(() => {
                animateAchievements();
            }, 300);
        }
    }, 50);

    gameState.currentLevel = screenIndex;
}

function nextLevel() {
    if (gameState.currentLevel < screens.length - 1) {
        showScreen(gameState.currentLevel + 1);
    }
}

/* ========================================
   LEVEL 1 - HEARTS INTERACTION
   ======================================== */

function generateHearts() {
    const container = document.getElementById('heartsContainer');
    for (let i = 0; i < 10; i++) {
        const heart = document.createElement('button');
        heart.className = 'heart-tap';
        heart.textContent = '💖';
        heart.setAttribute('data-heart', i);
        heart.setAttribute('aria-label', `Heart ${i + 1}`);
        container.appendChild(heart);
    }
}

function handleHeartTap(e) {
    e.preventDefault();
    e.stopPropagation();
    
    const heart = e.target.closest('.heart-tap');
    if (heart && !heart.classList.contains('tapped')) {
        heart.classList.add('tapped');
        
        gameState.level1.currentTaps++;
        updateTapCount();

        // Haptic feedback - safe call after user interaction
        tryHapticFeedback(50);

        // Check if level complete
        if (gameState.level1.currentTaps >= gameState.level1.tapsRequired) {
            setTimeout(() => {
                createNextLevelButton(1);
            }, 500);
        }
    }
}

function updateTapCount() {
    document.querySelector('#tapCount span').textContent = gameState.level1.currentTaps;
}

/* ========================================
   LEVEL 2 - MESSAGE REVEALS
   ======================================== */

function handleMessageTap(e) {
    e.preventDefault();
    e.stopPropagation();
    
    const card = e.target.closest('.message-card');
    if (card && card.classList.contains('message-hidden')) {
        card.classList.remove('message-hidden');
        card.classList.add('message-revealed');
        
        gameState.level2.messagesRevealed++;

        // Haptic feedback - safe call after user interaction
        tryHapticFeedback([50, 30, 50]);

        // Check if level complete
        if (gameState.level2.messagesRevealed >= gameState.level2.requiredReveals) {
            setTimeout(() => {
                createNextLevelButton(2);
            }, 800);
        }
    }
}

/* ========================================
   LEVEL 3 - MEMORIES CAROUSEL
   ======================================== */

function handleMemoryTap(e) {
    e.preventDefault();
    e.stopPropagation();
    
    const card = e.target.closest('.memory-card');
    if (card && !card.classList.contains('unlocked')) {
        card.classList.add('unlocked');
        gameState.level3.memoriesUnlocked++;

        // Haptic feedback - safe call after user interaction
        tryHapticFeedback([30, 20, 30]);

        // Check if level complete
        if (gameState.level3.memoriesUnlocked >= gameState.level3.requiredUnlocks) {
            setTimeout(() => {
                createNextLevelButton(3);
            }, 800);
        }
    }
}

/* ========================================
   LEVEL 4 - ACHIEVEMENTS AUTO-ANIMATE
   ======================================== */

function animateAchievements() {
    const achievements = document.querySelectorAll('.achievement');
    achievements.forEach((achievement, index) => {
        setTimeout(() => {
            achievement.classList.add('unlocked');
            gameState.level4.achievementsUnlocked++;

            // Haptic feedback on each unlock - safe after user interaction
            tryHapticFeedback(100);

            // After all achievements, show next button
            if (gameState.level4.achievementsUnlocked === achievements.length) {
                setTimeout(() => {
                    createNextLevelButton(4);
                }, 800);
            }
        }, index * 400);
    });
}

function createAchievementObservers() {
    // This can be used for intersection observers if needed
}

/* ========================================
   LEVEL 5 - PROPOSAL INTERACTION
   ======================================== */

function setupProposalButtons() {
    const buttons = document.querySelectorAll('.btn-proposal');
    buttons.forEach(btn => {
        btn.addEventListener('click', handleProposal);
        btn.addEventListener('touchend', handleProposal);
    });
    console.log('✅ Proposal buttons setup');
}

function handleProposal(e) {
    e.preventDefault();
    e.stopPropagation();
    
    // Haptic feedback - long vibration pattern
    tryHapticFeedback([100, 50, 100, 50, 100]);

    // Hide proposal screen and show celebration
    showScreen(6);

    // Trigger celebrations
    setTimeout(() => {
        triggerCelebration();
    }, 500);
}

/* ========================================
   NEXT LEVEL BUTTONS
   ======================================== */

function createNextLevelButton(currentLevel) {
    const container = document.querySelector(`#level${currentLevel + 1} .screen-content`);
    
    // Check if button already exists
    if (container.querySelector('.btn:not(.btn-proposal)')) {
        return;
    }

    const button = document.createElement('button');
    button.className = 'btn btn-primary';
    button.style.marginTop = '30px';
    button.style.animation = 'slide-up 0.6s ease-out';
    
    const messages = [
        '✨ Next Level 💫',
        '🥰 Keep Going 🥰',
        '💖 One More Level 💖',
        '💍 Final Level 💍'
    ];

    button.textContent = messages[currentLevel - 1];
    button.addEventListener('click', nextLevel);
    container.appendChild(button);
}

/* ========================================
   CELEBRATION
   ======================================== */

function triggerCelebration() {
    // Confetti explosion
    createConfetti();

    // Heart animation
    createHeartExplosion();

    // Play sound effect
    playSuccessSound();

    // Haptic pattern
    tryHapticFeedback([100, 100, 100, 100, 100]);
}

function createHeartExplosion() {
    const gameContainer = document.querySelector('.game-container');
    const hearts = ['💖', '💕', '💗', '💝', '💞', '💘'];

    for (let i = 0; i < 30; i++) {
        setTimeout(() => {
            const heart = document.createElement('div');
            heart.textContent = hearts[Math.floor(Math.random() * hearts.length)];
            heart.style.position = 'fixed';
            heart.style.fontSize = (Math.random() * 20 + 20) + 'px';
            heart.style.left = Math.random() * 100 + '%';
            heart.style.top = '50%';
            heart.style.pointerEvents = 'none';
            heart.style.zIndex = '999';
            heart.style.animation = 'heart-rise 3s ease-out forwards';
            
            gameContainer.appendChild(heart);

            setTimeout(() => heart.remove(), 3000);
        }, i * 30);
    }
}

const style = document.createElement('style');
style.textContent = `
    @keyframes heart-rise {
        0% {
            opacity: 1;
            transform: translateY(0) scale(1) rotate(0deg);
        }
        100% {
            opacity: 0;
            transform: translateY(-500px) scale(0.5) rotate(360deg);
        }
    }
`;
document.head.appendChild(style);

/* ========================================
   MUSIC & SOUND
   ======================================== */

function toggleMusic() {
    const musicBtn = document.getElementById('musicBtn');
    const audio = document.getElementById('bgMusic');

    gameState.musicEnabled = !gameState.musicEnabled;

    if (gameState.musicEnabled) {
        musicBtn.style.opacity = '1';
        playBackgroundMusic();
    } else {
        musicBtn.style.opacity = '0.5';
        audio.pause();
    }
}

function playBackgroundMusic() {
    // Background music is optional - could be added via external file
}

function playSuccessSound() {
    try {
        const audioContext = new (window.AudioContext || window.webkitAudioContext)();
        const notes = [523.25, 587.33, 659.25, 784];

        notes.forEach((freq, index) => {
            setTimeout(() => {
                const oscillator = audioContext.createOscillator();
                const gainNode = audioContext.createGain();

                oscillator.connect(gainNode);
                gainNode.connect(audioContext.destination);

                oscillator.frequency.value = freq;
                oscillator.type = 'sine';

                gainNode.gain.setValueAtTime(0.3, audioContext.currentTime);
                gainNode.gain.exponentialRampToValueAtTime(0.01, audioContext.currentTime + 0.3);

                oscillator.start(audioContext.currentTime);
                oscillator.stop(audioContext.currentTime + 0.3);
            }, index * 150);
        });
    } catch (e) {
        console.log('Audio context not available');
    }
}

/* ========================================
   CONFETTI ANIMATION
   ======================================== */

let confettiParticles = [];

function initConfetti() {
    const canvas = document.getElementById('confetti');
    canvas.width = window.innerWidth;
    canvas.height = window.innerHeight;

    window.addEventListener('resize', () => {
        canvas.width = window.innerWidth;
        canvas.height = window.innerHeight;
    });
}

function createConfetti() {
    const canvas = document.getElementById('confetti');
    const ctx = canvas.getContext('2d');
    
    confettiParticles = [];

    const colors = ['#fd79a8', '#a29bfe', '#55efc4', '#74b9ff', '#ff7675', '#fab1a0'];

    for (let i = 0; i < 60; i++) {
        confettiParticles.push({
            x: Math.random() * canvas.width,
            y: -10,
            width: Math.random() * 8 + 4,
            height: Math.random() * 8 + 4,
            color: colors[Math.floor(Math.random() * colors.length)],
            velocity: {
                x: (Math.random() - 0.5) * 8,
                y: Math.random() * 6 + 4
            },
            rotation: Math.random() * Math.PI * 2,
            rotationVelocity: (Math.random() - 0.5) * 0.3,
            opacity: 1
        });
    }

    animateConfetti();
}

function animateConfetti() {
    const canvas = document.getElementById('confetti');
    const ctx = canvas.getContext('2d');

    const animate = () => {
        ctx.clearRect(0, 0, canvas.width, canvas.height);

        confettiParticles.forEach((p, index) => {
            p.y += p.velocity.y;
            p.x += p.velocity.velocity.x;
            p.rotation += p.rotationVelocity;
            p.velocity.y += 0.1; // gravity
            p.opacity -= 0.01;

            if (p.opacity > 0 && p.y < canvas.height) {
                ctx.save();
                ctx.globalAlpha = p.opacity;
                ctx.fillStyle = p.color;
                ctx.translate(p.x, p.y);
                ctx.rotate(p.rotation);
                ctx.fillRect(-p.width / 2, -p.height / 2, p.width, p.height);
                ctx.restore();
            } else {
                confettiParticles.splice(index, 1);
            }
        });

        if (confettiParticles.length > 0) {
            requestAnimationFrame(animate);
        }
    };

    animate();
}

/* ========================================
   GAME RESET
   ======================================== */

function resetGame() {
    // Reset all game state
    gameState.currentLevel = 0;
    gameState.level1.currentTaps = 0;
    gameState.level2.messagesRevealed = 0;
    gameState.level3.memoriesUnlocked = 0;
    gameState.level4.achievementsUnlocked = 0;

    // Reset UI
    document.querySelectorAll('.heart-tap').forEach(heart => {
        heart.classList.remove('tapped');
    });

    document.querySelectorAll('.message-card').forEach(card => {
        card.classList.remove('message-revealed');
        card.classList.add('message-hidden');
    });

    document.querySelectorAll('.memory-card').forEach(card => {
        card.classList.remove('unlocked');
    });

    document.querySelectorAll('.achievement').forEach(achievement => {
        achievement.classList.remove('unlocked');
    });

    // Remove next level buttons
    document.querySelectorAll('.btn:not(.btn-proposal):not(.btn-lg):not(.music-btn)').forEach(btn => {
        if (btn.textContent.includes('Level') || btn.textContent.includes('Going') || btn.textContent.includes('Final')) {
            btn.remove();
        }
    });

    updateTapCount();

    // Show start screen
    showScreen(0);
}

/* ========================================
   UTILITY FUNCTIONS
   ======================================== */

// Safe haptic feedback function - handles browser permissions
function tryHapticFeedback(pattern) {
    try {
        if (navigator.vibrate) {
            navigator.vibrate(pattern);
        }
    } catch (error) {
        // Silently fail if haptic feedback is not available
        console.debug('Haptic feedback not available:', error);
    }
}

// Prevent default browser behaviors on mobile
window.addEventListener('touchmove', (e) => {
    // Only prevent if it's not on an interactive element
    const target = e.target;
    if (!target.closest('button, .btn, .heart-tap, .message-card, .memory-card, .achievement')) {
        if (e.cancelable) {
            e.preventDefault();
        }
    }
}, { passive: false });

// Prevent double-tap zoom on mobile
let lastTouchEnd = 0;
document.addEventListener('touchend', (e) => {
    const now = Date.now();
    if (now - lastTouchEnd <= 300) {
        if (e.cancelable) {
            e.preventDefault();
        }
    }
    lastTouchEnd = now;
}, false);

// Prevent pinch zoom
document.addEventListener('wheel', (e) => {
    if (e.ctrlKey && e.cancelable) {
        e.preventDefault();
    }
}, { passive: false });

window.scrollTo(0, 0);

/* ========================================
   ACCESSIBILITY & PERFORMANCE
   ======================================== */

// Reduce motion support
const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

if (prefersReducedMotion) {
    document.body.style.animationDuration = '0.01ms !important';
    document.body.style.transitionDuration = '0.01ms !important';
}

// Request animation frame polyfill
if (!window.requestAnimationFrame) {
    window.requestAnimationFrame = (callback) => {
        return setTimeout(callback, 1000 / 60);
    };
}

console.log('🎮 Proposal Game Initialized!');
