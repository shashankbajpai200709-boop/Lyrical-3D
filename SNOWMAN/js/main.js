/**
 * ============================================================================
 * SNOWMAN BY SIA — 3D WINTER NIGHT EXPERIENCE: BOOTSTRAP & APPLICATION CORE
 * ============================================================================
 * Manages the "Enter the Winter" intro transition, initializes the 3D WebGL
 * canvas, kicks off Web Audio API playback, and binds all subsystems.
 * ============================================================================
 */

(function () {
  'use strict';

  class WinterApp {
    constructor() {
      this.introOverlay = document.getElementById('intro-overlay');
      this.enterBtn = document.getElementById('btn-enter-winter');
      this.canvasContainer = document.getElementById('webgl-canvas-container');
      this.isStarted = false;

      this.initIntro();
    }

    initIntro() {
      if (!this.enterBtn) return;

      this.enterBtn.addEventListener('click', () => {
        this.enterExperience();
      });

      // Quick fallback: if user presses Enter or Space on intro screen
      window.addEventListener('keydown', e => {
        if (!this.isStarted && (e.key === 'Enter' || e.code === 'Space')) {
          this.enterExperience();
        }
      });
    }

    async enterExperience() {
      if (this.isStarted) return;
      this.isStarted = true;

      // 1. Fade out intro overlay smoothly with GSAP or CSS class
      if (window.gsap) {
        window.gsap.to(this.introOverlay, {
          opacity: 0,
          scale: 1.05,
          duration: 1.6,
          ease: 'power2.inOut',
          onComplete: () => {
            this.introOverlay.style.display = 'none';
          }
        });
      } else {
        this.introOverlay.classList.add('fade-out');
        setTimeout(() => {
          this.introOverlay.style.display = 'none';
        }, 1600);
      }

      // 2. Initialize 3D WebGL Scene
      try {
        window.appScene = new window.WinterScene(this.canvasContainer);
        window.appScene.start();
      } catch (err) {
        console.error('Failed to initialize 3D WebGL Scene:', err);
        alert('WebGL initialization failed. Please make sure hardware acceleration is enabled in your browser.');
        return;
      }

      // 3. Initialize Settings UI & HUD
      window.appUI = new window.WinterUIManager();

      // 4. Start Audio (Snowman by Sia procedural piano/music-box or loaded track)
      if (window.WinterAudio) {
        window.WinterAudio.start();
      }

      console.log('❄️ Welcome to the Winter Night — Snowman by Sia ❄️');
    }
  }

  // DOM Ready
  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', () => {
      window.app = new WinterApp();
    });
  } else {
    window.app = new WinterApp();
  }
})();
