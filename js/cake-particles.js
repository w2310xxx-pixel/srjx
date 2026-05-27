// 3D 粒子蛋糕 + 环绕星空粒子

const SCALE = 1.65;

const container = document.getElementById('canvas-container');
const scene = new THREE.Scene();

const camera = new THREE.PerspectiveCamera(60, window.innerWidth / window.innerHeight, 0.1, 1000);
camera.position.set(0, 14, 48);
camera.lookAt(0, 3, 0);

const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true });
renderer.setSize(window.innerWidth, window.innerHeight);
renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
container.appendChild(renderer.domElement);

const circleTexture = createCircleParticleTexture();

const palette = [
    '#ffffff', '#f0f8ff', '#e6f7ff', '#fffacd',
    '#ff1493', '#00ffff', '#9400d3', '#ffd700',
    '#ff6ec7', '#7b68ee', '#00ff7f', '#ff8c00',
    '#ff4500', '#e0b0ff', '#40e0d0', '#ffb6c1',
    '#b8c5ff', '#ffc0cb', '#7fff00', '#ff69b4', '#1e90ff', '#ffa07a',
];
const starPalette = [
    '#ffffff', '#ffffff', '#f5f5ff', '#e8f4ff', '#fff8e7',
    '#00ffff', '#ff8ec8', '#b8e0ff', '#ffd700', '#e0b0ff',
];
const flamePalette = ['#fff4a3', '#ffd54f', '#ff9800', '#ff5722', '#ff3d00'];

function pickColor(list) {
    const a = new THREE.Color(list[Math.floor(Math.random() * list.length)]);
    const b = new THREE.Color(list[Math.floor(Math.random() * list.length)]);
    return a.clone().lerp(b, 0.3 + Math.random() * 0.4);
}

function setColorAt(colors, i, color) {
    colors[i * 3] = color.r;
    colors[i * 3 + 1] = color.g;
    colors[i * 3 + 2] = color.b;
}

const R_BOTTOM = 12 * SCALE;
const R_TOP = 8 * SCALE;
const CAKE_Y_MIN = -5 * SCALE;
const CAKE_Y_MAX_TOP = 6 * SCALE;
const FLAME_BASE = 9.8 * SCALE;
const FLAME_TIP = 16.8 * SCALE;

const cakeCount = 24000;
const cakeGeometry = new THREE.BufferGeometry();
const cakePositions = new Float32Array(cakeCount * 3);
const cakeColors = new Float32Array(cakeCount * 3);
const particles = [];

