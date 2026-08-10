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
            maxSpeed: 4.2,
            boostMultiplier: 2.5,
            acceleration: 0.12,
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
        warpTargetStation: null,
        warpTargetPos: null,
        keys: {}
    };

    // 2. Orbital Planets Configuration (5 Portfolio Sections Only)
    const stationsData = [
        {
            id: 'command',
            name: 'COMMAND HUB',
            subtitle: 'Bio & Engineering Metrics',
            planetType: 'earth',
            pos: new THREE.Vector3(0, 0, -320),
            color: 0x88c0d0, // Nord8 Frost Ice Blue
            modalId: 'modal-station-command'
        },
        {
            id: 'skills',
            name: 'TECH MATRIX NEBULA',
            subtitle: 'Skills & Architecture Matrix',
            planetType: 'jupiter',
            pos: new THREE.Vector3(450, 60, -140),
            color: 0xebcb8b, // Nord13 Nord Gold
            modalId: 'modal-station-skills'
        },
        {
            id: 'hangar',
            name: 'PRODUCTION APP HANGAR',
            subtitle: '7 Production iOS & Android Apps',
            planetType: 'mars',
            pos: new THREE.Vector3(300, -50, 420),
            color: 0xd08770, // Nord12 Nord Orange
            modalId: 'modal-station-hangar'
        },
        {
            id: 'timeline',
            name: 'EXPERIENCE ORBIT',
            subtitle: 'Career Milestones & Awards',
            planetType: 'saturn',
            pos: new THREE.Vector3(-380, 70, 360),
            color: 0x8fbcbb, // Nord7 Nord Teal
            modalId: 'modal-station-timeline'
        },
        {
            id: 'signal',
            name: 'DEEP SPACE SIGNAL',
            subtitle: 'Contact & PDF Resume',
            planetType: 'neptune',
            pos: new THREE.Vector3(0, 140, 580),
            color: 0x5e81ac, // Nord10 Arctic Blue
            modalId: 'modal-station-signal'
        }
    ];

    // 3. Three.js Scene Setup
    const canvas = document.getElementById('webgl-canvas');
    if (!canvas) return;

    const scene = new THREE.Scene();
    scene.background = new THREE.Color(0x0d1117); // Deep Nord Space
    scene.fog = new THREE.FogExp2(0x0d1117, 0.0006);

    const camera = new THREE.PerspectiveCamera(58, window.innerWidth / window.innerHeight, 0.1, 4000);
    const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, powerPreference: "high-performance" });
    renderer.setSize(window.innerWidth, window.innerHeight);
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.3;

    // 4. Lighting
    const ambientLight = new THREE.AmbientLight(0x2e3440, 1.8);
    scene.add(ambientLight);

    const sunLight = new THREE.DirectionalLight(0xeceff4, 3.8);
    sunLight.position.set(700, 1000, 400);
    scene.add(sunLight);

    const fillLight = new THREE.DirectionalLight(0x5e81ac, 1.4);
    fillLight.position.set(-500, -300, -500);
    scene.add(fillLight);

    // 5. Environment & Player F-14 Tomcat Fighter Jet
    createRealisticStarfield(scene);
    const shipGroup = createF14TomcatModel();
    scene.add(shipGroup);

    // 6. Orbital Planets (5 Sections)
    const stationMeshes = [];
    stationsData.forEach(st => {
        const mesh = createStationPlanetModel(st);
        mesh.position.copy(st.pos);
        mesh.userData = { stationId: st.id, stationData: st };
        scene.add(mesh);
        st.mesh = mesh;
        stationMeshes.push(st);
    });

    // Create 3D Waypoint Overlay Tags
    init3DWaypointOverlay(stationsData, state, scene, camera);

    // Raycaster for Direct Planet Click
    initPlanetClickRaycaster(canvas, camera, scene, stationsData, state);

    // 7. Controls & Interactions
    init6AxisControls(state, shipGroup, stationsData);
    initVirtualJoystick(state);
    initGameUIControls(state, stationsData, shipGroup);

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

        // Animate Planet Bodies & Orbit Rings
        stationMeshes.forEach(st => {
            if (st.mesh) {
                const planetBody = st.mesh.getObjectByName('planetBody');
                if (planetBody) planetBody.rotation.y += 0.003;

                const ring = st.mesh.getObjectByName('orbitRing');
                if (ring) ring.rotation.z += 0.005;
            }
        });

        // Movement & Autopilot Flight Update
        if (!state.dockedStation) {
            if (state.isWarping && state.warpTargetPos) {
                handleWarpFlight(state, shipGroup, stationsData);
            } else {
                handleStabilized6AxisFlight(state, shipGroup);
            }

            // ── Planet Collision Boundary ──
            // Prevent jet from visually overlapping planet meshes.
            // Planet sphere radius is 24 units × 1.3 scale ≈ 31. Add 20 buffer = 52.
            stationsData.forEach(st => {
                const dist = state.ship.position.distanceTo(st.pos);
                const boundary = 52; // world units – safe stop distance
                if (dist < boundary && dist > 0.01) {
                    const pushDir = new THREE.Vector3()
                        .subVectors(state.ship.position, st.pos)
                        .normalize();
                    state.ship.position.copy(st.pos).addScaledVector(pushDir, boundary);
                    shipGroup.position.copy(state.ship.position);
                    // Bleed off speed on impact
                    state.ship.speed *= 0.1;
                    state.ship.velocity.set(0, 0, 0);
                }
            });
        }

        updateCameraPosition(camera, shipGroup, state);
        updateHUDAndRadar(state, shipGroup, stationsData);
        update3DWaypointPositions(camera, stationsData, shipGroup);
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
    const starCount = 4500;
    const geometry = new THREE.BufferGeometry();
    const positions = new Float32Array(starCount * 3);
    const colors = new Float32Array(starCount * 3);

    for (let i = 0; i < starCount; i++) {
        positions[i * 3] = (Math.random() - 0.5) * 3600;
        positions[i * 3 + 1] = (Math.random() - 0.5) * 3600;
        positions[i * 3 + 2] = (Math.random() - 0.5) * 3600;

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
        size: 1.9,
        vertexColors: true,
        transparent: true,
        opacity: 0.95
    });

    scene.add(new THREE.Points(geometry, material));
}

