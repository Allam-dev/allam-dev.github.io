/* ─────────────────────────────────────────────────────────────────────────────
   REALISTIC 3D SPACE EXPLORATION GAME ENGINE (space-game.js)
   Powered by Three.js (WebGL) - Abdulrahman Allam
   ───────────────────────────────────────────────────────────────────────────── */

let gameLoopId = null;
let spaceGameInitialized = false;

window.startSpaceGame = function() {
    const container = document.getElementById('game-mode-container');
    if (!container) return;

    if (!spaceGameInitialized) {
        initSpaceGameEngine();
        spaceGameInitialized = true;
    } else if (window.resumeSpaceGameLoop) {
        window.resumeSpaceGameLoop();
    }
};

window.stopSpaceGame = function() {
    if (window.pauseSpaceGameLoop) {
        window.pauseSpaceGameLoop();
    }
};

function initSpaceGameEngine() {
    // 1. Core Flight & Game State
    const state = {
        ship: {
            position: new THREE.Vector3(0, 0, 0),
            velocity: new THREE.Vector3(0, 0, 0),
            rotation: new THREE.Euler(0, 0, 0, 'YXZ'),
            pitch: 0,
            yaw: 0,
            roll: 0,
            speed: 0,
            maxSpeed: 3.8,
            boostMultiplier: 2.2,
            acceleration: 0.1,
            friction: 0.95,
            isBoosting: false,
            movingForward: false,
            movingBackward: false,
            turningLeft: false,
            turningRight: false,
            elevatingUp: false,
            elevatingDown: false
        },
        cameraMode: 'chase',
        nearestStation: null,
        dockedStation: null,
        isWarping: false,
        warpTargetPos: null,
        keys: {}
    };

    // 2. Orbital Planets Configuration (Nord Palette System)
    const stationsData = [
        {
            id: 'command',
            name: 'COMMAND HUB',
            type: 'Bio & Metrics',
            planetType: 'earth',
            pos: new THREE.Vector3(0, 0, -280),
            color: 0x88c0d0, // Nord8 Frost Ice Blue
            modalId: 'modal-station-command'
        },
        {
            id: 'skills',
            name: 'TECH MATRIX NEBULA',
            type: 'Skills & Tech',
            planetType: 'jupiter',
            pos: new THREE.Vector3(400, 50, -120),
            color: 0xebcb8b, // Nord13 Nord Gold
            modalId: 'modal-station-skills'
        },
        {
            id: 'hangar',
            name: 'PRODUCTION APP HANGAR',
            type: '7 Featured Projects',
            planetType: 'mars',
            pos: new THREE.Vector3(260, -40, 360),
            color: 0xd08770, // Nord12 Nord Orange
            modalId: 'modal-station-hangar'
        },
        {
            id: 'timeline',
            name: 'EXPERIENCE ORBIT',
            type: 'Career Timeline',
            planetType: 'saturn',
            pos: new THREE.Vector3(-320, 60, 320),
            color: 0x8fbcbb, // Nord7 Nord Teal
            modalId: 'modal-station-timeline'
        },
        {
            id: 'signal',
            name: 'DEEP SPACE SIGNAL',
            type: 'Contact & Resume',
            planetType: 'neptune',
            pos: new THREE.Vector3(0, 120, 500),
            color: 0x5e81ac, // Nord10 Arctic Blue
            modalId: 'modal-station-signal'
        }
    ];

    // 3. Three.js Scene Setup
    const canvas = document.getElementById('webgl-canvas');
    if (!canvas) return;

    const scene = new THREE.Scene();
    scene.background = new THREE.Color(0x1e222a); // Nord Polar Night
    scene.fog = new THREE.FogExp2(0x1e222a, 0.0008);

    const camera = new THREE.PerspectiveCamera(58, window.innerWidth / window.innerHeight, 0.1, 4000);
    const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, powerPreference: "high-performance" });
    renderer.setSize(window.innerWidth, window.innerHeight);
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.25;

    // 4. Lighting
    const ambientLight = new THREE.AmbientLight(0x2e3440, 1.6);
    scene.add(ambientLight);

    const sunLight = new THREE.DirectionalLight(0xeceff4, 3.6);
    sunLight.position.set(700, 1000, 400);
    scene.add(sunLight);

    const fillLight = new THREE.DirectionalLight(0x5e81ac, 1.2);
    fillLight.position.set(-500, -300, -500);
    scene.add(fillLight);

    // 5. Environment & Player Ship
    createRealisticStarfield(scene);
    createRealisticAsteroids(scene);
    const shipGroup = createF14TomcatModel();
    scene.add(shipGroup);

    // 6. Orbital Planets
    const stationMeshes = [];
    stationsData.forEach(st => {
        const mesh = createStationPlanetModel(st);
        mesh.position.copy(st.pos);
        scene.add(mesh);
        st.mesh = mesh;
        stationMeshes.push(st);
    });

    // 7. Controls & Interactions
    init6AxisControls(state, shipGroup, stationsData);
    initVirtualJoystick(state);
    initGameUIControls(state, stationsData);

    let isPaused = false;
    let clock = new THREE.Clock();

    window.pauseSpaceGameLoop = function() {
        isPaused = true;
        if (gameLoopId) cancelAnimationFrame(gameLoopId);
    };

    window.resumeSpaceGameLoop = function() {
        if (isPaused) {
            isPaused = false;
            clock.start();
            animate();
        }
    };

    function animate() {
        if (isPaused) return;
        gameLoopId = requestAnimationFrame(animate);

        // Animate Stations
        stationMeshes.forEach(st => {
            if (st.mesh) {
                const planetBody = st.mesh.getObjectByName('planetBody');
                if (planetBody) planetBody.rotation.y += 0.003;

                const ring = st.mesh.getObjectByName('orbitRing');
                if (ring) ring.rotation.z += 0.005;
            }
        });

        // Movement Update
        if (!state.dockedStation) {
            if (state.isWarping && state.warpTargetPos) {
                handleWarpFlight(state, shipGroup, stationsData);
            } else {
                handleStabilized6AxisFlight(state, shipGroup, stationsData);
            }
        }

        updateCameraPosition(camera, shipGroup, state);
        updateHUDAndRadar(state, shipGroup, stationsData);
        renderer.render(scene, camera);
    }

    animate();

    window.addEventListener('resize', () => {
        camera.aspect = window.innerWidth / window.innerHeight;
        camera.fov = window.innerWidth < window.innerHeight ? 68 : 58;
        camera.updateProjectionMatrix();
        renderer.setSize(window.innerWidth, window.innerHeight);
    });
}

