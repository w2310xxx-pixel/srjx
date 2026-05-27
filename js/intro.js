/**
 * 开场 → 粒子倒计时(3秒) → 标题入场 → 其余元素依次出现
 */
(function () {
    const introScreen = document.getElementById('intro-screen');
    const welcomePanel = document.getElementById('intro-welcome');
    const countdownPanel = document.getElementById('intro-countdown');
    const btnStart = document.getElementById('btn-start');
    const mainExperience = document.getElementById('main-experience');
    const titleWrap = document.getElementById('title-wrap');
    const canvasContainer = document.getElementById('canvas-container');
    const bgGlow = document.getElementById('bg-glow');
    const scene = window.introParticleScene;

    if (!introScreen || !btnStart || !mainExperience || !titleWrap) return;

    let counting = false;

    const REVEAL = {
        titleFadeIn: 700,
        titleSettle: 1500,
        gap: 550,
    };

    function runCountdown() {
        counting = true;
        welcomePanel.classList.add('hidden');
        countdownPanel.classList.remove('hidden');
        countdownPanel.setAttribute('aria-hidden', 'false');

        let n = 3;
        if (scene) scene.setDigit(n);

        const tick = setInterval(() => {
            n -= 1;
            if (n > 0) {
                if (scene) scene.setDigit(n);
            } else {
                clearInterval(tick);
                if (scene) scene.clearDigit();
                countdownPanel.classList.add('countdown-out');
                setTimeout(beginRevealSequence, 400);
            }
        }, 1000);
    }

    function beginRevealSequence() {
        if (scene) scene.stop();

        introScreen.classList.add('intro-fade-out');

        setTimeout(() => {
            introScreen.classList.add('hidden');
            introScreen.setAttribute('aria-hidden', 'true');

            mainExperience.classList.remove('main-hidden');
            mainExperience.setAttribute('aria-hidden', 'false');
            document.body.classList.remove('intro-active');
            document.body.classList.add('main-active', 'reveal-sequence');

            requestAnimationFrame(() => {
                titleWrap.classList.add('title-hero', 'title-hero-visible');
            });

            setTimeout(() => {
                titleWrap.classList.add('title-settle');
            }, REVEAL.titleFadeIn);

            setTimeout(() => {
                titleWrap.classList.remove('title-hero', 'title-hero-visible', 'title-settle');
                titleWrap.classList.add('title-landed');
                document.body.classList.add('title-ready');
                revealNext();
            }, REVEAL.titleFadeIn + REVEAL.titleSettle);
        }, 450);
    }

    function revealNext() {
        const steps = [
            () => { if (bgGlow) bgGlow.classList.add('reveal-in'); },
            () => {
                const mainBlessing = document.getElementById('main-blessing');
                if (mainBlessing) mainBlessing.classList.add('reveal-in');
            },
            () => {
                document.querySelectorAll('.blessing-side').forEach((el) => el.classList.add('reveal-in'));
            },
            () => {
                window.dispatchEvent(new CustomEvent('birthday:start'));
                if (canvasContainer) canvasContainer.classList.add('reveal-in');
            },
            () => {
                const album = document.querySelector('.album-container');
                if (album) album.classList.add('reveal-in');
            },
            () => {
                document.querySelectorAll('.photo-card').forEach((card, i) => {
                    setTimeout(() => card.classList.add('reveal-in'), i * 180);
                });
            },
        ];

        steps.forEach((step, i) => {
            setTimeout(step, i * REVEAL.gap);
        });
    }

    btnStart.addEventListener('click', () => {
        if (counting) return;
        btnStart.disabled = true;
        runCountdown();
    });
})();
