(() => {
    const container = document.querySelector('.projects-scroll');
    const toggle = document.querySelector('#projectsScrollToggle');
    if (!container || !toggle) return;

    const originalCards = Array.from(container.children);
    if (!originalCards.length) return;

    const clonedCards = originalCards.map(card => {
        const clone = card.cloneNode(true);
        clone.classList.add('project-card-clone');
        clone.classList.remove('aos-init', 'aos-animate');
        clone.removeAttribute('data-aos');
        clone.setAttribute('aria-hidden', 'true');
        clone.setAttribute('inert', '');
        container.append(clone);
        return clone;
    });

    const motionPreference = window.matchMedia('(prefers-reduced-motion: reduce)');
    const pixelsPerSecond = 20;
    const intervalMilliseconds = 20;
    const pixelsPerTick = pixelsPerSecond * intervalMilliseconds / 1000;
    let loopDistance = 0;
    let isRunning = !motionPreference.matches;
    let pointerIsDown = false;
    let pointerActivatingToggle = false;

    const updateToggle = () => {
        const action = isRunning ? 'Pause' : 'Resume';
        container.classList.toggle('is-auto-scrolling', isRunning);
        toggle.setAttribute('aria-label', `${action} automatic project scrolling`);
        toggle.title = `${action} automatic project scrolling`;
        toggle.innerHTML = `<i class="fa-solid ${isRunning ? 'fa-pause' : 'fa-play'}" aria-hidden="true"></i>`;
    };

    const measureLoop = () => {
        if (!clonedCards[ 0 ]) return;
        loopDistance = clonedCards[ 0 ].getBoundingClientRect().left - originalCards[ 0 ].getBoundingClientRect().left;
        if (loopDistance > 0 && container.scrollLeft >= loopDistance) {
            container.scrollLeft %= loopDistance;
        }
    };

    const wrapAtLoopBoundary = () => {
        if (loopDistance > 0 && container.scrollLeft >= loopDistance) {
            container.scrollLeft %= loopDistance;
        }
    };

    const advance = () => {
        const isInteracting = container.matches(':hover') || container.contains(document.activeElement) || pointerIsDown;
        if (isRunning && !isInteracting && document.visibilityState === 'visible' && loopDistance > 0) {
            container.scrollLeft += pixelsPerTick;
            wrapAtLoopBoundary();
        }
    };

    toggle.addEventListener('click', () => {
        pointerActivatingToggle = false;
        isRunning = !isRunning;
        updateToggle();
    });
    toggle.addEventListener('pointerdown', () => { pointerActivatingToggle = true; });
    toggle.addEventListener('focus', () => {
        if (isRunning && !pointerActivatingToggle) {
            isRunning = false;
            updateToggle();
        }
    });
    container.addEventListener('pointerdown', () => { pointerIsDown = true; });
    window.addEventListener('pointerup', () => {
        pointerIsDown = false;
        pointerActivatingToggle = false;
    });
    window.addEventListener('pointercancel', () => { pointerIsDown = false; });
    container.addEventListener('scroll', wrapAtLoopBoundary, { passive: true });
    window.addEventListener('resize', measureLoop);
    motionPreference.addEventListener('change', event => {
        if (event.matches) {
            isRunning = false;
            updateToggle();
        }
    });

    updateToggle();
    measureLoop();
    window.setInterval(advance, intervalMilliseconds);
})();