document.addEventListener("DOMContentLoaded", () => {
    const stage = document.getElementById("game-stage");
    const proxyInput = document.getElementById("hidden-keyboard-proxy");

    const elWpm = document.getElementById("val-wpm");
    const elWave = document.getElementById("val-wave");
    const elHp = document.getElementById("val-hp");
    const playerSprite = document.getElementById("player-sprite-graphic");

    const btnSkill = document.getElementById("btn-trigger-skill");
    const labelSkill = document.getElementById("skill-btn-label");
    const overlaySkill = document.getElementById("skill-cooldown-overlay");

    const modalPause = document.getElementById("modal-pause");
    const modalGameOver = document.getElementById("modal-gameover");

    // Word Generator Matrix Pool Blocks
    const wordBases = {
        prefixes: ["cyber", "quantum", "neon", "crypto", "hyper", "mega", "giga", "pico", "retro", "macro", "micro", "infra", "ultra", "laser"],
        roots: ["core", "grid", "byte", "void", "node", "chip", "link", "net", "code", "wave", "vortex", "matrix", "vector", "plasma", "glitch", "sync"],
        suffixes: ["ox", "ix", "um", "on", "ic", "al", "ex", "is", "ek", "ac", "oid", "ite", "ron", "pod", "bot", "mech", "tron"]
    };
    
    let universalUsedWords = new Set();

    // Expanded Emoji Character Banks
    const humanoidSprites = ["👽", "🤖", "👾", "💀", "👻", "🦊", "🐯", "🐵", "🦁", "🐸"];
    const bossSprites = ["👹", "👺", "🤡", "👿", "🐉", "💥", "☢️", "🌋", "👁️"];

    // Explicit Safety Lanes to Eliminate Layer Overlap
    const horizontalLanes = [-135, -45, 45, 135];
    let lastLaneIndex = -1;

    let state = {
        score: 0, wave: 1, hp: 100, active: false,
        enemies: [], inputBuffer: "", lockedEnemy: null,
        totalKeystrokes: 0, correctKeystrokes: 0, startTime: null, totalWordsTyped: 0,
        skillReady: true, skillCooldownTime: 15000, activeSlowDuration: 0
    };

    // Load Chosen Hero
    const heroMapping = {
        cypher: { sprite: "🤖", icon: "⚡" },
        vortex: { sprite: "🚀", icon: "⏳" },
        alpha: { sprite: "🐺", icon: "❄️" },
        phantom: { sprite: "👻", icon: "🛡️" },
        viper: { sprite: "🐍", icon: "🧪" },
        apex: { sprite: "🦚", icon: "🔥" }
    };
    const activeHeroKey = localStorage.getItem("selected_char") || "cypher";
    const heroConfig = heroMapping[activeHeroKey] || heroMapping.cypher;
    
    playerSprite.innerText = heroConfig.sprite;
    document.getElementById("skill-btn-icon").innerText = heroConfig.icon;
    document.body.style.fontFamily = localStorage.getItem("setting_font") || "system-ui";

    let loops = { spawn: null, frame: null, metrics: null };

    // Device Controls Hooks Mapping
    window.addEventListener("keydown", (e) => {
        if (e.key === " ") {
            e.preventDefault();
            executeHeroActiveSkill();
        } else {
            handleTypingInput(e.key);
        }
    });
    
    btnSkill.addEventListener("click", (e) => {
        e.stopPropagation();
        executeHeroActiveSkill();
    });
    
    stage.addEventListener("touchstart", () => proxyInput.focus());
    proxyInput.addEventListener("input", (e) => {
        const val = e.target.value;
        if(val.length > 0) {
            handleTypingInput(val.charAt(val.length - 1));
            proxyInput.value = "";
        }
    });

    const params = new URLSearchParams(window.location.search);
    if(params.get('resume') === 'true' && localStorage.getItem("mt_save_state")) {
        try {
            const saved = JSON.parse(localStorage.getItem("mt_save_state"));
            if(saved.hp > 0) {
                state.score = saved.score; state.wave = saved.wave; state.hp = saved.hp;
            }
        } catch(e) { console.error(e); }
    }

    runEngine();

    function runEngine() {
        state.active = true;
        state.startTime = state.startTime || Date.now();
        localStorage.setItem("game_active_session", "true");
        saveSessionProgress();

        elWave.innerText = state.wave;
        elHp.innerText = state.hp;

        resetSpawnInterval();
        
        clearInterval(loops.metrics);
        loops.metrics = setInterval(calculateLiveWpm, 500);
        
        cancelAnimationFrame(loops.frame);
        loops.frame = requestAnimationFrame(updateFrameLoop);
    }

    // FIXED: Adjusted spawn rates to give players more time between incoming words
    function resetSpawnInterval() {
        clearInterval(loops.spawn);
        // Wave 1 starts at 4.2 seconds per spawn instead of 3.2 seconds
        let spawnRate = Math.max(1800, 4200 - (state.wave * 350));
        loops.spawn = setInterval(spawnInvader, spawnRate);
    }

    function generateAbsoluteUniqueWord() {
        let attempts = 0;
        while (attempts < 300) {
            let word = "";
            if (state.wave === 1) {
                word = wordBases.roots[Math.floor(Math.random() * wordBases.roots.length)] + 
                       wordBases.suffixes[Math.floor(Math.random() * wordBases.suffixes.length)];
            } else {
                word = wordBases.prefixes[Math.floor(Math.random() * wordBases.prefixes.length)] + 
                       wordBases.roots[Math.floor(Math.random() * wordBases.roots.length)];
            }
            if (!universalUsedWords.has(word)) {
                universalUsedWords.add(word);
                return word;
            }
            attempts++;
        }
        return "node-" + Math.floor(Math.random() * 900 + 100);
    }

    function spawnInvader(forcedLaneX = null, startingZ = -700) {
        if (!state.active) return;

        // Caps total maximum screen clutter to 4 active items at once
        if (state.enemies.length >= 4 && forcedLaneX === null) return;

        const isBoss = Math.random() < (0.08 + (state.wave * 0.03));
        const word = generateAbsoluteUniqueWord();

        const node = document.createElement("div");
        node.className = `invader-node ${isBoss ? 'type-boss' : ''}`;

        const humanoid = document.createElement("div");
        humanoid.className = "invader-humanoid-display";
        humanoid.innerText = isBoss ? bossSprites[Math.floor(Math.random() * bossSprites.length)] : humanoidSprites[Math.floor(Math.random() * humanoidSprites.length)];

        const label = document.createElement("div");
        label.className = "invader-word-box";
        label.innerText = word;

        node.appendChild(humanoid);
        node.appendChild(label);

        let bossTimer = null;
        let bossTimeRemaining = Math.max(5, 10 - state.wave); // Relaxed boss timers

        if (isBoss) {
            const badge = document.createElement("div");
            badge.className = "boss-timer-badge";
            badge.innerText = `${bossTimeRemaining}s`;
            node.appendChild(badge);

            bossTimer = setInterval(() => {
                if (!state.active || state.bossTimersFrozen) return;
                bossTimeRemaining--;
                badge.innerText = `${bossTimeRemaining}s`;
                if (bossTimeRemaining <= 0) {
                    clearInterval(bossTimer);
                    applyDamagePulse(25);
                    destroyNodeImmediate(invaderObj);
                }
            }, 1000);
        }

        stage.appendChild(node);

        let targetX = 0;
        if (forcedLaneX !== null) {
            targetX = forcedLaneX;
        } else {
            let chosenLaneIndex = Math.floor(Math.random() * horizontalLanes.length);
            if (chosenLaneIndex === lastLaneIndex) {
                chosenLaneIndex = (chosenLaneIndex + 1) % horizontalLanes.length;
            }
            lastLaneIndex = chosenLaneIndex;
            targetX = horizontalLanes[chosenLaneIndex];
        }

        // FIXED: Dropped base movement speed down from 1.2 to 0.75 for manageable tracking mechanics
        const invaderObj = {
            dom: node, label: label, word: word, isBoss: isBoss, bossTimer: bossTimer,
            x: targetX, z: startingZ, speed: 0.75 + (state.wave * 0.2)
        };
        state.enemies.push(invaderObj);
    }

    function updateFrameLoop() {
        if (!state.active) return;

        let currentMovementModifier = (state.activeSlowDuration > 0) ? 0.4 : 1.0;
        if (state.activeSlowDuration > 0) state.activeSlowDuration -= 16.66;

        for (let i = state.enemies.length - 1; i >= 0; i--) {
            let enemy = state.enemies[i];
            
            // Avoid bumper collisions
            let laneConflict = state.enemies.find(other => other !== enemy && other.x === enemy.x && other.z > enemy.z && (other.z - enemy.z) < 160);
            if (!laneConflict) {
                enemy.z += (enemy.speed * currentMovementModifier);
            }

            enemy.dom.style.transform = `translate3d(${enemy.x}px, 0px, ${enemy.z}px) translateX(-50%)`;

            if (enemy.z >= 330) {
                applyDamagePulse(enemy.isBoss ? 25 : 10);
                destroyNodeImmediate(enemy);
            }
        }
        loops.frame = requestAnimationFrame(updateFrameLoop);
    }

    function handleTypingInput(keyString) {
    if (!state.active) return;
    const key = keyString.toLowerCase();

    // NEW: Allow Backspace to unlock the current word and try a different target
    if (keyString === "Backspace") {
        if (state.lockedEnemy) {
            state.lockedEnemy.dom.classList.remove("targeted-active-track");
            // Clear out the highlighted HTML back to regular text
            state.lockedEnemy.label.innerText = state.lockedEnemy.word; 
            state.lockedEnemy = null;
            state.inputBuffer = "";
        }
        return;
    }

    if (keyString.length !== 1) return; // Ignore other functional keys
    state.totalKeystrokes++;

    if (!state.lockedEnemy) {
        state.lockedEnemy = state.enemies.find(e => e.word.startsWith(key)) || null;
        if (state.lockedEnemy) {
            state.correctKeystrokes++;
            state.inputBuffer = key;
            state.lockedEnemy.dom.classList.add("targeted-active-track");
            highlightText();
        }
    } else {
        const nextNeeded = state.lockedEnemy.word.charAt(state.inputBuffer.length);
        if (key === nextNeeded) {
            state.correctKeystrokes++;
            state.inputBuffer += key;
            highlightText();
        }
    }

    if (state.lockedEnemy && state.inputBuffer === state.lockedEnemy.word) {
        state.totalWordsTyped++;
        state.score += state.lockedEnemy.isBoss ? 50 : 20;
        
        let checkWave = Math.floor(state.score / 200) + 1;
        if (checkWave > state.wave) {
            state.wave = checkWave;
            elWave.innerText = state.wave;
            resetSpawnInterval();
        }

        animateCharacterCombatAction();

        const enemyToDestroy = state.lockedEnemy;
        state.lockedEnemy = null;
        state.inputBuffer = "";
        destroyNodeImmediate(enemyToDestroy);

        setTimeout(() => {
            if (state.enemies.length < 2) spawnInvader();
        }, 300);
    }
}

    function animateCharacterCombatAction() {
        playerSprite.style.transition = "transform 0.05s ease-out, filter 0.05s ease-out";
        playerSprite.style.transform = "scale(1.3) translateY(-10px)";
        playerSprite.style.filter = "drop-shadow(0 0 25px #ffff00) brightness(1.5)";
        
        setTimeout(() => {
            playerSprite.style.transition = "transform 0.2s ease-in, filter 0.2s ease-in";
            playerSprite.style.transform = "scale(1) translateY(0px)";
            playerSprite.style.filter = "drop-shadow(0 0 12px var(--primary))";
        }, 60);
    }

    // 6 Distinct Unique Hero Active Skill Layout Controls
    function executeHeroActiveSkill() {
        if (!state.active || !state.skillReady) return;
        state.skillReady = false;

        if (activeHeroKey === "cypher") {
            if (state.enemies.length > 0) {
                let sorted = [...state.enemies].sort((a,b) => b.z - a.z);
                let target = sorted[0];
                state.score += target.isBoss ? 50 : 20;
                if (state.lockedEnemy === target) { state.lockedEnemy = null; state.inputBuffer = ""; }
                destroyNodeImmediate(target);
            }
        } 
        else if (activeHeroKey === "vortex") {
            state.activeSlowDuration = 5000;
        } 
        else if (activeHeroKey === "alpha") {
            state.bossTimersFrozen = true;
            setTimeout(() => { state.bossTimersFrozen = false; }, 7000);
        } 
        else if (activeHeroKey === "phantom") {
            state.hp = Math.min(100, state.hp + 35);
            elHp.innerText = state.hp;
        } 
        else if (activeHeroKey === "viper") {
            state.enemies.forEach(enemy => {
                if (enemy !== state.lockedEnemy) {
                    enemy.word = enemy.word.substring(0, Math.ceil(enemy.word.length / 2));
                    enemy.label.innerText = enemy.word;
                }
            });
        } 
        else if (activeHeroKey === "apex") {
            state.correctKeystrokes += 25;
            state.totalKeystrokes += 25;
            calculateLiveWpm();
        }

        labelSkill.innerText = "COOLDOWN";
        btnSkill.disabled = true;
        overlaySkill.style.transition = "none";
        overlaySkill.style.transform = "scaleY(1)";
        
        setTimeout(() => {
            overlaySkill.style.transition = `transform ${state.skillCooldownTime}ms linear`;
            overlaySkill.style.transform = "scaleY(0)";
        }, 50);

        setTimeout(() => {
            state.skillReady = true;
            btnSkill.disabled = false;
            labelSkill.innerText = "READY";
        }, state.skillCooldownTime);
    }

    function highlightText() {
        if (!state.lockedEnemy) return;
        const typed = state.lockedEnemy.word.substring(0, state.inputBuffer.length);
        const untyped = state.lockedEnemy.word.substring(state.inputBuffer.length);
        state.lockedEnemy.label.innerHTML = `<span class="char-typed">${typed}</span>${untyped}`;
    }

    function destroyNodeImmediate(enemy) {
        if (enemy.bossTimer) clearInterval(enemy.bossTimer);
        enemy.dom.remove();
        state.enemies = state.enemies.filter(e => e !== enemy);
        saveSessionProgress();
    }

    function calculateLiveWpm() {
        if (!state.active) return;
        let elapsedMins = (Date.now() - state.startTime) / 60000;
        if (elapsedMins <= 0) return;
        let wpm = Math.round((state.correctKeystrokes / 5) / elapsedMins);
        elWpm.innerText = wpm;
    }

    function applyDamagePulse(amount) {
        state.hp -= amount;
        stage.style.animation = "none";
        setTimeout(() => { stage.style.animation = "hurtShake 0.15s 2 alternative"; }, 5);

        if (state.hp <= 0) {
            state.hp = 0;
            triggerGameOver();
        }
        elHp.innerText = state.hp;
    }

    function saveSessionProgress() {
        localStorage.setItem("mt_save_state", JSON.stringify({score: state.score, wave: state.wave, hp: state.hp}));
    }

    function pauseGame(pause) {
        if (pause) {
            state.active = false;
            clearInterval(loops.spawn);
            cancelAnimationFrame(loops.frame);
            modalPause.classList.remove("hidden");
        } else {
            modalPause.classList.add("hidden");
            runEngine();
        }
    }

    function triggerGameOver() {
        state.active = false;
        localStorage.setItem("game_active_session", "false");
        clearInterval(loops.spawn);
        clearInterval(loops.metrics);
        cancelAnimationFrame(loops.frame);

        let elapsedMins = (Date.now() - state.startTime) / 60000;
        if (elapsedMins < 0.08) elapsedMins = 0.08; 

        let finalWpm = Math.round((state.correctKeystrokes / 5) / elapsedMins);
        let accuracy = state.totalKeystrokes > 0 ? Math.round((state.correctKeystrokes / state.totalKeystrokes) * 100) : 100;

        let rank = "RECRUIT";
    
    if (finalWpm >= 50 && accuracy >= 90) {
        rank = "GOD MODE ELITE";
    } else if (finalWpm >= 35 && accuracy >= 85) {
        rank = "CYBER WARRIOR";
    } else if (finalWpm >= 25 && accuracy >= 75) {
        rank = "PRO TYPIST";
    } else if (finalWpm >= 15 || state.score > 100) {
        rank = "SKILLED SOLDIER";
    }

        document.getElementById("end-wpm").innerText = finalWpm;
        document.getElementById("end-accuracy").innerText = `${accuracy}%`;
        document.getElementById("end-score").innerText = state.score;
        document.getElementById("rank-value").innerText = rank;

        modalGameOver.classList.remove("hidden");
    }

    document.getElementById("btn-pause").addEventListener("click", () => pauseGame(true));
    document.getElementById("btn-resume-game").addEventListener("click", () => pauseGame(false));
    document.getElementById("btn-quit-game").addEventListener("click", () => window.location.href = "index.html");
    document.getElementById("btn-return-menu").addEventListener("click", () => window.location.href = "index.html");
    document.getElementById("btn-restart-game").addEventListener("click", () => {
        localStorage.removeItem("mt_save_state");
        window.location.href = "game.html";
    });
});