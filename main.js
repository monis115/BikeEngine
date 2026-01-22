
gsap.registerPlugin(ScrollTrigger);

// --- LENIS SMOOTH SCROLL ---
// --- LENIS SMOOTH SCROLL ---
const lenis = new Lenis({
    duration: 1.5,
    easing: (t) => Math.min(1, 1.001 - Math.pow(2, -10 * t)),
    orientation: 'vertical',
    smoothWheel: true,
    wheelMultiplier: 1.2,
});

lenis.on('scroll', ScrollTrigger.update);

gsap.ticker.add((time) => {
    lenis.raf(time * 1000);
});

gsap.ticker.lagSmoothing(0);

// --- CUSTOM CURSOR ---
const cursor = document.getElementById('custom-cursor');
let cursorX = 0, cursorY = 0;
let targetX = 0, targetY = 0;

document.addEventListener('mousemove', (e) => {
    targetX = e.clientX;
    targetY = e.clientY;
});

function animateCursor() {
    cursorX += (targetX - cursorX) * 0.12;
    cursorY += (targetY - cursorY) * 0.12;
    cursor.style.left = cursorX + 'px';
    cursor.style.top = cursorY + 'px';
    requestAnimationFrame(animateCursor);
}
animateCursor();

// Cursor hover effects
const hoverTargets = document.querySelectorAll('.feature-card, .cta-button, a');
hoverTargets.forEach(el => {
    el.addEventListener('mouseenter', () => cursor.classList.add('active'));
    el.addEventListener('mouseleave', () => cursor.classList.remove('active'));
});

// --- MAGNETIC BUTTON EFFECT ---
const magneticElements = document.querySelectorAll('[data-magnetic]');
magneticElements.forEach(el => {
    el.addEventListener('mousemove', (e) => {
        const rect = el.getBoundingClientRect();
        const x = e.clientX - rect.left - rect.width / 2;
        const y = e.clientY - rect.top - rect.height / 2;
        gsap.to(el, {
            x: x * 0.35,
            y: y * 0.35,
            duration: 0.3,
            ease: 'power2.out'
        });
    });
    el.addEventListener('mouseleave', () => {
        gsap.to(el, {
            x: 0,
            y: 0,
            duration: 0.6,
            ease: 'elastic.out(1, 0.4)'
        });
    });
});

// --- BIKE CONFIGURATION ---
const bikes = [
    {
        id: 'ducati',
        folder: 'ducati',
        count: 200,
        images: [],
        loaded: 0,
        canvas: document.querySelector('#canvas-ducati'),
        context: document.querySelector('#canvas-ducati').getContext('2d'),
        frame: { index: 0 }
    },
    {
        id: 'bmw',
        folder: 'S1000R',
        count: 200,
        images: [],
        loaded: 0,
        canvas: document.querySelector('#canvas-bmw'),
        context: document.querySelector('#canvas-bmw').getContext('2d'),
        frame: { index: 0 }
    },
    {
        id: 'kawasaki',
        folder: 'Z1100',
        count: 200,
        images: [],
        loaded: 0,
        canvas: document.querySelector('#canvas-kawasaki'),
        context: document.querySelector('#canvas-kawasaki').getContext('2d'),
        frame: { index: 0 }
    }
];

const totalImages = bikes.reduce((acc, bike) => acc + bike.count, 0);
let totalLoaded = 0;
const progressBar = document.querySelector('.progress-fill');
const loader = document.querySelector('#loader');

const getFrameName = (index) => `ezgif-frame-${(index + 1).toString().padStart(3, '0')}.jpg`;

// --- PRELOAD IMAGES ---
function preloadImages() {
    document.querySelectorAll('.feature-card').forEach(card => card.classList.add('skeleton'));

    bikes.forEach(bike => {
        for (let i = 0; i < bike.count; i++) {
            const img = new Image();
            img.src = `${bike.folder}/${getFrameName(i)}`;
            img.onload = () => {
                bike.images[i] = img;
                bike.loaded++;
                totalLoaded++;
                updateProgress();
            };
            img.onerror = () => {
                bike.images[i] = null;
                totalLoaded++;
                updateProgress();
            };
        }
    });
}

function updateProgress() {
    const progress = totalLoaded / totalImages;
    gsap.to(progressBar, { width: `${progress * 100}%`, duration: 0.2 });

    if (totalLoaded === totalImages) {
        initSite();
    }
}

// --- SCROLL CONTROLS LOGIC ---
const scrollControls = document.getElementById('scroll-controls');
const scrollUpBtn = document.getElementById('scroll-up');
const scrollDownBtn = document.getElementById('scroll-down');