for (let i = 0; i < cakeCount; i++) {
    let x, y, z;
    let type = 'cake';
    const rand = Math.random();

    if (rand < 0.36) {
        const radius = R_BOTTOM * Math.sqrt(Math.random());
        const theta = Math.random() * Math.PI * 2;
        x = Math.cos(theta) * radius;
        z = Math.sin(theta) * radius;
        y = CAKE_Y_MIN + Math.random() * (6 * SCALE);
        type = 'cake';
    } else if (rand < 0.62) {
        const radius = R_TOP * Math.sqrt(Math.random());
        const theta = Math.random() * Math.PI * 2;
        x = Math.cos(theta) * radius;
        z = Math.sin(theta) * radius;
        y = (1 + Math.random() * 5) * SCALE;
        type = 'cake';
    } else if (rand < 0.74) {
        const radius = (rand < 0.68 ? R_BOTTOM + 0.35 : R_TOP + 0.35) - Math.random() * 0.5;
        const theta = Math.random() * Math.PI * 2;
        x = Math.cos(theta) * radius;
        z = Math.sin(theta) * radius;
        y = rand < 0.68
            ? CAKE_Y_MIN + Math.random() * (6 * SCALE)
            : (1 + Math.random() * 5) * SCALE;
        type = 'cake';
    } else if (rand < 0.82) {
        // 表面慢速上升流带（少量，不破坏蛋糕形体）
        const layer = Math.random() < 0.5 ? R_BOTTOM : R_TOP;
        const radius = layer * (0.92 + Math.random() * 0.12);
        const theta = Math.random() * Math.PI * 2;
        x = Math.cos(theta) * radius;
        z = Math.sin(theta) * radius;
        y = CAKE_Y_MIN + Math.random() * (CAKE_Y_MAX_TOP - CAKE_Y_MIN);
        type = 'stream';
    } else if (rand < 0.86) {
        const theta = Math.random() * Math.PI * 2;
        const radius = Math.random() * 0.35 * SCALE;
        x = Math.cos(theta) * radius;
        z = Math.sin(theta) * radius;
        y = (6.2 + Math.random() * 1.8) * SCALE;
        type = 'candle';
    } else if (rand < 0.96) {
        const t = Math.pow(Math.random(), 0.55);
        const flameH = FLAME_BASE + t * (FLAME_TIP - FLAME_BASE);
        const spread = (1 - t) * 1.2 * SCALE;
        const theta = Math.random() * Math.PI * 2;
        const r = Math.random() * spread;
        x = Math.cos(theta) * r;
        z = Math.sin(theta) * r;
        y = flameH + (Math.random() - 0.5) * 0.3 * SCALE;
        type = 'flame';
    } else {
        const radius = (15 + Math.random() * 16) * SCALE;
        const theta = Math.random() * Math.PI * 2;
        x = Math.cos(theta) * radius;
        z = Math.sin(theta) * radius;
        y = (Math.random() * 24 - 8) * SCALE;
        type = 'spark';
    }

    cakePositions[i * 3] = x;
    cakePositions[i * 3 + 1] = y;
    cakePositions[i * 3 + 2] = z;

    const meta = {
        x, y, z, type,
        phase: Math.random() * Math.PI * 2,
    };

    if (type === 'stream') {
        meta.theta = Math.atan2(z, x);
        meta.radius = Math.sqrt(x * x + z * z) || layer;
        meta.flowY = y;
        meta.flowSpeed = 0.006 + Math.random() * 0.009;
        meta.spin = (Math.random() - 0.5) * 0.004;
    }

    particles.push(meta);

    if (type === 'candle') {
        setColorAt(cakeColors, i, pickColor(['#fff8dc', '#ffd700', '#ffec8b', '#ffffff']));
    } else if (type === 'flame') {
        const heat = (y - FLAME_BASE) / (FLAME_TIP - FLAME_BASE);
        const fc = pickColor(flamePalette);
        fc.lerp(new THREE.Color('#ffffff'), 0.2 + heat * 0.4);
        setColorAt(cakeColors, i, fc);
    } else if (type === 'cake') {
        const c = pickColor(palette);
        c.lerp(new THREE.Color('#ffffff'), 0.15 + Math.random() * 0.35);
        setColorAt(cakeColors, i, c);
    } else if (type === 'stream') {
        setColorAt(cakeColors, i, pickColor(palette).lerp(new THREE.Color('#ffffff'), 0.25 + Math.random() * 0.35));
    } else if (type === 'spark') {
        setColorAt(cakeColors, i, pickColor(starPalette));
    }
}

cakeGeometry.setAttribute('position', new THREE.BufferAttribute(cakePositions, 3));
cakeGeometry.setAttribute('color', new THREE.BufferAttribute(cakeColors, 3));

const cakeMaterial = new THREE.PointsMaterial({
    size: 0.24,
    map: circleTexture,
    vertexColors: true,
    transparent: true,
    opacity: 0.92,
    blending: THREE.AdditiveBlending,
    depthWrite: false,
    alphaTest: 0.01,
});

const cakeSystem = new THREE.Points(cakeGeometry, cakeMaterial);
scene.add(cakeSystem);

