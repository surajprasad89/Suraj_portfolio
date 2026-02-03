import gsap from 'gsap';

export function initCarousel() {
    const container = document.querySelector('.carousel-container');
    const bgText = document.querySelector('.carousel-bg-text');
    const cards = Array.from(document.querySelectorAll('.card'));
    const nextBtn = document.getElementById('nextBtn');
    const prevBtn = document.getElementById('prevBtn');

    if (!container || cards.length === 0) return;

    // --- Configuration ---
    const FRICTION = 0.92;
    const GAP_X = 350; // Spacing for translation

    // --- Dynamic Text Mapping ---
    const texts = [
        "DATA",
        "WEB DEV",
        "PYTHON",
        "AI / ML",
        "POWER BI"
    ];
    const totalCards = cards.length;

    // --- State ---
    let progress = 1000; // Start high to allow pull-back without negative index issues immediately
    let velocity = 0;
    let isDragging = false;
    let startX = 0;
    let lastX = 0;

    // --- Rendering Loop ---
    function updateCarousel() {
        // Physics
        if (!isDragging) {
            velocity *= FRICTION;
            progress += velocity;

            // Snap logic
            if (Math.abs(velocity) < 0.005) {
                const nearest = Math.round(progress);
                const dist = nearest - progress;
                progress += dist * 0.1;
            }
        }

        // Normalize progress for text
        // Modulo for positive index even if progress is huge/negative
        const normIndex = ((Math.round(progress) % totalCards) + totalCards) % totalCards;

        if (bgText.innerText !== texts[normIndex]) {
            bgText.innerText = texts[normIndex] || "PROJECTS";
        }

        cards.forEach((card, index) => {
            // --- INFINITE LOOP LOGIC ---
            // We want the card to stay close to the 'progress' value in a modular way.
            // If progress is 100, and card index is 0... distance should be treated relative to the wrap.
            // Easiest is to wrap the specific card's "virtual position".

            // 1. Calculate warped progress for this specific card
            // We essentially "tile" the cards infinitely.
            // Valid positions for card[index] are index, index + total, index - total...
            // We want the one closest to 'progress'.

            const loopGap = totalCards;
            // Calculate closest virtual index to the current progress
            const diff = index - progress;
            const closestWrappedDiff = ((diff % loopGap) + loopGap + (loopGap / 2)) % loopGap - (loopGap / 2);

            const distance = closestWrappedDiff;
            const absDistance = Math.abs(distance);

            // --- NEOTECH PHYSICS ---
            // 1. Translation: Move cards left/right
            const x = distance * GAP_X;

            // 2. Rotation: 0 for center, +/- 45 degrees for sides
            let rotateY = 0;
            if (distance < -0.5) rotateY = 45; // Left items face right
            else if (distance > 0.5) rotateY = -45; // Right items face left
            else {
                // Smooth transition through center
                rotateY = distance * -90;
            }

            // 3. Scale: Center 1.0, Sides 0.85
            let scale = 0.85;
            if (absDistance < 1) {
                scale = 0.85 + (0.15 * (1 - absDistance));
            }

            // 4. Z-Index and Opacity
            const zIndex = 100 - Math.round(absDistance * 10);
            const opacity = 1 - Math.min(absDistance * 0.3, 0.8);

            // Apply
            gsap.set(card, {
                x: x,
                rotationY: rotateY,
                scale: scale,
                opacity: opacity,
                zIndex: zIndex,
                z: -absDistance * 100,
                // Ensure visibility is managed for performance 
                display: opacity <= 0.05 ? 'none' : 'block'
            });

            // Active Class
            if (absDistance < 0.3) {
                if (!card.classList.contains('active')) card.classList.add('active');
                card.style.pointerEvents = 'auto';
            } else {
                if (card.classList.contains('active')) card.classList.remove('active');
                card.style.pointerEvents = 'none';
            }
        });
    }

    // --- Interaction ---
    function handleDown(e) {
        isDragging = true;
        startX = e.clientX || e.touches[0].clientX;
        lastX = startX;
        velocity = 0;
        container.style.cursor = 'grabbing';
    }

    function handleMove(e) {
        if (!isDragging) return;
        const clientX = e.clientX || (e.touches ? e.touches[0].clientX : 0);
        const deltaX = clientX - lastX;
        lastX = clientX;

        progress -= deltaX * 0.0025; // Sensitivity
        velocity = -deltaX * 0.0025;
    }

    function handleUp() {
        isDragging = false;
        container.style.cursor = 'grab';
    }

    container.addEventListener('wheel', (e) => {
        e.preventDefault();
        velocity += e.deltaY * 0.0005;
    }, { passive: false });

    // Buttons
    nextBtn.addEventListener('click', () => {
        gsap.to({ p: progress }, {
            p: Math.round(progress) + 1,
            duration: 0.6,
            ease: "power2.out",
            onUpdate: function () { progress = this.targets()[0].p; }
        });
    });

    prevBtn.addEventListener('click', () => {
        gsap.to({ p: progress }, {
            p: Math.round(progress) - 1,
            duration: 0.6,
            ease: "power2.out",
            onUpdate: function () { progress = this.targets()[0].p; }
        });
    });

    // Events
    container.addEventListener('mousedown', handleDown);
    window.addEventListener('mousemove', handleMove);
    window.addEventListener('mouseup', handleUp);
    container.addEventListener('touchstart', handleDown);
    window.addEventListener('touchmove', handleMove);
    window.addEventListener('touchend', handleUp);

    // Loop
    gsap.ticker.add(updateCarousel);
}
