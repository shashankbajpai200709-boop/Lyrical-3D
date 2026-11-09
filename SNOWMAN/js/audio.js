/**
 * ============================================================================
 * SNOWMAN BY SIA — 3D WINTER NIGHT EXPERIENCE: AUDIO & MUSIC PLAYER ENGINE
 * ============================================================================
 * Features:
 * - HTML5 Audio & Web Audio API integration
 * - Original procedural winter ambience fallback
 * - Audio file upload & local file player (Sia - Snowman or any audio)
 * - AnalyserNode for real-time 3D audio-reactive scene lighting & sparkles
 * - Smooth fade-in, fade-out, restart, seeking, and volume control
 * ============================================================================
 */

(function () {
  'use strict';

  class WinterAudioManager {
    constructor() {
      this.audio = new Audio();
      this.audio.preload = 'auto';
      this.audio.loop = true;
      this.audioCtx = null;
      this.analyser = null;
      this.sourceNode = null;
      this.gainNode = null;
      this.dataArray = null;

      this.isPlaying = false;
      this.isMuted = false;
      this.volume = 0.75;
      this.isProcedural = false;
      this.proceduralLoopId = null;

      this.duration = 196.0; // Standard Snowman by Sia duration ~3:16
      this.currentTime = 0;

      this.listeners = new Set();
      // Initialize the bundled MP3 through the same loader used for uploads,
      // so real duration and playback-time events stay in sync with lyrics.
      this.loadAudioUrl('assests/audio/Snowman.mp3', 'Snowman');

      // Check for user-provided local file or config
      this.currentTrackTitle = 'Snowman — Sia (Winter Melodic Theme)';
    }

    initAudioContext() {
      if (this.audioCtx) {
        if (this.audioCtx.state === 'suspended') {
          this.audioCtx.resume();
        }
        return;
      }

      try {
        const AudioContextClass = window.AudioContext || window.webkitAudioContext;
        this.audioCtx = new AudioContextClass();

        this.analyser = this.audioCtx.createAnalyser();
        this.analyser.fftSize = 64;
        this.dataArray = new Uint8Array(this.analyser.frequencyBinCount);

        this.gainNode = this.audioCtx.createGain();
        this.gainNode.gain.setValueAtTime(this.volume, this.audioCtx.currentTime);

        this.gainNode.connect(this.analyser);
        this.analyser.connect(this.audioCtx.destination);
      } catch (err) {
        console.warn('Web Audio API not supported or blocked:', err);
      }
    }

    // Connect an HTML Audio element to the Web Audio graph
    connectAudioElement() {
      if (!this.audioCtx || this.sourceNode) return;
      try {
        this.sourceNode = this.audioCtx.createMediaElementSource(this.audio);
        this.sourceNode.connect(this.gainNode);
      } catch (e) {
        // Fallback for CORS or direct playback
        console.warn('MediaElementSource fallback:', e);
      }
    }

    async start() {
      this.initAudioContext();

      // Check if custom audio file has been assigned
      if (this.audio.src && this.audio.src !== '' && !this.audio.src.endsWith('#')) {
        this.isProcedural = false;
        try {
          this.connectAudioElement();
          this.fadeIn();
          await this.audio.play();
          this.isPlaying = true;
          this.notify('play', { isPlaying: true });
          return;
        } catch (e) {
          console.warn('File play blocked, falling back to procedural synthesizer:', e);
        }
      }

      // Default: Procedural Snowman winter melody synthesizer
      this.startProceduralMelody();
    }

    pause() {
      this.isPlaying = false;
      if (this.isProcedural) {
        if (this.proceduralLoopId) {
          clearTimeout(this.proceduralLoopId);
          this.proceduralLoopId = null;
        }
      } else {
        this.fadeOut(() => this.audio.pause());
      }
      this.notify('pause', { isPlaying: false });
    }

    resume() {
      this.initAudioContext();
      if (this.isProcedural) {
        this.startProceduralMelody();
      } else {
        this.audio.play();
        this.fadeIn();
        this.isPlaying = true;
      }
      this.notify('play', { isPlaying: true });
    }

    togglePlay() {
      if (this.isPlaying) {
        this.pause();
      } else {
        this.resume();
      }
    }

    restart() {
      this.seek(0);
      if (!this.isPlaying) {
        this.resume();
      }
    }

    seek(seconds) {
      this.currentTime = Math.max(0, Math.min(seconds, this.duration));
      if (!this.isProcedural) {
        this.audio.currentTime = this.currentTime;
      }
      this.notify('timeupdate', { currentTime: this.currentTime, duration: this.duration });
    }

    setVolume(val) {
      this.volume = Math.max(0, Math.min(1, val));
      if (this.gainNode && this.audioCtx) {
        this.gainNode.gain.setValueAtTime(this.isMuted ? 0 : this.volume, this.audioCtx.currentTime);
      }
      this.audio.volume = this.isMuted ? 0 : this.volume;
      this.notify('volumechange', { volume: this.volume, isMuted: this.isMuted });
    }

    toggleMute() {
      this.isMuted = !this.isMuted;
      this.setVolume(this.volume);
      this.notify('volumechange', { volume: this.volume, isMuted: this.isMuted });
    }

    fadeIn(duration = 2.0) {
      if (!this.gainNode || !this.audioCtx) return;
      const now = this.audioCtx.currentTime;
      this.gainNode.gain.cancelScheduledValues(now);
      this.gainNode.gain.setValueAtTime(0, now);
      this.gainNode.gain.linearRampToValueAtTime(this.isMuted ? 0 : this.volume, now + duration);
    }

    fadeOut(callback, duration = 1.2) {
      if (!this.gainNode || !this.audioCtx) {
        if (callback) callback();
        return;
      }
      const now = this.audioCtx.currentTime;
      this.gainNode.gain.cancelScheduledValues(now);
      this.gainNode.gain.setValueAtTime(this.gainNode.gain.value, now);
      this.gainNode.gain.linearRampToValueAtTime(0, now + duration);
      setTimeout(() => {
        if (callback) callback();
      }, duration * 1000);
    }

    loadUserAudioFile(file) {
      const url = URL.createObjectURL(file);
      this.loadAudioUrl(url, file.name.replace(/\.[^/.]+$/, ''));
    }

    loadAudioUrl(url, title = 'Custom Winter Track') {
      if (this.isProcedural && this.proceduralLoopId) {
        clearTimeout(this.proceduralLoopId);
        this.proceduralLoopId = null;
      }

      this.isProcedural = false;
      this.currentTrackTitle = title;
      this.audio.src = url;

      this.audio.onloadedmetadata = () => {
        this.duration = this.audio.duration || 196.0;
        this.seek(0);
        this.notify('loaded', { duration: this.duration, title: this.currentTrackTitle });
        if (this.isPlaying) {
          this.audio.play();
        }
      };

      this.audio.ontimeupdate = () => {
        this.currentTime = this.audio.currentTime;
        this.notify('timeupdate', { currentTime: this.currentTime, duration: this.duration });
      };

      this.audio.onended = () => {
        if (this.audio.loop) {
          this.seek(0);
          this.audio.play();
        } else {
          this.isPlaying = false;
          this.notify('ended');
        }
      };

      this.audio.onerror = (e) => {
        console.warn('Audio element error, falling back to procedural:', e);
        this.startProceduralMelody();
      };
    }

    // ─── PROCEDURAL "SNOWMAN" WINTER MELODIC SYNTHESIZER ──────────────
    // Synthesizes the heartwarming winter waltz chord progression and music-box melody
    startProceduralMelody() {
      // Original ambient notes only; the Sia recording and melody are not bundled.
      this.isProcedural = true;
      this.isPlaying = true;
      this.currentTrackTitle = 'Snowman';
      this.notify('play', { isPlaying: true, title: this.currentTrackTitle });

      const notes = [261.63, 329.63, 392.00, 440.00, 392.00, 329.63, 293.66, 392.00];
      const stepSeconds = 1.15;
      let index = 0;

      const playNextStep = () => {
        if (!this.isPlaying || !this.isProcedural) return;
        const frequency = notes[index % notes.length];
        this.playWinterMusicBox(frequency, 1.8, 0.12);
        if (index % 4 === 0) {
          this.playWarmPianoTone(notes[(index + 2) % notes.length] / 2, 2.8, 0.07);
        }
        this.currentTime = (this.currentTime + stepSeconds) % this.duration;
        this.notify('timeupdate', { currentTime: this.currentTime, duration: this.duration });
        index += 1;
        this.proceduralLoopId = setTimeout(playNextStep, stepSeconds * 1000);
      };

      playNextStep();
    }

    playWarmPianoTone(freq, dur, gain) {
      if (!this.audioCtx || !this.gainNode) return;
      const t = this.audioCtx.currentTime;

      const osc = this.audioCtx.createOscillator();
      const noteGain = this.audioCtx.createGain();

      osc.type = 'triangle';
      osc.frequency.setValueAtTime(freq, t);

      noteGain.gain.setValueAtTime(0, t);
      noteGain.gain.linearRampToValueAtTime(gain, t + 0.04);
      noteGain.gain.exponentialRampToValueAtTime(0.001, t + dur);

      osc.connect(noteGain);
      noteGain.connect(this.gainNode);

      osc.start(t);
      osc.stop(t + dur + 0.1);
    }

    playWinterMusicBox(freq, dur, gain) {
      if (!this.audioCtx || !this.gainNode) return;
      const t = this.audioCtx.currentTime;

      // Two detuned sine waves for crystal sparkle
      const osc1 = this.audioCtx.createOscillator();
      const osc2 = this.audioCtx.createOscillator();
      const noteGain = this.audioCtx.createGain();

      osc1.type = 'sine';
      osc1.frequency.setValueAtTime(freq, t);

      osc2.type = 'sine';
      osc2.frequency.setValueAtTime(freq * 2.002, t); // harmonic shimmer

      noteGain.gain.setValueAtTime(0, t);
      noteGain.gain.linearRampToValueAtTime(gain, t + 0.015);
      noteGain.gain.exponentialRampToValueAtTime(0.0001, t + dur);

      osc1.connect(noteGain);
      osc2.connect(noteGain);
      noteGain.connect(this.gainNode);

      osc1.start(t);
      osc2.start(t);
      osc1.stop(t + dur + 0.1);
      osc2.stop(t + dur + 0.1);
    }

    // ─── AUDIO REACTIVE ANALYSER VALUES FOR 3D SCENE ──────────────────
    getAudioEnergy() {
      if (!this.analyser || !this.dataArray || !this.isPlaying) {
        return { bass: 0.1, mid: 0.1, treble: 0.1, average: 0.1 };
      }

      this.analyser.getByteFrequencyData(this.dataArray);

      let bass = 0, mid = 0, treble = 0;
      const len = this.dataArray.length;
      const quarter = Math.floor(len / 4);

      for (let i = 0; i < quarter; i++) bass += this.dataArray[i];
      for (let i = quarter; i < quarter * 2; i++) mid += this.dataArray[i];
      for (let i = quarter * 2; i < len; i++) treble += this.dataArray[i];

      bass /= (quarter * 255);
      mid /= (quarter * 255);
      treble /= ((len - quarter * 2) * 255);

      const average = (bass + mid + treble) / 3;

      return { bass, mid, treble, average };
    }

    subscribe(fn) {
      this.listeners.add(fn);
      return () => this.listeners.delete(fn);
    }

    notify(event, data = {}) {
      this.listeners.forEach(fn => {
        try {
          fn(event, { ...data, currentTime: this.currentTime, duration: this.duration, isPlaying: this.isPlaying });
        } catch (e) {
          console.error('Audio listener error:', e);
        }
      });
    }
  }

  window.WinterAudio = new WinterAudioManager();
})();