// --- 环绕星空粒子层 ---
const starCount = 14000;
const starGeometry = new THREE.BufferGeometry();
const starPositions = new Float32Array(starCount * 3);
const starColors = new Float32Array(starCount * 3);
const starMeta = [];

for (let i = 0; i < starCount; i++) {
    const shell = 14 * SCALE + Math.random() * 22 * SCALE;
    const theta = Math.random() * Math.PI * 2;
    const phi = Math.acos(2 * Math.random() - 1);
    const x = shell * Math.sin(phi) * Math.cos(theta);
    const y = (Math.random() * 28 - 10) * SCALE;
    const z = shell * Math.sin(phi) * Math.sin(theta);

    starPositions[i * 3] = x;
    starPositions[i * 3 + 1] = y;
    starPositions[i * 3 + 2] = z;

    const c = pickColor(starPalette);
    c.lerp(new THREE.Color('#ffffff'), 0.35 + Math.random() * 0.45);
    setColorAt(starColors, i, c);

    starMeta.push({
        x, y, z,
        orbit: 0.08 + Math.random() * 0.2,
        phase: Math.random() * Math.PI * 2,
        drift: 0.04 + Math.random() * 0.1,
        size: Math.random(),
    });
}

starGeometry.setAttribute('position', new THREE.BufferAttribute(starPositions, 3));
starGeometry.setAttribute('color', new THREE.BufferAttribute(starColors, 3));

const starMaterial = new THREE.PointsMaterial({
    size: 0.16,
    map: circleTexture,
    vertexColors: true,
    transparent: true,
    opacity: 0.85,
    blending: THREE.AdditiveBlending,
    depthWrite: false,
    alphaTest: 0.01,
});

const starSystem = new THREE.Points(starGeometry, starMaterial);
scene.add(starSystem);

const mouse = { x: 0, y: 0, targetX: 0, targetY: 0 };
const raycaster = new THREE.Raycaster();
const plane = new THREE.Plane(new THREE.Vector3(0, 0, 1), 0);

window.addEventListener('mousemove', (e) => {
    mouse.targetX = (e.clientX / window.innerWidth) * 2 - 1;
    mouse.targetY = -(e.clientY / window.innerHeight) * 2 + 1;
});

window.addEventListener('touchmove', (e) => {
    if (e.touches.length > 0) {
        mouse.targetX = (e.touches[0].clientX / window.innerWidth) * 2 - 1;
        mouse.targetY = -(e.touches[0].clientY / window.innerHeight) * 2 + 1;
    }
});

const clock = new THREE.Clock();
const cakeCenterY = 2.5 * SCALE;

function getStreamPosition(meta, time) {
    meta.flowY += meta.flowSpeed;
    if (meta.flowY > CAKE_Y_MAX_TOP) {
        meta.flowY = CAKE_Y_MIN;
    }
    meta.theta += meta.spin;
    const wobble = Math.sin(time * 1.1 + meta.phase) * 0.2;
    const r = meta.radius + wobble;
    return {
        x: Math.cos(meta.theta) * r,
        y: meta.flowY + Math.sin(time * 2 + meta.theta) * 0.08,
        z: Math.sin(meta.theta) * r,
    };
}

