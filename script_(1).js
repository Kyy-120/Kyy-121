document.addEventListener('DOMContentLoaded', function() {
    // ==================== 全局状态 ====================
    const state = {
        currentSection: 'periodic-table',
        currentFilter: 'all',
        searchQuery: '',
        compareElements: [null, null, null],
        quizState: {
            currentQuestion: 0,
            score: 0,
            answered: false
        },
        favorites: JSON.parse(localStorage.getItem('elementFavorites') || '[]'),
        heatmapMode: null,
        trendMode: null,
        gameState: {
            score: 0,
            streak: 0,
            level: 0,
            currentQuestion: null,
            answered: false
        }
    };

    // ==================== 音效系统 ====================
    let audioContext = null;
    let audioEnabled = true;
    
    function initAudio() {
        if (!audioContext) {
            try {
                audioContext = new (window.AudioContext || window.webkitAudioContext)();
                if (audioContext.state === 'suspended') {
                    audioContext.resume();
                }
            } catch (e) {
                audioEnabled = false;
            }
        }
    }
    
    function playSound(frequency, duration, type = 'sine') {
        if (!audioEnabled || !audioContext) return;
        
        try {
            if (audioContext.state === 'suspended') {
                audioContext.resume();
            }
            
            const oscillator = audioContext.createOscillator();
            const gainNode = audioContext.createGain();
            
            oscillator.connect(gainNode);
            gainNode.connect(audioContext.destination);
            
            oscillator.frequency.value = frequency;
            oscillator.type = type;
            
            gainNode.gain.setValueAtTime(0.2, audioContext.currentTime);
            gainNode.gain.exponentialRampToValueAtTime(0.01, audioContext.currentTime + duration);
            
            oscillator.start(audioContext.currentTime);
            oscillator.stop(audioContext.currentTime + duration);
        } catch (e) {
            audioEnabled = false;
        }
    }

    function playSuccessSound() {
        playSound(523.25, 0.1); // C5
        setTimeout(() => playSound(659.25, 0.1), 100); // E5
        setTimeout(() => playSound(783.99, 0.2), 200); // G5
    }

    function playErrorSound() {
        playSound(200, 0.3, 'sawtooth');
    }

    function playClickSound() {
        playSound(800, 0.05);
    }

    function playFavoriteSound() {
        playSound(880, 0.1);
        setTimeout(() => playSound(1100, 0.15), 80);
    }

    // 添加首次用户交互监听，激活音频
    document.addEventListener('click', initAudio, { once: true });
    document.addEventListener('touchstart', initAudio, { once: true });

    // ==================== 导航切换 ====================
    const navButtons = document.querySelectorAll('.nav-btn');
    const footerButtons = document.querySelectorAll('.footer-btn');
    const sections = document.querySelectorAll('.section');

    function switchSection(sectionId) {
        state.currentSection = sectionId;
        sections.forEach(section => {
            section.classList.toggle('active', section.id === sectionId);
        });
        
        navButtons.forEach(btn => {
            btn.classList.toggle('active', btn.dataset.section === sectionId);
        });
        
        footerButtons.forEach(btn => {
            btn.classList.toggle('active', btn.dataset.section === sectionId);
        });

        if (sectionId === 'compare') {
            initCompareSelects();
        } else if (sectionId === 'learn') {
            initLearnSelects();
        } else if (sectionId === 'tools') {
            initTools();
        } else if (sectionId === 'progress') {
            renderProgress();
        }
    }

    navButtons.forEach(btn => {
        btn.addEventListener('click', () => switchSection(btn.dataset.section));
    });

    footerButtons.forEach(btn => {
        btn.addEventListener('click', () => switchSection(btn.dataset.section));
    });

    // ==================== 搜索功能 ====================
    const searchToggle = document.querySelector('.search-toggle');
    const searchBar = document.querySelector('.search-bar');
    const searchClose = document.querySelector('.search-close');
    const searchInput = document.getElementById('search-input');

    searchToggle.addEventListener('click', () => {
        searchBar.classList.toggle('hidden');
        if (!searchBar.classList.contains('hidden')) {
            searchInput.focus();
        }
    });

    searchClose.addEventListener('click', () => {
        searchBar.classList.add('hidden');
        searchInput.value = '';
        state.searchQuery = '';
        renderPeriodicTable();
    });

    searchInput.addEventListener('input', (e) => {
        state.searchQuery = e.target.value.toLowerCase().trim();
        renderPeriodicTable();
    });

    searchInput.addEventListener('keypress', (e) => {
        if (e.key === 'Enter') {
            searchInput.blur();
        }
    });

    // ==================== 筛选功能 ====================
    const filterButtons = document.querySelectorAll('.filter-btn');

    filterButtons.forEach(btn => {
        btn.addEventListener('click', () => {
            state.currentFilter = btn.dataset.filter;
            filterButtons.forEach(b => b.classList.remove('active'));
            btn.classList.add('active');
            renderPeriodicTable();
        });
    });

    // ==================== 互动功能 ====================
    const heatmapToggle = document.getElementById('heatmap-toggle');
    const periodicTrend = document.getElementById('periodic-trend');
    const favoritesToggle = document.getElementById('favorites-toggle');
    const elementGame = document.getElementById('element-game');
    
    const heatmapPanel = document.getElementById('heatmap-panel');
    const trendPanel = document.getElementById('trend-panel');
    const favoritesPanel = document.getElementById('favorites-panel');
    const gamePanel = document.getElementById('game-panel');

    let activePanel = null;

    function togglePanel(panel, btn) {
        if (activePanel && activePanel !== panel) {
            activePanel.classList.add('hidden');
            document.querySelectorAll('.interactive-btn').forEach(b => {
                if (b !== btn) b.classList.remove('active');
            });
        }
        
        const isHiding = !panel.classList.contains('hidden');
        panel.classList.toggle('hidden');
        btn.classList.toggle('active');
        
        if (isHiding) {
            activePanel = null;
            if (panel === heatmapPanel) {
                state.heatmapMode = null;
                heatmapBtns.forEach(b => b.classList.remove('active'));
                renderPeriodicTable();
            } else if (panel === trendPanel) {
                state.trendMode = null;
                trendBtns.forEach(b => b.classList.remove('active'));
                renderPeriodicTable();
            }
        } else {
            activePanel = panel;
        }
        
        playClickSound();
    }

    heatmapToggle.addEventListener('click', () => togglePanel(heatmapPanel, heatmapToggle));
    periodicTrend.addEventListener('click', () => togglePanel(trendPanel, periodicTrend));
    favoritesToggle.addEventListener('click', () => togglePanel(favoritesPanel, favoritesToggle));
    elementGame.addEventListener('click', () => {
        togglePanel(gamePanel, elementGame);
        if (!gamePanel.classList.contains('hidden')) {
            setTimeout(updateGameHighScores, 100);
        }
    });

    // 热力图功能
    const heatmapBtns = document.querySelectorAll('.heatmap-btn');
    heatmapBtns.forEach(btn => {
        btn.addEventListener('click', () => {
            if (btn.classList.contains('active')) {
                btn.classList.remove('active');
                state.heatmapMode = null;
            } else {
                heatmapBtns.forEach(b => b.classList.remove('active'));
                btn.classList.add('active');
                state.heatmapMode = btn.dataset.property;
                state.trendMode = null;
                trendBtns.forEach(b => b.classList.remove('active'));
            }
            renderPeriodicTable();
            playClickSound();
        });
    });

    // 趋势功能
    const trendBtns = document.querySelectorAll('.trend-btn');
    trendBtns.forEach(btn => {
        btn.addEventListener('click', () => {
            if (btn.classList.contains('active')) {
                btn.classList.remove('active');
                state.trendMode = null;
            } else {
                trendBtns.forEach(b => b.classList.remove('active'));
                btn.classList.add('active');
                state.trendMode = btn.dataset.trend;
                state.heatmapMode = null;
                heatmapBtns.forEach(b => b.classList.remove('active'));
            }
            renderPeriodicTable();
            playClickSound();
        });
    });

    // 收藏功能
    function updateFavoritesDisplay() {
        const favoritesList = document.getElementById('favorites-list');
        if (state.favorites.length === 0) {
            favoritesList.innerHTML = '<p class="empty-hint">还没有收藏元素，点击元素卡片上的⭐添加收藏</p>';
            return;
        }
        
        favoritesList.innerHTML = '';
        state.favorites.forEach(num => {
            const element = elementsData.find(e => e.number === num);
            if (!element) return;
            
            const item = document.createElement('div');
            item.className = 'favorite-item';
            item.innerHTML = `
                <span class="favorite-symbol">${element.symbol}</span>
                <span class="favorite-name">${element.name}</span>
                <button class="favorite-remove" data-number="${num}">✕</button>
            `;
            
            item.addEventListener('click', (e) => {
                if (e.target.classList.contains('favorite-remove')) return;
                showElementDetail(element);
            });
            
            favoritesList.appendChild(item);
        });
        
        favoritesList.querySelectorAll('.favorite-remove').forEach(btn => {
            btn.addEventListener('click', (e) => {
                e.stopPropagation();
                const num = parseInt(btn.dataset.number);
                state.favorites = state.favorites.filter(n => n !== num);
                localStorage.setItem('elementFavorites', JSON.stringify(state.favorites));
                updateFavoritesDisplay();
                renderPeriodicTable();
            });
        });
    }

    window.toggleFavorite = function(number) {
        const idx = state.favorites.indexOf(number);
        if (idx === -1) {
            state.favorites.push(number);
            playFavoriteSound();
        } else {
            state.favorites.splice(idx, 1);
        }
        localStorage.setItem('elementFavorites', JSON.stringify(state.favorites));
        updateFavoritesDisplay();
        renderPeriodicTable();
    };

    // ==================== 元素游戏 ====================
    const gameQuestions = [
        { hint: "我是宇宙中最轻的元素，我的原子量大约是1", answer: 1, options: [1, 2, 3, 4] },
        { hint: "我是生命的基础元素，可以形成金刚石和石墨", answer: 6, options: [6, 7, 8, 14] },
        { hint: "我是地壳中含量最丰富的金属元素", answer: 13, options: [13, 14, 26, 29] },
        { hint: "我的符号是Fe，是制造钢铁的主要元素", answer: 26, options: [26, 27, 28, 29] },
        { hint: "我是最珍贵的贵金属之一，常用于珠宝和投资", answer: 79, options: [78, 79, 80, 47] },
        { hint: "我在室温下是液体，是唯一液态的金属", answer: 80, options: [35, 80, 55, 87] },
        { hint: "我是卤素家族的一员，电负性最强", answer: 9, options: [9, 17, 35, 53] },
        { hint: "我是稀有气体，用于霓虹灯发光", answer: 10, options: [2, 10, 18, 36] },
        { hint: "我是太阳的主要成分，核聚变产生能量", answer: 1, options: [1, 2, 3, 4] },
        { hint: "我的熔点是所有元素中最高的，用于灯丝", answer: 74, options: [74, 75, 76, 42] },
        { hint: "我是人体骨骼和牙齿的主要成分", answer: 20, options: [12, 20, 26, 30] },
        { hint: "我是半导体工业的基石，硅谷因我得名", answer: 14, options: [6, 14, 32, 50] }
    ];

    const gameStart = document.getElementById('game-start');
    gameStart.addEventListener('click', () => {
        initGame();
        playClickSound();
    });

    function initGame() {
        state.gameState = {
            score: 0,
            streak: 0,
            level: 0,
            currentQuestion: null,
            answered: false
        };
        
        document.getElementById('game-score').textContent = '0';
        document.getElementById('game-streak').textContent = '0';
        gameStart.classList.add('hidden');
        
        loadGameQuestion();
    }

    function loadGameQuestion() {
        if (state.gameState.level >= gameQuestions.length) {
            document.getElementById('game-hint').innerHTML = 
                `<div>
                    <h4>🎉 游戏结束！</h4>
                    <p>最终得分：<strong>${state.gameState.score}</strong></p>
                    <button onclick="document.getElementById('game-start').classList.remove('hidden'); document.getElementById('game-hint').textContent = '根据提示找出正确的元素！';" class="game-start-btn">重新开始</button>
                </div>`;
            return;
        }

        state.gameState.answered = false;
        state.gameState.currentQuestion = gameQuestions[state.gameState.level];
        
        document.getElementById('game-hint').textContent = state.gameState.currentQuestion.hint;
    }

    // ==================== 模态框游戏 ====================
    const gameModal = document.getElementById('game-modal');
    const gameModalClose = document.querySelector('.game-modal-close');

    window.startModalGame = function() {
        gameModal.classList.remove('hidden');
        state.gameState = {
            score: 0,
            streak: 0,
            level: 1,
            answered: false
        };
        
        updateGameModalUI();
        loadModalGameQuestion();
    };

    function updateGameModalUI() {
        document.getElementById('modal-game-level').textContent = state.gameState.level;
        document.getElementById('modal-game-score').textContent = state.gameState.score;
    }

    function loadModalGameQuestion() {
        state.gameState.answered = false;
        document.getElementById('modal-game-feedback').className = 'modal-game-feedback';
        document.getElementById('modal-game-next').classList.add('hidden');
        
        const question = gameQuestions[(state.gameState.level - 1) % gameQuestions.length];
        state.gameState.currentQuestion = question;
        
        document.getElementById('modal-game-hint').textContent = question.hint;
        
        const optionsContainer = document.getElementById('modal-game-options');
        optionsContainer.innerHTML = '';
        
        question.options.forEach(num => {
            const element = elementsData.find(e => e.number === num);
            const btn = document.createElement('button');
            btn.className = 'modal-game-option';
            btn.innerHTML = `<div style="font-size: 24px; font-weight: bold; margin-bottom: 4px;">${element.symbol}</div>
                           <div style="font-size: 12px;">${element.name}</div>`;
            btn.addEventListener('click', () => handleGameAnswer(num, question.answer));
            optionsContainer.appendChild(btn);
        });
        
        updateGameModalUI();
    }

    function handleGameAnswer(selected, correct) {
        if (state.gameState.answered) return;
        state.gameState.answered = true;
        
        const options = document.querySelectorAll('.modal-game-option');
        const feedback = document.getElementById('modal-game-feedback');
        
        options.forEach((btn, idx) => {
            const num = state.gameState.currentQuestion.options[idx];
            if (num === correct) {
                btn.classList.add('correct');
            } else if (num === selected && selected !== correct) {
                btn.classList.add('wrong');
            }
            btn.classList.add('disabled');
        });
        
        if (selected === correct) {
            state.gameState.score += 10 + state.gameState.streak * 2;
            state.gameState.streak++;
            feedback.className = 'modal-game-feedback success';
            feedback.innerHTML = `<strong>✅ 正确！</strong><br>得分：${10 + (state.gameState.streak - 1) * 2}`;
            playSuccessSound();
        } else {
            state.gameState.streak = 0;
            const correctElement = elementsData.find(e => e.number === correct);
            feedback.className = 'modal-game-feedback error';
            feedback.innerHTML = `<strong>❌ 错误</strong><br>正确答案是：${correctElement.name} (${correctElement.symbol})`;
            playErrorSound();
        }
        
        updateGameModalUI();
        document.getElementById('modal-game-next').classList.remove('hidden');
    }

    document.getElementById('modal-game-next').addEventListener('click', () => {
        state.gameState.level++;
        loadModalGameQuestion();
        playClickSound();
    });

    gameModalClose.addEventListener('click', () => {
        gameModal.classList.add('hidden');
    });

    gameModal.addEventListener('click', (e) => {
        if (e.target === gameModal) {
            gameModal.classList.add('hidden');
        }
    });

    // ==================== 游戏中心 - 新游戏功能 ====================
    const gameCards = document.querySelectorAll('.game-card');
    const gameSelector = document.querySelector('.game-selector');
    const gameContent = document.getElementById('game-content');
    const gameTitleLarge = document.getElementById('game-title-large');
    const gameHint = document.getElementById('game-hint');
    const gameArea = document.getElementById('game-area');
    const gameBackBtn = document.getElementById('game-back-btn');
    const gameScore = document.getElementById('game-score');
    const gameStreak = document.getElementById('game-streak');

    let currentGame = null;
    let gameTimer = null;

    gameCards.forEach(card => {
        card.addEventListener('click', () => {
            currentGame = card.dataset.game;
            startGame(currentGame);
            playClickSound();
        });
    });

    gameBackBtn.addEventListener('click', () => {
        backToGameSelector();
        playClickSound();
    });

    function backToGameSelector() {
        if (gameTimer) {
            clearInterval(gameTimer);
            gameTimer = null;
        }
        gameSelector.classList.remove('hidden');
        gameContent.classList.add('hidden');
        gameArea.innerHTML = '';
        currentGame = null;
        updateGameHighScores();
    }
    
    function updateGameHighScores() {
        const highScores = JSON.parse(localStorage.getItem('gameHighScores') || '{}');
        const gameCards = gameSelector.querySelectorAll('.game-card');
        gameCards.forEach(card => {
            const gameType = card.dataset.game;
            const highScore = highScores[gameType] || 0;
            let highScoreEl = card.querySelector('.game-high-score');
            if (!highScoreEl) {
                highScoreEl = document.createElement('span');
                highScoreEl.className = 'game-high-score';
                highScoreEl.style.cssText = 'font-size: 11px; color: #f59e0b; margin-top: 4px; font-weight: 600;';
                card.appendChild(highScoreEl);
            }
            highScoreEl.textContent = highScore > 0 ? `🏆 最高: ${highScore}` : '';
        });
    }

    function startGame(gameType) {
        gameSelector.classList.add('hidden');
        gameContent.classList.remove('hidden');
        
        state.gameState = {
            score: 0,
            streak: 0,
            level: 0,
            answered: false
        };
        
        updateScoreDisplay();
        
        switch(gameType) {
            case 'discovery':
                startDiscoveryGame();
                break;
            case 'memory':
                startMemoryGame();
                break;
            case 'property':
                startPropertyGame();
                break;
            case 'pairing':
                startPairingGame();
                break;
            case 'equation':
                startEquationGame();
                break;
        }
    }

    function updateScoreDisplay() {
        gameScore.textContent = state.gameState.score;
        gameStreak.textContent = state.gameState.streak;
    }

    // 1. 元素发现游戏
    function startDiscoveryGame() {
        gameTitleLarge.textContent = '🎯 元素发现';
        gameHint.textContent = '根据提示从周期表中找出正确的元素！';
        
        gameArea.innerHTML = `
            <p class="game-description">点击周期表中的元素来回答问题</p>
            <div id="discovery-question" class="game-hint"></div>
        `;
        
        state.gameState.currentQuestion = 0;
        state.gameState.totalQuestions = 5;
        showDiscoveryQuestion();
        
        document.removeEventListener('click', handleDiscoveryClick);
        document.addEventListener('click', handleDiscoveryClick);
    }

    function showDiscoveryQuestion() {
        if (state.gameState.currentQuestion >= state.gameState.totalQuestions) {
            showGameResult('discovery');
            return;
        }
        
        const randomIndex = Math.floor(Math.random() * gameQuestions.length);
        const question = gameQuestions[randomIndex];
        state.gameState.currentAnswer = question.answer;
        
        document.getElementById('discovery-question').innerHTML = 
            `<strong>问题 ${state.gameState.currentQuestion + 1}/${state.gameState.totalQuestions}:</strong> ${question.hint}`;
    }

    function handleDiscoveryClick(e) {
        const target = e.target;
        if (!target.classList.contains('element-cell')) return;
        
        const elementNumber = parseInt(target.dataset.number);
        
        if (elementNumber === state.gameState.currentAnswer) {
            state.gameState.score += 10 + state.gameState.streak * 2;
            state.gameState.streak++;
            playSuccessSound();
            showFeedback('correct');
        } else {
            state.gameState.streak = 0;
            playErrorSound();
            showFeedback('wrong');
        }
        
        updateScoreDisplay();
        
        setTimeout(() => {
            state.gameState.currentQuestion++;
            showDiscoveryQuestion();
        }, 1500);
    }

    // 2. 记忆挑战游戏
    function startMemoryGame() {
        gameTitleLarge.textContent = '🧠 记忆挑战';
        gameHint.textContent = '记住闪烁的元素位置，然后快速点击！';
        
        gameArea.innerHTML = `
            <div class="game-timer">⏱️ 记忆时间: <span id="memory-timer">3</span>秒</div>
            <div class="memory-grid" id="memory-grid"></div>
        `;
        
        state.gameState.memoryElements = [];
        state.gameState.memoryScore = 0;
        state.gameState.memoryRound = 1;
        
        generateMemoryRound();
    }

    function generateMemoryRound() {
        const grid = document.getElementById('memory-grid');
        grid.innerHTML = '';
        
        const numElements = Math.min(state.gameState.memoryRound + 2, 8);
        const positions = [];
        
        while (positions.length < numElements) {
            const pos = Math.floor(Math.random() * 16);
            if (!positions.includes(pos)) positions.push(pos);
        }
        
        const selectedElements = [];
        while (selectedElements.length < numElements) {
            const elem = elementsData[Math.floor(Math.random() * 20)];
            if (!selectedElements.includes(elem)) selectedElements.push(elem);
        }
        
        state.gameState.memoryElements = selectedElements;
        state.gameState.memoryPositions = positions;
        state.gameState.memoryClicked = [];
        
        for (let i = 0; i < 16; i++) {
            const card = document.createElement('div');
            card.className = 'memory-card';
            card.dataset.index = i;
            
            if (positions.includes(i)) {
                const elemIndex = positions.indexOf(i);
                card.textContent = selectedElements[elemIndex].symbol;
                card.dataset.number = selectedElements[elemIndex].number;
                card.classList.add('flipped');
            }
            
            grid.appendChild(card);
        }
        
        let timer = 3;
        const timerDisplay = document.getElementById('memory-timer');
        
        gameTimer = setInterval(() => {
            timer--;
            timerDisplay.textContent = timer;
            
            if (timer <= 0) {
                clearInterval(gameTimer);
                gameTimer = null;
                
                document.querySelectorAll('.memory-card').forEach(card => {
                    card.classList.remove('flipped');
                    card.textContent = '?';
                });
                
                setTimeout(() => {
                    document.querySelectorAll('.memory-card').forEach(card => {
                        card.addEventListener('click', handleMemoryClick);
                    });
                }, 500);
            }
        }, 1000);
    }

    function handleMemoryClick(e) {
        const card = e.target;
        card.removeEventListener('click', handleMemoryClick);
        
        const index = parseInt(card.dataset.index);
        
        state.gameState.memoryLives = state.gameState.memoryLives || 3;
        
        if (state.gameState.memoryPositions.includes(index)) {
            const elem = elementsData.find(e => e.number === parseInt(card.dataset.number));
            card.textContent = elem.symbol;
            card.classList.add('matched');
            state.gameState.memoryClicked.push(index);
            state.gameState.score += 10;
            playSuccessSound();
        } else {
            card.style.background = 'var(--danger)';
            state.gameState.memoryLives--;
            playErrorSound();
            
            if (state.gameState.memoryLives <= 0) {
                setTimeout(() => {
                    showGameResult('memory');
                }, 1000);
                return;
            } else {
                gameHint.innerHTML = `<span style="color: var(--warning)">还剩 ${state.gameState.memoryLives} 次机会！</span>`;
            }
        }
        
        updateScoreDisplay();
        
        if (state.gameState.memoryClicked.length === state.gameState.memoryPositions.length) {
            state.gameState.memoryRound++;
            
            if (state.gameState.memoryRound > 5) {
                setTimeout(() => showGameResult('memory'), 500);
            } else {
                setTimeout(() => generateMemoryRound(), 1000);
            }
        }
    }

    // 3. 属性猜猜乐游戏
    function startPropertyGame() {
        gameTitleLarge.textContent = '🔍 属性猜猜乐';
        gameHint.textContent = '根据元素的属性描述，从选项中选出正确的元素！';
        
        gameArea.innerHTML = '<div id="property-question"></div><div class="property-options" id="property-options"></div>';
        
        state.gameState.propertyRound = 0;
        state.gameState.totalRounds = 5;
        
        showPropertyQuestion();
    }

    function showPropertyQuestion() {
        if (state.gameState.propertyRound >= state.gameState.totalRounds) {
            showGameResult('property');
            return;
        }
        
        state.gameState.propertyRound++;
        
        const properties = ['mass', 'meltingPoint', 'boilingPoint', 'density', 'electronegativity'];
        const randomProp = properties[Math.floor(Math.random() * properties.length)];
        
        const propNames = {
            mass: '原子量',
            meltingPoint: '熔点(°C)',
            boilingPoint: '沸点(°C)',
            density: '密度(g/cm³)',
            electronegativity: '电负性'
        };
        
        const availableElements = elementsData.filter(e => e[randomProp] !== null && e[randomProp] !== undefined);
        
        if (availableElements.length < 4) {
            state.gameState.propertyRound--;
            showPropertyQuestion();
            return;
        }
        
        const correctElement = availableElements[Math.floor(Math.random() * availableElements.length)];
        
        const options = [correctElement];
        while (options.length < 4 && options.length < availableElements.length) {
            const elem = availableElements[Math.floor(Math.random() * availableElements.length)];
            if (!options.includes(elem)) options.push(elem);
        }
        
        options.sort(() => Math.random() - 0.5);
        
        state.gameState.propertyAnswer = correctElement.number;
        
        document.getElementById('property-question').innerHTML = 
            `<strong>第 ${state.gameState.propertyRound}/${state.gameState.totalRounds} 题</strong><br>
            哪个元素的 <strong>${propNames[randomProp]}</strong> 约为 <strong>${correctElement[randomProp]}</strong>？`;
        
        const optionsContainer = document.getElementById('property-options');
        optionsContainer.innerHTML = '';
        
        options.forEach(elem => {
            const btn = document.createElement('button');
            btn.className = 'property-option';
            btn.textContent = `${elem.symbol} - ${elem.name}`;
            btn.dataset.number = elem.number;
            btn.addEventListener('click', handlePropertyClick);
            optionsContainer.appendChild(btn);
        });
    }

    function handlePropertyClick(e) {
        const btn = e.target;
        const selectedNumber = parseInt(btn.dataset.number);
        
        document.querySelectorAll('.property-option').forEach(b => b.removeEventListener('click', handlePropertyClick));
        
        if (selectedNumber === state.gameState.propertyAnswer) {
            btn.classList.add('correct');
            state.gameState.score += 10 + state.gameState.streak * 2;
            state.gameState.streak++;
            playSuccessSound();
        } else {
            btn.classList.add('wrong');
            document.querySelector(`.property-option[data-number="${state.gameState.propertyAnswer}"]`).classList.add('correct');
            state.gameState.streak = 0;
            playErrorSound();
        }
        
        updateScoreDisplay();
        
        setTimeout(() => showPropertyQuestion(), 1500);
    }

    // 4. 元素符号-汉字配对游戏
    function startPairingGame() {
        gameTitleLarge.textContent = '🔗 符号配对';
        gameHint.textContent = '匹配元素符号与汉字名称！';
        
        gameArea.innerHTML = `
            <div class="game-timer">⏱️ 剩余时间: <span id="pairing-timer">60</span>秒</div>
            <div class="pairing-container">
                <div class="pairing-column">
                    <h4>元素符号</h4>
                    <div class="pairing-list" id="symbol-list"></div>
                </div>
                <div class="pairing-arrow">➡️</div>
                <div class="pairing-column">
                    <h4>汉字名称</h4>
                    <div class="pairing-list" id="name-list"></div>
                </div>
            </div>
            <div class="pairing-score">
                <span>已配对: <strong id="pairing-matches">0</strong>/6</span>
            </div>
        `;
        
        state.gameState.pairingMatches = 0;
        state.gameState.pairingSelected = null;
        state.gameState.pairingScore = 0;
        state.gameState.pairingTimeLeft = 60;
        
        startPairingTimer();
        generatePairingPairs();
    }

    function startPairingTimer() {
        gameTimer = setInterval(() => {
            state.gameState.pairingTimeLeft--;
            document.getElementById('pairing-timer').textContent = state.gameState.pairingTimeLeft;
            
            if (state.gameState.pairingTimeLeft <= 0) {
                clearInterval(gameTimer);
                showGameResult('pairing');
            }
        }, 1000);
    }

    function generatePairingPairs() {
        const selectedElements = [];
        const usedIndices = [];
        
        while (selectedElements.length < 6) {
            const index = Math.floor(Math.random() * 50);
            if (!usedIndices.includes(index)) {
                usedIndices.push(index);
                selectedElements.push(elementsData[index]);
            }
        }
        
        const symbols = selectedElements.map(elem => ({
            type: 'symbol',
            content: elem.symbol,
            number: elem.number,
            name: elem.name
        }));
        
        const names = selectedElements.map(elem => ({
            type: 'name',
            content: elem.name,
            number: elem.number,
            name: elem.name
        }));
        
        symbols.sort(() => Math.random() - 0.5);
        names.sort(() => Math.random() - 0.5);
        
        const symbolList = document.getElementById('symbol-list');
        const nameList = document.getElementById('name-list');
        
        symbolList.innerHTML = '';
        names.forEach(item => {
            const tile = document.createElement('div');
            tile.className = 'pairing-item symbol-item';
            tile.dataset.number = item.number;
            tile.dataset.type = item.type;
            tile.textContent = item.content;
            tile.addEventListener('click', handlePairingSelect);
            symbolList.appendChild(tile);
        });
        
        nameList.innerHTML = '';
        symbols.forEach(item => {
            const tile = document.createElement('div');
            tile.className = 'pairing-item name-item';
            tile.dataset.number = item.number;
            tile.dataset.type = item.type;
            tile.textContent = item.content;
            tile.addEventListener('click', handlePairingSelect);
            nameList.appendChild(tile);
        });
    }

    function handlePairingSelect(e) {
        const tile = e.target;
        
        if (tile.classList.contains('matched')) return;
        
        if (!state.gameState.pairingSelected) {
            state.gameState.pairingSelected = tile;
            tile.classList.add('selected');
            playClickSound();
        } else {
            const selected = state.gameState.pairingSelected;
            
            if (selected === tile) {
                selected.classList.remove('selected');
                state.gameState.pairingSelected = null;
                return;
            }
            
            if (selected.dataset.number === tile.dataset.number) {
                selected.classList.add('matched');
                tile.classList.add('matched');
                state.gameState.pairingMatches++;
                state.gameState.pairingScore += 10 + Math.floor(state.gameState.pairingTimeLeft / 10);
                playSuccessSound();
                
                setTimeout(() => {
                    selected.classList.add('paired');
                    tile.classList.add('paired');
                }, 300);
            } else {
                tile.classList.add('wrong');
                selected.classList.add('wrong');
                playErrorSound();
                
                setTimeout(() => {
                    tile.classList.remove('wrong', 'selected');
                    selected.classList.remove('wrong', 'selected');
                }, 500);
            }
            
            state.gameState.pairingSelected = null;
            document.getElementById('pairing-matches').textContent = state.gameState.pairingMatches;
            
            if (state.gameState.pairingMatches >= 6) {
                clearInterval(gameTimer);
                setTimeout(() => showGameResult('pairing'), 500);
            }
        }
    }

    // 5. 方程式填空游戏
    function startEquationGame() {
        gameTitleLarge.textContent = '⚗️ 方程式填空';
        gameHint.textContent = '选择正确的元素符号完成化学方程式！';
        
        gameArea.innerHTML = '<div class="equation-display" id="equation-display"></div><div class="equation-options" id="equation-options"></div>';
        
        state.gameState.equationRound = 0;
        state.gameState.totalEquationRounds = 5;
        
        showEquationQuestion();
    }

    const equations = [
        { equation: '2{0} + O₂ → 2{0}O', blanks: ['H'], options: ['H', 'He', 'Li', 'Na'] },
        { equation: '{0} + O₂ → {0}O₂', blanks: ['C'], options: ['C', 'N', 'O', 'S'] },
        { equation: '2{0} + Cl₂ → 2{0}Cl', blanks: ['Na'], options: ['Na', 'K', 'Li', 'Mg'] },
        { equation: '{0} + 2HCl → {0}Cl₂ + H₂', blanks: ['Mg'], options: ['Mg', 'Ca', 'Al', 'Fe'] },
        { equation: '{0} + H₂SO₄ → {0}SO₄ + H₂', blanks: ['Zn'], options: ['Zn', 'Cu', 'Ag', 'Au'] },
        { equation: '2{0} + 3O₂ → 2{0}₂O₃', blanks: ['Al'], options: ['Al', 'Fe', 'Cu', 'Zn'] },
        { equation: '{0} + Br₂ → {0}Br₂', blanks: ['Ca'], options: ['Ca', 'Mg', 'Ba', 'Sr'] },
        { equation: '2{0}OH + CO₂ → {0}₂CO₃ + H₂O', blanks: ['Na'], options: ['Na', 'K', 'Li', 'Ca'] }
    ];

    function showEquationQuestion() {
        if (state.gameState.equationRound >= state.gameState.totalEquationRounds) {
            showGameResult('equation');
            return;
        }
        
        state.gameState.equationRound++;
        
        const eq = equations[state.gameState.equationRound - 1];
        state.gameState.equationAnswer = eq.blanks[0];
        
        let displayText = eq.equation;
        displayText = displayText.replace(/\{0\}/g, '<span class="equation-blank">?</span>');
        
        document.getElementById('equation-display').innerHTML = displayText;
        
        const optionsContainer = document.getElementById('equation-options');
        optionsContainer.innerHTML = '';
        
        eq.options.forEach(opt => {
            const btn = document.createElement('button');
            btn.className = 'equation-option';
            btn.textContent = opt;
            btn.dataset.value = opt;
            btn.addEventListener('click', handleEquationClick);
            optionsContainer.appendChild(btn);
        });
    }

    function handleEquationClick(e) {
        const btn = e.target;
        const selected = btn.dataset.value;
        
        document.querySelectorAll('.equation-option').forEach(b => b.removeEventListener('click', handleEquationClick));
        
        if (selected === state.gameState.equationAnswer) {
            btn.classList.add('correct');
            document.getElementById('equation-display').innerHTML = 
                equations[state.gameState.equationRound - 1].equation.replace(/\{0\}/g, `<span style="color: var(--success)">${selected}</span>`);
            state.gameState.score += 10 + state.gameState.streak * 2;
            state.gameState.streak++;
            playSuccessSound();
        } else {
            btn.classList.add('wrong');
            document.querySelector(`.equation-option[data-value="${state.gameState.equationAnswer}"]`).classList.add('correct');
            state.gameState.streak = 0;
            playErrorSound();
        }
        
        updateScoreDisplay();
        
        setTimeout(() => showEquationQuestion(), 2000);
    }

    function showFeedback(type) {
        const feedback = document.createElement('div');
        feedback.className = `game-feedback ${type}`;
        feedback.textContent = type === 'correct' ? '✅ 正确！' : '❌ 错误！';
        gameArea.appendChild(feedback);
        
        setTimeout(() => feedback.remove(), 1000);
    }

    function showGameResult(gameType) {
        const gameNames = {
            discovery: '元素发现',
            memory: '记忆挑战',
            property: '属性猜猜乐',
            pairing: '符号配对',
            equation: '方程式填空'
        };
        
        if (gameTimer) {
            clearInterval(gameTimer);
            gameTimer = null;
        }
        
        const score = state.gameState.score;
        const highScores = JSON.parse(localStorage.getItem('gameHighScores') || '{}');
        const isNewHighScore = !highScores[gameType] || score > highScores[gameType];
        
        if (isNewHighScore) {
            highScores[gameType] = score;
            localStorage.setItem('gameHighScores', JSON.stringify(highScores));
        }
        
        let rank = '🥉 铜牌';
        let rankMessage = '不错的成绩，继续加油！';
        if (score >= 50) {
            rank = '🥇 金牌';
            rankMessage = '太厉害了！你是化学大师！';
        } else if (score >= 30) {
            rank = '🥈 银牌';
            rankMessage = '很棒！继续努力冲击金牌！';
        }
        
        gameArea.innerHTML = `
            <div style="text-align: center; padding: 20px 0;">
                <div style="font-size: 64px; margin-bottom: 16px;">
                    ${score >= 50 ? '🏆' : score >= 30 ? '🎉' : '💪'}
                </div>
                <h3 style="font-size: 24px; color: var(--text-primary); margin-bottom: 8px;">
                    ${gameNames[gameType]} 挑战完成！
                </h3>
                <p style="color: var(--text-secondary); margin-bottom: 20px;">${rankMessage}</p>
                
                <div style="display: grid; grid-template-columns: repeat(2, 1fr); gap: 16px; margin-bottom: 24px; max-width: 400px; margin-left: auto; margin-right: auto;">
                    <div style="background: var(--bg-card); padding: 16px; border-radius: var(--radius-sm); border: 1px solid var(--border-color);">
                        <div style="font-size: 13px; color: var(--text-muted); margin-bottom: 4px;">最终得分</div>
                        <div style="font-size: 28px; font-weight: 700; color: var(--primary-color);">${score}</div>
                    </div>
                    <div style="background: var(--bg-card); padding: 16px; border-radius: var(--radius-sm); border: 1px solid var(--border-color);">
                        <div style="font-size: 13px; color: var(--text-muted); margin-bottom: 4px;">最高纪录</div>
                        <div style="font-size: 28px; font-weight: 700; color: ${isNewHighScore ? '#f59e0b' : 'var(--success)'};">
                            ${highScores[gameType]}
                            ${isNewHighScore ? '<span style="font-size: 12px;">NEW!</span>' : ''}
                        </div>
                    </div>
                </div>
                
                <div style="font-size: 20px; margin-bottom: 24px;">${rank}</div>
                
                <div style="display: flex; gap: 12px; justify-content: center; flex-wrap: wrap;">
                    <button class="game-start-btn" style="flex: 1; max-width: 200px;" onclick="startGame('${gameType}')">
                        🔄 再玩一次
                    </button>
                    <button class="game-back-btn" style="flex: 1; max-width: 200px; padding: 14px 24px; font-size: 15px;" onclick="backToGameSelector()">
                        📋 选择游戏
                    </button>
                </div>
            </div>
        `;
        
        if (isNewHighScore) {
            playSuccessSound();
        }
        
        document.removeEventListener('click', handleDiscoveryClick);
    }

    updateFavoritesDisplay();

    // ==================== 周期表渲染 ====================
    const periodicTableGrid = document.getElementById('periodic-table-grid');

    function getElementColor(category) {
        const colors = {
            'alkali-metal': '#ef4444',
            'alkaline-earth': '#f97316',
            'transition-metal': '#eab308',
            'post-transition': '#22c55e',
            'metalloid': '#14b8a6',
            'nonmetal': '#3b82f6',
            'halogen': '#8b5cf6',
            'noble-gas': '#ec4899',
            'lanthanide': '#6366f1',
            'actinide': '#a855f7'
        };
        return colors[category] || '#64748b';
    }

    function getElementColorLight(category) {
        const colors = {
            'alkali-metal': '#f87171',
            'alkaline-earth': '#fb923c',
            'transition-metal': '#facc15',
            'post-transition': '#4ade80',
            'metalloid': '#2dd4bf',
            'nonmetal': '#60a5fa',
            'halogen': '#a78bfa',
            'noble-gas': '#f472b6',
            'lanthanide': '#818cf8',
            'actinide': '#c084fc'
        };
        return colors[category] || '#94a3b8';
    }

    function getElementHeatmapValue(element, property) {
        switch(property) {
            case 'atomic-mass': return element.mass;
            case 'electronegativity': return element.electronegativity || 0;
            case 'melting-point': return element.meltingPoint;
            case 'boiling-point': return element.boilingPoint;
            case 'density': return element.density || 0;
            default: return 0;
        }
    }

    function normalizeToHeatmapLevel(value, property) {
        const ranges = {
            'atomic-mass': { min: 1, max: 294 },
            'electronegativity': { min: 0, max: 4 },
            'melting-point': { min: -272, max: 3422 },
            'boiling-point': { min: -269, max: 5555 },
            'density': { min: 0, max: 22.6 }
        };
        
        const range = ranges[property];
        if (!range) return 9;
        
        const normalized = (value - range.min) / (range.max - range.min);
        return Math.min(18, Math.max(0, Math.floor(normalized * 18)));
    }

    function getValenceElectrons(element) {
        const group = element.group;
        if (group >= 1 && group <= 2) return group;
        if (group >= 13 && group <= 18) return group - 10;
        if (group === 3) return 3;
        return 0;
    }

    function getMetallicCharacter(element) {
        const metallicCategories = ['alkali-metal', 'alkaline-earth', 'transition-metal', 'post-transition'];
        const nonmetalCategories = ['nonmetal', 'halogen', 'noble-gas'];
        const metalloidCategories = ['metalloid'];
        
        if (metallicCategories.includes(element.category)) return 0.8;
        if (nonmetalCategories.includes(element.category)) return 0.2;
        if (metalloidCategories.includes(element.category)) return 0.5;
        return 0.5;
    }

    function renderPeriodicTable() {
        periodicTableGrid.innerHTML = '';

        const layout = [
            { num: 1, row: 1, col: 1 }, { num: 2, row: 1, col: 18 },
            { num: 3, row: 2, col: 1 }, { num: 4, row: 2, col: 2 },
            { num: 5, row: 2, col: 13 }, { num: 6, row: 2, col: 14 },
            { num: 7, row: 2, col: 15 }, { num: 8, row: 2, col: 16 },
            { num: 9, row: 2, col: 17 }, { num: 10, row: 2, col: 18 },
            { num: 11, row: 3, col: 1 }, { num: 12, row: 3, col: 2 },
            { num: 13, row: 3, col: 13 }, { num: 14, row: 3, col: 14 },
            { num: 15, row: 3, col: 15 }, { num: 16, row: 3, col: 16 },
            { num: 17, row: 3, col: 17 }, { num: 18, row: 3, col: 18 },
            { num: 19, row: 4, col: 1 }, { num: 20, row: 4, col: 2 },
            { num: 21, row: 4, col: 3 }, { num: 22, row: 4, col: 4 },
            { num: 23, row: 4, col: 5 }, { num: 24, row: 4, col: 6 },
            { num: 25, row: 4, col: 7 }, { num: 26, row: 4, col: 8 },
            { num: 27, row: 4, col: 9 }, { num: 28, row: 4, col: 10 },
            { num: 29, row: 4, col: 11 }, { num: 30, row: 4, col: 12 },
            { num: 31, row: 4, col: 13 }, { num: 32, row: 4, col: 14 },
            { num: 33, row: 4, col: 15 }, { num: 34, row: 4, col: 16 },
            { num: 35, row: 4, col: 17 }, { num: 36, row: 4, col: 18 },
            { num: 37, row: 5, col: 1 }, { num: 38, row: 5, col: 2 },
            { num: 39, row: 5, col: 3 }, { num: 40, row: 5, col: 4 },
            { num: 41, row: 5, col: 5 }, { num: 42, row: 5, col: 6 },
            { num: 43, row: 5, col: 7 }, { num: 44, row: 5, col: 8 },
            { num: 45, row: 5, col: 9 }, { num: 46, row: 5, col: 10 },
            { num: 47, row: 5, col: 11 }, { num: 48, row: 5, col: 12 },
            { num: 49, row: 5, col: 13 }, { num: 50, row: 5, col: 14 },
            { num: 51, row: 5, col: 15 }, { num: 52, row: 5, col: 16 },
            { num: 53, row: 5, col: 17 }, { num: 54, row: 5, col: 18 },
            { num: 55, row: 6, col: 1 }, { num: 56, row: 6, col: 2 },
            { num: 72, row: 6, col: 4 }, { num: 73, row: 6, col: 5 },
            { num: 74, row: 6, col: 6 }, { num: 75, row: 6, col: 7 },
            { num: 76, row: 6, col: 8 }, { num: 77, row: 6, col: 9 },
            { num: 78, row: 6, col: 10 }, { num: 79, row: 6, col: 11 },
            { num: 80, row: 6, col: 12 }, { num: 81, row: 6, col: 13 },
            { num: 82, row: 6, col: 14 }, { num: 83, row: 6, col: 15 },
            { num: 84, row: 6, col: 16 }, { num: 85, row: 6, col: 17 },
            { num: 86, row: 6, col: 18 },
            { num: 87, row: 7, col: 1 }, { num: 88, row: 7, col: 2 },
            { num: 104, row: 7, col: 4 }, { num: 105, row: 7, col: 5 },
            { num: 106, row: 7, col: 6 }, { num: 107, row: 7, col: 7 },
            { num: 108, row: 7, col: 8 }, { num: 109, row: 7, col: 9 },
            { num: 110, row: 7, col: 10 }, { num: 111, row: 7, col: 11 },
            { num: 112, row: 7, col: 12 }, { num: 113, row: 7, col: 13 },
            { num: 114, row: 7, col: 14 }, { num: 115, row: 7, col: 15 },
            { num: 116, row: 7, col: 16 }, { num: 117, row: 7, col: 17 },
            { num: 118, row: 7, col: 18 }
        ];

        const lanthanideMarker = { row: 6, col: 3, text: '57-71', type: 'lanthanide-marker' };
        const actinideMarker = { row: 7, col: 3, text: '89-103', type: 'actinide-marker' };

        const lanthanides = [
            { num: 57, row: 10, col: 3 }, { num: 58, row: 10, col: 4 },
            { num: 59, row: 10, col: 5 }, { num: 60, row: 10, col: 6 },
            { num: 61, row: 10, col: 7 }, { num: 62, row: 10, col: 8 },
            { num: 63, row: 10, col: 9 }, { num: 64, row: 10, col: 10 },
            { num: 65, row: 10, col: 11 }, { num: 66, row: 10, col: 12 },
            { num: 67, row: 10, col: 13 }, { num: 68, row: 10, col: 14 },
            { num: 69, row: 10, col: 15 }, { num: 70, row: 10, col: 16 },
            { num: 71, row: 10, col: 17 }
        ];

        const actinides = [
            { num: 89, row: 11, col: 3 }, { num: 90, row: 11, col: 4 },
            { num: 91, row: 11, col: 5 }, { num: 92, row: 11, col: 6 },
            { num: 93, row: 11, col: 7 }, { num: 94, row: 11, col: 8 },
            { num: 95, row: 11, col: 9 }, { num: 96, row: 11, col: 10 },
            { num: 97, row: 11, col: 11 }, { num: 98, row: 11, col: 12 },
            { num: 99, row: 11, col: 13 }, { num: 100, row: 11, col: 14 },
            { num: 101, row: 11, col: 15 }, { num: 102, row: 11, col: 16 },
            { num: 103, row: 11, col: 17 }
        ];

        const allPositions = [...layout, lanthanideMarker, actinideMarker, ...lanthanides, ...actinides];

        // 使用DocumentFragment优化DOM操作
        const fragment = document.createDocumentFragment();

        const filteredElements = new Set();
        if (state.currentFilter !== 'all') {
            elementsData.forEach(elem => {
                if (elem.category === state.currentFilter) {
                    filteredElements.add(elem.number);
                }
            });
        }

        allPositions.forEach(pos => {
            if (pos.type === 'lanthanide-marker' || pos.type === 'actinide-marker') {
                const cell = document.createElement('div');
                cell.className = 'element-lanthanide-actinide-marker';
                cell.style.gridRow = pos.row;
                cell.style.gridColumn = pos.col;
                cell.textContent = pos.text;
                fragment.appendChild(cell);
                return;
            }

            const element = elementsData.find(e => e.number === pos.num);
            if (!element) return;

            if (state.currentFilter !== 'all' && !filteredElements.has(element.number)) {
                return;
            }

            if (state.searchQuery) {
                const matches = element.name.toLowerCase().includes(state.searchQuery) ||
                               element.symbol.toLowerCase().includes(state.searchQuery) ||
                               element.nameEn.toLowerCase().includes(state.searchQuery) ||
                               element.number.toString() === state.searchQuery;
                if (!matches) return;
            }

            const isFavorite = state.favorites.includes(element.number);
            let heatmapClass = '';
            let trendHighlight = '';
            let trendLabel = '';

            if (state.heatmapMode) {
                const value = getElementHeatmapValue(element, state.heatmapMode);
                const level = normalizeToHeatmapLevel(value, state.heatmapMode);
                heatmapClass = `heatmap-${level}`;
            }

            if (state.trendMode === 'valence') {
                const valence = getValenceElectrons(element);
                if (valence > 0) {
                    trendHighlight = `background: hsl(${valence * 45}, 70%, 50%) !important;`;
                    trendLabel = `<span class="element-trend-label">${valence}e⁻</span>`;
                }
            } else if (state.trendMode === 'metallic') {
                const metallic = getMetallicCharacter(element);
                const hue = metallic * 120;
                trendHighlight = `background: hsl(${hue}, 70%, 40%) !important;`;
                trendLabel = `<span class="element-trend-label">${metallic > 0.5 ? '金属' : '非金属'}</span>`;
            } else if (state.trendMode === 'group') {
                const groupColors = ['#667eea', '#f093fb', '#f5576c', '#4facfe', '#43e97b', '#38f9d7', '#fa709a', '#fee140', '#a8edea', '#fed6e3', '#667eea', '#f093fb', '#f5576c', '#4facfe', '#43e97b', '#38f9d7', '#fa709a', '#fee140'];
                const colorIndex = (element.group - 1) % groupColors.length;
                trendHighlight = `background: ${groupColors[colorIndex]} !important;`;
                trendLabel = `<span class="element-trend-label">第${element.group}族</span>`;
            } else if (state.trendMode === 'period') {
                const periodColors = ['#ff6b6b', '#feca57', '#48dbfb', '#1dd1a1', '#ff9ff3', '#54a0ff', '#5f27cd'];
                const colorIndex = (element.period - 1) % periodColors.length;
                trendHighlight = `background: ${periodColors[colorIndex]} !important;`;
                trendLabel = `<span class="element-trend-label">第${element.period}周期</span>`;
            }

            const cell = document.createElement('div');
            cell.className = 'element-cell';
            cell.dataset.number = element.number;
            cell.style.gridRow = pos.row;
            cell.style.gridColumn = pos.col;
            cell.style.setProperty('--element-color', getElementColor(element.category));
            cell.style.setProperty('--element-color-light', getElementColorLight(element.category));
            if (heatmapClass) cell.classList.add(heatmapClass);
            if (trendHighlight) cell.style.cssText += trendHighlight;

            if (state.searchQuery) {
                cell.classList.add('highlight');
            }

            cell.innerHTML = `
                <span class="element-number">${element.number}</span>
                <button class="element-favorite-btn ${isFavorite ? 'active' : ''}" onclick="event.stopPropagation(); toggleFavorite(${element.number});">${isFavorite ? '⭐' : '☆'}</button>
                <span class="element-symbol">${element.symbol}</span>
                <span class="element-name">${element.name}</span>
                <span class="element-mass">${element.mass}</span>
                ${trendLabel}
            `;

            cell.addEventListener('click', () => showElementDetail(element));
            fragment.appendChild(cell);
        });

        // 一次性添加所有元素，减少重排
        periodicTableGrid.appendChild(fragment);
    }

    // 性能优化：添加防抖和节流函数
    function debounce(func, wait) {
        let timeout;
        return function(...args) {
            clearTimeout(timeout);
            timeout = setTimeout(() => func.apply(this, args), wait);
        };
    }

    function throttle(func, limit) {
        let inThrottle;
        return function(...args) {
            if (!inThrottle) {
                func.apply(this, args);
                inThrottle = true;
                setTimeout(() => inThrottle = false, limit);
            }
        };
    }

    // 优化搜索输入
    const searchInputHandler = debounce(function(value) {
        state.searchQuery = value.toLowerCase().trim();
        renderPeriodicTable();
    }, 200);

    // ==================== 元素详情模态框 ====================
    const modal = document.getElementById('element-modal');
    const modalClose = document.querySelector('.modal-close');
    const elementDetail = document.getElementById('element-detail');

    function showElementDetail(element) {
        const color = getElementColor(element.category);
        const colorLight = getElementColorLight(element.category);
        const category = categoryNames[element.category] || '未知';
        const neutrons = Math.round(element.mass) - element.number;
        const elementState = element.meltingPoint < 0 && element.boilingPoint < 0 ? '气体' :
                     element.meltingPoint < 25 ? '液体' : '固体';

        elementDetail.innerHTML = `
            <div class="element-detail-header">
                <div class="element-detail-symbol" style="--detail-color: ${color}; --detail-color-dark: ${color}; background: linear-gradient(135deg, ${colorLight}, ${color});">
                    ${element.symbol}
                </div>
                <div class="element-detail-title">
                    <h2>${element.name} (${element.nameEn})</h2>
                    <p>原子序数: ${element.number} | ${category}</p>
                </div>
            </div>
            <div class="element-detail-info">
                <div class="element-info-item">
                    <span class="label">原子量</span>
                    <span class="value">${element.mass} u</span>
                </div>
                <div class="element-info-item">
                    <span class="label">电子排布</span>
                    <span class="value">${element.electronConfig}</span>
                </div>
                <div class="element-info-item">
                    <span class="label">电负性</span>
                    <span class="value">${element.electronegativity || 'N/A'}</span>
                </div>
                <div class="element-info-item">
                    <span class="label">物态</span>
                    <span class="value">${elementState}</span>
                </div>
                <div class="element-info-item">
                    <span class="label">熔点</span>
                    <span class="value">${element.meltingPoint}°C</span>
                </div>
                <div class="element-info-item">
                    <span class="label">沸点</span>
                    <span class="value">${element.boilingPoint}°C</span>
                </div>
                <div class="element-info-item">
                    <span class="label">密度</span>
                    <span class="value">${element.density || 'N/A'} g/cm³</span>
                </div>
                <div class="element-info-item">
                    <span class="label">质子数</span>
                    <span class="value">${element.number}</span>
                </div>
                <div class="element-info-item">
                    <span class="label">中子数</span>
                    <span class="value">${neutrons}</span>
                </div>
                <div class="element-info-item">
                    <span class="label">发现年份</span>
                    <span class="value">${element.discoveryYear || '古代'}</span>
                </div>
            </div>
            <div class="element-detail-description">
                ${element.description}
            </div>
            <div class="element-detail-favorite">
                <button class="favorite-toggle-btn ${state.favorites.includes(element.number) ? 'active' : ''}" onclick="toggleFavorite(${element.number}); showElementDetail(elementsData.find(e => e.number === ${element.number}));">
                    ${state.favorites.includes(element.number) ? '⭐ 已收藏' : '☆ 收藏此元素'}
                </button>
            </div>
        `;

        modal.classList.remove('hidden');
        document.body.style.overflow = 'hidden';
    }

    modalClose.addEventListener('click', () => {
        modal.classList.add('hidden');
        document.body.style.overflow = '';
    });

    modal.addEventListener('click', (e) => {
        if (e.target === modal) {
            modal.classList.add('hidden');
            document.body.style.overflow = '';
        }
    });

    // ==================== 对比功能 ====================
    function initCompareSelects() {
        const selects = ['compare-element-a', 'compare-element-b', 'compare-element-c'];
        selects.forEach(selectId => {
            const select = document.getElementById(selectId);
            if (select.options.length === 0) {
                select.innerHTML = '<option value="">请选择元素</option>';
                elementsData.forEach(elem => {
                    select.innerHTML += `<option value="${elem.number}">${elem.number} - ${elem.name} (${elem.symbol})</option>`;
                });
            }
        });

        document.getElementById('compare-btn').onclick = () => {
            const a = parseInt(document.getElementById('compare-element-a').value);
            const b = parseInt(document.getElementById('compare-element-b').value);
            const c = document.getElementById('compare-element-c').value ? parseInt(document.getElementById('compare-element-c').value) : null;

            if (!a || !b) {
                alert('请至少选择两个元素进行对比');
                return;
            }

            const elemA = elementsData.find(e => e.number === a);
            const elemB = elementsData.find(e => e.number === b);
            const elemC = c ? elementsData.find(e => e.number === c) : null;

            if (!elemA || !elemB) {
                alert('请选择有效的元素');
                return;
            }

            renderCompareTable(elemA, elemB, elemC);
            renderCompareChart(elemA, elemB, elemC);
            document.getElementById('compare-result').classList.remove('hidden');
        };
    }

    function renderCompareTable(elemA, elemB, elemC) {
        document.getElementById('compare-head-a').innerHTML = `<strong>${elemA.symbol}</strong><br>${elemA.name}`;
        document.getElementById('compare-head-b').innerHTML = `<strong>${elemB.symbol}</strong><br>${elemB.name}`;
        
        const headC = document.getElementById('compare-head-c');
        if (elemC) {
            headC.classList.remove('hidden');
            headC.innerHTML = `<strong>${elemC.symbol}</strong><br>${elemC.name}`;
        } else {
            headC.classList.add('hidden');
        }

        const properties = [
            { label: '原子序数', key: 'number' },
            { label: '原子量', key: 'mass', unit: ' u' },
            { label: '电子排布', key: 'electronConfig' },
            { label: '电负性', key: 'electronegativity' },
            { label: '熔点', key: 'meltingPoint', unit: '°C' },
            { label: '沸点', key: 'boilingPoint', unit: '°C' },
            { label: '密度', key: 'density', unit: ' g/cm³' },
            { label: '发现年份', key: 'discoveryYear' }
        ];

        const tbody = document.getElementById('compare-tbody');
        tbody.innerHTML = '';

        properties.forEach(prop => {
            const tr = document.createElement('tr');
            tr.innerHTML = `
                <td>${prop.label}</td>
                <td>${elemA[prop.key] !== null ? elemA[prop.key] + (prop.unit || '') : 'N/A'}</td>
                <td>${elemB[prop.key] !== null ? elemB[prop.key] + (prop.unit || '') : 'N/A'}</td>
                ${elemC ? `<td>${elemC[prop.key] !== null ? elemC[prop.key] + (prop.unit || '') : 'N/A'}</td>` : ''}
            `;
            tbody.appendChild(tr);
        });
    }

    function renderCompareChart(elemA, elemB, elemC) {
        const canvas = document.getElementById('compare-chart');
        const ctx = canvas.getContext('2d');
        const container = canvas.parentElement;
        
        canvas.width = container.offsetWidth;
        canvas.height = container.offsetHeight;

        ctx.clearRect(0, 0, canvas.width, canvas.height);

        const metrics = [
            { label: '原子量', key: 'mass', max: 300 },
            { label: '熔点', key: 'meltingPoint', max: 3500 },
            { label: '沸点', key: 'boilingPoint', max: 5600 },
            { label: '电负性', key: 'electronegativity', max: 4 }
        ].filter(m => m.max);

        const chartWidth = canvas.width - 100;
        const chartHeight = canvas.height - 80;
        const barHeight = 30;
        const barGap = 20;
        const startX = 100;
        const startY = 40;

        const colors = ['#3b82f6', '#ef4444', '#22c55e'];
        const elements = [elemA, elemB, elemC].filter(e => e);

        metrics.forEach((metric, idx) => {
            const y = startY + idx * (barHeight * elements.length + barGap + 20);

            ctx.fillStyle = '#94a3b8';
            ctx.font = '14px sans-serif';
            ctx.textAlign = 'right';
            ctx.fillText(metric.label, startX - 10, y + barHeight / 2 + 5);

            elements.forEach((elem, elemIdx) => {
                const value = elem[metric.key] || 0;
                const barWidth = (value / metric.max) * (chartWidth - startX);
                const barY = y + elemIdx * (barHeight + 5);

                const gradient = ctx.createLinearGradient(startX, barY, startX + barWidth, barY);
                gradient.addColorStop(0, colors[elemIdx]);
                gradient.addColorStop(1, colors[elemIdx] + '80');
                ctx.fillStyle = gradient;

                ctx.beginPath();
                const rectX = startX;
                const rectY = barY;
                const rectW = barWidth;
                const rectH = barHeight;
                const rectR = 4;
                ctx.moveTo(rectX + rectR, rectY);
                ctx.lineTo(rectX + rectW - rectR, rectY);
                ctx.quadraticCurveTo(rectX + rectW, rectY, rectX + rectW, rectY + rectR);
                ctx.lineTo(rectX + rectW, rectY + rectH - rectR);
                ctx.quadraticCurveTo(rectX + rectW, rectY + rectH, rectX + rectW - rectR, rectY + rectH);
                ctx.lineTo(rectX + rectR, rectY + rectH);
                ctx.quadraticCurveTo(rectX, rectY + rectH, rectX, rectY + rectH - rectR);
                ctx.lineTo(rectX, rectY + rectR);
                ctx.quadraticCurveTo(rectX, rectY, rectX + rectR, rectY);
                ctx.fill();

                ctx.fillStyle = '#f8fafc';
                ctx.font = '12px sans-serif';
                ctx.textAlign = 'left';
                ctx.fillText(`${value}${metric.unit || ''}`, startX + barWidth + 10, barY + barHeight / 2 + 4);
            });
        });
    }

    // ==================== 学习功能 ====================
    function initLearnSelects() {
        const atomSelect = document.getElementById('atom-element-select');
        if (atomSelect.options.length === 0) {
            atomSelect.innerHTML = '<option value="">选择元素查看原子结构</option>';
            elementsData.forEach(elem => {
                atomSelect.innerHTML += `<option value="${elem.number}">${elem.number} - ${elem.name} (${elem.symbol})</option>`;
            });
        }

        atomSelect.addEventListener('change', (e) => {
            const element = elementsData.find(elem => elem.number === parseInt(e.target.value));
            if (element) {
                renderAtomStructure(element);
            }
        });

        initLearnTabs();
        initQuiz();
    }

    function initLearnTabs() {
        const tabs = document.querySelectorAll('.learn-tab');
        const contents = document.querySelectorAll('.learn-content');

        tabs.forEach(tab => {
            tab.addEventListener('click', () => {
                tabs.forEach(t => t.classList.remove('active'));
                contents.forEach(c => c.classList.remove('active'));
                
                tab.classList.add('active');
                document.getElementById(tab.dataset.tab).classList.add('active');
            });
        });
    }

    // ==================== 原子结构可视化 ====================
    let currentAtomView = 'image'; // 当前视图：image 或 structure
    
    // 切换视图
    function switchAtomView(view) {
        currentAtomView = view;
        const imageContainer = document.getElementById('atom-image-container');
        const canvas = document.getElementById('atom-canvas');
        const viewImageBtn = document.getElementById('view-image-btn');
        const viewStructureBtn = document.getElementById('view-structure-btn');
        
        if (view === 'image') {
            imageContainer.style.display = 'flex';
            canvas.style.display = 'none';
            viewImageBtn.classList.add('active');
            viewImageBtn.style.background = 'var(--accent-blue)';
            viewImageBtn.style.color = 'white';
            viewStructureBtn.classList.remove('active');
            viewStructureBtn.style.background = 'var(--bg-dark)';
            viewStructureBtn.style.color = 'var(--text-secondary)';
            // 停止动画
            if (atomAnimationId) {
                cancelAnimationFrame(atomAnimationId);
                atomAnimationId = null;
            }
        } else {
            imageContainer.style.display = 'none';
            canvas.style.display = 'block';
            viewStructureBtn.classList.add('active');
            viewStructureBtn.style.background = 'var(--accent-blue)';
            viewStructureBtn.style.color = 'white';
            viewImageBtn.classList.remove('active');
            viewImageBtn.style.background = 'var(--bg-dark)';
            viewImageBtn.style.color = 'var(--text-secondary)';
            // 重新开始动画
            if (currentAtomElement) {
                startAtomAnimation(currentAtomElement);
            }
        }
    }
    
    // 显示元素实物图片
    function showElementImage(element) {
        const img = document.getElementById('atom-image');
        const placeholder = document.getElementById('atom-image-placeholder');
        
        if (hasElementImage(element.number)) {
            const imgUrl = getElementImageUrl(element.number);
            img.src = imgUrl;
            img.style.display = 'block';
            placeholder.style.display = 'none';
            img.onerror = function() {
                img.style.display = 'none';
                placeholder.style.display = 'block';
                placeholder.innerHTML = '<p style="font-size: 48px; margin: 0 0 10px 0;">📷</p><p>暂无实物图片</p>';
            };
        } else {
            img.style.display = 'none';
            placeholder.style.display = 'block';
            placeholder.innerHTML = '<p style="font-size: 48px; margin: 0 0 10px 0;">⚛️</p><p>该元素暂无实物图片</p><p style="font-size: 12px; color: var(--text-tertiary); margin-top: 8px;">可切换到"原子结构"视图查看</p>';
        }
    }
    
    function renderAtomStructure(element) {
        const canvas = document.getElementById('atom-canvas');
        const ctx = canvas.getContext('2d');
        const container = canvas.parentElement;
        
        canvas.width = container.offsetWidth;
        canvas.height = 300;

        ctx.clearRect(0, 0, canvas.width, canvas.height);

        const centerX = canvas.width / 2;
        const centerY = canvas.height / 2;
        const nucleusRadius = 20;

        const shellConfig = parseElectronConfig(element.electronConfig);
        const maxShells = shellConfig.length;
        const maxRadius = Math.min(centerX, centerY) - 30;
        const shellRadius = maxRadius / (maxShells + 1);

        ctx.save();

        shellConfig.forEach((electronCount, shellIdx) => {
            const radius = shellRadius * (shellIdx + 1);
            const angleSpeed = 0.5 + shellIdx * 0.3;

            ctx.strokeStyle = '#3b82f640';
            ctx.lineWidth = 1;
            ctx.beginPath();
            ctx.arc(centerX, centerY, radius, 0, Math.PI * 2);
            ctx.stroke();

            for (let i = 0; i < electronCount; i++) {
                const angle = (i / electronCount) * Math.PI * 2 + Date.now() / 1000 * angleSpeed;
                const x = centerX + Math.cos(angle) * radius;
                const y = centerY + Math.sin(angle) * radius;

                ctx.fillStyle = '#06b6d4';
                ctx.beginPath();
                ctx.arc(x, y, 4, 0, Math.PI * 2);
                ctx.fill();

                ctx.fillStyle = '#06b6d4';
                ctx.beginPath();
                ctx.arc(x, y, 6, 0, Math.PI * 2);
                ctx.fill();
            }
        });

        const gradient = ctx.createRadialGradient(centerX, centerY, 0, centerX, centerY, nucleusRadius);
        gradient.addColorStop(0, '#ef4444');
        gradient.addColorStop(1, '#dc2626');
        ctx.fillStyle = gradient;
        ctx.beginPath();
        ctx.arc(centerX, centerY, nucleusRadius, 0, Math.PI * 2);
        ctx.fill();

        ctx.fillStyle = '#ffffff';
        ctx.font = 'bold 14px sans-serif';
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillText(element.symbol, centerX, centerY);

        ctx.restore();

        // 更新元素信息
        document.getElementById('atom-name').textContent = element.name;
        document.getElementById('atom-number').textContent = element.number;
        document.getElementById('atom-configuration').textContent = element.electronConfig;
        document.getElementById('atom-protons').textContent = element.number;
        document.getElementById('atom-neutrons').textContent = Math.round(element.mass) - element.number;
        document.getElementById('atom-electrons').textContent = element.number;
        
        // 显示实物图片
        showElementImage(element);
        
        // 如果当前是图片视图，检查是否有图片，没有的话自动切换到原子结构
        if (currentAtomView === 'image' && !hasElementImage(element.number)) {
            // 自动切换到原子结构视图
            switchAtomView('structure');
        }

        startAtomAnimation(element);
    }

    let atomAnimationId = null;
    let currentAtomElement = null;

    function startAtomAnimation(element) {
        if (atomAnimationId) cancelAnimationFrame(atomAnimationId);
        currentAtomElement = element;
        animateAtom();
    }

    function animateAtom() {
        if (!currentAtomElement) return;
        
        const canvas = document.getElementById('atom-canvas');
        const ctx = canvas.getContext('2d');
        const container = canvas.parentElement;
        
        canvas.width = container.offsetWidth;
        canvas.height = 300;

        ctx.clearRect(0, 0, canvas.width, canvas.height);

        const centerX = canvas.width / 2;
        const centerY = canvas.height / 2;
        const nucleusRadius = 20;

        const shellConfig = parseElectronConfig(currentAtomElement.electronConfig);
        const maxShells = shellConfig.length;
        const maxRadius = Math.min(centerX, centerY) - 30;
        const shellRadius = maxRadius / (maxShells + 1);

        ctx.save();

        shellConfig.forEach((electronCount, shellIdx) => {
            const radius = shellRadius * (shellIdx + 1);
            const angleSpeed = 0.5 + shellIdx * 0.3;

            ctx.strokeStyle = '#3b82f640';
            ctx.lineWidth = 1;
            ctx.beginPath();
            ctx.arc(centerX, centerY, radius, 0, Math.PI * 2);
            ctx.stroke();

            for (let i = 0; i < electronCount; i++) {
                const angle = (i / electronCount) * Math.PI * 2 + Date.now() / 1000 * angleSpeed;
                const x = centerX + Math.cos(angle) * radius;
                const y = centerY + Math.sin(angle) * radius;

                ctx.fillStyle = '#06b6d4';
                ctx.beginPath();
                ctx.arc(x, y, 4, 0, Math.PI * 2);
                ctx.fill();

                ctx.fillStyle = '#06b6d4';
                ctx.beginPath();
                ctx.arc(x, y, 6, 0, Math.PI * 2);
                ctx.fill();
            }
        });

        const gradient = ctx.createRadialGradient(centerX, centerY, 0, centerX, centerY, nucleusRadius);
        gradient.addColorStop(0, '#ef4444');
        gradient.addColorStop(1, '#dc2626');
        ctx.fillStyle = gradient;
        ctx.beginPath();
        ctx.arc(centerX, centerY, nucleusRadius, 0, Math.PI * 2);
        ctx.fill();

        ctx.fillStyle = '#ffffff';
        ctx.font = 'bold 14px sans-serif';
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillText(currentAtomElement.symbol, centerX, centerY);

        ctx.restore();

        atomAnimationId = requestAnimationFrame(animateAtom);
     }

     function parseElectronConfig(config) {
         const shells = [];
         const matches = config.match(/\d+/g);
        if (!matches) return [1];

        const shellMap = { '1': 0, '2': 1, '3': 2, '4': 3, '5': 4, '6': 5, '7': 6 };
        
        config.replace(/(\d)s(\d+)/g, (match, shell, count) => {
            const idx = shellMap[shell];
            shells[idx] = (shells[idx] || 0) + parseInt(count);
            return match;
        });

        config.replace(/(\d)p(\d+)/g, (match, shell, count) => {
            const idx = shellMap[shell];
            shells[idx] = (shells[idx] || 0) + parseInt(count);
            return match;
        });

        config.replace(/(\d)d(\d+)/g, (match, shell, count) => {
            const idx = shellMap[shell];
            shells[idx] = (shells[idx] || 0) + parseInt(count);
            return match;
        });

        config.replace(/(\d)f(\d+)/g, (match, shell, count) => {
            const idx = shellMap[shell];
            shells[idx] = (shells[idx] || 0) + parseInt(count);
            return match;
        });

        return shells.filter(s => s > 0);
    }

    // ==================== 知识问答 ====================
    function initQuiz() {
        state.quizState.currentQuestion = 0;
        state.quizState.score = 0;
        state.quizState.answered = false;

        document.getElementById('quiz-total').textContent = quizQuestions.length;
        document.getElementById('quiz-restart').addEventListener('click', initQuiz);
        document.getElementById('quiz-next').addEventListener('click', nextQuestion);

        loadQuestion();
    }

    function loadQuestion() {
        if (state.quizState.currentQuestion >= quizQuestions.length) {
            showQuizResult();
            return;
        }

        state.quizState.answered = false;
        document.getElementById('quiz-current').textContent = state.quizState.currentQuestion + 1;
        document.getElementById('quiz-next').classList.add('hidden');
        document.getElementById('quiz-question-container').classList.remove('hidden');
        document.getElementById('quiz-result').classList.add('hidden');

        const question = quizQuestions[state.quizState.currentQuestion];
        document.getElementById('quiz-question').textContent = question.question;

        const optionsContainer = document.getElementById('quiz-options');
        optionsContainer.innerHTML = '';

        question.options.forEach((option, idx) => {
            const btn = document.createElement('button');
            btn.className = 'quiz-option';
            btn.textContent = `${String.fromCharCode(65 + idx)}. ${option}`;
            btn.addEventListener('click', () => selectAnswer(idx));
            optionsContainer.appendChild(btn);
        });
    }

    function selectAnswer(selectedIdx) {
        if (state.quizState.answered) return;
        state.quizState.answered = true;

        const question = quizQuestions[state.quizState.currentQuestion];
        const options = document.querySelectorAll('.quiz-option');

        options.forEach((option, idx) => {
            option.disabled = true;
            if (idx === question.correct) {
                option.classList.add('correct');
            } else if (idx === selectedIdx) {
                option.classList.add('wrong');
            }
        });

        if (selectedIdx === question.correct) {
            state.quizState.score++;
            document.getElementById('quiz-score').textContent = state.quizState.score;
        }

        document.getElementById('quiz-next').classList.remove('hidden');
    }

    function nextQuestion() {
        state.quizState.currentQuestion++;
        loadQuestion();
    }

    function showQuizResult() {
        document.getElementById('quiz-question-container').classList.add('hidden');
        document.getElementById('quiz-next').classList.add('hidden');
        document.getElementById('quiz-result').classList.remove('hidden');
        document.getElementById('quiz-final-score').textContent = state.quizState.score;
        document.getElementById('quiz-total-score').textContent = quizQuestions.length;
        // 保存进度
        updateQuizHistory(state.quizState.score, quizQuestions.length);
    }

    // ==================== 初始化 ====================
    renderPeriodicTable();

    window.addEventListener('resize', () => {
        if (state.currentSection === 'compare' && !document.getElementById('compare-result').classList.contains('hidden')) {
            const elemA = elementsData.find(e => e.number === parseInt(document.getElementById('compare-element-a').value));
            const elemB = elementsData.find(e => e.number === parseInt(document.getElementById('compare-element-b').value));
            const elemC = document.getElementById('compare-element-c').value ? 
                         elementsData.find(e => e.number === parseInt(document.getElementById('compare-element-c').value)) : null;
            if (elemA && elemB) {
                renderCompareChart(elemA, elemB, elemC);
            }
        }
    });

    // ==================== 键盘导航支持 ====================
    document.addEventListener('keydown', (e) => {
        if (e.key === 'Escape') {
            const modal = document.getElementById('element-modal');
            const gameModal = document.getElementById('game-modal');
            
            if (!modal.classList.contains('hidden')) {
                modal.classList.add('hidden');
                document.body.style.overflow = '';
            }
            
            if (!gameModal.classList.contains('hidden')) {
                gameModal.classList.add('hidden');
            }
            
            const searchBar = document.querySelector('.search-bar');
            if (!searchBar.classList.contains('hidden')) {
                searchBar.classList.add('hidden');
            }
        }
    });

    // ==================== 错误处理和性能监控 ====================
    window.addEventListener('error', (e) => {
        console.warn('网页错误:', e.message);
    });

    window.addEventListener('unhandledrejection', (e) => {
        console.warn('未处理的Promise错误:', e.reason);
    });

    // 页面可见性变化时暂停动画
    document.addEventListener('visibilitychange', () => {
        if (document.hidden && atomAnimationId) {
            cancelAnimationFrame(atomAnimationId);
        } else if (!document.hidden && currentAtomElement) {
            animateAtom();
        }
    });

    // ==================== 学习进度追踪 ====================
    function loadProgress() {
        const saved = localStorage.getItem('chemistryProgress');
        if (saved) {
            return JSON.parse(saved);
        }
        return {
            quizHistory: [],
            totalQuestions: 0,
            correctAnswers: 0,
            achievements: [],
            lastStudyDate: null
        };
    }

    function saveProgress(progress) {
        localStorage.setItem('chemistryProgress', JSON.stringify(progress));
    }

    function updateQuizHistory(correct, total) {
        const progress = loadProgress();
        progress.quizHistory.push({
            date: new Date().toISOString(),
            correct: correct,
            total: total,
            score: Math.round((correct / total) * 100)
        });
        progress.totalQuestions += total;
        progress.correctAnswers += correct;
        progress.lastStudyDate = new Date().toISOString();
        checkAchievements(progress);
        saveProgress(progress);
    }

    function checkAchievements(progress) {
        const achievements = [];
        
        if (progress.totalQuestions >= 10) achievements.push({ id: 'first10', name: '初学者', icon: '🌱', desc: '完成10道题目' });
        if (progress.totalQuestions >= 50) achievements.push({ id: 'first50', name: '学习者', icon: '📚', desc: '完成50道题目' });
        if (progress.totalQuestions >= 100) achievements.push({ id: 'first100', name: '专家', icon: '🎓', desc: '完成100道题目' });
        
        const avgScore = progress.totalQuestions > 0 ? (progress.correctAnswers / progress.totalQuestions) * 100 : 0;
        if (avgScore >= 90 && progress.totalQuestions >= 20) achievements.push({ id: 'highScore', name: '学霸', icon: '🌟', desc: '保持90%以上正确率' });
        
        progress.achievements = achievements;
    }

    function renderProgress() {
        const progress = loadProgress();
        const statsDiv = document.getElementById('progress-stats');
        const historyDiv = document.getElementById('quiz-history');
        const suggestionsDiv = document.getElementById('learning-suggestions');
        const achievementsDiv = document.getElementById('achievements');

        // 渲染统计信息
        const avgScore = progress.totalQuestions > 0 ? Math.round((progress.correctAnswers / progress.totalQuestions) * 100) : 0;
        statsDiv.innerHTML = `
            <div class="atom-info-item">
                <span class="atom-label">总答题数：</span>
                <span>${progress.totalQuestions}</span>
            </div>
            <div class="atom-info-item">
                <span class="atom-label">正确答案：</span>
                <span>${progress.correctAnswers}</span>
            </div>
            <div class="atom-info-item">
                <span class="atom-label">正确率：</span>
                <span style="color: ${avgScore >= 70 ? 'var(--success)' : avgScore >= 50 ? 'var(--warning)' : 'var(--danger)'}">${avgScore}%</span>
            </div>
            <div class="atom-info-item">
                <span class="atom-label">最后学习：</span>
                <span>${progress.lastStudyDate ? new Date(progress.lastStudyDate).toLocaleDateString() : '未开始'}</span>
            </div>
        `;

        // 渲染历史记录
        if (progress.quizHistory.length > 0) {
            const recentHistory = progress.quizHistory.slice(-5).reverse();
            historyDiv.innerHTML = recentHistory.map(record => `
                <div class="atom-info-item">
                    <span>${new Date(record.date).toLocaleDateString()}</span>
                    <span style="color: ${record.score >= 70 ? 'var(--success)' : 'var(--warning)'}">${record.correct}/${record.total} (${record.score}%)</span>
                </div>
            `).join('');
        }

        // 渲染学习建议
        const suggestions = [];
        if (progress.totalQuestions === 0) {
            suggestions.push('开始知识问答测试，了解你的化学基础');
            suggestions.push('尝试方程式配平工具，学习配平技巧');
        } else if (avgScore < 60) {
            suggestions.push('多练习知识问答，巩固基础知识');
            suggestions.push('使用摩尔质量计算器熟悉化学式计算');
        } else if (avgScore < 80) {
            suggestions.push('继续保持练习，挑战更难的题目');
            suggestions.push('使用反应模拟工具探索元素间的反应');
        } else {
            suggestions.push('你的化学知识很扎实！尝试更复杂的方程式配平');
            suggestions.push('探索周期表中的稀有元素性质');
        }
        
        suggestionsDiv.innerHTML = suggestions.map(s => `<p style="margin: 8px 0; color: var(--text-secondary);">• ${s}</p>`).join('');

        // 渲染成就徽章
        if (progress.achievements.length > 0) {
            achievementsDiv.innerHTML = progress.achievements.map(a => `
                <div style="text-align: center; padding: 12px; background: var(--bg-dark); border-radius: var(--radius-sm); margin: 8px 0;">
                    <div style="font-size: 32px; margin-bottom: 8px;">${a.icon}</div>
                    <div style="font-weight: 600; color: var(--text-primary);">${a.name}</div>
                    <div style="font-size: 12px; color: var(--text-secondary);">${a.desc}</div>
                </div>
            `).join('');
        }
    }

    // ==================== 工具页面功能 ====================
    function initTools() {
        // 工具标签切换
        document.querySelectorAll('[data-tool-tab]').forEach(tab => {
            tab.addEventListener('click', () => {
                document.querySelectorAll('[data-tool-tab]').forEach(t => t.classList.remove('active'));
                tab.classList.add('active');
                document.querySelectorAll('#tools .learn-content').forEach(c => c.classList.remove('active'));
                document.getElementById(tab.dataset.toolTab).classList.add('active');
            });
        });

        // 方程式配平
        initEquationBalancer();
        
        // 摩尔质量计算
        initMolarMassCalculator();
        
        // 反应模拟
        initReactionSimulator();
    }

    // ==================== 化学方程式配平 ====================
    function initEquationBalancer() {
        const balanceBtn = document.getElementById('balance-btn');
        const input = document.getElementById('equation-input');
        const resultDiv = document.getElementById('balanced-result');

        // 示例方程式按钮
        document.querySelectorAll('.example-equation').forEach(btn => {
            btn.addEventListener('click', () => {
                input.value = btn.dataset.equation;
            });
        });

        balanceBtn.addEventListener('click', () => {
            const equation = input.value.trim();
            if (!equation) {
                resultDiv.innerHTML = '<div class="empty-hint">请输入化学方程式</div>';
                return;
            }

            const balanced = balanceEquation(equation);
            resultDiv.innerHTML = `
                <div class="property-card">
                    <h3>配平结果</h3>
                    <div style="font-size: 20px; text-align: center; margin: 16px 0; color: var(--accent-color);">
                        ${balanced}
                    </div>
                </div>
            `;
        });
    }

    function balanceEquation(equation) {
        // 预定义常见方程式的配平结果
        const equationMap = {
            'H2 + O2 → H2O': '2H₂ + O₂ → 2H₂O',
            'Fe + O2 → Fe2O3': '4Fe + 3O₂ → 2Fe₂O₃',
            'CH4 + O2 → CO2 + H2O': 'CH₄ + 2O₂ → CO₂ + 2H₂O',
            'Na + Cl2 → NaCl': '2Na + Cl₂ → 2NaCl',
            'H2 + Cl2 → HCl': 'H₂ + Cl₂ → 2HCl',
            'N2 + H2 → NH3': 'N₂ + 3H₂ → 2NH₃',
            'C + O2 → CO2': 'C + O₂ → CO₂',
            'Mg + O2 → MgO': '2Mg + O₂ → 2MgO',
            'Al + O2 → Al2O3': '4Al + 3O₂ → 2Al₂O₃',
            'Fe + HCl → FeCl2 + H2': 'Fe + 2HCl → FeCl₂ + H₂↑',
            'Zn + H2SO4 → ZnSO4 + H2': 'Zn + H₂SO₄ → ZnSO₄ + H₂↑',
            'NaOH + HCl → NaCl + H2O': 'NaOH + HCl → NaCl + H₂O',
            'CaCO3 + HCl → CaCl2 + H2O + CO2': 'CaCO₃ + 2HCl → CaCl₂ + H₂O + CO₂↑',
            'CO2 + Ca(OH)2 → CaCO3 + H2O': 'CO₂ + Ca(OH)₂ → CaCO₃↓ + H₂O',
            'CuO + H2 → Cu + H2O': 'CuO + H₂ → Cu + H₂O'
        };

        // 标准化输入（替换箭头）
        let normalized = equation.replace(/→|=>|->/g, '→');
        
        // 查找预定义的配平方程式
        for (let [original, balanced] of Object.entries(equationMap)) {
            if (normalized.includes(original.replace('→', '')) || 
                original.includes(normalized.replace('→', ''))) {
                return balanced;
            }
        }

        // 如果没有预定义，返回带提示的原始方程式
        return formatEquation(normalized) + '<br><span style="font-size: 14px; color: var(--text-secondary);">提示：尝试常用的简单方程式</span>';
    }

    function formatEquation(eq) {
        return eq
            .replace(/2/g, '₂')
            .replace(/3/g, '₃')
            .replace(/4/g, '₄')
            .replace(/5/g, '₅')
            .replace(/6/g, '₆')
            .replace(/7/g, '₇')
            .replace(/8/g, '₈')
            .replace(/9/g, '₉');
    }

    // ==================== 摩尔质量计算器 ====================
    function initMolarMassCalculator() {
        const calculateBtn = document.getElementById('calculate-molar-btn');
        const input = document.getElementById('formula-input');
        const resultDiv = document.getElementById('molar-result');

        // 示例化学式按钮
        document.querySelectorAll('.example-formula').forEach(btn => {
            btn.addEventListener('click', () => {
                input.value = btn.dataset.formula;
            });
        });

        calculateBtn.addEventListener('click', () => {
            const formula = input.value.trim();
            if (!formula) {
                resultDiv.innerHTML = '<div class="empty-hint">请输入化学式</div>';
                return;
            }

            try {
                const result = calculateMolarMass(formula);
                resultDiv.innerHTML = `
                    <div class="property-card">
                        <h3>摩尔质量计算结果</h3>
                        <div style="font-size: 28px; text-align: center; margin: 16px 0; color: var(--accent-color); font-weight: bold;">
                            ${result.total.toFixed(2)} g/mol
                        </div>
                        <h4 style="margin-top: 16px;">元素组成</h4>
                        <div style="margin-top: 12px;">
                            ${result.elements.map(e => `
                                <div class="atom-info-item">
                                    <span>${e.symbol} (${e.name})</span>
                                    <span style="color: var(--accent-color);">${e.count} × ${e.mass.toFixed(2)} = ${(e.count * e.mass).toFixed(2)} g/mol</span>
                                </div>
                            `).join('')}
                        </div>
                    </div>
                `;
            } catch (e) {
                resultDiv.innerHTML = '<div class="empty-hint">无法解析该化学式</div>';
            }
        });
    }

    function calculateMolarMass(formula) {
        const elementMap = {};
        elementsData.forEach(e => {
            elementMap[e.symbol] = e;
        });

        const elements = [];
        let total = 0;
        let i = 0;

        while (i < formula.length) {
            // 匹配元素符号
            let symbol = formula[i];
            if (i + 1 < formula.length && /[a-z]/.test(formula[i + 1])) {
                symbol += formula[i + 1];
                i++;
            }

            // 获取元素
            const element = elementMap[symbol];
            if (!element) {
                i++;
                continue;
            }

            // 匹配原子数量
            i++;
            let count = 1;
            if (i < formula.length && /[0-9]/.test(formula[i])) {
                count = parseInt(formula[i]);
                i++;
                while (i < formula.length && /[0-9]/.test(formula[i])) {
                    count = count * 10 + parseInt(formula[i]);
                    i++;
                }
            }

            elements.push({
                symbol: symbol,
                name: element.name,
                count: count,
                mass: element.mass
            });
            total += count * element.mass;
        }

        return {
            total: total,
            elements: elements
        };
    }

    // ==================== 元素反应模拟 ====================
    function initReactionSimulator() {
        const select1 = document.getElementById('element1-select');
        const select2 = document.getElementById('element2-select');
        const simulateBtn = document.getElementById('simulate-reaction-btn');
        const resultDiv = document.getElementById('reaction-result');

        // 填充元素选择器
        elementsData.forEach(element => {
            const option1 = document.createElement('option');
            option1.value = element.number;
            option1.textContent = `${element.symbol} - ${element.name}`;
            select1.appendChild(option1);

            const option2 = document.createElement('option');
            option2.value = element.number;
            option2.textContent = `${element.symbol} - ${element.name}`;
            select2.appendChild(option2);
        });

        // 默认选择
        select1.value = '11'; // Na
        select2.value = '17'; // Cl

        simulateBtn.addEventListener('click', () => {
            const elem1 = elementsData.find(e => e.number === parseInt(select1.value));
            const elem2 = elementsData.find(e => e.number === parseInt(select2.value));

            if (!elem1 || !elem2) {
                resultDiv.innerHTML = '<div class="empty-hint">请选择两个元素</div>';
                return;
            }

            const reactions = getPossibleReactions(elem1, elem2);
            resultDiv.innerHTML = `
                <div class="property-card">
                    <h3>反应模拟结果</h3>
                    <p style="color: var(--text-secondary); margin-top: 8px;">
                        ${elem1.name} (${elem1.symbol}) 和 ${elem2.name} (${elem2.symbol})
                    </p>
                    ${reactions.length > 0 ? reactions.map(r => `
                        <div style="margin-top: 16px; padding: 12px; background: var(--bg-dark); border-radius: var(--radius-sm);">
                            <h4 style="color: var(--accent-color);">${r.compound}</h4>
                            <p style="margin: 8px 0; font-size: 16px;">${r.equation}</p>
                            <p style="color: var(--text-secondary); font-size: 14px;">${r.description}</p>
                        </div>
                    `).join('') : '<p style="margin-top: 16px; color: var(--text-secondary);">这两个元素不常见的反应</p>'}
                </div>
            `;
        });
    }

    function getPossibleReactions(elem1, elem2) {
        const reactions = [];
        const s1 = elem1.symbol;
        const s2 = elem2.symbol;

        // 常见反应库
        const reactionDB = {
            'Na-Cl': { compound: '氯化钠 (食盐)', equation: '2Na + Cl₂ → 2NaCl', desc: '钠在氯气中燃烧，生成白色的氯化钠晶体' },
            'Na-O': { compound: '氧化钠', equation: '4Na + O₂ → 2Na₂O', desc: '钠与氧气反应生成氧化钠' },
            'H-O': { compound: '水', equation: '2H₂ + O₂ → 2H₂O', desc: '氢气在氧气中燃烧生成水' },
            'C-O': { compound: '二氧化碳', equation: 'C + O₂ → CO₂', desc: '碳在充足氧气中燃烧生成二氧化碳' },
            'Mg-O': { compound: '氧化镁', equation: '2Mg + O₂ → 2MgO', desc: '镁在氧气中剧烈燃烧，发出耀眼白光' },
            'Fe-O': { compound: '四氧化三铁', equation: '3Fe + 2O₂ → Fe₃O₄', desc: '铁在氧气中燃烧生成四氧化三铁' },
            'S-O': { compound: '二氧化硫', equation: 'S + O₂ → SO₂', desc: '硫在氧气中燃烧生成有刺激性气味的二氧化硫' },
            'N-H': { compound: '氨气', equation: 'N₂ + 3H₂ → 2NH₃', desc: '氮气与氢气在高温高压催化剂下合成氨' },
            'H-Cl': { compound: '氯化氢', equation: 'H₂ + Cl₂ → 2HCl', desc: '氢气在氯气中燃烧生成氯化氢' },
            'Ca-O': { compound: '氧化钙', equation: '2Ca + O₂ → 2CaO', desc: '钙与氧气反应生成氧化钙' },
            'Al-O': { compound: '氧化铝', equation: '4Al + 3O₂ → 2Al₂O₃', desc: '铝在空气中形成致密的氧化铝保护膜' },
            'Zn-O': { compound: '氧化锌', equation: '2Zn + O₂ → 2ZnO', desc: '锌与氧气反应生成氧化锌' },
            'Cu-O': { compound: '氧化铜', equation: '2Cu + O₂ → 2CuO', desc: '铜在加热条件下与氧气反应生成黑色氧化铜' },
            'Fe-Cl': { compound: '氯化铁', equation: '2Fe + 3Cl₂ → 2FeCl₃', desc: '铁在氯气中燃烧生成氯化铁' },
            'Na-H': { compound: '氢化钠', equation: '2Na + H₂ → 2NaH', desc: '钠与氢气反应生成氢化钠' },
            'K-Cl': { compound: '氯化钾', equation: '2K + Cl₂ → 2KCl', desc: '钾在氯气中燃烧生成氯化钾' },
            'Li-O': { compound: '氧化锂', equation: '4Li + O₂ → 2Li₂O', desc: '锂与氧气反应生成氧化锂' }
        };

        // 检查两种顺序
        const key1 = `${s1}-${s2}`;
        const key2 = `${s2}-${s1}`;

        if (reactionDB[key1]) {
            reactions.push(reactionDB[key1]);
        }
        if (reactionDB[key2] && key1 !== key2) {
            reactions.push(reactionDB[key2]);
        }

        // 如果没有预定义反应，尝试生成通用反应
        if (reactions.length === 0) {
            // 金属 + 非金属
            const isMetal1 = ['alkali-metal', 'alkaline-earth', 'transition-metal', 'post-transition'].includes(elem1.category);
            const isMetal2 = ['alkali-metal', 'alkaline-earth', 'transition-metal', 'post-transition'].includes(elem2.category);
            const isNonmetal1 = ['nonmetal', 'halogen'].includes(elem1.category);
            const isNonmetal2 = ['nonmetal', 'halogen'].includes(elem2.category);

            if ((isMetal1 && isNonmetal2) || (isMetal2 && isNonmetal1)) {
                const metal = isMetal1 ? elem1 : elem2;
                const nonmetal = isNonmetal1 ? elem1 : elem2;
                reactions.push({
                    compound: `${metal.name}${nonmetal.name}化合物`,
                    equation: `${metal.symbol} + ${nonmetal.symbol} → 化合物`,
                    desc: '金属与非金属可能形成离子化合物'
                });
            }
        }

        return reactions;
    }

    // 清除进度按钮
    document.getElementById('clear-progress-btn')?.addEventListener('click', () => {
        if (confirm('确定要清除所有学习记录吗？')) {
            localStorage.removeItem('chemistryProgress');
            renderProgress();
        }
    });

    // ==================== 生活模块完整功能 ====================
    function initLifeModule() {
        // ===== 数据定义 =====
        const applicationData = [
            {
                symbol: 'Li', name: '锂', nameEn: 'Lithium', atomicNumber: 3,
                categories: ['tech', 'transport'],
                accent: '#ef4444', accent2: '#f97316',
                image: 'https://images.unsplash.com/photo-1518770660439-4636190af475?w=400&h=300&fit=crop',
                imageAlt: '锂电池',
                mainUsage: '📱 手机电池',
                shortDesc: '锂离子电池是现代智能手机的核心能量来源，高能量密度使其成为移动设备的理想选择。',
                longDesc: '锂是自然界中最轻的金属元素，具有极高的电化学电位。锂离子电池凭借其高能量密度、长循环寿命和无记忆效应等优点，成为了现代消费电子、电动汽车和储能系统的首选能源。从智能手机、笔记本电脑到电动汽车和电网储能，锂离子电池正在改变我们的世界。',
                tags: ['能量密度: 265 Wh/kg', '电压: 3.7V', '可充电'],
                applications: [
                    { icon: '📱', title: '移动设备', desc: '智能手机、平板电脑、笔记本电脑的标准电源' },
                    { icon: '🚗', title: '电动汽车', desc: '特斯拉、比亚迪等新能源车的核心动力源' },
                    { icon: '🔋', title: '储能系统', desc: '家庭储能、电网调峰、可再生能源存储' }
                ]
            },
            {
                symbol: 'Si', name: '硅', nameEn: 'Silicon', atomicNumber: 14,
                categories: ['tech', 'home'],
                accent: '#10b981', accent2: '#14b8a6',
                image: 'https://images.unsplash.com/photo-1518770660439-4636190af475?w=400&h=300&fit=crop',
                imageAlt: '硅芯片',
                mainUsage: '💻 芯片半导体',
                shortDesc: '硅是半导体产业的基石，几乎所有现代电子设备的芯片都使用高纯度硅制造。',
                longDesc: '硅是地壳中含量第二丰富的元素，但将其提纯到99.999999999%（11个9）的电子级纯度却是一项惊人的技术成就。单晶硅片经过光刻、蚀刻、掺杂等数百道工序后，变成了承载数十亿晶体管的微芯片，成为信息时代的基础。',
                tags: ['纯度: 99.9999999%', '半导体', '地壳丰度第2'],
                applications: [
                    { icon: '💻', title: '计算机芯片', desc: 'CPU、GPU、内存等核心元器件' },
                    { icon: '📱', title: '消费电子', desc: '手机、平板、智能手表的处理器' },
                    { icon: '☀️', title: '太阳能电池', desc: '光伏板的主要材料' }
                ]
            },
            {
                symbol: 'Au', name: '金', nameEn: 'Gold', atomicNumber: 79,
                categories: ['beauty', 'tech'],
                accent: '#ca8a04', accent2: '#eab308',
                image: 'https://images.unsplash.com/photo-1515562141207-7a88fb7ce338?w=400&h=300&fit=crop',
                imageAlt: '黄金',
                mainUsage: '💍 珠宝首饰',
                shortDesc: '金具有优异的延展性和抗腐蚀性，金光闪闪的外观使其成为几千年来最受喜爱的贵金属。',
                longDesc: '黄金是人类最早发现和使用的金属之一，因其独特的金黄色光泽、极佳的延展性（1克黄金可以拉成300米长的细丝）和极强的抗腐蚀能力而备受珍视。除了珠宝装饰，黄金还广泛应用于电子工业（因其极佳的导电性和稳定性）、航天航空和医学领域。',
                tags: ['延展性: 1克打300米', '永不生锈', '贵金属之王'],
                applications: [
                    { icon: '💍', title: '珠宝首饰', desc: '戒指、项链、耳环等装饰品' },
                    { icon: '💻', title: '电子触点', desc: '高端连接器、CPU针脚镀层' },
                    { icon: '💰', title: '金融储备', desc: '各国央行的重要储备资产' }
                ]
            },
            {
                symbol: 'Fe', name: '铁', nameEn: 'Iron', atomicNumber: 26,
                categories: ['home', 'transport', 'kitchen'],
                accent: '#6d28d9', accent2: '#8b5cf6',
                image: 'https://images.unsplash.com/photo-1504307651254-35680f356dfd?w=400&h=300&fit=crop',
                imageAlt: '钢铁建筑',
                mainUsage: '🏗️ 钢铁建筑',
                shortDesc: '铁是地壳中含量最丰富的金属之一，与碳形成的钢合金是现代文明的基石。',
                longDesc: '铁是人类文明史上最重要的金属，从铁器时代到现代工业革命，铁始终扮演着核心角色。钢（铁碳合金）的发明使得大规模建筑、桥梁、铁路、汽车和机械制造成为可能。铁同时也是人体必需的微量元素，是血红蛋白的核心组成部分，负责运输氧气。',
                tags: ['地壳丰度: 5.6%', '强度高', '生命必需'],
                applications: [
                    { icon: '🏗️', title: '建筑结构', desc: '钢筋混凝土、钢结构建筑' },
                    { icon: '🚗', title: '汽车制造', desc: '车身、发动机、底盘等部件' },
                    { icon: '🩸', title: '人体健康', desc: '血红蛋白的核心成分' }
                ]
            },
            {
                symbol: 'Cu', name: '铜', nameEn: 'Copper', atomicNumber: 29,
                categories: ['tech', 'home', 'kitchen'],
                accent: '#b45309', accent2: '#f59e0b',
                image: 'https://images.unsplash.com/photo-1558618666-fcd25c85cd64?w=400&h=300&fit=crop',
                imageAlt: '铜电线',
                mainUsage: '🔌 电线电缆',
                shortDesc: '铜的导电性仅次于银，且价格相对低廉，是电力传输中最广泛使用的导电材料。',
                longDesc: '铜是人类最早使用的金属之一，其历史可以追溯到一万多年前。铜具有优异的导电性、导热性和延展性，同时还具有天然的抗菌特性。从电线电缆到电子元件，从管道系统到建筑装饰，铜在现代生活中无处不在。近年来，铜在新能源汽车和可再生能源中的用量也在快速增长。',
                tags: ['导电率: 59.6 MS/m', '延展性好', '天然抗菌'],
                applications: [
                    { icon: '🔌', title: '电力传输', desc: '电网、电线、电缆的主要材料' },
                    { icon: '💻', title: '电子元件', desc: 'PCB板、连接器、电机绕组' },
                    { icon: '🚰', title: '管道系统', desc: '水管、燃气管、空调管道' }
                ]
            },
            {
                symbol: 'C', name: '碳', nameEn: 'Carbon', atomicNumber: 6,
                categories: ['home', 'beauty', 'kitchen'],
                accent: '#475569', accent2: '#64748b',
                image: 'https://images.unsplash.com/photo-1518709268805-4e9042af2176?w=400&h=300&fit=crop',
                imageAlt: '钻石',
                mainUsage: '💎 钻石与铅笔',
                shortDesc: '同一种元素却能形成最硬的钻石和最软的石墨，堪称同素异形体的奇迹。',
                longDesc: '碳是生命的基础元素，有机化学的核心。碳最神奇的地方在于它的同素异形体：钻石是自然界中最硬的物质，而石墨是最软的矿物之一；石墨烯是仅有一个原子厚度的二维材料，具有革命性的物理特性。碳还能形成富勒烯、碳纳米管等神奇结构，可以说是元素周期表里的"千面郎君"。',
                tags: ['同素异形体', '生命基础', '有机化学核心'],
                applications: [
                    { icon: '💎', title: '钻石珠宝', desc: '最硬的天然物质，宝石之王' },
                    { icon: '✏️', title: '铅笔芯', desc: '石墨与黏土混合制成' },
                    { icon: '🧬', title: '生命基础', desc: 'DNA、蛋白质、糖类都含碳' }
                ]
            },
            {
                symbol: 'O', name: '氧', nameEn: 'Oxygen', atomicNumber: 8,
                categories: ['medical', 'outdoor', 'home'],
                accent: '#dc2626', accent2: '#f87171',
                image: 'https://images.unsplash.com/photo-1576091160550-2173dba999ef?w=400&h=300&fit=crop',
                imageAlt: '医疗用氧',
                mainUsage: '🏥 医疗急救',
                shortDesc: '氧气是维持生命呼吸的必需气体，约占空气体积的21%，医用纯氧广泛用于急救。',
                longDesc: '氧气是地球上绝大多数生命赖以生存的基础。通过呼吸，氧气进入血液，参与细胞的能量代谢过程。氧气不仅支持生命，还支持燃烧——几乎所有的燃烧反应都需要氧气参与。在工业上，氧气用于钢铁冶炼、化工生产和焊接切割；在航天领域，液氧是火箭发动机的氧化剂。',
                tags: ['空气占比: 21%', '助燃性', '生命必需'],
                applications: [
                    { icon: '🫁', title: '生命呼吸', desc: '维持人体和动物的基本生命活动' },
                    { icon: '🏥', title: '医疗急救', desc: '呼吸系统疾病、高原反应、手术辅助' },
                    { icon: '🔥', title: '燃烧氧化', desc: '钢铁冶炼、焊接、火箭推进' }
                ]
            },
            {
                symbol: 'Na', name: '钠', nameEn: 'Sodium', atomicNumber: 11,
                categories: ['kitchen', 'medical'],
                accent: '#ef4444', accent2: '#f87171',
                image: 'https://images.unsplash.com/photo-1596483676938-5a9c046e7114?w=400&h=300&fit=crop',
                imageAlt: '食盐',
                mainUsage: '🧂 食盐调味',
                shortDesc: '氯化钠（食盐）是人类最古老的调味品和防腐剂，也是人体必需的电解质。',
                longDesc: '钠是人体必需的重要电解质，在维持体液平衡、神经传导和肌肉收缩中扮演关键角色。食盐（氯化钠）不仅是最基本的调味品，在历史上还曾作为货币流通（"薪水"salary一词就来自盐salt）。钠还广泛应用于化工、造纸、纺织等工业领域，钠灯是路灯的常见类型。',
                tags: ['人体必需', '调味品', '电解质'],
                applications: [
                    { icon: '🧂', title: '食盐调味', desc: '最基本的调味品，能激发食物鲜味' },
                    { icon: '💊', title: '生理盐水', desc: '输液、伤口清洗、眼药水' },
                    { icon: '💡', title: '钠灯', desc: '路灯、隧道照明，黄光穿透力强' }
                ]
            },
            {
                symbol: 'Ca', name: '钙', nameEn: 'Calcium', atomicNumber: 20,
                categories: ['medical', 'home', 'kitchen'],
                accent: '#ea580c', accent2: '#fb923c',
                image: 'https://images.unsplash.com/photo-1498837167922-ddd27525d352?w=400&h=300&fit=crop',
                imageAlt: '钙与骨骼',
                mainUsage: '🦴 骨骼与牙齿',
                shortDesc: '钙是人体含量最多的矿物质，约99%存在于骨骼和牙齿中，是生命的支柱。',
                longDesc: '钙是人体内含量最丰富的矿物质，一个成年人体内约有1公斤钙，其中99%储存在骨骼和牙齿中，起到支撑和保护作用。钙还参与肌肉收缩、血液凝固、神经传导等重要生理过程。牛奶、豆制品、深绿色蔬菜都是钙的良好来源。钙同时也是重要的建筑材料——石灰岩、大理石、石膏的主要成分都是钙化合物。',
                tags: ['人体含量: 约1kg', '骨骼健康', '建筑材料'],
                applications: [
                    { icon: '🦴', title: '骨骼牙齿', desc: '人体骨骼和牙齿的主要成分' },
                    { icon: '🏛️', title: '建筑材料', desc: '水泥、石灰、大理石的主要成分' },
                    { icon: '🥛', title: '营养补充', desc: '钙片、高钙奶、豆制品' }
                ]
            },
            {
                symbol: 'Al', name: '铝', nameEn: 'Aluminum', atomicNumber: 13,
                categories: ['transport', 'home', 'kitchen'],
                accent: '#0891b2', accent2: '#06b6d4',
                image: 'https://images.unsplash.com/photo-1436491865332-7a61a109cc05?w=400&h=300&fit=crop',
                imageAlt: '飞机',
                mainUsage: '✈️ 飞机制造',
                shortDesc: '铝的密度只有铁的三分之一，且能形成致密氧化膜防腐蚀，是航空航天的关键材料。',
                longDesc: '铝是地壳中含量最丰富的金属元素，但它的发现和大规模使用却只有一百多年历史——因为铝的化学性质活泼，提取需要大量电能。铝轻便、耐腐蚀、易加工的特性使其在航空航天、交通运输、包装材料和建筑装饰中得到广泛应用。从飞机机身到易拉罐，从铝合金门窗到手机外壳，铝无处不在。',
                tags: ['密度: 2.7 g/cm³', '轻质高强', '地壳丰度第1'],
                applications: [
                    { icon: '✈️', title: '航空航天', desc: '飞机机身、火箭、卫星结构材料' },
                    { icon: '🥫', title: '包装材料', desc: '易拉罐、铝箔、食品包装' },
                    { icon: '🚗', title: '汽车轻量化', desc: '铝合金轮毂、车身、发动机部件' }
                ]
            },
            {
                symbol: 'Ag', name: '银', nameEn: 'Silver', atomicNumber: 47,
                categories: ['beauty', 'tech', 'medical'],
                accent: '#dc2626', accent2: '#f87171',
                image: 'https://images.unsplash.com/photo-1511632765486-a01980e01a18?w=400&h=300&fit=crop',
                imageAlt: '银饰',
                mainUsage: '☀️ 太阳能电池',
                shortDesc: '银具有最高的导电性，是太阳能电池和光伏板的关键材料，能高效收集电能。',
                longDesc: '银是所有金属中导电性和导热性最高的，同时还具有独特的抗菌特性。银的应用跨越了几千年：从古代的银币、银餐具、银饰品，到现代的电子工业、太阳能电池、医疗抗菌材料。银离子能有效杀灭600多种细菌，因此被广泛应用于净水器、医用敷料和抗菌纺织品中。',
                tags: ['导电率: 63 MS/m', '最高导电', '天然抗菌'],
                applications: [
                    { icon: '☀️', title: '太阳能电池', desc: '光伏电池的电极和浆料' },
                    { icon: '💍', title: '珠宝饰品', desc: '银饰、银器、收藏银币' },
                    { icon: '🏥', title: '医疗抗菌', desc: '抗菌敷料、导尿管、牙科材料' }
                ]
            },
            {
                symbol: 'K', name: '钾', nameEn: 'Potassium', atomicNumber: 19,
                categories: ['medical', 'kitchen', 'outdoor'],
                accent: '#f97316', accent2: '#fbbf24',
                image: 'https://images.unsplash.com/photo-1531545514256-b1400bc00f31?w=400&h=300&fit=crop',
                imageAlt: '香蕉含钾',
                mainUsage: '❤️ 心脏功能',
                shortDesc: '钾是维持心脏正常跳动和血压稳定的关键元素，香蕉、土豆等食物富含钾。',
                longDesc: '钾和钠是人体内最重要的一对电解质，它们共同维持着细胞内外的渗透压平衡、神经信号传导和肌肉收缩。钾对于心脏的正常节律尤为重要，血钾过高或过低都会导致心律失常。香蕉、橙子、土豆、菠菜等蔬菜水果都是钾的良好来源。在农业上，钾肥是三大肥料之一，对作物产量和品质至关重要。',
                tags: ['心脏健康', '电解质', '植物必需'],
                applications: [
                    { icon: '❤️', title: '心脏健康', desc: '维持正常心律和血压' },
                    { icon: '🍌', title: '营养来源', desc: '香蕉、土豆、菠菜等富含钾' },
                    { icon: '🌾', title: '农业肥料', desc: '氮磷钾三大营养元素之一' }
                ]
            },
            {
                symbol: 'Cl', name: '氯', nameEn: 'Chlorine', atomicNumber: 17,
                categories: ['home', 'medical', 'outdoor'],
                accent: '#059669', accent2: '#10b981',
                image: 'https://images.unsplash.com/photo-1532996122724-e3c354a0b15b?w=400&h=300&fit=crop',
                imageAlt: '游泳池消毒',
                mainUsage: '💧 净水消毒',
                shortDesc: '氯是自来水处理和游泳池消毒的核心物质，能有效杀灭水中的细菌和病毒。',
                longDesc: '氯是一种具有强烈刺激性的黄绿色气体，虽然听起来可怕，但它却是公共卫生史上最重要的发现之一。氯气消毒法的普及使得霍乱、伤寒等通过水传播的疾病大幅减少，挽救了无数生命。氯还是化工产业的基础原料，塑料、制药、农药、漂白剂等产品的生产都离不开氯。',
                tags: ['强氧化性', '杀菌消毒', '化工基础'],
                applications: [
                    { icon: '💧', title: '饮用水消毒', desc: '自来水厂的标准消毒工艺' },
                    { icon: '🏊', title: '泳池消毒', desc: '游泳池、水上乐园的水质维护' },
                    { icon: '🧴', title: '化工产品', desc: 'PVC塑料、漂白剂、农药' }
                ]
            },
            {
                symbol: 'Pt', name: '铂', nameEn: 'Platinum', atomicNumber: 78,
                categories: ['beauty', 'transport', 'tech'],
                accent: '#7c3aed', accent2: '#a855f7',
                image: 'https://images.unsplash.com/photo-1602672322648-551e59a70789?w=400&h=300&fit=crop',
                imageAlt: '铂金首饰',
                mainUsage: '💍 铂金首饰',
                shortDesc: '铂金比黄金更稀有、更坚韧，银白色光泽永不褪色，是高端珠宝和婚戒的首选。',
                longDesc: '铂是铂族金属中最知名的一员，比黄金稀有30倍。铂金的银白色光泽纯净典雅，性质极其稳定，永不氧化褪色，因此被誉为"贵金属之王"。除了珠宝，铂最重要的工业用途是作为汽车尾气催化剂——每辆汽车的三元催化器中都含有几克铂，能将有害气体转化为无害物质。铂还用于石油化工、医疗设备和精密仪器。',
                tags: ['稀有度: 比金稀30倍', '催化剂', '永不褪色'],
                applications: [
                    { icon: '💍', title: '高端珠宝', desc: '婚戒、高端饰品的首选贵金属' },
                    { icon: '🚗', title: '汽车催化', desc: '三元催化器，净化尾气' },
                    { icon: '⚗️', title: '化工催化', desc: '石油炼制、化工合成催化剂' }
                ]
            },
            {
                symbol: 'Mg', name: '镁', nameEn: 'Magnesium', atomicNumber: 12,
                categories: ['transport', 'medical', 'outdoor'],
                accent: '#84cc16', accent2: '#a3e635',
                image: 'https://images.unsplash.com/photo-1551288049-bebda4e38f71?w=400&h=300&fit=crop',
                imageAlt: '镁合金',
                mainUsage: '🛠️ 合金材料',
                shortDesc: '镁是最轻的金属结构材料之一，镁铝合金广泛用于汽车、航空和电子设备。',
                longDesc: '镁是自然界中最轻的结构金属，密度只有铝的三分之二、铁的四分之一。镁合金具有比强度高、减震性好、电磁屏蔽性能优异等特点，在航空航天、汽车轻量化和3C电子产品中得到越来越多的应用。镁还是人体必需的矿物质，参与300多种酶促反应，对肌肉和神经功能至关重要。',
                tags: ['密度: 1.7 g/cm³', '轻量合金', '人体必需'],
                applications: [
                    { icon: '✈️', title: '航空航天', desc: '飞机零部件、导弹壳体' },
                    { icon: '📱', title: '电子产品', desc: '笔记本电脑、手机外壳' },
                    { icon: '💪', title: '营养健康', desc: '镁补充剂，缓解肌肉痉挛' }
                ]
            },
            {
                symbol: 'I', name: '碘', nameEn: 'Iodine', atomicNumber: 53,
                categories: ['medical', 'kitchen'],
                accent: '#f59e0b', accent2: '#fbbf24',
                image: 'https://images.unsplash.com/photo-1505751172876-fa1923c5c528?w=400&h=300&fit=crop',
                imageAlt: '碘与甲状腺',
                mainUsage: '🧠 甲状腺激素',
                shortDesc: '碘是甲状腺激素的重要组成部分，缺碘会导致甲状腺肿大和智力发育障碍。',
                longDesc: '碘是人体必需的微量元素，虽然总量只有20-50毫克，但作用却至关重要——它是合成甲状腺激素的原料。甲状腺激素调节着人体的新陈代谢、生长发育，特别是大脑的发育。胎儿期和婴幼儿期缺碘会导致不可逆的智力损伤，因此食盐加碘是一项伟大的公共卫生措施，有效预防了碘缺乏病。',
                tags: ['甲状腺', '智力发育', '微量元素'],
                applications: [
                    { icon: '🧠', title: '大脑发育', desc: '胎儿和儿童智力发育必需' },
                    { icon: '🧂', title: '加碘食盐', desc: '预防碘缺乏病的有效方法' },
                    { icon: '🩹', title: '碘伏消毒', desc: '医用皮肤消毒剂' }
                ]
            },
            {
                symbol: 'Zn', name: '锌', nameEn: 'Zinc', atomicNumber: 30,
                categories: ['tech', 'home', 'medical'],
                accent: '#3b82f6', accent2: '#60a5fa',
                image: 'https://images.unsplash.com/photo-1518770660439-4636190af475?w=400&h=300&fit=crop',
                imageAlt: '锌电池',
                mainUsage: '🔋 电池与防锈',
                shortDesc: '锌是干电池的负极材料，也是镀锌钢材的保护层，防止钢铁生锈。',
                longDesc: '锌是一种蓝白色金属，最广为人知的用途是镀锌防锈——全世界约一半的锌用于钢铁的热浸镀锌。锌还用于制造黄铜（铜锌合金）、干电池、化妆品和医药。锌也是人体必需的微量元素，对免疫系统、伤口愈合和味觉嗅觉都有重要作用。缺锌会导致免疫力下降、食欲不振和生长发育迟缓。',
                tags: ['电池材料', '防锈镀层', '免疫相关'],
                applications: [
                    { icon: '🔋', title: '干电池', desc: '锌锰电池、碱性电池的负极' },
                    { icon: '🛡️', title: '镀锌防锈', desc: '铁皮、钢管、螺栓的防锈镀层' },
                    { icon: '🛡️', title: '免疫健康', desc: '维持正常免疫功能，促进伤口愈合' }
                ]
            },
            {
                symbol: 'W', name: '钨', nameEn: 'Tungsten', atomicNumber: 74,
                categories: ['home', 'tech'],
                accent: '#7c3aed', accent2: '#a855f7',
                image: 'https://images.unsplash.com/photo-1541123437800-1bb1317badc2?w=400&h=300&fit=crop',
                imageAlt: '钨丝灯',
                mainUsage: '💡 灯丝灯泡',
                shortDesc: '钨的熔点高达3422°C，是所有金属中最高的，使其成为白炽灯泡灯丝的完美材料。',
                longDesc: '钨是熔点最高的金属，也是密度最大的金属之一（与黄金接近）。正是因为极高的熔点，钨丝可以被加热到2500°C以上而不熔化，发出明亮的白光。除了照明，钨还大量用于硬质合金（钨钢）、切削工具、穿甲弹和电子器件。钨的碳化物硬度接近金刚石，是工业的"牙齿"。',
                tags: ['熔点: 3422°C', '沸点: 5555°C', '最高熔点金属'],
                applications: [
                    { icon: '💡', title: '白炽灯丝', desc: '传统灯泡的核心材料' },
                    { icon: '🔩', title: '硬质合金', desc: '切削刀具、钻头、模具' },
                    { icon: '📱', title: '电子器件', desc: 'X射线管、电极、触点' }
                ]
            },
            {
                symbol: 'He', name: '氦', nameEn: 'Helium', atomicNumber: 2,
                categories: ['home', 'medical', 'tech'],
                accent: '#3b82f6', accent2: '#06b6d4',
                image: 'https://images.unsplash.com/photo-1530103862676-de8c9debad1d?w=400&h=300&fit=crop',
                imageAlt: '氦气球',
                mainUsage: '🎈 气球与低温',
                shortDesc: '氦气是第二轻的气体，安全不可燃，广泛用于派对气球、核磁共振和低温研究。',
                longDesc: '氦是宇宙中第二丰富的元素，但在地球上却很稀有——因为它太轻了，会不断逃逸到太空中。氦最独特的性质是在极低温度下仍保持液态，液氦温度低达-269°C，是低温物理学和超导技术不可或缺的制冷剂。医院里的核磁共振成像仪（MRI）就需要液氦来冷却超导磁体。氦气还用于深海潜水混合气、气球飞艇和焊接保护气。',
                tags: ['密度: 0.178 g/L', '惰性气体', '沸点最低'],
                applications: [
                    { icon: '🎈', title: '气球飞艇', desc: '安全的升空气体，不可燃' },
                    { icon: '🏥', title: '核磁共振', desc: 'MRI超导磁体的冷却剂' },
                    { icon: '🔬', title: '低温研究', desc: '超导、低温物理实验' }
                ]
            },
            {
                symbol: 'P', name: '磷', nameEn: 'Phosphorus', atomicNumber: 15,
                categories: ['outdoor', 'medical', 'home'],
                accent: '#9333ea', accent2: '#a855f7',
                image: 'https://images.unsplash.com/photo-1550525811-e5869dd03032?w=400&h=300&fit=crop',
                imageAlt: '磷肥',
                mainUsage: '🌱 肥料农业',
                shortDesc: '磷是植物生长必需的营养元素，磷肥是农业生产中不可或缺的肥料。',
                longDesc: '磷是生命的核心元素之一——DNA的骨架、ATP（能量货币）、细胞膜的磷脂双分子层都含有磷。在农业上，磷是三大肥料（氮磷钾）之一，对作物的根系发育、开花结果至关重要。磷还用于洗涤剂、食品添加剂、火柴和烟花。白磷有剧毒且能自燃，而红磷相对安全，用于安全火柴的侧面涂层。',
                tags: ['植物营养', '农业必需', '生命核心'],
                applications: [
                    { icon: '🌾', title: '农业肥料', desc: '磷肥促进作物根系和果实发育' },
                    { icon: '🧬', title: '生命基础', desc: 'DNA、ATP、细胞膜都含有磷' },
                    { icon: '🔥', title: '火柴烟花', desc: '安全火柴、焰火的原料' }
                ]
            }
        ];

        const funFactsData = [
            {
                category: 'human',
                categoryName: '人体奥秘',
                title: '人体含有多少种元素？',
                content: '人体中含有约60种化学元素，其中氧、碳、氢、氮四种元素占人体质量的96%以上！氧元素最多（约65%），因为人体70%是水（H₂O）。碳是有机分子的骨架，氢参与能量代谢，氮是蛋白质和DNA的组成部分。',
                element: 'O'
            },
            {
                category: 'science',
                categoryName: '科学惊奇',
                title: '黄金可以被拉伸到什么程度？',
                content: '1克黄金可以被拉成3000米长的细丝，或者被锤成只有0.0001毫米厚的金箔（薄到透光！）。这是因为黄金具有极佳的延展性和韧性，金原子层之间可以轻易滑动而不会断裂。',
                element: 'Au'
            },
            {
                category: 'history',
                categoryName: '历史趣闻',
                title: '铝曾经比黄金还贵？',
                content: '在19世纪，铝的提取非常困难，价格远超黄金。法国皇帝拿破仑三世在国宴上用铝制餐具招待贵宾，而普通客人只能用金餐具。直到1886年电解法发明后，铝才从"贵族金属"变成了日常材料。',
                element: 'Al'
            },
            {
                category: 'nature',
                categoryName: '自然奇观',
                title: '钻石和铅笔芯是同一种元素？',
                content: '没错！钻石和石墨（铅笔芯的主要成分）都是纯碳构成的，只是原子排列方式不同——钻石中碳原子是四面体结构（最硬），石墨是层状结构（最软）。在高温高压下，石墨理论上可以变成钻石。',
                element: 'C'
            },
            {
                category: 'human',
                categoryName: '人体奥秘',
                title: '人体中的铁能做什么？',
                content: '一个成年人体内大约含有4-5克铁，足够铸成一根约5厘米长的铁钉！大部分铁存在于红细胞的血红蛋白中，负责运输氧气。但缺铁性贫血是全球最常见的营养缺乏症之一。',
                element: 'Fe'
            },
            {
                category: 'science',
                categoryName: '科学惊奇',
                title: '最活泼的金属是什么？',
                content: '钫（Fr）是理论上最活泼的金属，但它极其稀有且具有放射性。在常见元素中，铯（Cs）是最活泼的——遇水会发生爆炸式反应，甚至可以在冰上燃烧。相比之下，钠和钾只能算"活泼"，而铯是"暴躁"级别。',
                element: 'Cs'
            },
            {
                category: 'history',
                categoryName: '历史趣闻',
                title: '元素周期表是梦中发现的？',
                content: '门捷列夫本人曾说，他在梦中看到了一张表格，所有元素都各归其位，醒来后立即写了下来。虽然这可能是传说，但门捷列夫确实在1869年提出了周期律，并准确预测了当时尚未发现的元素的性质。',
                element: 'All'
            },
            {
                category: 'nature',
                categoryName: '自然奇观',
                title: '闪电可以制造肥料？',
                content: '闪电的高温能让空气中的氮气和氧气反应生成氮氧化物，随雨水落到地面后变成硝酸盐，这就是天然的氮肥！每年闪电为地球提供约1000万吨天然氮肥，相当于大自然的"免费施肥"。',
                element: 'N'
            },
            {
                category: 'human',
                categoryName: '人体奥秘',
                title: '为什么缺铁会贫血？',
                content: '铁是血红蛋白的核心成分，血红蛋白就像红细胞里的"运氧卡车"。缺铁时血红蛋白合成不足，血液运输氧气的能力下降，导致身体各器官供氧不足，出现头晕、乏力、面色苍白等贫血症状。',
                element: 'Fe'
            },
            {
                category: 'science',
                categoryName: '科学惊奇',
                title: '水的沸点不是100°C？',
                content: '水的沸点取决于气压！在海拔几千米的高原上，水在80多度就沸腾了，所以煮面条需要更长时间。而在高压锅里，压力可以达到2个大气压，水的沸点升高到约120°C，食物就熟得更快。',
                element: 'H'
            },
            {
                category: 'history',
                categoryName: '历史趣闻',
                title: '"薪水"一词来自盐？',
                content: '英语中"薪水"（salary）一词源自拉丁语的"盐"（sal），因为在古罗马时期，盐是非常珍贵的商品，士兵的工资有时就是用盐来发放的。盐在历史上曾多次作为货币流通，其价值堪比黄金。',
                element: 'Na'
            },
            {
                category: 'nature',
                categoryName: '自然奇观',
                title: '萤火虫发光不靠热量？',
                content: '萤火虫的冷光来自荧光素和氧气的化学反应，效率接近100%，几乎不产生热量——所以叫"冷光"。而普通电灯泡95%的能量都变成了热量浪费掉了。科学家正在模拟这种机制开发更高效的LED。',
                element: 'O'
            }
        ];

        // ===== 状态 =====
        let currentCategory = 'all';
        let currentSearch = '';
        let currentFactCategory = 'all';

        // ===== DOM 元素 =====
        const grid = document.getElementById('applications-grid');
        const noResults = document.getElementById('no-results');
        const categoryItems = document.querySelectorAll('.category-item');
        const searchInput = document.getElementById('life-search-input');
        const searchClearBtn = document.getElementById('life-search-clear');
        const funFactsContainer = document.getElementById('fun-facts-container');
        const factCatBtns = document.querySelectorAll('.fact-cat-btn');
        const randomFactBtn = document.getElementById('random-fact-btn');
        const detailModal = document.getElementById('life-detail-modal');
        const detailBody = document.getElementById('life-detail-body');
        const detailCloseBtn = document.querySelector('.life-detail-close');

        // ===== 渲染应用卡片 =====
        function renderApplicationCards() {
            if (!grid) return;

            const filtered = applicationData.filter(item => {
                const matchCategory = currentCategory === 'all' || item.categories.includes(currentCategory);
                const searchLower = currentSearch.toLowerCase();
                const matchSearch = !currentSearch ||
                    item.name.toLowerCase().includes(searchLower) ||
                    item.nameEn.toLowerCase().includes(searchLower) ||
                    item.symbol.toLowerCase().includes(searchLower) ||
                    item.mainUsage.toLowerCase().includes(searchLower) ||
                    item.shortDesc.toLowerCase().includes(searchLower);
                return matchCategory && matchSearch;
            });

            if (filtered.length === 0) {
                grid.innerHTML = '';
                noResults.classList.remove('hidden');
                return;
            }

            noResults.classList.add('hidden');
            grid.innerHTML = filtered.map((item, idx) => `
                <div class="application-card" data-index="${idx}" style="--card-accent: ${item.accent}; --card-accent-secondary: ${item.accent2}; --card-glow: ${item.accent}33; animation: fadeInUp 0.4s ease ${idx * 0.05}s both;">
                    <div class="app-image">
                        <img src="${item.image}" alt="${item.imageAlt}" onerror="this.src='data:image/svg+xml,%3Csvg xmlns=%22http://www.w3.org/2000/svg%22 viewBox=%220 0 400 300%22%3E%3Crect fill=%22%231e293b%22 width=%22400%22 height=%22300%22/%3E%3Ctext x=%2250%25%22 y=%2250%25%22 dominant-baseline=%22middle%22 text-anchor=%22middle%22 fill=%22%2394a3b8%22 font-size=%2248%22%3E${item.symbol}%3C/text%3E%3C/svg%3E'">
                    </div>
                    <div class="app-content">
                        <div class="app-element">
                            <div class="element-box" style="background: linear-gradient(135deg, ${item.accent}, ${item.accent2});">${item.symbol}</div>
                            <div>
                                <h3>${item.name} (${item.nameEn})</h3>
                                <p class="element-number">原子序数 ${item.atomicNumber}</p>
                            </div>
                        </div>
                        <div class="app-usage">
                            <h4>${item.mainUsage}</h4>
                            <p>${item.shortDesc}</p>
                            <div class="app-details">
                                ${item.tags.slice(0, 2).map(tag => `<span class="app-tag">${tag}</span>`).join('')}
                            </div>
                        </div>
                    </div>
                </div>
            `).join('');

            // 绑定卡片点击事件
            grid.querySelectorAll('.application-card').forEach(card => {
                card.addEventListener('click', () => {
                    const idx = parseInt(card.dataset.index);
                    const item = filtered[idx];
                    openDetailModal(item);
                });
            });
        }

        // ===== 打开详情弹窗 =====
        function openDetailModal(item) {
            if (!detailBody || !detailModal) return;

            detailBody.innerHTML = `
                <div class="life-detail-hero">
                    <img src="${item.image}" alt="${item.imageAlt}" onerror="this.style.display='none'">
                </div>
                <div class="life-detail-body-content">
                    <div class="life-detail-element-row">
                        <div class="life-detail-element-box" style="background: linear-gradient(135deg, ${item.accent}, ${item.accent2});">
                            ${item.symbol}
                        </div>
                        <div class="life-detail-element-info">
                            <h3>${item.name} (${item.nameEn})</h3>
                            <p>原子序数 ${item.atomicNumber}</p>
                        </div>
                    </div>

                    <div class="life-detail-section">
                        <h4>📝 简介</h4>
                        <p>${item.longDesc}</p>
                        <div class="life-detail-tags">
                            ${item.tags.map(tag => `<span class="life-detail-tag">${tag}</span>`).join('')}
                        </div>
                    </div>

                    <div class="life-detail-section">
                        <h4>🔬 主要应用</h4>
                        <div class="life-detail-applications">
                            ${item.applications.map(app => `
                                <div class="life-detail-app-item">
                                    <div class="life-detail-app-icon">${app.icon}</div>
                                    <div class="life-detail-app-text">
                                        <h5>${app.title}</h5>
                                        <p>${app.desc}</p>
                                    </div>
                                </div>
                            `).join('')}
                        </div>
                    </div>
                </div>
            `;

            detailModal.classList.remove('hidden');
            document.body.style.overflow = 'hidden';
        }

        // ===== 关闭详情弹窗 =====
        function closeDetailModal() {
            if (detailModal) {
                detailModal.classList.add('hidden');
                document.body.style.overflow = '';
            }
        }

        // ===== 渲染趣味知识 =====
        function renderFunFacts() {
            if (!funFactsContainer) return;

            const filtered = currentFactCategory === 'all'
                ? funFactsData
                : funFactsData.filter(f => f.category === currentFactCategory);

            funFactsContainer.innerHTML = filtered.map((fact, idx) => `
                <div class="fun-fact-card" style="animation: fadeInUp 0.4s ease ${idx * 0.08}s both;">
                    <span class="fact-category-badge">${fact.categoryName}</span>
                    <h4>${fact.title}</h4>
                    <p>${fact.content}</p>
                    <div class="fact-element-tag">相关元素：<strong>${fact.element}</strong></div>
                </div>
            `).join('');
        }

        // ===== 随机趣味知识 =====
        function showRandomFact() {
            if (!funFactsContainer) return;

            const filtered = currentFactCategory === 'all'
                ? funFactsData
                : funFactsData.filter(f => f.category === currentFactCategory);

            const randomIdx = Math.floor(Math.random() * filtered.length);
            const fact = filtered[randomIdx];

            funFactsContainer.innerHTML = `
                <div class="fun-fact-card" style="animation: fadeInUp 0.5s ease both;">
                    <span class="fact-category-badge">🎲 随机知识 · ${fact.categoryName}</span>
                    <h4>${fact.title}</h4>
                    <p>${fact.content}</p>
                    <div class="fact-element-tag">相关元素：<strong>${fact.element}</strong></div>
                </div>
            `;
        }

        // ===== 标签页切换 =====
        const tabBtns = document.querySelectorAll('.life-tab-btn');
        tabBtns.forEach(btn => {
            btn.addEventListener('click', () => {
                tabBtns.forEach(b => b.classList.remove('active'));
                document.querySelectorAll('.life-tab-content').forEach(c => c.classList.add('hidden'));

                btn.classList.add('active');
                const tabId = btn.dataset.tab + '-tab';
                const tabEl = document.getElementById(tabId);
                if (tabEl) {
                    tabEl.classList.remove('hidden');
                }
            });
        });

        // ===== 事件绑定 =====
        // 分类导航点击
        categoryItems.forEach(item => {
            item.addEventListener('click', () => {
                categoryItems.forEach(i => i.classList.remove('active'));
                item.classList.add('active');
                currentCategory = item.dataset.category;
                renderApplicationCards();
            });
        });

        // 搜索框输入
        if (searchInput) {
            searchInput.addEventListener('input', (e) => {
                currentSearch = e.target.value.trim();
                if (currentSearch) {
                    searchClearBtn.classList.add('visible');
                } else {
                    searchClearBtn.classList.remove('visible');
                }
                renderApplicationCards();
            });
        }

        // 搜索清除按钮
        if (searchClearBtn) {
            searchClearBtn.addEventListener('click', () => {
                searchInput.value = '';
                currentSearch = '';
                searchClearBtn.classList.remove('visible');
                renderApplicationCards();
                searchInput.focus();
            });
        }

        // 趣味知识分类筛选
        factCatBtns.forEach(btn => {
            btn.addEventListener('click', () => {
                factCatBtns.forEach(b => b.classList.remove('active'));
                btn.classList.add('active');
                currentFactCategory = btn.dataset.factCat;
                renderFunFacts();
            });
        });

        // 随机趣味知识按钮
        if (randomFactBtn) {
            randomFactBtn.addEventListener('click', showRandomFact);
        }

        // 详情弹窗关闭
        if (detailCloseBtn) {
            detailCloseBtn.addEventListener('click', closeDetailModal);
        }
        if (detailModal) {
            detailModal.addEventListener('click', (e) => {
                if (e.target === detailModal) {
                    closeDetailModal();
                }
            });
        }

        // ===== 初始渲染 =====
        renderApplicationCards();
        renderFunFacts();
    }

    // 初始化
    initTools();
    initLifeModule();
});