function createRealisticStarfield(scene) {
    const starCount = 4000;
    const geometry = new THREE.BufferGeometry();
    const positions = new Float32Array(starCount * 3);
    const colors = new Float32Array(starCount * 3);

    for (let i = 0; i < starCount; i++) {
        positions[i * 3] = (Math.random() - 0.5) * 3200;
        positions[i * 3 + 1] = (Math.random() - 0.5) * 3200;
        positions[i * 3 + 2] = (Math.random() - 0.5) * 3200;

        const rand = Math.random();
        if (rand > 0.85) {
            colors[i * 3] = 0.53; colors[i * 3 + 1] = 0.75; colors[i * 3 + 2] = 0.81; // Nord Cyan
        } else if (rand > 0.6) {
            colors[i * 3] = 0.92; colors[i * 3 + 1] = 0.8; colors[i * 3 + 2] = 0.54;  // Nord Gold
        } else {
            colors[i * 3] = 0.92; colors[i * 3 + 1] = 0.93; colors[i * 3 + 2] = 0.95; // Nord Snow
        }
    }

    geometry.setAttribute('position', new THREE.BufferAttribute(positions, 3));
    geometry.setAttribute('color', new THREE.BufferAttribute(colors, 3));

    const material = new THREE.PointsMaterial({
        size: 1.8,
        vertexColors: true,
        transparent: true,
        opacity: 0.9
    });

    scene.add(new THREE.Points(geometry, material));
}