function createF14TomcatModel() {
    const group = new THREE.Group();

    // Metallic F-14 Tomcat Nord Palette Materials
    const navyFuselageMat = new THREE.MeshStandardMaterial({
        color: 0x434c5e, // Nord Polar Night Navy
        metalness: 0.75,
        roughness: 0.3
    });
    const darkTrimMat = new THREE.MeshStandardMaterial({
        color: 0x2e3440,
        metalness: 0.85,
        roughness: 0.2
    });
    const canopyGlassMat = new THREE.MeshStandardMaterial({
        color: 0x88c0d0,
        metalness: 0.95,
        roughness: 0.05,
        transparent: true,
        opacity: 0.75
    });
    const engineNozzleMat = new THREE.MeshStandardMaterial({
        color: 0x1a1d24,
        metalness: 0.95,
        roughness: 0.15
    });
    const afterburnerFlameMat = new THREE.MeshBasicMaterial({
        color: 0x88c0d0
    });
    const afterburnerCoreMat = new THREE.MeshBasicMaterial({
        color: 0xd08770
    });

    // 1. Radome Needle Nose Cone
    const noseGeo = new THREE.ConeGeometry(0.7, 5.0, 16);
    noseGeo.rotateX(-Math.PI / 2);
    const nose = new THREE.Mesh(noseGeo, darkTrimMat);
    nose.position.set(0, 0, -4.8);
    group.add(nose);

    // 2. Main Central Fuselage
    const fuselageGeo = new THREE.BoxGeometry(1.8, 1.0, 7.5);
    const fuselage = new THREE.Mesh(fuselageGeo, navyFuselageMat);
    fuselage.position.set(0, 0, -0.5);
    group.add(fuselage);

    // 3. Tandem Pilot Bubble Canopy
    const canopyGeo = new THREE.CylinderGeometry(0.35, 0.65, 3.8, 16);
    canopyGeo.rotateX(Math.PI / 2);
    canopyGeo.scale(1.0, 0.65, 1.0);
    const canopy = new THREE.Mesh(canopyGeo, canopyGlassMat);
    canopy.position.set(0, 0.65, -1.8);
    group.add(canopy);

    // 4. Dual Angular Air Intakes
    const intakeGeo = new THREE.BoxGeometry(0.85, 0.85, 3.6);
    const leftIntake = new THREE.Mesh(intakeGeo, darkTrimMat);
    leftIntake.position.set(1.2, -0.2, -1.2);
    group.add(leftIntake);

    const rightIntake = new THREE.Mesh(intakeGeo, darkTrimMat);
    rightIntake.position.set(-1.2, -0.2, -1.2);
    group.add(rightIntake);

    // 5. Dual Engine Nacelles
    const nacelleGeo = new THREE.CylinderGeometry(0.65, 0.72, 5.2, 16);
    nacelleGeo.rotateX(Math.PI / 2);

    const leftEngine = new THREE.Mesh(nacelleGeo, navyFuselageMat);
    leftEngine.position.set(1.1, -0.15, 1.5);
    group.add(leftEngine);

    const rightEngine = new THREE.Mesh(nacelleGeo, navyFuselageMat);
    rightEngine.position.set(-1.1, -0.15, 1.5);
    group.add(rightEngine);

    // 6. Dual Afterburner Exhaust Nozzles & Glowing Flames
    const nozzleGeo = new THREE.CylinderGeometry(0.62, 0.52, 1.2, 16);
    nozzleGeo.rotateX(Math.PI / 2);

    const leftNozzle = new THREE.Mesh(nozzleGeo, engineNozzleMat);
    leftNozzle.position.set(1.1, -0.15, 4.3);
    group.add(leftNozzle);

    const rightNozzle = new THREE.Mesh(nozzleGeo, engineNozzleMat);
    rightNozzle.position.set(-1.1, -0.15, 4.3);
    group.add(rightNozzle);

    const flameOuterGeo = new THREE.ConeGeometry(0.48, 2.5, 16);
    flameOuterGeo.rotateX(Math.PI / 2);

    const leftFlame = new THREE.Mesh(flameOuterGeo, afterburnerFlameMat);
    leftFlame.position.set(1.1, -0.15, 5.8);
    group.add(leftFlame);

    const rightFlame = new THREE.Mesh(flameOuterGeo, afterburnerFlameMat);
    rightFlame.position.set(-1.1, -0.15, 5.8);
    group.add(rightFlame);

    const flameInnerGeo = new THREE.ConeGeometry(0.28, 1.8, 16);
    flameInnerGeo.rotateX(Math.PI / 2);

    const leftFlameCore = new THREE.Mesh(flameInnerGeo, afterburnerCoreMat);
    leftFlameCore.position.set(1.1, -0.15, 5.5);
    group.add(leftFlameCore);

    const rightFlameCore = new THREE.Mesh(flameInnerGeo, afterburnerCoreMat);
    rightFlameCore.position.set(-1.1, -0.15, 5.5);
    group.add(rightFlameCore);

    // 7. Swept Variable-Geometry Wings
    const wingShape = new THREE.Shape();
    wingShape.moveTo(0, 0);
    wingShape.lineTo(8.2, 3.5);
    wingShape.lineTo(8.2, 1.8);
    wingShape.lineTo(0, -3.8);

    const wingGeo = new THREE.ExtrudeGeometry(wingShape, {
        depth: 0.15,
        bevelEnabled: true,
        bevelSegments: 2,
        steps: 1,
        bevelSize: 0.04,
        bevelThickness: 0.04
    });
    wingGeo.rotateX(Math.PI / 2);

    const leftWing = new THREE.Mesh(wingGeo, navyFuselageMat);
    leftWing.position.set(0.9, 0.05, 0.8);
    group.add(leftWing);

    const rightWing = new THREE.Mesh(wingGeo, navyFuselageMat);
    rightWing.scale.set(-1, 1, 1);
    rightWing.position.set(-0.9, 0.05, 0.8);
    group.add(rightWing);

    // 8. Signature Twin Vertical Tail Fins (Outward Canted Outboard Rudders)
    // Shape drawn in XZ plane (Y is the horizontal axis of the fin)
    const tailShape = new THREE.Shape();
    tailShape.moveTo(0, 0);       // Front base
    tailShape.lineTo(-2.5, 0);    // Rear base (aft)
    tailShape.lineTo(-1.5, 2.4);  // Top rear (swept)
    tailShape.lineTo(0.2, 2.4);   // Top front

    const tailGeo = new THREE.ExtrudeGeometry(tailShape, {
        depth: 0.14,
        bevelEnabled: false
    });
    // Rotate so fin stands vertically in the plane aligned with the fuselage (XZ → along Z)
    tailGeo.rotateY(Math.PI / 2);

    // Left Vertical Tail (Canted Outward)
    const leftTail = new THREE.Mesh(tailGeo, darkTrimMat);
    leftTail.position.set(1.05, 0.3, 2.2);
    leftTail.rotation.z = -0.2; // Cant outward
    group.add(leftTail);

    // Right Vertical Tail (Canted Outward mirror)
    const rightTailGeo = tailGeo.clone();
    rightTailGeo.scale(1, 1, -1); // Mirror the extrusion for right side
    const rightTail = new THREE.Mesh(rightTailGeo, darkTrimMat);
    rightTail.position.set(-1.05, 0.3, 2.2);
    rightTail.rotation.z = 0.2; // Cant outward
    group.add(rightTail);

    // 9. Rear Horizontal Tailplanes (Stabilators)
    const stabShape = new THREE.Shape();
    stabShape.moveTo(0, 0);
    stabShape.lineTo(3.2, 1.8);
    stabShape.lineTo(3.2, 0.6);
    stabShape.lineTo(0, -2.0);

    const stabGeo = new THREE.ExtrudeGeometry(stabShape, { depth: 0.1, bevelEnabled: false });
    stabGeo.rotateX(Math.PI / 2);

    const leftStab = new THREE.Mesh(stabGeo, navyFuselageMat);
    leftStab.position.set(1.0, -0.1, 2.8);
    group.add(leftStab);

    const rightStab = new THREE.Mesh(stabGeo, navyFuselageMat);
    rightStab.scale.set(-1, 1, 1);
    rightStab.position.set(-1.0, -0.1, 2.8);
    group.add(rightStab);

    group.scale.set(1.3, 1.3, 1.3);
    return group;
}