function animate() {
    requestAnimationFrame(animate);

    const time = clock.getElapsedTime();

    mouse.x += (mouse.targetX - mouse.x) * 0.1;
    mouse.y += (mouse.targetY - mouse.y) * 0.1;

    cakeSystem.rotation.y = time * 0.1;
    starSystem.rotation.y = time * 0.04;

    const cakeAttr = cakeGeometry.attributes.position;
    raycaster.setFromCamera(new THREE.Vector2(mouse.x, mouse.y), camera);
    const intersectPoint = new THREE.Vector3();
    raycaster.ray.intersectPlane(plane, intersectPoint);

    for (let i = 0; i < cakeCount; i++) {
        const meta = particles[i];
        let tx = meta.x;
        let ty = meta.y;
        let tz = meta.z;

        if (meta.type === 'cake') {
            ty += Math.sin(time * 1.8 + meta.phase) * 0.06;
            tx += Math.cos(time * 1.2 + meta.phase) * 0.03;
            tz += Math.sin(time * 1.4 + meta.phase) * 0.03;
        } else if (meta.type === 'stream') {
            const p = getStreamPosition(meta, time);
            tx = p.x;
            ty = p.y;
            tz = p.z;
        } else if (meta.type === 'flame') {
            const flicker = Math.sin(time * 14 + meta.x * 3) * 0.1 + Math.sin(time * 22 + meta.z * 2) * 0.07;
            ty += flicker * SCALE + Math.sin(time * 8) * 0.04 * SCALE;
            tx += Math.sin(time * 5 + meta.z) * 0.05 * SCALE;
            tz += Math.cos(time * 4.5 + meta.x) * 0.05 * SCALE;
        } else if (meta.type === 'candle') {
            ty += Math.sin(time * 3 + meta.x) * 0.02;
        } else if (meta.type === 'spark') {
            ty += Math.sin(time * 0.45 + meta.phase) * 0.35;
            tx += Math.cos(time * 0.35 + meta.phase) * 0.12;
            tz += Math.sin(time * 0.4 + meta.phase) * 0.12;
        }

        const cx = cakeAttr.getX(i);
        const cy = cakeAttr.getY(i);
        const cz = cakeAttr.getZ(i);
        const dx = intersectPoint.x - cx;
        const dy = intersectPoint.y - cy;
        const dist = Math.sqrt(dx * dx + dy * dy);
        const repel = 12 * SCALE;

        let lerpSpeed = 0.06;
        if (meta.type === 'flame') {
            lerpSpeed = 0.22;
        } else if (meta.type === 'cake' || meta.type === 'stream') {
            lerpSpeed = 1;
        }

        if (dist < repel && dist > 0.001) {
            const f = (repel - dist) / repel;
            const repelX = cx - (dx / dist) * f * 0.8;
            const repelY = cy - (dy / dist) * f * 0.8;
            cakeAttr.setX(i, repelX + (tx - repelX) * lerpSpeed);
            cakeAttr.setY(i, repelY + (ty - repelY) * lerpSpeed);
            cakeAttr.setZ(i, cz + (tz - cz) * lerpSpeed);
        } else {
            cakeAttr.setX(i, cx + (tx - cx) * lerpSpeed);
            cakeAttr.setY(i, cy + (ty - cy) * lerpSpeed);
            cakeAttr.setZ(i, cz + (tz - cz) * lerpSpeed);
        }
    }
    cakeAttr.needsUpdate = true;

    const starAttr = starGeometry.attributes.position;
    for (let i = 0; i < starCount; i++) {
        const m = starMeta[i];
        const angle = time * m.orbit + m.phase;
        const rise = Math.sin(time * m.drift + m.phase) * 0.35;
        const x = m.x * Math.cos(angle * 0.3) - m.z * Math.sin(angle * 0.3);
        const z = m.x * Math.sin(angle * 0.3) + m.z * Math.cos(angle * 0.3);
        const y = m.y + rise + Math.sin(time * 0.6 + m.phase) * 0.5;
        starAttr.setXYZ(i, x, y, z);
    }
    starAttr.needsUpdate = true;

    camera.position.x = mouse.x * 4;
    camera.position.y = 14 + mouse.y * 2;
    camera.lookAt(0, cakeCenterY, 0);

    renderer.render(scene, camera);
}

let running = false;

function startExperience() {
    if (running) return;
    running = true;
    animate();
}

window.addEventListener('birthday:start', startExperience);

window.addEventListener('resize', () => {
    camera.aspect = window.innerWidth / window.innerHeight;
    camera.updateProjectionMatrix();
    renderer.setSize(window.innerWidth, window.innerHeight);
});
