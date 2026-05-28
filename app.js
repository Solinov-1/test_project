/* 
   AETHER MOTORS // STYLE LAB
   Premium Interactive Dashboard Logic
*/

document.addEventListener('DOMContentLoaded', () => {
    // Style configurations registry referencing Base64 IMAGE_ASSETS payload
    const stylesRegistry = {
        vector: {
            name: "SYSTEM INITIALIZED // FLAT VECTOR",
            src: IMAGE_ASSETS.vector,
            scenery: "studio",
            allowPixelation: true,
            bgTolerance: 20,
            specs: { hp: 150, unitHP: "HP", speed: 180, battery: 50, unitBattery: "KWH", drag: 0.32, pctHP: 30, pctSpeed: 35, pctBattery: 45, pctDrag: 60 }
        },
        realistic: {
            name: "NEURAL MATRIX RENDER // REALISTIC 3D",
            src: IMAGE_ASSETS.realistic,
            scenery: "studio",
            allowPixelation: true,
            bgTolerance: 45,
            specs: { hp: 240, unitHP: "HP", speed: 230, battery: 75, unitBattery: "KWH", drag: 0.28, pctHP: 48, pctSpeed: 52, pctBattery: 65, pctDrag: 75 }
        },
        pixel: {
            name: "RETRO GRID BUFFER // 16-BIT PIXEL",
            src: IMAGE_ASSETS.pixel,
            scenery: "cyber",
            allowPixelation: true,
            bgTolerance: 25,
            specs: { hp: 999, unitHP: "XP", speed: 999, battery: 8, unitBattery: "BIT", drag: 0.99, pctHP: 100, pctSpeed: 100, pctBattery: 80, pctDrag: 20 }
        },
        anime: {
            name: "MANGA KANVAS BUFFER // CEL ANIME",
            src: IMAGE_ASSETS.anime,
            scenery: "anime",
            allowPixelation: true,
            bgTolerance: 50,
            specs: { hp: 500, unitHP: "HP", speed: 320, battery: 100, unitBattery: "% CEL", drag: 0.25, pctHP: 75, pctSpeed: 70, pctBattery: 90, pctDrag: 85 }
        },
        cyberpunk: {
            name: "NEON DECK PROTOCOL // CYBER STREET",
            src: IMAGE_ASSETS.cyberpunk,
            scenery: "cyber",
            allowPixelation: false,
            bgTolerance: 65,
            specs: { hp: 850, unitHP: "HP", speed: 450, battery: 999, unitBattery: "FUSION", drag: 0.20, pctHP: 95, pctSpeed: 95, pctBattery: 100, pctDrag: 95 }
        },
        sketch: {
            name: "VECTOR BLUEPRINT // CONCEPT DRAFT",
            src: IMAGE_ASSETS.sketch,
            scenery: "sketch",
            allowPixelation: false,
            bgTolerance: 35,
            specs: { hp: "CONCEPT", unitHP: "", speed: "STAGE I", battery: "N/A", unitBattery: "", drag: 0.30, pctHP: 15, pctSpeed: 15, pctBattery: 10, pctDrag: 65 }
        },
        custom: {
            name: "CUSTOM COMPONENT // USER UPLOAD",
            src: "",
            scenery: "studio",
            allowPixelation: true,
            bgTolerance: 30,
            specs: { hp: "USER", unitHP: "DATA", speed: "LINK", battery: "ONLINE", unitBattery: "", drag: 0.25, pctHP: 50, pctSpeed: 50, pctBattery: 50, pctDrag: 50 }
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
    const btnDownload = document.getElementById('btnDownload');
    const styleCardCustom = document.getElementById('styleCardCustom');
    const fileUpload = document.getElementById('fileUpload');
    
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
    let transparentImagesCache = {}; // Cache containing transparent image elements

    // Magic Wand O(1) Queue Pointer BFS Flood-Fill Background Removal
    function removeBackgroundFloodFill(imgData, tolerance = 30) {
        const data = imgData.data;
        const width = imgData.width;
        const height = imgData.height;
        const visited = new Uint8Array(width * height);
        
        // Fast flat O(1) memory queue pointer
        const queue = new Int32Array(width * height);
        let head = 0;
        let tail = 0;
        
        const corners = [
            {x: 0, y: 0},
            {x: width - 1, y: 0},
            {x: 0, y: height - 1},
            {x: width - 1, y: height - 1}
        ];
        
        // Read color seeds from corners
        const seedColors = corners.map(c => {
            const idx = (c.y * width + c.x) * 4;
            return {r: data[idx], g: data[idx+1], b: data[idx+2]};
        });
        
        // Queue seed elements
        corners.forEach(c => {
            const idx = c.y * width + c.x;
            queue[tail++] = idx;
            visited[idx] = 1;
        });
        
        // Color difference algorithm
        function colorDiff(r1, g1, b1, r2, g2, b2) {
            return Math.sqrt((r1 - r2)**2 + (g1 - g2)**2 + (b1 - b2)**2);
        }
        
        while (head < tail) {
            const curr = queue[head++];
            const currX = curr % width;
            const currY = Math.floor(curr / width);
            const currIdx = curr * 4;
            
            // Turn background pixel fully transparent
            data[currIdx + 3] = 0;
            
            // Check 4-way neighbors
            const neighborsX = [currX + 1, currX - 1, currX, currX];
            const neighborsY = [currY, currY, currY + 1, currY - 1];
            
            for (let i = 0; i < 4; i++) {
                const nx = neighborsX[i];
                const ny = neighborsY[i];
                
                if (nx >= 0 && nx < width && ny >= 0 && ny < height) {
                    const nIdx = ny * width + nx;
                    if (visited[nIdx] === 0) {
                        const nDataIdx = nIdx * 4;
                        const nr = data[nDataIdx];
                        const ng = data[nDataIdx+1];
                        const nb = data[nDataIdx+2];
                        
                        let isBg = false;
                        for (let j = 0; j < seedColors.length; j++) {
                            const seed = seedColors[j];
                            if (colorDiff(nr, ng, nb, seed.r, seed.g, seed.b) < tolerance) {
                                isBg = true;
                                break;
                            }
                        }
                        
                        if (isBg) {
                            visited[nIdx] = 1;
                            queue[tail++] = nIdx;
                        }
                    }
                }
            }
        }
    }

    // Process image transparency asynchronously & cache results
    function processImageTransparency(styleKey, callback) {
        if (transparentImagesCache[styleKey]) {
            callback(transparentImagesCache[styleKey]);
            return;
        }

        const img = loadedImagesCache[styleKey];
        if (!img) {
            callback(null);
            return;
        }

        const canvas = document.createElement('canvas');
        const ctx = canvas.getContext('2d');
        canvas.width = img.naturalWidth;
        canvas.height = img.naturalHeight;

        ctx.drawImage(img, 0, 0);

        const imgData = ctx.getImageData(0, 0, canvas.width, canvas.height);
        const tolerance = stylesRegistry[styleKey].bgTolerance || 30;
        
        removeBackgroundFloodFill(imgData, tolerance);
        
        ctx.putImageData(imgData, 0, 0);
        
        const transparentImg = new Image();
        transparentImg.src = canvas.toDataURL("image/png");
        transparentImg.onload = () => {
            transparentImagesCache[styleKey] = transparentImg;
            callback(transparentImg);
        };
    }

    // Preload image assets into cache & calculate transparency in background
    function preloadAssets() {
        Object.keys(stylesRegistry).forEach(key => {
            const img = new Image();
            img.src = stylesRegistry[key].src;
            img.onload = () => {
                loadedImagesCache[key] = img;
                // Pre-process transparency so that click events are 100% instant
                processImageTransparency(key, () => {});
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
            // Audio context blocked, ignore gracefully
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

        // Use the transparent image from cache
        const img = transparentImagesCache[currentStyle];
        if (!img) return; // Wait if transparent asset not processed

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
    function switchStyle(styleKey, force = false) {
        if (styleKey === currentStyle && !force) return;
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
            const proceed = () => {
                // Ensure transparent image has finished compiling
                processImageTransparency(styleKey, (transparentImg) => {
                    viewportLoader.classList.remove('active');
                    activeStyleName.textContent = config.name;

                    // Set transparent image payload
                    carImage.src = transparentImg ? transparentImg.src : config.src;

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
                });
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
            if (style === 'custom') return; // Handled separately by file upload click!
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

    // Download transparent styled/edited image bake-in algorithm
    function downloadEditedImage() {
        playBeep(900, 0.08, 'triangle');
        
        // Grab transparent isolated car image from cache
        const img = transparentImagesCache[currentStyle];
        if (!img) return;

        const exportCanvas = document.createElement('canvas');
        const ctx = exportCanvas.getContext('2d');

        const pixelSize = parseInt(pixelRange.value);
        const styleConfig = stylesRegistry[currentStyle];
        const isPixelated = styleConfig.allowPixelation && pixelSize > 1;

        const contrastVal = eqContrast.value;
        const satVal = eqSat.value;
        const brightVal = eqBright.value;
        const hueVal = eqHue.value;

        // Use natural image dimensions for max export resolution
        const width = img.naturalWidth;
        const height = img.naturalHeight;

        exportCanvas.width = width;
        exportCanvas.height = height;

        // Apply filters
        ctx.filter = `contrast(${contrastVal}%) saturate(${satVal}%) brightness(${brightVal}%) hue-rotate(${hueVal}deg)`;

        if (isPixelated) {
            const scale = 1 / pixelSize;
            const scaledW = width * scale;
            const scaledH = height * scale;

            // Draw filtered transparent image scaled-down
            const tempCanvas = document.createElement('canvas');
            tempCanvas.width = scaledW;
            tempCanvas.height = scaledH;
            const tempCtx = tempCanvas.getContext('2d');
            tempCtx.filter = ctx.filter;
            tempCtx.drawImage(img, 0, 0, scaledW, scaledH);

            // Draw crisp scaled-up image to main transparent export canvas
            ctx.filter = 'none';
            ctx.imageSmoothingEnabled = false;
            ctx.drawImage(tempCanvas, 0, 0, scaledW, scaledH, 0, 0, width, height);
        } else {
            // Draw regular filtered transparent car image
            ctx.drawImage(img, 0, 0, width, height);
        }

        // Trigger secure browser data URL anchor download (will succeed 100% since Base64 does not taint canvas!)
        try {
            const dataURL = exportCanvas.toDataURL("image/png");
            const link = document.createElement('a');
            link.download = `aether_${currentStyle}_transparent.png`;
            link.href = dataURL;
            document.body.appendChild(link);
            link.click();
            document.body.removeChild(link);
            playBeep(1100, 0.25, 'sine');
        } catch (e) {
            // Secure fallback
            console.warn("Canvas export fallback trigger...", e);
            const link = document.createElement('a');
            link.download = `aether_${currentStyle}_source.png`;
            link.href = img.src;
            document.body.appendChild(link);
            link.click();
            document.body.removeChild(link);
            playBeep(1100, 0.25, 'sine');
        }
    }

    // Bind download click event
    if (btnDownload) {
        btnDownload.addEventListener('click', () => {
            downloadEditedImage();
        });
    }

    // Bind Custom User Image Upload listeners
    if (styleCardCustom) {
        styleCardCustom.addEventListener('click', (e) => {
            // Prevent double-clicking input trigger
            if (e.target !== fileUpload) {
                fileUpload.click();
            }
        });
    }

    if (fileUpload) {
        fileUpload.addEventListener('change', (e) => {
            const file = e.target.files[0];
            if (!file) return;

            playBeep(700, 0.05, 'sine');
            
            const reader = new FileReader();
            reader.onload = (event) => {
                const dataURL = event.target.result;
                
                // 1. Update source configuration
                stylesRegistry.custom.src = dataURL;

                // 2. Clear pre-processed caches to force recalculation on new upload
                transparentImagesCache['custom'] = null;

                // 3. Preload into memory cache
                const img = new Image();
                img.src = dataURL;
                img.onload = () => {
                    loadedImagesCache['custom'] = img;
                    
                    // Replace upload card icon with a high-fidelity preview thumbnail!
                    const preview = styleCardCustom.querySelector('.style-preview');
                    if (preview) {
                        preview.innerHTML = `<img src="${dataURL}" alt="Custom User Uploaded Image Preview">`;
                        preview.classList.remove('upload-icon-bg');
                    }

                    // 4. Smoothly restyle matrices to display user's own transparent asset!
                    switchStyle('custom', true);
                };
            };
            reader.readAsDataURL(file);
        });
    }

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
