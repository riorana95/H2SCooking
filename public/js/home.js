/**
 * home.js — Landing page interactions
 * Handles scroll animations, navigation effects, and smooth scrolling.
 */

(function () {
  "use strict";

  // ── Navigation scroll effect ───────────────────────────────
  const nav = document.getElementById("mainNav");

  function handleNavScroll() {
    if (window.scrollY > 50) {
      nav.classList.add("scrolled");
    } else {
      nav.classList.remove("scrolled");
    }
  }

  window.addEventListener("scroll", handleNavScroll, { passive: true });
  handleNavScroll(); // Check initial state

  // ── Smooth scroll for anchor links ─────────────────────────
  document.querySelectorAll('a[href^="#"]').forEach((anchor) => {
    anchor.addEventListener("click", (e) => {
      e.preventDefault();
      const target = document.querySelector(anchor.getAttribute("href"));
      if (target) {
        const offset = parseInt(
          getComputedStyle(document.documentElement).getPropertyValue(
            "--nav-height"
          ),
          10
        ) || 72;
        
        window.scrollTo({
          top: target.offsetTop - offset,
          behavior: "smooth",
        });
      }
    });
  });

  // ── Intersection Observer for scroll reveal ────────────────
  const revealElements = document.querySelectorAll(".reveal");

  if (revealElements.length > 0) {
    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add("visible");
            observer.unobserve(entry.target); // Only animate once
          }
        });
      },
      {
        threshold: 0.15,
        rootMargin: "0px 0px -40px 0px",
      }
    );

    revealElements.forEach((el) => observer.observe(el));
  }

  // ── Staggered reveal for feature cards ─────────────────────
  const featureCards = document.querySelectorAll(".feature-card.reveal");
  featureCards.forEach((card, index) => {
    card.style.transitionDelay = `${index * 0.1}s`;
  });

  const stepCards = document.querySelectorAll(".step.reveal");
  stepCards.forEach((card, index) => {
    card.style.transitionDelay = `${index * 0.15}s`;
  });
})();
