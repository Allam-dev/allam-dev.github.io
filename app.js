/* ─────────────────────────────────────────────────────────────────────────────
   REALISTIC 3D SPACE EXPLORATION ENGINE (app.js)
   Powered by Three.js (WebGL) - Abdulrahman Allam
   ───────────────────────────────────────────────────────────────────────────── */

if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', initSpaceGame);
} else {
    initSpaceGame();
}

function initSpaceGame() {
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
            // 6-Axis Flight Direction States
            movingForward: false,
            movingBackward: false,
            turningLeft: false,
            turningRight: false,
            elevatingUp: false,
            elevatingDown: false
        },
        cameraMode: 'chase', // 'chase' or 'orbit'
        nearestStation: null,
        dockedStation: null,
        isWarping: false,
        warpTargetPos: null,
        keys: {}
    };

    // 2. Orbital Planets Configuration (Solar System Theme)
    const stationsData = [
        {
            id: 'command',
            name: 'COMMAND HUB',
            type: 'Bio & Metrics',
            planetType: 'earth',
            pos: new THREE.Vector3(0, 0, -280),
            color: 0x38bdf8,
            modalId: 'modal-station-command'
        },
        {
            id: 'skills',
            name: 'TECH MATRIX NEBULA',
            type: 'Skills & Tech',
            planetType: 'jupiter',
            pos: new THREE.Vector3(400, 50, -120),
            color: 0xf59e0b,
            modalId: 'modal-station-skills'
        },
        {
            id: 'hangar',
            name: 'PRODUCTION APP HANGAR',
            type: '7 Featured Projects',
            planetType: 'mars',
            pos: new THREE.Vector3(260, -40, 360),
            color: 0xef4444,
            modalId: 'modal-station-hangar'
        },
        {
            id: 'timeline',
            name: 'EXPERIENCE ORBIT',
            type: 'Career Timeline',
            planetType: 'saturn',
            pos: new THREE.Vector3(-320, 60, 320),
            color: 0xeab308,
            modalId: 'modal-station-timeline'
        },
        {
            id: 'signal',
            name: 'DEEP SPACE SIGNAL',
            type: 'Contact & Resume',
            planetType: 'neptune',
            pos: new THREE.Vector3(0, 120, 500),
            color: 0x3b82f6,
            modalId: 'modal-station-signal'
        }
    ];

    // 3. Three.js Scene, Camera, Renderer (Real Space Setup)
    const canvas = document.getElementById('webgl-canvas');
    const scene = new THREE.Scene();
    scene.background = new THREE.Color(0x000003); // Deep space void black
    scene.fog = new THREE.FogExp2(0x000003, 0.0008);

    const camera = new THREE.PerspectiveCamera(58, window.innerWidth / window.innerHeight, 0.1, 4000);
    const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, powerPreference: "high-performance" });
    renderer.setSize(window.innerWidth, window.innerHeight);
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.25;

    // 4. Realistic Lighting
    const ambientLight = new THREE.AmbientLight(0x0f172a, 1.4);
    scene.add(ambientLight);

    const sunLight = new THREE.DirectionalLight(0xfffaed, 3.8);
    sunLight.position.set(700, 1000, 400);
    scene.add(sunLight);

    const fillLight = new THREE.DirectionalLight(0x1e3a8a, 1.0);
    fillLight.position.set(-500, -300, -500);
    scene.add(fillLight);

    // 5. Build Environment
    createRealisticStarfield(scene);
    createRealisticAsteroids(scene);

    // 6. Build Grumman F-14 Tomcat Spaceplane (Player Ship)
    const shipGroup = createF14TomcatModel();
    scene.add(shipGroup);

    // 7. Build 3D Orbital Planets
    const stationMeshes = [];
    stationsData.forEach(st => {
        const mesh = createStationPlanetModel(st);
        mesh.position.copy(st.pos);
        scene.add(mesh);
        st.mesh = mesh;
        stationMeshes.push(st);
    });

    // 8. Intuitive Controls & Event Binding
    init6AxisControls(state, shipGroup, stationsData);
    initVirtualJoystick(state);
    initUIControls(state, stationsData);

    let clock = new THREE.Clock();

    // 9. Animation & Flight Loop
    function animate() {
        requestAnimationFrame(animate);

        const elapsedTime = clock.getElapsedTime();

        // Animate Stations (Spinning planets & orbital rings)
        stationMeshes.forEach(st => {
            if (st.mesh) {
                const planetBody = st.mesh.getObjectByName('planetBody');
                if (planetBody) planetBody.rotation.y += 0.003;

                const ring = st.mesh.getObjectByName('orbitRing');
                if (ring) ring.rotation.z += 0.005;

                const clouds = st.mesh.getObjectByName('planetClouds');
                if (clouds) clouds.rotation.y += 0.004;
            }
        });

        // Flight Physics & Movement Update
        if (!state.dockedStation) {
            if (state.isWarping && state.warpTargetPos) {
                handleWarpFlight(state, shipGroup, stationsData);
            } else {
                handleStabilized6AxisFlight(state, shipGroup, stationsData);
            }
        }

        // Camera Follow Logic
        updateCameraPosition(camera, shipGroup, state);

        // Update HUD Telemetry & Proximity Radar
        updateHUDAndRadar(state, shipGroup, stationsData);

        // Render WebGL Scene
        renderer.render(scene, camera);
    }

    animate();

    // Window Resize Handler
    window.addEventListener('resize', () => {
        camera.aspect = window.innerWidth / window.innerHeight;
        camera.fov = window.innerWidth < window.innerHeight ? 68 : 58;
        camera.updateProjectionMatrix();
        renderer.setSize(window.innerWidth, window.innerHeight);
    });
}

/* ─────────────────────────────────────────────────────────────────────────────
   REALISTIC SPACE ENVIRONMENT & PLANET BUILDERS
   ───────────────────────────────────────────────────────────────────────────── */