scrollUpBtn.addEventListener('click', () => {
    // Scroll up by viewport height or to top
    const target = Math.max(0, window.scrollY - window.innerHeight);
    lenis.scrollTo(target);
});

scrollDownBtn.addEventListener('click', () => {
    // Scroll down by viewport height
    const target = Math.min(document.body.scrollHeight, window.scrollY + window.innerHeight);
    lenis.scrollTo(target);
});

// Use Lenis scroll listener for visibility
lenis.on('scroll', ({ scroll }) => {
    if (scroll > 100) {
        scrollControls.classList.add('visible');
    } else {
        scrollControls.classList.remove('visible');
    }
});

// --- CANVAS RENDERING ---
// --- CANVAS RENDERING ---
function renderImage(bike) {
    const ctx = bike.context;
    const canvas = bike.canvas;
    const img = bike.images[Math.round(bike.frame.index)];

    if (!img) return;

    // Canvas dimensions are now handled by resizeCanvas()

    ctx.clearRect(0, 0, canvas.width, canvas.height);

    const imgRatio = img.width / img.height;
    const canvasRatio = canvas.width / canvas.height;

    let renderWidth, renderHeight, offsetX, offsetY;

    if (canvasRatio > imgRatio) {
        renderWidth = canvas.width;
        renderHeight = canvas.width / imgRatio;
        offsetX = 0;
        offsetY = (canvas.height - renderHeight) / 2;
    } else {
        renderWidth = canvas.height * imgRatio;
        renderHeight = canvas.height;
        offsetX = (canvas.width - renderWidth) / 2;
        offsetY = 0;
    }

    ctx.drawImage(img, offsetX, offsetY, renderWidth, renderHeight);
}

function resizeCanvas() {
    bikes.forEach(bike => {
        bike.canvas.width = window.innerWidth;
        bike.canvas.height = window.innerHeight;
        renderImage(bike); // Re-render immediately on resize
    });
}

window.addEventListener('resize', resizeCanvas);
// Initial resize
resizeCanvas();

// --- NUMBER COUNTER ANIMATION ---
function animateCounters() {
    const counters = document.querySelectorAll('.counter');
    counters.forEach(counter => {
        const target = parseFloat(counter.dataset.count);
        const isDecimal = counter.dataset.decimal === 'true';

        ScrollTrigger.create({
            trigger: counter,
            start: 'top 85%',
            once: true,
            onEnter: () => {
                gsap.fromTo(counter,
                    { textContent: 0 },
                    {
                        textContent: target,
                        duration: 2.5,
                        ease: 'power2.out',
                        snap: isDecimal ? { textContent: 0.1 } : { textContent: 1 },
                        onUpdate: function () {
                            if (isDecimal) {
                                counter.textContent = parseFloat(counter.textContent).toFixed(1);
                            } else {
                                counter.textContent = Math.round(parseFloat(counter.textContent));
                            }
                        }
                    }
                );
            }
        });
    });
}

// --- SCROLL REVEAL ANIMATIONS ---
function setupRevealAnimations() {
    // Reveal text elements (h2, h3 in bike sections)
    const revealTexts = document.querySelectorAll('.reveal-text');
    revealTexts.forEach(el => {
        gsap.to(el, {
            scrollTrigger: {
                trigger: el,
                start: 'top 90%',
                end: 'top 20%',
                scrub: 1,
                toggleActions: 'play reverse play reverse'
            },
            opacity: 1,
            y: 0,
            duration: 1,
            ease: 'power3.out'
        });
    });

    // Reveal up elements (section intros, specs, cards)
    const revealUps = document.querySelectorAll('.reveal-up');
    revealUps.forEach((el, index) => {
        gsap.to(el, {
            scrollTrigger: {
                trigger: el,
                start: 'top 90%',
                end: 'top 40%',
                scrub: 0.8,
                toggleActions: 'play reverse play reverse'
            },
            opacity: 1,
            y: 0,
            duration: 1,
            ease: 'power2.out'
        });
    });

    // Feature cards stagger animation on scroll
    const deepDives = document.querySelectorAll('.deep-dive');
    deepDives.forEach(section => {
        const cards = section.querySelectorAll('.feature-card');

        cards.forEach((card, i) => {
            gsap.to(card, {
                scrollTrigger: {
                    trigger: card,
                    start: 'top 85%',
                    end: 'top 30%',
                    scrub: 0.5,
                    toggleActions: 'play reverse play reverse'
                },
                opacity: 1,
                y: 0,
                duration: 0.8,
                delay: i * 0.05,
                ease: 'power2.out'
            });
        });
    });

    // Specs strip animation
    const specsStrips = document.querySelectorAll('.specs-strip');
    specsStrips.forEach(strip => {
        const items = strip.querySelectorAll('.spec-item');
        items.forEach((item, i) => {
            gsap.from(item, {
                scrollTrigger: {
                    trigger: strip,
                    start: 'top 80%',
                    toggleActions: 'play none none reverse'
                },
                opacity: 0,
                y: 30,
                duration: 0.6,
                delay: i * 0.1,
                ease: 'power2.out'
            });
        });
    });
}