function createStationPlanetModel(stData) {
    const planetGroup = new THREE.Group();
    const canvasTex = generatePlanetCanvasTexture(stData.planetType);
    const planetTexture = new THREE.CanvasTexture(canvasTex);

    const planetGeo = new THREE.SphereGeometry(24, 48, 48);
    const planetMat = new THREE.MeshStandardMaterial({
        map: planetTexture,
        roughness: 0.5,
        metalness: 0.15,
        emissive: stData.color,
        emissiveIntensity: 0.12
    });

    const planetMesh = new THREE.Mesh(planetGeo, planetMat);
    planetMesh.name = 'planetBody';
    planetGroup.add(planetMesh);

    const ringGeo = new THREE.TorusGeometry(38, 1.4, 16, 64);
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

function handleStabilized6AxisFlight(state, shipGroup) {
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

    // Z-Axis Elevation (world Y up/down, independent of ship rotation)
    const elevSpeed = s.maxSpeed * 0.4;
    if (s.elevatingUp) s.position.y += elevSpeed;
    if (s.elevatingDown) s.position.y -= elevSpeed;

    shipGroup.position.copy(s.position);
    shipGroup.rotation.copy(s.rotation);
}

function startWarpToStation(targetSt, state) {
    state.isWarping = true;
    state.warpTargetStation = targetSt;
    state.warpTargetPos = new THREE.Vector3().copy(targetSt.pos).add(new THREE.Vector3(0, 15, 80));
    
    // Highlight Nav Button
    const allWarpBtns = document.querySelectorAll('.warp-btn');
    allWarpBtns.forEach(btn => {
        if (btn.getAttribute('data-station') === targetSt.id) btn.classList.add('active');
        else btn.classList.remove('active');
    });
}

function handleWarpFlight(state, shipGroup, stationsData) {
    const s = state.ship;
    const target = state.warpTargetPos;
    if (!target) return;

    const dist = s.position.distanceTo(target);
    if (dist < 15) {
        state.isWarping = false;
        s.speed = 0;
        if (state.warpTargetStation) {
            dockAtStation(state.warpTargetStation, state);
        }
        return;
    }

    // Smoothly turn ship towards target vector
    const dir = new THREE.Vector3().subVectors(target, s.position).normalize();
    const targetYaw = Math.atan2(-dir.x, -dir.z);
    s.yaw += (targetYaw - s.yaw) * 0.12;
    s.pitch += (0 - s.pitch) * 0.1;
    s.roll += (0 - s.roll) * 0.1;
    s.rotation.set(s.pitch, s.yaw, s.roll, 'YXZ');

    s.position.addScaledVector(dir, Math.min(dist * 0.1, 14));
    shipGroup.position.copy(s.position);
    shipGroup.rotation.copy(s.rotation);
}

function updateCameraPosition(camera, shipGroup, state) {
    const shipPos = shipGroup.position;
    const offset = new THREE.Vector3(0, 7, 24).applyEuler(shipGroup.rotation);
    camera.position.lerp(new THREE.Vector3().addVectors(shipPos, offset), 0.12);
    camera.lookAt(new THREE.Vector3().addVectors(shipPos, new THREE.Vector3(0, 1, -10).applyEuler(shipGroup.rotation)));
}

function updateHUDAndRadar(state, shipGroup, stationsData) {
    const speedEl = document.getElementById('hud-speed');
    const speedFill = document.getElementById('speed-bar-fill');
    const targetNameEl = document.getElementById('hud-target-name');
    const dockingPrompt = document.getElementById('docking-prompt');
    const dockingPlanetName = document.getElementById('docking-planet-name');

    if (speedEl) speedEl.innerHTML = `${Math.round(state.ship.speed * 160)} <small>KM/S</small>`;
    if (speedFill) speedFill.style.width = `${Math.min((state.ship.speed / (state.ship.maxSpeed * state.ship.boostMultiplier)) * 100, 100)}%`;

    let closestSt = null;
    let minDistance = Infinity;
    stationsData.forEach(st => {
        const dist = shipGroup.position.distanceTo(st.pos);
        if (dist < minDistance) { minDistance = dist; closestSt = st; }
    });

    // Auto-dock when jet enters planet proximity before visual overlap (55 units)
    if (minDistance < 55 && closestSt && !state.dockedStation && !state.isWarping) {
        dockAtStation(closestSt, state);
        return;
    }

    state.nearestStation = (minDistance < 160) ? closestSt : null;
    if (targetNameEl && closestSt) targetNameEl.textContent = closestSt.name;

    if (state.nearestStation && !state.dockedStation) {
        if (dockingPlanetName) dockingPlanetName.textContent = state.nearestStation.name;
        if (dockingPrompt) dockingPrompt.classList.add('active');
    } else {
        if (dockingPrompt) dockingPrompt.classList.remove('active');
    }

    // ── Radar Blip Positioning ──
    // Radar scope is 152×152 px, center = 76px.
    // We compute world-unit XZ offsets, scale to px, then use calc() to position.
    // Scale: 0.09 world-unit/px → max ~770 world units fits inside 70px radius → all 5 planets visible.
    const radarHalfPx = 70;        // usable radius in px (inside the 76px scope radius)
    const radarScale  = 0.09;      // world units → px
    stationsData.forEach(st => {
        const blip = document.getElementById(`radar-blip-${st.id}`);
        if (!blip) return;

        // Top-down XZ projection relative to ship position
        const rawX = (st.pos.x - shipGroup.position.x) * radarScale;
        const rawZ = (st.pos.z - shipGroup.position.z) * radarScale;
        const len  = Math.sqrt(rawX * rawX + rawZ * rawZ);

        // Clamp to radar boundary
        const clamp = len > radarHalfPx ? radarHalfPx / len : 1;
        const bx = rawX * clamp;
        const bz = rawZ * clamp;

        // Use calc() so center (50%) + pixel offset are combined correctly
        blip.style.left    = `calc(50% + ${bx.toFixed(1)}px)`;
        blip.style.top     = `calc(50% + ${bz.toFixed(1)}px)`;
        blip.style.opacity = (len > radarHalfPx * 0.92) ? '0.55' : '1';
    });
}

function init3DWaypointOverlay(stationsData, state, scene, camera) {
    const container = document.getElementById('waypoint-overlay-container');
    if (!container) return;
    container.innerHTML = '';

    stationsData.forEach(st => {
        const tag = document.createElement('div');
        tag.className = 'waypoint-tag';
        tag.id = `waypoint-tag-${st.id}`;
        tag.innerHTML = `
            <div class="waypoint-card">
                <i class="fa-solid fa-circle-dot" style="color:#88c0d0;"></i>
                <span class="waypoint-title">${st.name}</span>
                <span class="waypoint-dist" id="wp-dist-${st.id}">0 KM</span>
            </div>
            <div class="waypoint-arrow"></div>
        `;
        tag.addEventListener('click', () => startWarpToStation(st, state));
        container.appendChild(tag);
    });

    // Create radar blips for each station
    const radarScope = document.querySelector('.radar-scope');
    if (radarScope) {
        stationsData.forEach(st => {
            const existingBlip = document.getElementById(`radar-blip-${st.id}`);
            if (existingBlip) existingBlip.remove();
            const blip = document.createElement('div');
            blip.className = 'radar-blip';
            blip.id = `radar-blip-${st.id}`;
            blip.style.background = `#${st.color.toString(16).padStart(6, '0')}`;
            blip.style.boxShadow = `0 0 6px #${st.color.toString(16).padStart(6, '0')}`;
            blip.style.left = '50%';
            blip.style.top = '50%';
            radarScope.appendChild(blip);
        });
    }
}

function update3DWaypointPositions(camera, stationsData, shipGroup) {
    stationsData.forEach(st => {
        const tag = document.getElementById(`waypoint-tag-${st.id}`);
        const distEl = document.getElementById(`wp-dist-${st.id}`);
        if (!tag || !st.mesh) return;

        const dist = shipGroup.position.distanceTo(st.pos);
        if (distEl) distEl.textContent = `${Math.round(dist)} KM`;

        const worldPos = new THREE.Vector3().copy(st.pos).add(new THREE.Vector3(0, 32, 0));
        const proj = worldPos.clone().project(camera);

        if (proj.z > 1) {
            tag.style.opacity = '0';
            return;
        }

        const x = (proj.x * 0.5 + 0.5) * window.innerWidth;
        const y = (-(proj.y * 0.5) + 0.5) * window.innerHeight;

        tag.style.left = `${x}px`;
        tag.style.top = `${y}px`;
        tag.style.opacity = (dist < 1800) ? '1' : '0.4';
    });
}

function initPlanetClickRaycaster(canvas, camera, scene, stationsData, state) {
    const raycaster = new THREE.Raycaster();
    const mouse = new THREE.Vector2();

    canvas.addEventListener('click', (e) => {
        if (state.isWarping || state.dockedStation) return;
        mouse.x = (e.clientX / window.innerWidth) * 2 - 1;
        mouse.y = -(e.clientY / window.innerHeight) * 2 + 1;

        raycaster.setFromCamera(mouse, camera);
        const meshes = stationsData.map(st => st.mesh).filter(Boolean);
        const intersects = raycaster.intersectObjects(meshes, true);

        if (intersects.length > 0) {
            let topObj = intersects[0].object;
            while (topObj.parent && topObj.parent !== scene) {
                topObj = topObj.parent;
            }
            if (topObj.userData && topObj.userData.stationData) {
                startWarpToStation(topObj.userData.stationData, state);
            }
        }
    });
}

function init6AxisControls(state, shipGroup, stationsData) {
    const s = state.ship;
    window.addEventListener('keydown', (e) => {
        const k = e.key.toLowerCase();
        if (k === 'w' || e.key === 'ArrowUp') s.movingForward = true;
        if (k === 's' || e.key === 'ArrowDown') s.movingBackward = true;
        if (k === 'a' || e.key === 'ArrowLeft') s.turningLeft = true;
        if (k === 'd' || e.key === 'ArrowRight') s.turningRight = true;
        if (e.key === 'Shift') s.isBoosting = true;
        if (k === 'q') s.elevatingUp = true;    // Q = Fly UP (Z-axis)
        if (k === 'z' || k === 'r') s.elevatingDown = true; // Z/R = Fly DOWN

        // Docking Shortcuts: Space or KeyE
        if ((e.code === 'Space' || k === 'e') && state.nearestStation && !state.dockedStation) {
            e.preventDefault();
            dockAtStation(state.nearestStation, state);
        }
    });

    window.addEventListener('keyup', (e) => {
        const k = e.key.toLowerCase();
        if (k === 'w' || e.key === 'ArrowUp') s.movingForward = false;
        if (k === 's' || e.key === 'ArrowDown') s.movingBackward = false;
        if (k === 'a' || e.key === 'ArrowLeft') s.turningLeft = false;
        if (k === 'd' || e.key === 'ArrowRight') s.turningRight = false;
        if (e.key === 'Shift') s.isBoosting = false;
        if (k === 'q') s.elevatingUp = false;
        if (k === 'z' || k === 'r') s.elevatingDown = false;
    });
}

function initVirtualJoystick(state) {
    const joystickBase = document.getElementById('joystick-base');
    const joystickBall = document.getElementById('joystick-ball');
    if (!joystickBase || !joystickBall) return;

    const s = state.ship;
    const baseRadius = 55; // px
    let activeTouchId = null;
    let isMouseDragging = false;
    let centerX = 0;
    let centerY = 0;

    function resetJoystick() {
        activeTouchId = null;
        isMouseDragging = false;
        s.movingForward = false;
        s.movingBackward = false;
        s.turningLeft = false;
        s.turningRight = false;
        joystickBall.style.transform = 'translate(-50%, -50%)';
    }

    function handleJoystickMove(clientX, clientY) {
        let dx = clientX - centerX;
        let dy = clientY - centerY;
        const dist = Math.sqrt(dx * dx + dy * dy);
        if (dist > baseRadius) {
            dx = (dx / dist) * baseRadius;
            dy = (dy / dist) * baseRadius;
        }
        // Move ball visually
        joystickBall.style.transform = `translate(calc(-50% + ${dx}px), calc(-50% + ${dy}px))`;

        const nx = dx / baseRadius; // -1 to 1
        const ny = dy / baseRadius; // -1 to 1

        s.movingForward  = ny < -0.25;
        s.movingBackward = ny > 0.25;
        s.turningLeft    = nx < -0.25;
        s.turningRight   = nx > 0.25;
    }

    function recordCenter() {
        const rect = joystickBase.getBoundingClientRect();
        centerX = rect.left + rect.width / 2;
        centerY = rect.top + rect.height / 2;
    }

    // ── Touch events (mobile) ──
    joystickBase.addEventListener('touchstart', (e) => {
        e.preventDefault();
        if (activeTouchId !== null) return;
        const touch = e.changedTouches[0];
        activeTouchId = touch.identifier;
        recordCenter();
        handleJoystickMove(touch.clientX, touch.clientY);
    }, { passive: false });

    joystickBase.addEventListener('touchmove', (e) => {
        e.preventDefault();
        for (const touch of e.changedTouches) {
            if (touch.identifier === activeTouchId) {
                handleJoystickMove(touch.clientX, touch.clientY);
                break;
            }
        }
    }, { passive: false });

    joystickBase.addEventListener('touchend', (e) => {
        for (const touch of e.changedTouches) {
            if (touch.identifier === activeTouchId) { resetJoystick(); break; }
        }
    });
    joystickBase.addEventListener('touchcancel', resetJoystick);

    // ── Mouse events (desktop) ──
    joystickBase.addEventListener('mousedown', (e) => {
        e.preventDefault();
        isMouseDragging = true;
        recordCenter();
        handleJoystickMove(e.clientX, e.clientY);
        joystickBase.style.cursor = 'grabbing';
    });
    window.addEventListener('mousemove', (e) => {
        if (!isMouseDragging) return;
        handleJoystickMove(e.clientX, e.clientY);
    });
    window.addEventListener('mouseup', () => {
        if (!isMouseDragging) return;
        resetJoystick();
        joystickBase.style.cursor = 'grab';
    });

    // ── Elevation buttons (up / down) ──
    const elevUpBtn   = document.getElementById('elev-up');
    const elevDownBtn = document.getElementById('elev-down');

    if (elevUpBtn) {
        elevUpBtn.addEventListener('pointerdown',  (e) => { e.preventDefault(); s.elevatingUp = true; });
        elevUpBtn.addEventListener('pointerup',    () => { s.elevatingUp = false; });
        elevUpBtn.addEventListener('pointercancel',() => { s.elevatingUp = false; });
        elevUpBtn.addEventListener('pointerleave', () => { s.elevatingUp = false; });
    }
    if (elevDownBtn) {
        elevDownBtn.addEventListener('pointerdown',  (e) => { e.preventDefault(); s.elevatingDown = true; });
        elevDownBtn.addEventListener('pointerup',    () => { s.elevatingDown = false; });
        elevDownBtn.addEventListener('pointercancel',() => { s.elevatingDown = false; });
        elevDownBtn.addEventListener('pointerleave', () => { s.elevatingDown = false; });
    }
}

function initGameUIControls(state, stationsData, shipGroup) {
    const allWarpBtns = document.querySelectorAll('.warp-btn');
    allWarpBtns.forEach(btn => {
        btn.addEventListener('click', () => {
            const stationId = btn.getAttribute('data-station');
            const targetSt = stationsData.find(s => s.id === stationId);
            if (targetSt) {
                startWarpToStation(targetSt, state);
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
        btnModalClose.addEventListener('click', () => undockStation(state, shipGroup));
    }

    // ESC key closes modal
    window.addEventListener('keydown', (e) => {
        if (e.key === 'Escape' && state.dockedStation) {
            undockStation(state, shipGroup);
        }
    });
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

function undockStation(state, shipGroup) {
    const wasDockedAt = state.dockedStation;
    state.dockedStation = null;
    state.nearestStation = null;

    // ── Eject ship to a safe distance so collision check doesn't instantly re-dock ──
    // Push ship 92 units away from the planet center along the current ship→planet direction.
    if (wasDockedAt && shipGroup) {
        const safeEjectDist = 92;
        const planetPos = wasDockedAt.pos;
        const toShip = new THREE.Vector3()
            .subVectors(shipGroup.position, planetPos);
        const len = toShip.length();
        if (len < safeEjectDist) {
            // Either push along existing vector, or use world +Z if somehow at exactly planet center
            const dir = len > 0.01
                ? toShip.normalize()
                : new THREE.Vector3(0, 0, 1);
            const newPos = new THREE.Vector3().copy(planetPos).addScaledVector(dir, safeEjectDist);
            shipGroup.position.copy(newPos);
            state.ship.position.copy(newPos);
        }
        // Kill momentum so ship doesn't drift back into planet
        state.ship.speed = 0;
        state.ship.velocity.set(0, 0, 0);
    }

    const overlay = document.getElementById('station-modal-overlay');
    if (overlay) overlay.classList.remove('active');
}