function createRealisticStarfield(scene) {
    const starCount = 4500;
    const geometry = new THREE.BufferGeometry();
    const positions = new Float32Array(starCount * 3);
    const colors = new Float32Array(starCount * 3);

    for (let i = 0; i < starCount; i++) {
        positions[i * 3] = (Math.random() - 0.5) * 3200;
        positions[i * 3 + 1] = (Math.random() - 0.5) * 3200;
        positions[i * 3 + 2] = (Math.random() - 0.5) * 3200;

        const rand = Math.random();
        if (rand > 0.85) {
            colors[i * 3] = 0.6; colors[i * 3 + 1] = 0.8; colors[i * 3 + 2] = 1.0;
        } else if (rand > 0.6) {
            colors[i * 3] = 1.0; colors[i * 3 + 1] = 0.85; colors[i * 3 + 2] = 0.5;
        } else {
            colors[i * 3] = 0.95; colors[i * 3 + 1] = 0.95; colors[i * 3 + 2] = 1.0;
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
    const count = 10; // Significantly reduced per user request
    const rockGeo = new THREE.DodecahedronGeometry(8, 1);
    const rockMat = new THREE.MeshStandardMaterial({ color: 0x273549, roughness: 0.9, metalness: 0.1 });

    for (let i = 0; i < count; i++) {
        const rock = new THREE.Mesh(rockGeo, rockMat);
        rock.position.set(
            (Math.random() - 0.5) * 2400,
            (Math.random() - 0.5) * 800 + 100,
            (Math.random() - 0.5) * 2400
        );
        // Ensure asteroids are far from center starting area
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

/* ─────────────────────────────────────────────────────────────────────────────
   GRUMMAN F-14 TOMCAT PROCEDURAL 3D MODEL
   ───────────────────────────────────────────────────────────────────────────── */

function createF14TomcatModel() {
    const group = new THREE.Group();

    // High Tech US Navy Tactical Grey PBR Materials
    const navyFuselageMat = new THREE.MeshStandardMaterial({
        color: 0x475569, // Tactical slate navy grey
        metalness: 0.6,
        roughness: 0.35
    });

    const darkTrimMat = new THREE.MeshStandardMaterial({
        color: 0x1e293b,
        metalness: 0.8,
        roughness: 0.25
    });

    const canopyGlassMat = new THREE.MeshStandardMaterial({
        color: 0x0284c7, // Cyan/blue tinted flight glass
        metalness: 0.9,
        roughness: 0.1,
        transparent: true,
        opacity: 0.65
    });

    const engineNozzleMat = new THREE.MeshStandardMaterial({
        color: 0x0f172a,
        metalness: 0.95,
        roughness: 0.2
    });

    const afterburnerFlameMat = new THREE.MeshBasicMaterial({
        color: 0x38bdf8
    });

    // 1. Tapered Nose Radome with Pitot Tube
    const noseGeo = new THREE.ConeGeometry(0.8, 4.0, 16);
    noseGeo.rotateX(-Math.PI / 2);
    const nose = new THREE.Mesh(noseGeo, darkTrimMat);
    nose.position.set(0, 0, -4.2);
    group.add(nose);

    // Pitot tube needle at very tip
    const pitotGeo = new THREE.CylinderGeometry(0.04, 0.04, 1.2, 8);
    pitotGeo.rotateX(Math.PI / 2);
    const pitot = new THREE.Mesh(pitotGeo, darkTrimMat);
    pitot.position.set(0, 0, -6.6);
    group.add(pitot);

    // 2. Main Fuselage Body
    const fuselageGeo = new THREE.BoxGeometry(1.9, 1.1, 7.5);
    const fuselage = new THREE.Mesh(fuselageGeo, navyFuselageMat);
    fuselage.position.set(0, 0, -0.5);
    group.add(fuselage);

    // 3. Dual-Seated Tandem Cockpit Aerodynamic Canopy (Sleek Glass Shield)
    const canopyGeo = new THREE.CylinderGeometry(0.35, 0.65, 3.4, 16);
    canopyGeo.rotateX(Math.PI / 2);
    canopyGeo.scale(1.0, 0.65, 1.0);
    const canopy = new THREE.Mesh(canopyGeo, canopyGlassMat);
    canopy.position.set(0, 0.55, -1.8);
    group.add(canopy);

    // 4. Angular Boxy Twin Side Air Intakes (F-14 Signature)
    const intakeShape = new THREE.BoxGeometry(1.0, 0.95, 3.8);
    
    const leftIntake = new THREE.Mesh(intakeShape, navyFuselageMat);
    leftIntake.position.set(-1.2, -0.2, -0.8);
    leftIntake.rotation.y = -0.05;
    group.add(leftIntake);

    const rightIntake = new THREE.Mesh(intakeShape, navyFuselageMat);
    rightIntake.position.set(1.2, -0.2, -0.8);
    rightIntake.rotation.y = 0.05;
    group.add(rightIntake);

    // 5. Swept-Back Variable Geometry Wings (Swept Delta Stance)
    const wingShape = new THREE.Shape();
    wingShape.moveTo(0, 0);
    wingShape.lineTo(6.8, 2.6);   // Swept wing tip back
    wingShape.lineTo(6.8, 1.2);   // Trailing wing edge
    wingShape.lineTo(0, -3.2);    // Root connection

    const extrudeSettings = { depth: 0.15, bevelEnabled: true, bevelSegments: 2, steps: 1, bevelSize: 0.04, bevelThickness: 0.04 };
    const wingGeo = new THREE.ExtrudeGeometry(wingShape, extrudeSettings);
    wingGeo.rotateX(Math.PI / 2);

    const leftWing = new THREE.Mesh(wingGeo, navyFuselageMat);
    leftWing.position.set(0.8, 0, 1.2);
    group.add(leftWing);

    const rightWing = new THREE.Mesh(wingGeo, navyFuselageMat);
    rightWing.scale.set(-1, 1, 1);
    rightWing.position.set(-0.8, 0, 1.2);
    group.add(rightWing);

    // Wing Gloves (Overwing Fairings)
    const gloveGeo = new THREE.BoxGeometry(1.6, 0.25, 3.0);
    const leftGlove = new THREE.Mesh(gloveGeo, navyFuselageMat);
    leftGlove.position.set(1.3, 0.1, -0.5);
    leftGlove.rotation.z = -0.08;
    group.add(leftGlove);

    const rightGlove = new THREE.Mesh(gloveGeo, navyFuselageMat);
    rightGlove.position.set(-1.3, 0.1, -0.5);
    rightGlove.rotation.z = 0.08;
    group.add(rightGlove);

    // 6. Twin Vertical Stabilizers (Authentic F-14 Swept Outward Tail Fins)
    const tailFinShape = new THREE.Shape();
    tailFinShape.moveTo(0, 0);         // Front bottom connection at z=0, y=0
    tailFinShape.lineTo(0.9, 1.8);     // Swept back to z=0.9, y=1.8 (top leading edge)
    tailFinShape.lineTo(1.7, 1.8);     // Top trailing edge at z=1.7, y=1.8
    tailFinShape.lineTo(2.2, 0);       // Bottom trailing connection at z=2.2, y=0

    const tailFinGeo = new THREE.ExtrudeGeometry(tailFinShape, { depth: 0.08, bevelEnabled: false });
    tailFinGeo.rotateY(-Math.PI / 2); // Map 2D length along Z axis, thin along X

    const leftTailFin = new THREE.Mesh(tailFinGeo, navyFuselageMat);
    leftTailFin.position.set(-1.15, 0.35, 0.8);
    leftTailFin.rotation.z = -0.22; // Canted outboard left
    group.add(leftTailFin);

    const rightTailFin = new THREE.Mesh(tailFinGeo, navyFuselageMat);
    rightTailFin.position.set(1.15, 0.35, 0.8);
    rightTailFin.rotation.z = 0.22; // Canted outboard right
    group.add(rightTailFin);

    // 7. Twin Horizontal Stabilators (Tail Elevators)
    const elevatorShape = new THREE.Shape();
    elevatorShape.moveTo(0, 0);
    elevatorShape.lineTo(2.4, 1.2);
    elevatorShape.lineTo(2.2, 0.2);
    elevatorShape.lineTo(0, -1.0);

    const elevatorGeo = new THREE.ExtrudeGeometry(elevatorShape, { depth: 0.08, bevelEnabled: false });
    elevatorGeo.rotateX(Math.PI / 2);

    const leftElevator = new THREE.Mesh(elevatorGeo, navyFuselageMat);
    leftElevator.position.set(1.0, -0.1, 2.8);
    group.add(leftElevator);

    const rightElevator = new THREE.Mesh(elevatorGeo, navyFuselageMat);
    rightElevator.scale.set(-1, 1, 1);
    rightElevator.position.set(-1.0, -0.1, 2.8);
    group.add(rightElevator);

    // 8. Dual Engine Exhaust Nacelles & Afterburner Plumes
    const engineGeo = new THREE.CylinderGeometry(0.55, 0.65, 3.2, 12);
    engineGeo.rotateX(Math.PI / 2);

    const leftEngine = new THREE.Mesh(engineGeo, engineNozzleMat);
    leftEngine.position.set(-1.15, -0.25, 2.2);
    group.add(leftEngine);

    const rightEngine = new THREE.Mesh(engineGeo, engineNozzleMat);
    rightEngine.position.set(1.15, -0.25, 2.2);
    group.add(rightEngine);

    // Afterburner Thrust Plumes
    const plumeGeo = new THREE.CylinderGeometry(0.48, 0.05, 3.2, 12);
    plumeGeo.rotateX(-Math.PI / 2);

    const leftPlume = new THREE.Mesh(plumeGeo, afterburnerFlameMat);
    leftPlume.position.set(-1.15, -0.25, 5.2);
    group.add(leftPlume);

    const rightPlume = new THREE.Mesh(plumeGeo, afterburnerFlameMat);
    rightPlume.position.set(1.15, -0.25, 5.2);
    group.add(rightPlume);

    group.scale.set(1.4, 1.4, 1.4);
    return group;
}

/* ─────────────────────────────────────────────────────────────────────────────
   REALISTIC PROCEDURAL PLANET GENERATION (SOLAR SYSTEM STYLE)
   ───────────────────────────────────────────────────────────────────────────── */

function createStationPlanetModel(stData) {
    const planetGroup = new THREE.Group();

    // Generate high quality procedural surface texture canvas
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

    // Glowing Atmospheric Shield Rim
    const atmosphereGeo = new THREE.SphereGeometry(23.6, 32, 32);
    const atmosphereMat = new THREE.MeshBasicMaterial({
        color: stData.color,
        transparent: true,
        opacity: 0.22,
        side: THREE.BackSide
    });
    const atmosphereMesh = new THREE.Mesh(atmosphereGeo, atmosphereMat);
    planetGroup.add(atmosphereMesh);

    // Saturn Planetary Rings (Specifically for Saturn-type planet or custom rings)
    if (stData.planetType === 'saturn') {
        const ringGeo = new THREE.RingGeometry(28, 45, 64);
        // Rotate flat ring horizontally
        ringGeo.rotateX(Math.PI / 2);

        const ringCanvas = generateSaturnRingCanvasTexture();
        const ringTexture = new THREE.CanvasTexture(ringCanvas);

        const ringMat = new THREE.MeshStandardMaterial({
            map: ringTexture,
            side: THREE.DoubleSide,
            transparent: true,
            opacity: 0.85,
            roughness: 0.4
        });
        const ringMesh = new THREE.Mesh(ringGeo, ringMat);
        ringMesh.rotation.x = Math.PI / 6;
        ringMesh.name = 'orbitRing';
        planetGroup.add(ringMesh);
    } else {
        // Subtle orbital ring for other planets
        const ringGeo = new THREE.TorusGeometry(36, 1.2, 16, 64);
        const ringMat = new THREE.MeshStandardMaterial({
            color: stData.color,
            roughness: 0.3,
            metalness: 0.6,
            transparent: true,
            opacity: 0.75
        });
        const ringMesh = new THREE.Mesh(ringGeo, ringMat);
        ringMesh.rotation.x = Math.PI / 3;
        ringMesh.name = 'orbitRing';
        planetGroup.add(ringMesh);
    }

    // Light Beacon
    const planetLight = new THREE.PointLight(stData.color, 4.2, 360);
    planetGroup.add(planetLight);

    return planetGroup;
}

function generatePlanetCanvasTexture(type) {
    const canvas = document.createElement('canvas');
    canvas.width = 512;
    canvas.height = 256;
    const ctx = canvas.getContext('2d');

    if (type === 'earth') {
        // Deep blue ocean background
        ctx.fillStyle = '#0f3854';
        ctx.fillRect(0, 0, canvas.width, canvas.height);

        // Green & brown continent patches
        ctx.fillStyle = '#2d6a4f';
        for (let i = 0; i < 25; i++) {
            const rx = Math.random() * canvas.width;
            const ry = Math.random() * canvas.height;
            const rw = 40 + Math.random() * 80;
            const rh = 30 + Math.random() * 60;
            ctx.beginPath();
            ctx.ellipse(rx, ry, rw, rh, Math.random() * Math.PI, 0, Math.PI * 2);
            ctx.fill();
        }

        // White atmospheric cloud bands
        ctx.fillStyle = 'rgba(255, 255, 255, 0.4)';
        for (let i = 0; i < 15; i++) {
            const cy = Math.random() * canvas.height;
            const ch = 10 + Math.random() * 25;
            ctx.fillRect(0, cy, canvas.width, ch);
        }
    } else if (type === 'jupiter') {
        // Jupiter banded stripes
        const bands = ['#c27d38', '#e3a869', '#8c5220', '#f4d2a1', '#9e5a23', '#d99b59'];
        const bandH = canvas.height / bands.length;
        for (let i = 0; i < bands.length; i++) {
            ctx.fillStyle = bands[i];
            ctx.fillRect(0, i * bandH, canvas.width, bandH + 2);
        }

        // Great Red Spot Oval
        ctx.fillStyle = '#b91c1c';
        ctx.beginPath();
        ctx.ellipse(320, 160, 45, 25, -0.1, 0, Math.PI * 2);
        ctx.fill();
    } else if (type === 'mars') {
        // Rusty orange/red cratered surface
        ctx.fillStyle = '#9a3412';
        ctx.fillRect(0, 0, canvas.width, canvas.height);

        ctx.fillStyle = '#7c2d12';
        for (let i = 0; i < 35; i++) {
            const rx = Math.random() * canvas.width;
            const ry = Math.random() * canvas.height;
            const r = 8 + Math.random() * 30;
            ctx.beginPath();
            ctx.arc(rx, ry, r, 0, Math.PI * 2);
            ctx.fill();
        }

        // White polar caps
        ctx.fillStyle = '#f8fafc';
        ctx.fillRect(0, 0, canvas.width, 18);
        ctx.fillRect(0, canvas.height - 18, canvas.width, 18);
    } else if (type === 'saturn') {
        // Soft golden/yellow gas giant stripes
        const bands = ['#d97706', '#f59e0b', '#fbbf24', '#b45309', '#fcd34d'];
        const bandH = canvas.height / bands.length;
        for (let i = 0; i < bands.length; i++) {
            ctx.fillStyle = bands[i];
            ctx.fillRect(0, i * bandH, canvas.width, bandH + 2);
        }
    } else if (type === 'neptune') {
        // Deep ice blue with dark blue storm swirls
        ctx.fillStyle = '#1d4ed8';
        ctx.fillRect(0, 0, canvas.width, canvas.height);

        ctx.fillStyle = '#1e40af';
        for (let i = 0; i < 18; i++) {
            const rx = Math.random() * canvas.width;
            const ry = Math.random() * canvas.height;
            ctx.beginPath();
            ctx.ellipse(rx, ry, 50, 20, 0.2, 0, Math.PI * 2);
            ctx.fill();
        }

        // White storm streaks
        ctx.fillStyle = 'rgba(224, 242, 254, 0.6)';
        ctx.fillRect(50, 100, 180, 8);
        ctx.fillRect(280, 170, 140, 6);
    } else {
        ctx.fillStyle = '#38bdf8';
        ctx.fillRect(0, 0, canvas.width, canvas.height);
    }

    return canvas;
}

function generateSaturnRingCanvasTexture() {
    const canvas = document.createElement('canvas');
    canvas.width = 512;
    canvas.height = 512;
    const ctx = canvas.getContext('2d');

    const centerX = 256;
    const centerY = 256;

    // Concentric semi-transparent ring bands
    for (let r = 80; r < 240; r += 2) {
        const alpha = Math.sin(r * 0.1) * 0.4 + 0.45;
        ctx.strokeStyle = `rgba(245, 158, 11, ${alpha})`;
        ctx.lineWidth = 2.5;
        ctx.beginPath();
        ctx.arc(centerX, centerY, r, 0, Math.PI * 2);
        ctx.stroke();
    }

    return canvas;
}

/* ─────────────────────────────────────────────────────────────────────────────
   STABILIZED 6-AXIS FLIGHT ENGINE & SPHERICAL PLANET COLLISION
   ───────────────────────────────────────────────────────────────────────────── */

function handleStabilized6AxisFlight(state, shipGroup, stationsData) {
    const s = state.ship;

    // 1. Calculate Speed Acceleration
    let currentMax = s.maxSpeed;
    if (s.isBoosting) currentMax *= s.boostMultiplier;

    if (s.movingForward) {
        s.speed = Math.min(s.speed + s.acceleration, currentMax);
    } else if (s.movingBackward) {
        s.speed = Math.max(s.speed - s.acceleration * 1.5, -s.maxSpeed * 0.5);
    } else {
        s.speed *= s.friction;
    }

    // 2. Yaw Steering (Horizontal Left / Right + Touch Joystick Analog)
    if (Math.abs(s.analogYaw || 0) > 0.05) {
        s.yaw -= (s.analogYaw) * 0.045;
        s.roll = Math.max(-0.4, Math.min(0.4, s.roll - (s.analogYaw) * 0.05));
    } else if (s.turningLeft) {
        s.yaw += 0.035;
        s.roll = Math.min(s.roll + 0.04, 0.35);
    } else if (s.turningRight) {
        s.yaw -= 0.035;
        s.roll = Math.max(s.roll - 0.04, -0.35);
    } else {
        s.roll += (0 - s.roll) * 0.1;
    }

    // 1b. Throttle / Acceleration (Touch Joystick Pitch Analog or Keyboard)
    if ((s.analogPitch || 0) < -0.05) {
        s.speed = Math.min(s.speed + s.acceleration * Math.abs(s.analogPitch), currentMax);
    } else if ((s.analogPitch || 0) > 0.05) {
        s.speed = Math.max(s.speed - s.acceleration * 1.5 * s.analogPitch, -s.maxSpeed * 0.5);
    }

    // 3. Elevation Controls (3rd Axis UP / DOWN)
    if (s.elevatingUp) {
        s.position.y += 1.8;
        s.pitch = Math.min(s.pitch + 0.03, 0.25);
    } else if (s.elevatingDown) {
        s.position.y -= 1.8;
        s.pitch = Math.max(s.pitch - 0.03, -0.25);
    } else {
        s.pitch += (0 - s.pitch) * 0.1; // Auto-level pitch
    }

    // 4. Update Orientation Vector (YXZ Euler prevents gimbal lock)
    s.rotation.set(s.pitch, s.yaw, s.roll, 'YXZ');

    // 5. Apply Forward Movement Velocity
    const forwardDir = new THREE.Vector3(0, 0, -1).applyEuler(s.rotation);
    s.velocity.copy(forwardDir).multiplyScalar(s.speed);
    s.position.add(s.velocity);

    // 6. Spherical Planet Collision System (Prevents craft getting stuck inside planets!)
    applyPlanetCollisions(s, stationsData);

    shipGroup.position.copy(s.position);
    shipGroup.rotation.copy(s.rotation);
}

function handleWarpFlight(state, shipGroup, stationsData) {
    const s = state.ship;
    const target = state.warpTargetPos;

    if (!target) return;

    const current = s.position;
    const dist = current.distanceTo(target);

    if (dist < 15) {
        state.isWarping = false;
        s.speed = 0;
        return;
    }

    const dir = new THREE.Vector3().subVectors(target, current).normalize();
    s.position.addScaledVector(dir, Math.min(dist * 0.08, 12));
    
    // Smoothly turn heading towards target
    const targetYaw = Math.atan2(-dir.x, -dir.z);
    s.yaw += (targetYaw - s.yaw) * 0.1;
    s.pitch = 0;
    s.roll = 0;
    s.rotation.set(0, s.yaw, 0, 'YXZ');
    s.speed = 8.0;

    applyPlanetCollisions(s, stationsData);

    shipGroup.position.copy(s.position);
    shipGroup.rotation.copy(s.rotation);
}

function applyPlanetCollisions(ship, stationsData) {
    const SAFE_COLLISION_RADIUS = 34; // Planet radius ~22 + ship radius & safety atmosphere
    stationsData.forEach(st => {
        const dist = ship.position.distanceTo(st.pos);
        if (dist < SAFE_COLLISION_RADIUS) {
            const pushDir = new THREE.Vector3().subVectors(ship.position, st.pos).normalize();
            // Restrict position to outside planet boundary
            ship.position.copy(st.pos).addScaledVector(pushDir, SAFE_COLLISION_RADIUS);
            
            // Dampen velocity component pointing into planet
            const dot = ship.velocity.dot(pushDir);
            if (dot < 0) {
                ship.velocity.sub(pushDir.clone().multiplyScalar(dot));
            }
            ship.speed *= 0.3;
        }
    });
}

function updateCameraPosition(camera, shipGroup, state) {
    const shipPos = shipGroup.position;

    if (state.cameraMode === 'chase') {
        const offset = new THREE.Vector3(0, 7, 24).applyEuler(shipGroup.rotation);
        const targetCamPos = new THREE.Vector3().addVectors(shipPos, offset);
        camera.position.lerp(targetCamPos, 0.1);
        camera.lookAt(new THREE.Vector3().addVectors(shipPos, new THREE.Vector3(0, 1, -10).applyEuler(shipGroup.rotation)));
    } else {
        camera.position.set(shipPos.x, shipPos.y + 40, shipPos.z + 70);
        camera.lookAt(shipPos);
    }
}

/* ─────────────────────────────────────────────────────────────────────────────
   6-AXIS CONTROLS BINDING & EVENT LISTENERS
   ───────────────────────────────────────────────────────────────────────────── */

function init6AxisControls(state, shipGroup, stationsData) {
    const s = state.ship;

    // Keyboard Flight Listeners
    window.addEventListener('keydown', (e) => {
        const k = e.key.toLowerCase();
        state.keys[k] = true;

        if (k === 'w' || e.key === 'ArrowUp') s.movingForward = true;
        if (k === 's' || e.key === 'ArrowDown') s.movingBackward = true;
        if (k === 'a' || e.key === 'ArrowLeft') s.turningLeft = true;
        if (k === 'd' || e.key === 'ArrowRight') s.turningRight = true;
        if (k === 'q') s.elevatingUp = true;
        if (k === 'e') s.elevatingDown = true;
        if (e.key === 'Shift') s.isBoosting = true;

        // Dock Station Shortcut [F] or [Space] or [Enter] when near
        if ((k === 'f' || e.key === ' ' || e.key === 'Enter') && state.nearestStation && !state.dockedStation) {
            dockAtStation(state.nearestStation, state);
        }

        // Close Modals & Menus on ESC Button press
        if (e.key === 'Escape') {
            if (state.dockedStation) {
                undockStation(state);
            }
            const warpNav = document.getElementById('warp-nav');
            if (warpNav) warpNav.classList.remove('mobile-open');
        }
    });

    window.addEventListener('keyup', (e) => {
        const k = e.key.toLowerCase();
        state.keys[k] = false;

        if (k === 'w' || e.key === 'ArrowUp') s.movingForward = false;
        if (k === 's' || e.key === 'ArrowDown') s.movingBackward = false;
        if (k === 'a' || e.key === 'ArrowLeft') s.turningLeft = false;
        if (k === 'd' || e.key === 'ArrowRight') s.turningRight = false;
        if (k === 'q') s.elevatingUp = false;
        if (k === 'e') s.elevatingDown = false;
        if (e.key === 'Shift') s.isBoosting = false;
    });

    // Bind On-Screen Touch / D-Pad Buttons
    bindButtonState('btn-ctrl-forward', (active) => { s.movingForward = active; });
    bindButtonState('btn-ctrl-back', (active) => { s.movingBackward = active; });
    bindButtonState('btn-ctrl-left', (active) => { s.turningLeft = active; });
    bindButtonState('btn-ctrl-right', (active) => { s.turningRight = active; });
    bindButtonState('btn-ctrl-up', (active) => { s.elevatingUp = active; });
    bindButtonState('btn-ctrl-down', (active) => { s.elevatingDown = active; });
    bindButtonState('btn-ctrl-boost', (active) => { s.isBoosting = active; });
}

function bindButtonState(btnId, callback) {
    const btn = document.getElementById(btnId);
    if (!btn) return;

    const start = (e) => { e.preventDefault(); callback(true); };
    const end = (e) => { e.preventDefault(); callback(false); };

    btn.addEventListener('mousedown', start);
    btn.addEventListener('mouseup', end);
    btn.addEventListener('mouseleave', end);

    btn.addEventListener('touchstart', start, { passive: false });
    btn.addEventListener('touchend', end, { passive: false });
    btn.addEventListener('touchcancel', end, { passive: false });
}

function initUIControls(state, stationsData) {
    // Mobile Navigation Menu Toggle
    const btnMenu = document.getElementById('hud-menu-toggle');
    const warpNav = document.getElementById('warp-nav');
    if (btnMenu && warpNav) {
        btnMenu.addEventListener('click', () => {
            warpNav.classList.toggle('mobile-open');
        });
    }

    // Unified Warp Drive Navigation Buttons (Desktop Nav & Mobile Quick Bar)
    const allWarpBtns = document.querySelectorAll('.warp-btn, .m-warp-btn');
    allWarpBtns.forEach(btn => {
        btn.addEventListener('click', (e) => {
            e.stopPropagation();
            const stationId = btn.getAttribute('data-station');
            const targetSt = stationsData.find(s => s.id === stationId);

            if (targetSt) {
                allWarpBtns.forEach(b => {
                    if (b.getAttribute('data-station') === stationId) {
                        b.classList.add('active');
                    } else {
                        b.classList.remove('active');
                    }
                });

                if (warpNav) warpNav.classList.remove('mobile-open');

                const offsetPos = new THREE.Vector3().copy(targetSt.pos).add(new THREE.Vector3(0, 15, 75));
                state.warpTargetPos = offsetPos;
                state.ship.position.copy(offsetPos); // Teleport ship position to target station for instant smooth docking
                state.isWarping = false;
                showToast(`Station accessed: ${targetSt.name} 🚀`);

                // Open station modal so mobile clients immediately get content
                dockAtStation(targetSt, state);
            }
        });
    });

    // Touch Flight Controls Toggle Button
    const btnFlightToggle = document.getElementById('toggle-flight-hud');
    const flightControlsEl = document.getElementById('flight-controls');
    if (btnFlightToggle && flightControlsEl) {
        btnFlightToggle.addEventListener('click', () => {
            const isActive = flightControlsEl.classList.toggle('active');
            btnFlightToggle.classList.toggle('active', isActive);

            if (isActive) {
                document.body.classList.add('flight-mode-active');
                if (screen.orientation && screen.orientation.lock) {
                    screen.orientation.lock('landscape').catch(() => {});
                }
                showToast('Flight Controls Enabled 🎮 (Rotate to Landscape)');
            } else {
                document.body.classList.remove('flight-mode-active');
                if (screen.orientation && screen.orientation.unlock) {
                    screen.orientation.unlock().catch(() => {});
                }
                showToast('Flight Controls Hidden 👁️');
            }
        });
    }

    // Dock Button & Prompt Trigger (Opens planet modal on tap/click)
    const triggerDockAction = (e) => {
        if (e) {
            e.preventDefault();
            e.stopPropagation();
        }
        const targetSt = state.nearestStation || state.closestStation || stationsData[0];
        if (targetSt) {
            dockAtStation(targetSt, state);
        }
    };

    const btnDock = document.getElementById('btn-dock-trigger');
    const promptDock = document.getElementById('docking-prompt');

    if (btnDock) {
        btnDock.addEventListener('click', triggerDockAction);
        btnDock.addEventListener('touchend', triggerDockAction);
    }
    if (promptDock) {
        promptDock.addEventListener('click', triggerDockAction);
        promptDock.addEventListener('touchend', triggerDockAction);
    }

    // Modal Close Trigger
    const btnModalClose = document.getElementById('station-modal-close');
    const modalOverlay = document.getElementById('station-modal-overlay');

    if (btnModalClose) {
        btnModalClose.addEventListener('click', () => undockStation(state));
    }

    if (modalOverlay) {
        modalOverlay.addEventListener('click', (e) => {
            if (e.target === modalOverlay) undockStation(state);
        });
    }

    // Camera Mode Switch
    const btnCam = document.getElementById('toggle-camera-btn');
    if (btnCam) {
        btnCam.addEventListener('click', () => {
            state.cameraMode = state.cameraMode === 'chase' ? 'orbit' : 'chase';
            showToast(`Camera mode: ${state.cameraMode.toUpperCase()} 🎥`);
        });
    }

    // Flight Guide Close
    const btnGuideClose = document.getElementById('close-guide-btn');
    const guideBar = document.getElementById('controls-guide');
    if (btnGuideClose && guideBar) {
        btnGuideClose.addEventListener('click', () => guideBar.style.display = 'none');
    }

    // Copy Email Buttons
    const copyEmailHandler = () => {
        navigator.clipboard.writeText('abdelrhmnallam@gmail.com').then(() => {
            showToast('Email copied to clipboard: abdelrhmnallam@gmail.com 📋');
        });
    };
    const btnCopyEmail = document.getElementById('btn-modal-copy-email');
    const btnCopyEmail2 = document.getElementById('btn-modal-copy-email-2');
    if (btnCopyEmail) btnCopyEmail.addEventListener('click', copyEmailHandler);
    if (btnCopyEmail2) btnCopyEmail2.addEventListener('click', copyEmailHandler);

    // Technical Expertise Matrix Skill Filtering
    const skillPills = document.querySelectorAll('.skill-pill');
    const skillCards = document.querySelectorAll('.sci-skill-card');

    skillPills.forEach(pill => {
        pill.addEventListener('click', () => {
            const cat = pill.getAttribute('data-cat');

            skillPills.forEach(p => p.classList.remove('active'));
            pill.classList.add('active');

            skillCards.forEach(card => {
                const cardCat = card.getAttribute('data-cat');
                if (cat === 'all' || cardCat === cat) {
                    card.style.display = 'block';
                } else {
                    card.style.display = 'none';
                }
            });
        });
    });

    // Deep Space Signal Contact Form (FormSubmit AJAX Integration)
    const contactForm = document.getElementById('sci-contact-form');
    if (contactForm) {
        contactForm.addEventListener('submit', (e) => {
            e.preventDefault();
            const submitBtn = document.getElementById('btn-submit-contact');
            const nameVal = document.getElementById('sci-name')?.value || '';
            const emailVal = document.getElementById('sci-email')?.value || '';
            const messageVal = document.getElementById('sci-message')?.value || '';

            if (submitBtn) {
                submitBtn.disabled = true;
                submitBtn.innerHTML = '<i class="fa-solid fa-spinner fa-spin"></i> TRANSMITTING SIGNAL...';
            }

            fetch('https://formsubmit.co/ajax/abdelrhmnallam@gmail.com', {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                    'Accept': 'application/json'
                },
                body: JSON.stringify({
                    name: nameVal,
                    email: emailVal,
                    message: messageVal,
                    _subject: `🚀 Portfolio Signal Transmission from ${nameVal}`,
                    _template: 'table'
                })
            })
            .then(res => res.json())
            .then(data => {
                if (submitBtn) {
                    submitBtn.disabled = false;
                    submitBtn.innerHTML = '<i class="fa-solid fa-paper-plane"></i> TRANSMIT SIGNAL NOW';
                }
                contactForm.reset();
                showToast('Signal transmitted successfully to abdelrhmnallam@gmail.com! 📡');
            })
            .catch(err => {
                console.error('Contact form submission error:', err);
                if (submitBtn) {
                    submitBtn.disabled = false;
                    submitBtn.innerHTML = '<i class="fa-solid fa-paper-plane"></i> TRANSMIT SIGNAL NOW';
                }
                showToast('Transmission failed. Please email abdelrhmnallam@gmail.com directly. ⚠️');
            });
        });
    }
}

/* ─────────────────────────────────────────────────────────────────────────────
   HUD TELEMETRY & PROXIMITY SYSTEM
   ───────────────────────────────────────────────────────────────────────────── */

function updateHUDAndRadar(state, shipGroup, stationsData) {
    const speedEl = document.getElementById('hud-speed');
    const speedFill = document.getElementById('speed-bar-fill');
    const targetNameEl = document.getElementById('hud-target-name');
    const targetDistEl = document.getElementById('hud-target-dist');
    const dockingPrompt = document.getElementById('docking-prompt');
    const promptStationName = document.getElementById('prompt-station-name');
    const radarBlipsContainer = document.getElementById('radar-blips');

    // Speedometer
    const currentKm = Math.round(state.ship.speed * 160);
    if (speedEl) speedEl.innerHTML = `${currentKm} <small>KM/S</small>`;
    if (speedFill) speedFill.style.width = `${Math.min((state.ship.speed / (state.ship.maxSpeed * state.ship.boostMultiplier)) * 100, 100)}%`;

    // Nearest Station Calculation
    let closestSt = null;
    let minDistance = Infinity;

    stationsData.forEach(st => {
        const dist = shipGroup.position.distanceTo(st.pos);
        if (dist < minDistance) {
            minDistance = dist;
            closestSt = st;
        }
    });

    state.closestStation = closestSt;
    state.nearestStation = (minDistance < 150) ? closestSt : null;

    if (targetNameEl && closestSt) {
        targetNameEl.textContent = closestSt.name;
        if (targetDistEl) targetDistEl.textContent = `DISTANCE: ${Math.round(minDistance)}M`;
    }

    // Docking Prompt Popup
    if (state.nearestStation && !state.dockedStation) {
        const isMobile = window.innerWidth <= 768;
        if (promptStationName) {
            promptStationName.textContent = isMobile ? state.nearestStation.name : `${state.nearestStation.name} PLANET`;
        }
        const dockBtnLabel = document.getElementById('btn-dock-label');
        if (dockBtnLabel) {
            dockBtnLabel.textContent = isMobile ? 'DOCK' : 'DOCK & ACCESS DATA [F]';
        }
        if (dockingPrompt) dockingPrompt.classList.add('active');
    } else {
        if (dockingPrompt) dockingPrompt.classList.remove('active');
    }

    // Spatial Radar Blips with Yaw Rotation & Colored Planet Labels
    if (radarBlipsContainer) {
        radarBlipsContainer.innerHTML = '';
        const shipPos = shipGroup.position;
        const shipYaw = state.ship.yaw;
        const cosYaw = Math.cos(shipYaw);
        const sinYaw = Math.sin(shipYaw);

        const scopeRadius = 38; // px scope radius
        const worldMaxDist = 650;
        const scaleFactor = scopeRadius / worldMaxDist;

        stationsData.forEach(st => {
            const worldDx = st.pos.x - shipPos.x;
            const worldDz = st.pos.z - shipPos.z;

            // Rotate into ship heading space (Z is forward -Z, X is right)
            const rotX = worldDx * cosYaw - worldDz * sinYaw;
            const rotZ = worldDx * sinYaw + worldDz * cosYaw;

            // In radar scope display: -rotZ is UP (forward), rotX is RIGHT
            let screenX = rotX * scaleFactor;
            let screenY = rotZ * scaleFactor;

            const dist = Math.hypot(screenX, screenY);
            if (dist > scopeRadius) {
                screenX = (screenX / dist) * scopeRadius;
                screenY = (screenY / dist) * scopeRadius;
            }

            const hexColor = '#' + st.color.toString(16).padStart(6, '0');

            const blip = document.createElement('div');
            blip.className = 'radar-blip';
            blip.style.left = `${45 + screenX}px`;
            blip.style.top = `${45 + screenY}px`;
            blip.style.backgroundColor = hexColor;
            blip.style.boxShadow = `0 0 8px ${hexColor}`;
            blip.title = `${st.name} (${Math.round(shipPos.distanceTo(st.pos))}m)`;

            // Mini planet indicator tag
            const label = document.createElement('span');
            label.className = 'radar-blip-label';
            label.textContent = st.name.split(' ')[0];
            label.style.color = hexColor;
            blip.appendChild(label);

            radarBlipsContainer.appendChild(blip);
        });
    }
}

/* ─────────────────────────────────────────────────────────────────────────────
   VIRTUAL TOUCH JOYSTICK CONTROLLER (MOBILE & FLIGHT BALL)
   ───────────────────────────────────────────────────────────────────────────── */

function initVirtualJoystick(state) {
    const joystickBase = document.getElementById('joystick-base');
    const joystickBall = document.getElementById('joystick-ball');
    if (!joystickBase || !joystickBall) return;

    let activeTouchId = null;
    let baseRect = null;
    const maxRadius = 40; // Max displacement in pixels

    function handleStart(clientX, clientY, touchId = null) {
        activeTouchId = touchId;
        baseRect = joystickBase.getBoundingClientRect();
        updateJoystickPosition(clientX, clientY);
    }

    function updateJoystickPosition(clientX, clientY) {
        if (!baseRect) baseRect = joystickBase.getBoundingClientRect();
        const centerX = baseRect.left + baseRect.width / 2;
        const centerY = baseRect.top + baseRect.height / 2;

        let deltaX = clientX - centerX;
        let deltaY = clientY - centerY;
        const dist = Math.hypot(deltaX, deltaY);

        if (dist > maxRadius) {
            deltaX = (deltaX / dist) * maxRadius;
            deltaY = (deltaY / dist) * maxRadius;
        }

        joystickBall.style.transform = `translate(${deltaX}px, ${deltaY}px)`;

        const normX = deltaX / maxRadius;
        const normY = deltaY / maxRadius;

        state.ship.analogYaw = normX;
        state.ship.analogPitch = normY;

        state.ship.turningLeft = normX < -0.2;
        state.ship.turningRight = normX > 0.2;
        state.ship.movingForward = normY < -0.2;
        state.ship.movingBackward = normY > 0.2;
    }

    function handleEnd() {
        activeTouchId = null;
        baseRect = null;
        joystickBall.style.transform = 'translate(0px, 0px)';
        state.ship.analogYaw = 0;
        state.ship.analogPitch = 0;
        state.ship.turningLeft = false;
        state.ship.turningRight = false;
        state.ship.movingForward = false;
        state.ship.movingBackward = false;
    }

    // Touch Event Listeners
    joystickBase.addEventListener('touchstart', (e) => {
        if (e.changedTouches.length > 0) {
            const touch = e.changedTouches[0];
            handleStart(touch.clientX, touch.clientY, touch.identifier);
        }
    }, { passive: true });

    window.addEventListener('touchmove', (e) => {
        if (activeTouchId !== null) {
            for (let i = 0; i < e.touches.length; i++) {
                if (e.touches[i].identifier === activeTouchId) {
                    updateJoystickPosition(e.touches[i].clientX, e.touches[i].clientY);
                    break;
                }
            }
        }
    }, { passive: true });

    window.addEventListener('touchend', (e) => {
        if (activeTouchId !== null) {
            for (let i = 0; i < e.changedTouches.length; i++) {
                if (e.changedTouches[i].identifier === activeTouchId) {
                    handleEnd();
                    break;
                }
            }
        }
    }, { passive: true });

    window.addEventListener('touchcancel', handleEnd, { passive: true });

    // Mouse Fallback Event Listeners (for testing joystick on desktop)
    let isMouseDown = false;
    joystickBase.addEventListener('mousedown', (e) => {
        isMouseDown = true;
        handleStart(e.clientX, e.clientY);
    });

    window.addEventListener('mousemove', (e) => {
        if (isMouseDown) {
            updateJoystickPosition(e.clientX, e.clientY);
        }
    });

    window.addEventListener('mouseup', () => {
        if (isMouseDown) {
            isMouseDown = false;
            handleEnd();
        }
    });
}

/* ─────────────────────────────────────────────────────────────────────────────
   DOCKING & MODAL MANAGEMENT
   ───────────────────────────────────────────────────────────────────────────── */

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

function showToast(msg) {
    const toast = document.getElementById('toast');
    const toastMsg = document.getElementById('toast-message');
    if (toast && toastMsg) {
        toastMsg.textContent = msg;
        toast.classList.add('show');
        setTimeout(() => {
            toast.classList.remove('show');
        }, 3200);
    }
}
