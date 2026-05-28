/* 
   AETHER MOTORS // STYLE LAB
   Premium Interactive Dashboard Logic
*/

document.addEventListener('DOMContentLoaded', () => {
    // Style configurations registry
    const stylesRegistry = {
        vector: {
            name: "SYSTEM INITIALIZED // FLAT VECTOR",
            src: "images/blue_car.jpg",
            scenery: "studio",
            allowPixelation: true,
            specs: { hp: 150, unitHP: "HP", speed: 180, battery: 50, unitBattery: "KWH", drag: 0.32, pctHP: 30, pctSpeed: 35, pctBattery: 45, pctDrag: 60 }
        },
        realistic: {
            name: "NEURAL MATRIX RENDER // REALISTIC 3D",
            src: "images/blue_car_realistic.png",
            scenery: "studio",
            allowPixelation: true,
            specs: { hp: 240, unitHP: "HP", speed: 230, battery: 75, unitBattery: "KWH", drag: 0.28, pctHP: 48, pctSpeed: 52, pctBattery: 65, pctDrag: 75 }
        },
        pixel: {
            name: "RETRO GRID BUFFER // 16-BIT PIXEL",
            src: "images/blue_car_pixel.png",
            scenery: "cyber",
            allowPixelation: true,
            specs: { hp: 999, unitHP: "XP", speed: 999, battery: 8, unitBattery: "BIT", drag: 0.99, pctHP: 100, pctSpeed: 100, pctBattery: 80, pctDrag: 20 }
        },
        anime: {
            name: "MANGA KANVAS BUFFER // CEL ANIME",
            src: "images/blue_car_anime.png",
            scenery: "anime",
            allowPixelation: true,
            specs: { hp: 500, unitHP: "HP", speed: 320, battery: 100, unitBattery: "% CEL", drag: 0.25, pctHP: 75, pctSpeed: 70, pctBattery: 90, pctDrag: 85 }
        },
        cyberpunk: {
            name: "NEON DECK PROTOCOL // CYBER STREET",
            src: "images/blue_car_cyberpunk.png",
            scenery: "cyber",
            allowPixelation: false,
            specs: { hp: 850, unitHP: "HP", speed: 450, battery: 999, unitBattery: "FUSION", drag: 0.20, pctHP: 95, pctSpeed: 95, pctBattery: 100, pctDrag: 95 }
        },
        sketch: {
            name: "VECTOR BLUEPRINT // CONCEPT DRAFT",
            src: "images/blue_car_sketch.png",
            scenery: "sketch",
            allowPixelation: false,
            specs: { hp: "CONCEPT", unitHP: "", speed: "STAGE I", battery: "N/A", unitBattery: "", drag: 0.30, pctHP: 15, pctSpeed: 15, pctBattery: 10, pctDrag: 65 }
        }
    };

    // DOM Elements Cache
    const carImage = document.getElementById('carImage');
    const pixelCanvas = document.getElementById('pixelCanvas');
    const laserScanner = document.getElementById('laserScanner');
    const viewportLoader = document.getElementById('viewportLoader');
    const activeStyleName = document.getElementById('activeStyleName');
    const pixelRange = document.getElementById('pixelRange');
    const pixelVal = document.getElementById('pixelVal');
    const pixelatorLock = document.getElementById('pixelatorLock');
    const bgGlowLeft = document.getElementById('bgGlowLeft');
    const bgGlowRight = document.getElementById('bgGlowRight');
    
    // Equalizer sliders
    const eqContrast = document.getElementById('eqContrast');
    const eqSat = document.getElementById('eqSat');
    const eqBright = document.getElementById('eqBright');
    const eqHue = document.getElementById('eqHue');
    const btnResetFX = document.getElementById('btnResetFX');
    
    const valContrast = document.getElementById('valContrast');
    const valSat = document.getElementById('valSat');
    const valBright = document.getElementById('valBright');
    const valHue = document.getElementById('valHue');

    // Specs HUD
    const specHP = document.getElementById('specHP');
    const specSpeed = document.getElementById('specSpeed');
    const specBattery = document.getElementById('specBattery');
    const specDrag = document.getElementById('specDrag');
    
    const unitHP = document.getElementById('unitHP');
    const unitBattery = document.getElementById('unitBattery');
    
    const barHP = document.getElementById('barHP');
    const barSpeed = document.getElementById('barSpeed');
    const barBattery = document.getElementById('barBattery');
    const barDrag = document.getElementById('barDrag');

    // Scenery Elements
    const sceneries = {
        studio: document.getElementById('sceneryStudio'),
        cyber: document.getElementById('sceneryCyber'),
        anime: document.getElementById('sceneryAnime'),
        sketch: document.getElementById('scenerySketch')
    };

    const sceneryButtons = {
        studio: document.getElementById('btnSceneryStudio'),
        cyber: document.getElementById('btnSceneryCyber'),
        anime: document.getElementById('btnSceneryAnime'),
        sketch: document.getElementById('btnScenerySketch')
    };

    // State Variables
    let currentStyle = 'vector';
    let currentScenery = 'studio';
    let currentSpecs = { ...stylesRegistry.vector.specs };
    let loadedImagesCache = {};

    // Preload image assets into cache to guarantee buttery smooth transitions
    function preloadAssets() {
        Object.keys(stylesRegistry).forEach(key => {
            const img = new Image();
            img.src = stylesRegistry[key].src;
            img.onload = () => {
                loadedImagesCache[key] = img;
            };
        });
    }
    preloadAssets();

    // Sound effect simulation using Web Audio API (Sleek futuristic click)
    function playBeep(frequency = 800, duration = 0.05, type = 'sine') {
        try {
            const audioCtx = new (window.AudioContext || window.webkitAudioContext)();
            const oscillator = audioCtx.createOscillator();
            const gainNode = audioCtx.createGain();
            
            oscillator.type = type;
            oscillator.frequency.value = frequency;
            
            gainNode.gain.setValueAtTime(0.04, audioCtx.currentTime);
            gainNode.gain.exponentialRampToValueAtTime(0.0001, audioCtx.currentTime + duration);
            
            oscillator.connect(gainNode);
            gainNode.connect(audioCtx.destination);
            
            oscillator.start();
            oscillator.stop(audioCtx.currentTime + duration);
        } catch(e) {
            // Audio context blocked or not supported, ignore gracefully
        }
    }

    // Number counters count-up animation for premium dashboard HUD
    function animateHUDVal(element, start, end, duration, isFloat = false) {
        if (typeof end === 'string' || isNaN(end)) {
            element.textContent = end;
            element.classList.add('glow-active');
            setTimeout(() => element.classList.remove('glow-active'), 500);
            return;
        }
        
        let startTimestamp = null;
        const step = (timestamp) => {
            if (!startTimestamp) startTimestamp = timestamp;
            const progress = Math.min((timestamp - startTimestamp) / duration, 1);
            
            let val;
            if (isFloat) {
                val = (progress * (end - start) + start).toFixed(2);
            } else {
                val = Math.floor(progress * (end - start) + start);
            }
            
            element.textContent = val;
            if (progress < 1) {
                window.requestAnimationFrame(step);
            } else {
                element.textContent = isFloat ? end.toFixed(2) : end;
            }
        };
        
        element.classList.add('glow-active');
        window.requestAnimationFrame(step);
        setTimeout(() => element.classList.remove('glow-active'), 800);
    }

    // Render specifications and updates HUD indicators
    function updateSpecifications(newSpecs) {
        const duration = 600; // ms

        // HP
        const prevHP = typeof currentSpecs.hp === 'number' ? currentSpecs.hp : 0;
        const nextHP = newSpecs.hp;
        animateHUDVal(specHP, prevHP, nextHP, duration);
        unitHP.textContent = newSpecs.unitHP;
        barHP.style.width = `${newSpecs.pctHP}%`;

        // Speed
        const prevSpeed = typeof currentSpecs.speed === 'number' ? currentSpecs.speed : 0;
        const nextSpeed = newSpecs.speed;
        animateHUDVal(specSpeed, prevSpeed, nextSpeed, duration);
        barSpeed.style.width = `${newSpecs.pctSpeed}%`;

        // Battery
        const prevBat = typeof currentSpecs.battery === 'number' ? currentSpecs.battery : 0;
        const nextBat = newSpecs.battery;
        animateHUDVal(specBattery, prevBat, nextBat, duration);
        unitBattery.textContent = newSpecs.unitBattery;
        barBattery.style.width = `${newSpecs.pctBattery}%`;

        // Drag
        const prevDrag = typeof currentSpecs.drag === 'number' ? currentSpecs.drag : 0.3;
        const nextDrag = newSpecs.drag;
        animateHUDVal(specDrag, prevDrag, nextDrag, duration, true);
        barDrag.style.width = `${newSpecs.pctDrag}%`;

        // Update current specs pointer
        currentSpecs = { ...newSpecs };
    }

    // Real-Time Canvas Pixelator Sandbox algorithm
    function applyPixelation() {
        const pixelSize = parseInt(pixelRange.value);
        const styleConfig = stylesRegistry[currentStyle];
        
        if (!styleConfig.allowPixelation || pixelSize <= 1) {
            // Hide canvas and show image if pixelator is OFF or disabled
            pixelCanvas.classList.add('hidden');
            carImage.classList.remove('hidden');
            pixelVal.textContent = "OFF";
            return;
        }

        // Show canvas and hide image
        carImage.classList.add('hidden');
        pixelCanvas.classList.remove('hidden');
        pixelVal.textContent = `${pixelSize}PX`;

        const img = loadedImagesCache[currentStyle];
        if (!img) return; // Wait if image is not yet cached

        const ctx = pixelCanvas.getContext('2d');
        
        // Define viewport relative resolution
        const aspect = img.naturalWidth / img.naturalHeight;
        let destWidth = 600;
        let destHeight = destWidth / aspect;
        
        pixelCanvas.width = destWidth;
        pixelCanvas.height = destHeight;

        // Apply scale matrices
        const scale = 1 / pixelSize;
        const scaledW = destWidth * scale;
        const scaledH = destHeight * scale;

        ctx.clearRect(0, 0, destWidth, destHeight);
        
        // Lock smooth scaling off to ensure sharp blocky pixels
        ctx.imageSmoothingEnabled = false;
        ctx.mozImageSmoothingEnabled = false;
        ctx.webkitImageSmoothingEnabled = false;
        ctx.msImageSmoothingEnabled = false;

        // Scale down onto smaller grid
        ctx.drawImage(img, 0, 0, scaledW, scaledH);
        
        // Scale up to fit target viewport crisp boundaries
        ctx.drawImage(pixelCanvas, 0, 0, scaledW, scaledH, 0, 0, destWidth, destHeight);
    }

    // Scenery switching trigger
    function switchScenery(sceneryKey) {
        if (!sceneries[sceneryKey]) return;
        
        // UI button toggle
        Object.keys(sceneryButtons).forEach(key => {
            sceneryButtons[key].classList.remove('active');
        });
        sceneryButtons[sceneryKey].classList.add('active');

        // Scenery layer fade toggle
        Object.keys(sceneries).forEach(key => {
            sceneries[key].classList.remove('active');
        });
        sceneries[sceneryKey].classList.add('active');

        currentScenery = sceneryKey;

        // Update ambient glows dynamically according to scene mood
        if (sceneryKey === 'cyber') {
            bgGlowLeft.style.backgroundColor = 'var(--accent-magenta)';
            bgGlowRight.style.backgroundColor = 'var(--accent-cyan)';
        } else if (sceneryKey === 'anime') {
            bgGlowLeft.style.backgroundColor = '#ff5566';
            bgGlowRight.style.backgroundColor = '#ff9955';
        } else if (sceneryKey === 'sketch') {
            bgGlowLeft.style.backgroundColor = '#0072ff';
            bgGlowRight.style.backgroundColor = 'rgba(255,255,255,0.05)';
        } else { // studio
            bgGlowLeft.style.backgroundColor = 'var(--accent-blue)';
            bgGlowRight.style.backgroundColor = 'var(--accent-cyan)';
        }
    }

    // Render style transition sequence
    function switchStyle(styleKey) {
        if (styleKey === currentStyle) return;
        const config = stylesRegistry[styleKey];
        if (!config) return;

        playBeep(650, 0.08, 'triangle');
        currentStyle = styleKey;
        
        // 1. Activate Neural Matrix Loader
        viewportLoader.classList.add('active');
        activeStyleName.textContent = "PROCESSING MATRIX...";

        // Update active UI cards state
        document.querySelectorAll('.style-card').forEach(card => {
            card.classList.remove('active');
        });
        const activeCard = document.querySelector(`[data-style="${styleKey}"]`);
        if (activeCard) activeCard.classList.add('active');

        // Simulate Neural Render Engine calculation
        setTimeout(() => {
            // Load new image source
            carImage.src = config.src;

            // Wait for image loading if not cached, otherwise proceed immediately
            const proceed = () => {
                viewportLoader.classList.remove('active');
                activeStyleName.textContent = config.name;

                // 2. Setup Scenery recommended deck settings
                switchScenery(config.scenery);

                // 3. Setup canvas modifiers state (Lock/Unlock)
                if (config.allowPixelation) {
                    pixelatorLock.classList.remove('locked');
                } else {
                    pixelatorLock.classList.add('locked');
                    // Reset pixelator to 1 when entering a locked category
                    pixelRange.value = 1;
                }
                applyPixelation();

                // 4. Trigger Laser scanning overlay
                laserScanner.classList.remove('scanning');
                void laserScanner.offsetWidth; // Reflow reset hack
                laserScanner.classList.add('scanning');
                playBeep(900, 0.15, 'sawtooth');

                // 5. Dynamic specification animation
                updateSpecifications(config.specs);
            };

            const imgInCache = loadedImagesCache[styleKey];
            if (imgInCache) {
                proceed();
            } else {
                const img = new Image();
                img.src = config.src;
                img.onload = () => {
                    loadedImagesCache[styleKey] = img;
                    proceed();
                };
            }
        }, 550);
    }

    // Bind Style Card events
    document.querySelectorAll('.style-card').forEach(card => {
        card.addEventListener('click', () => {
            const style = card.getAttribute('data-style');
            switchStyle(style);
        });
    });

    // Bind Scenery Deck events
    Object.keys(sceneryButtons).forEach(key => {
        sceneryButtons[key].addEventListener('click', () => {
            playBeep(700, 0.04, 'sine');
            switchScenery(key);
        });
    });

    // Bind Modifier: Canvas Pixelator slider events
    pixelRange.addEventListener('input', () => {
        applyPixelation();
    });

    // Bind Modifiers: CSS Filters Equalizer events
    const updateCSSFilters = () => {
        const contrastVal = eqContrast.value;
        const satVal = eqSat.value;
        const brightVal = eqBright.value;
        const hueVal = eqHue.value;

        valContrast.textContent = `${contrastVal}%`;
        valSat.textContent = `${satVal}%`;
        valBright.textContent = `${brightVal}%`;
        valHue.textContent = `${hueVal}°`;

        // Apply styles to the Display container CSS Custom Properties
        document.documentElement.style.setProperty('--car-contrast', `${contrastVal}%`);
        document.documentElement.style.setProperty('--car-saturation', `${satVal}%`);
        document.documentElement.style.setProperty('--car-brightness', `${brightVal}%`);
        document.documentElement.style.setProperty('--car-hue', `${hueVal}deg`);
    };

    [eqContrast, eqSat, eqBright, eqHue].forEach(slider => {
        slider.addEventListener('input', () => {
            updateCSSFilters();
        });
    });

    // Reset filters handler
    btnResetFX.addEventListener('click', () => {
        playBeep(450, 0.1, 'sine');
        eqContrast.value = 100;
        eqSat.value = 100;
        eqBright.value = 100;
        eqHue.value = 0;
        updateCSSFilters();
    });

    // Let window canvas handle image resize
    window.addEventListener('resize', () => {
        if (currentStyle && stylesRegistry[currentStyle].allowPixelation && parseInt(pixelRange.value) > 1) {
            applyPixelation();
        }
    });

    // Initialize layout defaults
    updateCSSFilters();
    
    // Add custom hover sparks for cyber environment just for extra wow factor!
    const cyberScenery = document.getElementById('sceneryCyber');
    cyberScenery.addEventListener('mousemove', (e) => {
        if (currentScenery !== 'cyber') return;
        const particle = document.createElement('div');
        particle.className = 'custom-spark';
        
        const rect = cyberScenery.getBoundingClientRect();
        const x = e.clientX - rect.left;
        const y = e.clientY - rect.top;
        
        particle.style.left = `${x}px`;
        particle.style.top = `${y}px`;
        
        // Add random size and color
        const size = Math.random() * 4 + 2;
        particle.style.width = `${size}px`;
        particle.style.height = `${size}px`;
        particle.style.backgroundColor = Math.random() > 0.5 ? 'var(--accent-cyan)' : 'var(--accent-magenta)';
        particle.style.boxShadow = `0 0 ${size * 2}px ${particle.style.backgroundColor}`;
        particle.style.position = 'absolute';
        particle.style.borderRadius = '50%';
        particle.style.pointerEvents = 'none';
        particle.style.transform = 'translate(-50%, -50%)';
        particle.style.animation = 'sparkFade 0.8s ease-out forwards';
        
        cyberScenery.appendChild(particle);
        setTimeout(() => particle.remove(), 800);
    });

    // CSS injection for cyber spark and canvas styling
    const customStyleNode = document.createElement('style');
    customStyleNode.innerHTML = `
        @keyframes sparkFade {
            0% { opacity: 1; transform: translate(-50%, -50%) scale(1); }
            100% { opacity: 0; transform: translate(-50%, -100%) scale(0.3); }
        }
    `;
    document.head.appendChild(customStyleNode);
});
