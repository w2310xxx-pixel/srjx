/**
 * 开场：流动星空 + 粒子化倒计时数字
 */
(function () {
    const canvas = document.getElementById('intro-particles-canvas');
    if (!canvas) return;

    const ctx = canvas.getContext('2d');
    let width = 0;
    let height = 0;
    let stars = [];
    let digitParticles = [];
    let ambient = [];
    let currentDigit = null;
    let pulse = 0;
    let bounce = 0;
    let running = false;
    let rafId = null;

    const STAR_COUNT = 680;
    const AMBIENT_COUNT = 320;
    const DIGIT_SAMPLE_STEP = 5;

    function resize() {
        width = window.innerWidth;
        height = window.innerHeight;
        canvas.width = width;
        canvas.height = height;
    }

    function initField() {
        stars = [];
        for (let i = 0; i < STAR_COUNT; i++) {
            stars.push({
                x: Math.random() * width,
                y: Math.random() * height,
                z: Math.random(),
                speed: 0.15 + Math.random() * 0.55,
                size: 0.6 + Math.random() * 1.8,
                phase: Math.random() * Math.PI * 2,
            });
        }
        ambient = [];
        for (let i = 0; i < AMBIENT_COUNT; i++) {
            ambient.push({
                x: Math.random() * width,
                y: Math.random() * height,
                vx: (Math.random() - 0.5) * 0.25,
                vy: (Math.random() - 0.5) * 0.25,
                size: 1 + Math.random() * 2.2,
                hue: Math.random() > 0.5 ? 190 : 320,
            });
        }
    }

    function sampleDigitPoints(char) {
        const w = 420;
        const h = 510;
        const off = document.createElement('canvas');
        off.width = w;
        off.height = h;
        const octx = off.getContext('2d');
        octx.fillStyle = '#fff';
        octx.font = `900 ${h * 0.72}px SimHei, Microsoft YaHei, sans-serif`;
        octx.textAlign = 'center';
        octx.textBaseline = 'middle';
        octx.fillText(char, w / 2, h / 2);
        const data = octx.getImageData(0, 0, w, h).data;
        const points = [];
        for (let y = 0; y < h; y += DIGIT_SAMPLE_STEP) {
            for (let x = 0; x < w; x += DIGIT_SAMPLE_STEP) {
                const a = data[(y * w + x) * 4 + 3];
                if (a > 120) points.push({ x, y });
            }
        }
        return { points, w, h };
    }

    function buildDigitParticles(digit) {
        const { points, w, h } = sampleDigitPoints(String(digit));
        const cx = width / 2;
        const cy = height / 2;
        const scale = Math.min(width * 0.5 / w, height * 0.55 / h);
        const targets = points.map((p) => ({
            tx: cx + (p.x - w / 2) * scale,
            ty: cy + (p.y - h / 2) * scale,
        }));

        const prev = digitParticles;
        const count = Math.max(targets.length, 1200);
        digitParticles = [];

        for (let i = 0; i < count; i++) {
            const t = targets[i % targets.length];
            const p = prev[i % prev.length];
            digitParticles.push({
                x: p ? p.x : cx + (Math.random() - 0.5) * 40,
                y: p ? p.y : cy + (Math.random() - 0.5) * 40,
                tx: t.tx,
                ty: t.ty,
                vx: 0,
                vy: 0,
                size: 1.2 + Math.random() * 1.6,
                bright: 0.4 + Math.random() * 0.6,
            });
        }

        currentDigit = digit;
        pulse = 1;
        bounce = 1;
    }

    function updateStars(t) {
        for (const s of stars) {
            s.y -= s.speed * (0.6 + s.z);
            s.x += Math.sin(t * 0.4 + s.phase) * 0.08;
            if (s.y < -4) {
                s.y = height + 4;
                s.x = Math.random() * width;
            }
            if (s.x < 0) s.x = width;
            if (s.x > width) s.x = 0;
        }
    }

    function draw() {
        const t = performance.now() * 0.001;
        updateStars(t);

        pulse *= 0.92;
        bounce *= 0.88;
        const flicker = 0.55 + pulse * 0.45 + Math.sin(t * 18) * bounce * 0.15;

        // 背景闪烁：当有数字时，背景透明度随flicker变化
        const bgAlpha = currentDigit !== null ? 0.22 + (1 - flicker) * 0.15 : 0.22;
        ctx.fillStyle = `rgba(5, 5, 16, ${bgAlpha})`;
        ctx.fillRect(0, 0, width, height);

        for (const s of stars) {
            const tw = 0.45 + Math.sin(t * 2 + s.phase) * 0.25;
            ctx.beginPath();
            ctx.arc(s.x, s.y, s.size * tw, 0, Math.PI * 2);
            const white = 0.45 + s.z * 0.55;
            ctx.fillStyle = `rgba(255,255,255,${white})`;
            ctx.fill();
        }

        for (const a of ambient) {
            a.x += a.vx;
            a.y += a.vy;
            if (a.x < 0 || a.x > width) a.vx *= -1;
            if (a.y < 0 || a.y > height) a.vy *= -1;
            const b = (0.12 + Math.sin(t * 3 + a.x) * 0.08) * flicker;
            ctx.beginPath();
            ctx.arc(a.x, a.y, a.size, 0, Math.PI * 2);
            ctx.fillStyle = a.hue === 190
                ? `rgba(0,255,255,${b})`
                : `rgba(255,105,180,${b})`;
            ctx.fill();
        }

        if (currentDigit !== null) {
            const scaleBounce = 1 + bounce * 0.12;
            const cx = width / 2;
            const cy = height / 2;

            // 3D立体效果：绘制多层粒子（背景、中景、前景）
            for (const p of digitParticles) {
                p.x += (p.tx - p.x) * 0.11 + p.vx;
                p.y += (p.ty - p.y) * 0.11 + p.vy;
                p.vx *= 0.86;
                p.vy *= 0.86;

                const dx = (p.x - cx) / width;
                const dy = (p.y - cy) / height;
                const px = cx + dx * width * scaleBounce;
                const py = cy + dy * height * scaleBounce;

                const alpha = Math.min(1, p.bright * flicker);
                const r = p.size * (1 + pulse * 0.35);

                // 3D层深度（0=最远，1=最近）
                const depth = Math.random();

                // 根据深度调整颜色和大小
                const colorVariant = Math.random();
                let color1, color2, shadowColor;

                if (depth < 0.3) {
                    // 背景层 - 深色阴影
                    color1 = `rgba(148, 0, 211, ${alpha * 0.4})`;
                    color2 = `rgba(255, 20, 147, ${alpha * 0.3})`;
                    shadowColor = `rgba(0, 0, 0, ${alpha * 0.2})`;
                    const shadowR = r * 1.3;
                    const grad = ctx.createRadialGradient(px + 3, py + 3, 0, px + 3, py + 3, shadowR);
                    grad.addColorStop(0, shadowColor);
                    grad.addColorStop(1, 'rgba(0,0,0,0)');
                    ctx.fillStyle = grad;
                    ctx.beginPath();
                    ctx.arc(px + 3, py + 3, shadowR, 0, Math.PI * 2);
                    ctx.fill();
                } else if (depth < 0.7) {
                    // 中景层 - 主体颜色
                    if (colorVariant < 0.33) {
                        color1 = `rgba(255, 20, 147, ${alpha * 0.9})`;
                        color2 = `rgba(0, 255, 255, ${alpha * 0.7})`;
                    } else if (colorVariant < 0.66) {
                        color1 = `rgba(255, 255, 255, ${alpha * 0.95})`;
                        color2 = `rgba(255, 20, 147, ${alpha * 0.75})`;
                    } else {
                        color1 = `rgba(0, 255, 255, ${alpha * 0.9})`;
                        color2 = `rgba(255, 215, 0, ${alpha * 0.75})`;
                    }
                    const grad = ctx.createRadialGradient(px, py, 0, px, py, r);
                    grad.addColorStop(0, color1);
                    grad.addColorStop(0.45, color2);
                    grad.addColorStop(1, 'rgba(0,0,0,0)');
                    ctx.fillStyle = grad;
                    ctx.beginPath();
                    ctx.arc(px, py, r, 0, Math.PI * 2);
                    ctx.fill();
                } else {
                    // 前景层 - 高光
                    const highlightR = r * 0.6;
                    const grad = ctx.createRadialGradient(px - 1, py - 1, 0, px, py, highlightR);
                    grad.addColorStop(0, `rgba(255, 255, 255, ${alpha})`);
                    grad.addColorStop(0.5, `rgba(200, 240, 255, ${alpha * 0.8})`);
                    grad.addColorStop(1, 'rgba(255,255,255,0)');
                    ctx.fillStyle = grad;
                    ctx.beginPath();
                    ctx.arc(px - 1, py - 1, highlightR, 0, Math.PI * 2);
                    ctx.fill();
                }
            }
        }
    }

    function loop() {
        if (!running) return;
        draw();
        rafId = requestAnimationFrame(loop);
    }

    function start() {
        if (running) return;
        resize();
        initField();
        running = true;
        loop();
    }

    function stop() {
        running = false;
        if (rafId) cancelAnimationFrame(rafId);
    }

    window.introParticleScene = {
        start,
        stop,
        setDigit(digit) {
            buildDigitParticles(digit);
        },
        clearDigit() {
            currentDigit = null;
            digitParticles = [];
        },
    };

    window.addEventListener('resize', () => {
        resize();
        if (currentDigit !== null) buildDigitParticles(currentDigit);
    });

    start();
})();
