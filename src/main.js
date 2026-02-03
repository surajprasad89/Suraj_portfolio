import './style.css'
import { initCarousel } from './carousel.js';
import Lenis from 'lenis';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';

// Register ScrollTrigger
gsap.registerPlugin(ScrollTrigger);

// Initialize Lenis for Smooth Scrolling
const lenis = new Lenis({
    lerp: 0.1, // Smoothness (0-1)
    smooth: true,
});

function raf(time) {
    lenis.raf(time);
    requestAnimationFrame(raf);
}
requestAnimationFrame(raf);

// Animation: Fade in Hero Elements on Scroll
gsap.from(".hero-content > *", {
    scrollTrigger: {
        trigger: ".hero",
        start: "top center",
        toggleActions: "play none none reverse"
    },
    y: 30,
    opacity: 0,
    duration: 1,
    stagger: 0.1,
    ease: "power3.out"
});

// Animation: Reveal Carousel Section
gsap.from(".carousel-section", {
    scrollTrigger: {
        trigger: ".carousel-section",
        start: "top 75%", // When top of section hits 75% of viewport
        toggleActions: "play none none reverse"
    },
    opacity: 0,
    y: 50,
    duration: 1.2,
    ease: "power2.out"
});


// Theme Toggle Logic
const toggleBtn = document.getElementById('theme-toggle');
const theme = localStorage.getItem('theme');

// On mount
if (theme) {
    document.documentElement.setAttribute('data-theme', theme);
}

toggleBtn.addEventListener('click', () => {
    const currentTheme = document.documentElement.getAttribute('data-theme');
    const newTheme = currentTheme === 'dark' ? 'light' : 'dark';

    document.documentElement.setAttribute('data-theme', newTheme);
    localStorage.setItem('theme', newTheme);
});

console.log('Portfolio ready!');

// Initialize Carousel
// Initialize Carousel
initCarousel();
