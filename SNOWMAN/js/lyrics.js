/**
 * ============================================================================
 * SNOWMAN BY SIA — 3D WINTER NIGHT EXPERIENCE: SYNCHRONIZED LYRICS ENGINE
 * ============================================================================
 * Synchronizes with real-time audio playback (`audio.currentTime`),
 * provides smooth floating typographic fades, and supports custom JSON importing.
 * ============================================================================
 */

(function () {
  'use strict';

  // Backup for browsers opened directly from disk, where fetch() cannot read
  // the editable JSON file. The external data/lyrics.json remains preferred.
  const FALLBACK_LYRICS = [
    { time: 0.0, text: '❄️ Winter Night · Snowman by Sia ❄️' },
    { time: 7.5, text: "Don't cry, snowman, not in front of me" },
    { time: 14.8, text: "Who'll catch your tears if you can't catch me, darling?" },
    { time: 22.0, text: "Don't cry, snowman, don't leave me this way" },
    { time: 29.2, text: "A puddle of water can't hold me, baby" },
    { time: 35.8, text: "Can't hold me, baby" },
    { time: 39.5, text: "Don't cry, snowman, don't you fear the sun" },
    { time: 46.8, text: "Who'll carry me without legs to run, honey?" },
    { time: 54.0, text: "Don't cry, snowman, don't you shed a tear" },
    { time: 61.2, text: "Who'll hear my secrets if you are not here, baby?" },
    { time: 68.0, text: "So come on, let's go" },
    { time: 71.5, text: "Let's go below zero and hide from the sun" },
    { time: 79.0, text: 'I love you forever where we\'ll have some fun' },
    { time: 86.2, text: "Yes, let's hit the North Pole and live happily" },
    { time: 93.5, text: "Please don't cry no tears now, it's Christmas, baby" },
    { time: 100.8, text: 'My snowman and me' },
    { time: 108.0, text: 'My snowman and me' },
    { time: 115.5, text: 'Baby...' },
    { time: 120.0, text: "Don't cry, snowman, don't you fear the sun" },
    { time: 127.2, text: "Who'll carry me without legs to run, honey?" },
    { time: 134.5, text: "Don't cry, snowman, don't you shed a tear" },
    { time: 141.8, text: "Who'll hear my secrets if you are not here, baby?" },
    { time: 148.5, text: "So come on, let's go" },
    { time: 152.0, text: "Let's go below zero and hide from the sun" },
    { time: 159.5, text: 'I love you forever where we\'ll have some fun' },
    { time: 166.8, text: "Yes, let's hit the North Pole and live happily" },
    { time: 174.0, text: "Please don't cry no tears now, it's Christmas, baby" },
    { time: 181.2, text: 'My snowman and me' },
    { time: 188.5, text: 'My snowman and me' },
    { time: 196.0, text: 'Baby... ✨' }
  ];

  class LyricsEngine {
    constructor() {
      this.lyrics = [];
      this.currentIndex = -1;
      this.container = null;
      this.activeLineEl = null;
      this.prevLineEl = null;
      this.nextLineEl = null;
      this.enabled = true;
      this.syncOffset = 0.0; // user offset in seconds
      this.transitionToken = 0;

      this.initElements();
      this.loadDefaultLyrics();
      this.listenToAudio();
      this.applyConfig();
    }

    initElements() {
      // Find or create lyrics overlay container
      this.container = document.getElementById('lyrics-container');
      if (!this.container) {
        this.container = document.createElement('div');
        this.container.id = 'lyrics-container';
        this.container.className = 'lyrics-overlay';
        document.body.appendChild(this.container);
      }

      this.container.innerHTML = `
        <div class="lyrics-card">
          <div class="lyric-line lyric-prev" id="lyric-prev"></div>
          <div class="lyric-line lyric-active" id="lyric-active">
            <span class="lyric-text" id="lyric-active-text">Winter Night · Snowman by Sia</span>
          </div>
          <div class="lyric-line lyric-next" id="lyric-next"></div>
        </div>
      `;

      this.prevLineEl = document.getElementById('lyric-prev');
      this.activeLineEl = document.getElementById('lyric-active-text');
      this.nextLineEl = document.getElementById('lyric-next');
    }

    async loadDefaultLyrics() {
      this.lyrics = this.validateLyrics(FALLBACK_LYRICS);
      try {
        const response = await fetch(new URL('data/lyrics.json', document.baseURI));
        if (response.ok) {
          const cues = await response.json();
          this.lyrics = this.validateLyrics(cues);
        }
      } catch (err) {
        console.info('Using the built-in lyric backup because data/lyrics.json could not be fetched.');
      }
      this.currentIndex = -1;
      this.updateTime(window.WinterAudio ? window.WinterAudio.currentTime || 0 : 0);
    }

    validateLyrics(cues) {
      if (!Array.isArray(cues)) throw new Error('Lyrics JSON must be an array.');
      const valid = cues.every(cue =>
        cue && Number.isFinite(cue.time) && cue.time >= 0 &&
        typeof cue.text === 'string' && cue.text.trim().length > 0
      );
      if (!valid) throw new Error('Each cue needs a non-negative numeric time and non-empty text.');
      return cues.map(cue => ({ time: cue.time, text: cue.text.trim() }))
        .sort((a, b) => a.time - b.time);
    }

    sortLyrics() {
      this.lyrics.sort((a, b) => a.time - b.time);
    }

    listenToAudio() {
      if (!window.WinterAudio) return;

      window.WinterAudio.subscribe((event, data) => {
        if (event === 'timeupdate') {
          this.updateTime(data.currentTime);
        } else if (event === 'seeked' || event === 'play') {
          this.currentIndex = -1; // force refresh
          this.updateTime(data.currentTime);
        }
      });

      // Listen to config changes
      if (window.WinterConfig) {
        window.WinterConfig.subscribe((path, value) => {
          if (path.startsWith('lyrics.')) {
            this.applyConfig();
          }
        });
      }
    }

    applyConfig() {
      if (!window.WinterConfig) return;
      const conf = window.WinterConfig.state.lyrics;
      this.enabled = conf.enabled;
      this.syncOffset = conf.syncOffset || 0.0;

      if (this.container) {
        this.container.style.display = this.enabled ? 'block' : 'none';
        this.container.setAttribute('data-position', conf.position || 'center-bottom');
        if (conf.fontSize) {
          this.activeLineEl.style.fontSize = `${conf.fontSize}rem`;
        }
      }
    }

    updateTime(currentTime) {
      if (!this.enabled || !this.lyrics || this.lyrics.length === 0) return;

      const t = currentTime + this.syncOffset;

      // Find current active lyric line
      let idx = -1;
      for (let i = 0; i < this.lyrics.length; i++) {
        if (t >= this.lyrics[i].time) {
          idx = i;
        } else {
          break;
        }
      }

      if (idx !== this.currentIndex) {
        this.currentIndex = idx;
        this.renderCurrentLyrics();
      }
    }

    renderCurrentLyrics() {
      if (this.currentIndex === -1) {
        this.prevLineEl.textContent = '';
        this.transitionActiveLine('✨ Listening to the winter wind...');
        this.nextLineEl.textContent = this.lyrics[0] ? this.lyrics[0].text : '';
        return;
      }

      const current = this.lyrics[this.currentIndex];
      const prev = this.currentIndex > 0 ? this.lyrics[this.currentIndex - 1] : null;
      const next = this.currentIndex < this.lyrics.length - 1 ? this.lyrics[this.currentIndex + 1] : null;

      this.transitionActiveLine(current.text);
      this.prevLineEl.textContent = prev ? prev.text : '';
      this.nextLineEl.textContent = next ? next.text : '';
    }

    transitionActiveLine(text) {
      const el = this.activeLineEl;
      if (!el || el.textContent === text) return;

      if (window.gsap) {
        window.gsap.killTweensOf(el);
        window.gsap.to(el, {
          opacity: 0,
          y: -7,
          filter: 'blur(6px)',
          duration: 0.24,
          ease: 'power1.in',
          onComplete: () => {
            el.textContent = text;
            window.gsap.fromTo(el,
              { opacity: 0, y: 10, filter: 'blur(6px)' },
              { opacity: 1, y: 0, filter: 'blur(0px)', duration: 0.62, ease: 'power2.out' }
            );
          }
        });
        return;
      }

      const token = ++this.transitionToken;
      el.classList.remove('lyric-entering');
      el.classList.add('lyric-leaving');
      window.setTimeout(() => {
        if (token !== this.transitionToken) return;
        el.textContent = text;
        el.classList.remove('lyric-leaving');
        el.classList.add('lyric-entering');
        window.setTimeout(() => {
          if (token === this.transitionToken) el.classList.remove('lyric-entering');
        }, 650);
      }, 230);
    }

    importLyricsFile(file) {
      const reader = new FileReader();
      reader.onload = (e) => {
        try {
          const parsed = JSON.parse(e.target.result);
          if (Array.isArray(parsed) && parsed.length > 0) {
            this.lyrics = this.validateLyrics(parsed);
            this.sortLyrics();
            this.currentIndex = -1;
            this.updateTime(window.WinterAudio ? window.WinterAudio.currentTime : 0);
            return true;
          }
          throw new Error('JSON must be an array of objects with "time" and "text" fields.');
        } catch (err) {
          alert('Failed to load lyrics JSON: ' + err.message);
          return false;
        }
      };
      reader.readAsText(file);
    }
  }

  window.WinterLyrics = new LyricsEngine();
})();