function createRealisticAsteroids(scene) {
    const asteroidGroup = new THREE.Group();
    const count = 10;
    const rockGeo = new THREE.DodecahedronGeometry(8, 1);
    const rockMat = new THREE.MeshStandardMaterial({ color: 0x3b4252, roughness: 0.85, metalness: 0.2 });

    for (let i = 0; i < count; i++) {
        const rock = new THREE.Mesh(rockGeo, rockMat);
        rock.position.set(
            (Math.random() - 0.5) * 2400,
            (Math.random() - 0.5) * 800 + 100,
            (Math.random() - 0.5) * 2400
        );
        if (rock.position.length() < 250) {
            rock.position.setLength(350 + Math.random() * 400);
        }
        const scale = 0.8 + Math.random() * 2.5;
        rock.scale.set(scale, scale * (0.8 + Math.random() * 0.4), scale);
        rock.rotation.set(Math.random() * Math.PI, Math.random() * Math.PI, 0);
        asteroidGroup.add(rock);
    }
    scene.add(asteroidGroup);
}

function createF14TomcatModel() {
    const group = new THREE.Group();

    const navyFuselageMat = new THREE.MeshStandardMaterial({ color: 0x434c5e, metalness: 0.6, roughness: 0.35 });
    const darkTrimMat = new THREE.MeshStandardMaterial({ color: 0x2e3440, metalness: 0.8, roughness: 0.25 });
    const canopyGlassMat = new THREE.MeshStandardMaterial({ color: 0x88c0d0, metalness: 0.9, roughness: 0.1, transparent: true, opacity: 0.65 });
    const engineNozzleMat = new THREE.MeshStandardMaterial({ color: 0x2e3440, metalness: 0.95, roughness: 0.2 });
    const afterburnerFlameMat = new THREE.MeshBasicMaterial({ color: 0x81a1c1 });

    const noseGeo = new THREE.ConeGeometry(0.8, 4.0, 16);
    noseGeo.rotateX(-Math.PI / 2);
    const nose = new THREE.Mesh(noseGeo, darkTrimMat);
    nose.position.set(0, 0, -4.2);
    group.add(nose);

    const fuselageGeo = new THREE.BoxGeometry(1.9, 1.1, 7.5);
    const fuselage = new THREE.Mesh(fuselageGeo, navyFuselageMat);
    fuselage.position.set(0, 0, -0.5);
    group.add(fuselage);

    const canopyGeo = new THREE.CylinderGeometry(0.35, 0.65, 3.4, 16);
    canopyGeo.rotateX(Math.PI / 2);
    canopyGeo.scale(1.0, 0.65, 1.0);
    const canopy = new THREE.Mesh(canopyGeo, canopyGlassMat);
    canopy.position.set(0, 0.55, -1.8);
    group.add(canopy);

    const wingShape = new THREE.Shape();
    wingShape.moveTo(0, 0);
    wingShape.lineTo(6.8, 2.6);
    wingShape.lineTo(6.8, 1.2);
    wingShape.lineTo(0, -3.2);

    const wingGeo = new THREE.ExtrudeGeometry(wingShape, { depth: 0.15, bevelEnabled: true, bevelSegments: 2, steps: 1, bevelSize: 0.04, bevelThickness: 0.04 });
    wingGeo.rotateX(Math.PI / 2);

    const leftWing = new THREE.Mesh(wingGeo, navyFuselageMat);
    leftWing.position.set(0.8, 0, 1.2);
    group.add(leftWing);

    const rightWing = new THREE.Mesh(wingGeo, navyFuselageMat);
    rightWing.scale.set(-1, 1, 1);
    rightWing.position.set(-0.8, 0, 1.2);
    group.add(rightWing);

    group.scale.set(1.4, 1.4, 1.4);
    return group;
}