// --- INITIALIZATION ---
function initSite() {
    document.querySelectorAll('.feature-card').forEach(card => card.classList.remove('skeleton'));

    // Fade out loader
    gsap.to(loader, {
        opacity: 0,
        duration: 1,
        pointerEvents: 'none',
        onComplete: () => {
            loader.style.display = 'none';
            bikes.forEach(bike => renderImage(bike));
        }
    });

    // Hero animations
    gsap.from("#hero .hero-label", {
        opacity: 0,
        y: 30,
        duration: 1,
        delay: 0.3,
        ease: "power3.out"
    });

    gsap.from("#hero .hero-content h1", {
        opacity: 0,
        y: 80,
        duration: 1.2,
        delay: 0.5,
        ease: "power3.out"
    });

    gsap.from("#hero .hero-content p", {
        opacity: 0,
        y: 40,
        duration: 1,
        delay: 0.8,
        ease: "power3.out"
    });

    gsap.from("#hero .scroll-arrow", {
        opacity: 0,
        y: -20,
        duration: 1,
        delay: 1.5,
        ease: "power3.out"
    });

    // Setup bike sections with scroll-driven animation
    bikes.forEach(bike => {
        const section = document.getElementById(bike.id);
        const textOverlay = section.querySelector('.text-block');
        const revealTexts = textOverlay.querySelectorAll('.reveal-text');
        const scrollTexts = section.querySelectorAll('.big-text');

        // Pin and animate frame sequence
        const tl = gsap.timeline({
            scrollTrigger: {
                trigger: section,
                start: "top top",
                end: "+=250%",
                pin: true,
                scrub: 0.1, // Faster scrub for responsiveness
                onUpdate: () => renderImage(bike)
            }
        });

        // Frame animation - spans entire timeline
        tl.to(bike.frame, {
            index: bike.count - 1,
            ease: "none",
            duration: 1
        });

        // Big Text Horizontal Scroll Animation
        if (scrollTexts.length > 0) {
            scrollTexts.forEach((text, i) => {
                // Different speeds for parallax
                const duration = 1;

                // Animate from 10vw (right) to -150vw (left)
                tl.fromTo(text,
                    { x: "10vw" },
                    {
                        x: "-150vw",
                        ease: "none",
                        duration: duration
                    },
                    0
                );
            });
        }

        // Text overlay animation - appears and disappears with scroll
        const overlayTimeline = gsap.timeline({
            scrollTrigger: {
                trigger: section,
                start: "top top",
                end: "+=250%",
                scrub: true
            }
        });

        // Use a more dynamic entrance
        revealTexts.forEach((el, i) => {
            // Reset state
            gsap.set(el, { autoAlpha: 0, y: 50, filter: "blur(10px)" });

            overlayTimeline.to(el, {
                autoAlpha: 1,
                y: 0,
                filter: "blur(0px)",
                duration: 0.1,
                ease: "power2.out"
            }, i * 0.05); // Stagger in
        });

        // Exit animation
        overlayTimeline.to(revealTexts, {
            autoAlpha: 0,
            y: -50,
            filter: "blur(10px)",
            duration: 0.1,
            ease: "power2.in"
        }, 0.8); // Fade out near the end
    });

    // Setup reveal animations
    setupRevealAnimations();

    // Animate number counters
    animateCounters();

    // Footer animations
    gsap.from('#footer .footer-tag', {
        scrollTrigger: {
            trigger: '#footer',
            start: 'top 80%',
        },
        opacity: 0,
        y: 40,
        duration: 0.8,
        ease: 'power3.out'
    });

    gsap.from('#footer h2', {
        scrollTrigger: {
            trigger: '#footer',
            start: 'top 75%',
        },
        opacity: 0,
        y: 60,
        duration: 1,
        delay: 0.2,
        ease: 'power3.out'
    });

    gsap.from('#footer .cta-button', {
        scrollTrigger: {
            trigger: '#footer',
            start: 'top 70%',
        },
        opacity: 0,
        y: 40,
        duration: 0.8,
        delay: 0.4,
        ease: 'power3.out'
    });

    gsap.from('#footer .footer-links', {
        scrollTrigger: {
            trigger: '#footer',
            start: 'top 65%',
        },
        opacity: 0,
        y: 30,
        duration: 0.8,
        delay: 0.6,
        ease: 'power3.out'
    });
}

// Start
preloadImages();