function createStationPlanetModel(stData) {
    const planetGroup = new THREE.Group();
    const canvasTex = generatePlanetCanvasTexture(stData.planetType);
    const planetTexture = new THREE.CanvasTexture(canvasTex);

    const planetGeo = new THREE.SphereGeometry(22, 48, 48);
    const planetMat = new THREE.MeshStandardMaterial({
        map: planetTexture,
        roughness: 0.55,
        metalness: 0.15,
        emissive: stData.color,
        emissiveIntensity: 0.08
    });

    const planetMesh = new THREE.Mesh(planetGeo, planetMat);
    planetMesh.name = 'planetBody';
    planetGroup.add(planetMesh);

    const ringGeo = new THREE.TorusGeometry(36, 1.2, 16, 64);
    const ringMat = new THREE.MeshStandardMaterial({ color: stData.color, roughness: 0.3, metalness: 0.6, transparent: true, opacity: 0.75 });
    const ringMesh = new THREE.Mesh(ringGeo, ringMat);
    ringMesh.rotation.x = Math.PI / 3;
    ringMesh.name = 'orbitRing';
    planetGroup.add(ringMesh);

    return planetGroup;
}

function generatePlanetCanvasTexture(type) {
    const canvas = document.createElement('canvas');
    canvas.width = 512;
    canvas.height = 256;
    const ctx = canvas.getContext('2d');

    if (type === 'earth') {
        ctx.fillStyle = '#5e81ac';
        ctx.fillRect(0, 0, canvas.width, canvas.height);
        ctx.fillStyle = '#a3be8c';
        for (let i = 0; i < 25; i++) {
            ctx.beginPath();
            ctx.ellipse(Math.random() * canvas.width, Math.random() * canvas.height, 40 + Math.random() * 80, 30 + Math.random() * 60, Math.random() * Math.PI, 0, Math.PI * 2);
            ctx.fill();
        }
    } else if (type === 'jupiter') {
        const bands = ['#ebcb8b', '#d08770', '#8fbcbb', '#e5e9f0', '#81a1c1'];
        const bandH = canvas.height / bands.length;
        for (let i = 0; i < bands.length; i++) {
            ctx.fillStyle = bands[i];
            ctx.fillRect(0, i * bandH, canvas.width, bandH + 2);
        }
    } else {
        ctx.fillStyle = '#88c0d0';
        ctx.fillRect(0, 0, canvas.width, canvas.height);
    }
    return canvas;
}

function handleStabilized6AxisFlight(state, shipGroup, stationsData) {
    const s = state.ship;
    let currentMax = s.maxSpeed * (s.isBoosting ? s.boostMultiplier : 1.0);

    if (s.movingForward) s.speed = Math.min(s.speed + s.acceleration, currentMax);
    else if (s.movingBackward) s.speed = Math.max(s.speed - s.acceleration * 1.5, -s.maxSpeed * 0.5);
    else s.speed *= s.friction;

    if (s.turningLeft) { s.yaw += 0.035; s.roll = Math.min(s.roll + 0.04, 0.35); }
    else if (s.turningRight) { s.yaw -= 0.035; s.roll = Math.max(s.roll - 0.04, -0.35); }
    else { s.roll += (0 - s.roll) * 0.1; }

    s.rotation.set(s.pitch, s.yaw, s.roll, 'YXZ');
    const forwardDir = new THREE.Vector3(0, 0, -1).applyEuler(s.rotation);
    s.velocity.copy(forwardDir).multiplyScalar(s.speed);
    s.position.add(s.velocity);

    shipGroup.position.copy(s.position);
    shipGroup.rotation.copy(s.rotation);
}

function handleWarpFlight(state, shipGroup) {
    const s = state.ship;
    const target = state.warpTargetPos;
    if (!target) return;

    const dist = s.position.distanceTo(target);
    if (dist < 15) { state.isWarping = false; s.speed = 0; return; }

    const dir = new THREE.Vector3().subVectors(target, s.position).normalize();
    s.position.addScaledVector(dir, Math.min(dist * 0.08, 12));
    shipGroup.position.copy(s.position);
}

function updateCameraPosition(camera, shipGroup, state) {
    const shipPos = shipGroup.position;
    const offset = new THREE.Vector3(0, 7, 24).applyEuler(shipGroup.rotation);
    camera.position.lerp(new THREE.Vector3().addVectors(shipPos, offset), 0.1);
    camera.lookAt(new THREE.Vector3().addVectors(shipPos, new THREE.Vector3(0, 1, -10).applyEuler(shipGroup.rotation)));
}

function updateHUDAndRadar(state, shipGroup, stationsData) {
    const speedEl = document.getElementById('hud-speed');
    const speedFill = document.getElementById('speed-bar-fill');
    const targetNameEl = document.getElementById('hud-target-name');
    const dockingPrompt = document.getElementById('docking-prompt');

    if (speedEl) speedEl.innerHTML = `${Math.round(state.ship.speed * 160)} <small>KM/S</small>`;
    if (speedFill) speedFill.style.width = `${Math.min((state.ship.speed / (state.ship.maxSpeed * state.ship.boostMultiplier)) * 100, 100)}%`;

    let closestSt = null;
    let minDistance = Infinity;
    stationsData.forEach(st => {
        const dist = shipGroup.position.distanceTo(st.pos);
        if (dist < minDistance) { minDistance = dist; closestSt = st; }
    });

    state.nearestStation = (minDistance < 150) ? closestSt : null;
    if (targetNameEl && closestSt) targetNameEl.textContent = closestSt.name;

    if (state.nearestStation && !state.dockedStation) {
        if (dockingPrompt) dockingPrompt.classList.add('active');
    } else {
        if (dockingPrompt) dockingPrompt.classList.remove('active');
    }
}

function init6AxisControls(state) {
    const s = state.ship;
    window.addEventListener('keydown', (e) => {
        const k = e.key.toLowerCase();
        if (k === 'w' || e.key === 'ArrowUp') s.movingForward = true;
        if (k === 's' || e.key === 'ArrowDown') s.movingBackward = true;
        if (k === 'a' || e.key === 'ArrowLeft') s.turningLeft = true;
        if (k === 'd' || e.key === 'ArrowRight') s.turningRight = true;
        if (e.key === 'Shift') s.isBoosting = true;
    });

    window.addEventListener('keyup', (e) => {
        const k = e.key.toLowerCase();
        if (k === 'w' || e.key === 'ArrowUp') s.movingForward = false;
        if (k === 's' || e.key === 'ArrowDown') s.movingBackward = false;
        if (k === 'a' || e.key === 'ArrowLeft') s.turningLeft = false;
        if (k === 'd' || e.key === 'ArrowRight') s.turningRight = false;
        if (e.key === 'Shift') s.isBoosting = false;
    });
}

function initVirtualJoystick(state) {
    const joystickBase = document.getElementById('joystick-base');
    const joystickBall = document.getElementById('joystick-ball');
    if (!joystickBase || !joystickBall) return;
}

function initGameUIControls(state, stationsData) {
    const allWarpBtns = document.querySelectorAll('.warp-btn');
    allWarpBtns.forEach(btn => {
        btn.addEventListener('click', () => {
            const stationId = btn.getAttribute('data-station');
            const targetSt = stationsData.find(s => s.id === stationId);
            if (targetSt) {
                const offsetPos = new THREE.Vector3().copy(targetSt.pos).add(new THREE.Vector3(0, 15, 75));
                state.ship.position.copy(offsetPos);
                dockAtStation(targetSt, state);
            }
        });
    });

    const btnDock = document.getElementById('btn-dock-trigger');
    if (btnDock) {
        btnDock.addEventListener('click', () => {
            if (state.nearestStation) dockAtStation(state.nearestStation, state);
        });
    }

    const btnModalClose = document.getElementById('station-modal-close');
    if (btnModalClose) {
        btnModalClose.addEventListener('click', () => undockStation(state));
    }
}

function dockAtStation(station, state) {
    state.dockedStation = station;
    const overlay = document.getElementById('station-modal-overlay');
    const contents = document.querySelectorAll('.station-modal-content');
    contents.forEach(c => c.classList.remove('active'));

    const targetModal = document.getElementById(station.modalId);
    if (targetModal) {
        targetModal.classList.add('active');
        if (overlay) overlay.classList.add('active');
    }
}

function undockStation(state) {
    state.dockedStation = null;
    const overlay = document.getElementById('station-modal-overlay');
    if (overlay) overlay.classList.remove('active');
}
