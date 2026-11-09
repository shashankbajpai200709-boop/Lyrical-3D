/**
 * ============================================================================
 * SNOWMAN BY SIA — 3D WINTER NIGHT EXPERIENCE: OPTIMIZED SNOWFALL ENGINE
 * ============================================================================
 * High-performance particle snowfall system using BufferGeometry & Points:
 * - Procedural snowflake textures (Round, Star Crystal, Ice Flake, Soft Dust)
 * - Individual particle speeds, oscillation frequencies, wobble physics
 * - Wind velocity vectors and rotational tumbling
 * - Interactive cursor vortex deflection
 * - Presets: Gentle, Romantic, Heavy, Magical, Blizzard, Slow Motion
 * ============================================================================
 */

(function () {
  'use strict';

  class SnowfallSystem {
    constructor(scene) {
      this.scene = scene;
      this.points = null;
      this.geometry = null;
      this.material = null;

      this.maxParticles = 12000;
      this.currentCount = 4500;

      // Typed arrays for GPU buffer attributes
      this.positions = new Float32Array(this.maxParticles * 3);
      this.velocities = new Float32Array(this.maxParticles * 3);
      this.scales = new Float32Array(this.maxParticles);
      this.phases = new Float32Array(this.maxParticles);
      this.opacities = new Float32Array(this.maxParticles);

      // Volume bounds
      this.boxWidth = 140;
      this.boxHeight = 90;
      this.boxDepth = 140;
      this.topY = 85;
      this.bottomY = -2;

      // Mouse interactive deflection vector
      this.mouseWorldPos = new THREE.Vector3(0, 5, 0);
      this.mouseVelocity = new THREE.Vector3(0, 0, 0);
      this.lastMousePos = new THREE.Vector3(0, 5, 0);

      this.snowflakeTextures = {};
      this.initTextures();
      this.initParticles();
      this.updateFromConfig();
    }

    // Procedural snowflake sprite textures
    initTextures() {
      // 1. Soft Round Flake
      const cRound = document.createElement('canvas');
      cRound.width = 64; cRound.height = 64;
      const ctxR = cRound.getContext('2d');
      const gradR = ctxR.createRadialGradient(32, 32, 0, 32, 32, 30);
      gradR.addColorStop(0, 'rgba(255, 255, 255, 1)');
      gradR.addColorStop(0.4, 'rgba(235, 245, 255, 0.85)');
      gradR.addColorStop(0.8, 'rgba(200, 225, 255, 0.25)');
      gradR.addColorStop(1, 'rgba(255, 255, 255, 0)');
      ctxR.fillStyle = gradR;
      ctxR.beginPath(); ctxR.arc(32, 32, 30, 0, Math.PI * 2); ctxR.fill();
      this.snowflakeTextures['round'] = new THREE.CanvasTexture(cRound);

      // 2. Star Crystal
      const cStar = document.createElement('canvas');
      cStar.width = 64; cStar.height = 64;
      const ctxS = cStar.getContext('2d');
      ctxS.translate(32, 32);
      ctxS.strokeStyle = 'rgba(255, 255, 255, 0.95)';
      ctxS.lineWidth = 2.5;
      ctxS.shadowColor = 'rgba(180, 220, 255, 0.8)';
      ctxS.shadowBlur = 6;
      for (let i = 0; i < 6; i++) {
        ctxS.beginPath();
        ctxS.moveTo(0, 0);
        ctxS.lineTo(0, -26);
        // Branches
        ctxS.moveTo(0, -14); ctxS.lineTo(6, -20);
        ctxS.moveTo(0, -14); ctxS.lineTo(-6, -20);
        ctxS.stroke();
        ctxS.rotate(Math.PI / 3);
      }
      this.snowflakeTextures['star'] = new THREE.CanvasTexture(cStar);
      this.snowflakeTextures['crystal'] = this.snowflakeTextures['star'];

      // 3. Soft Dust
      const cDust = document.createElement('canvas');
      cDust.width = 32; cDust.height = 32;
      const ctxD = cDust.getContext('2d');
      const gradD = ctxD.createRadialGradient(16, 16, 0, 16, 16, 15);
      gradD.addColorStop(0, 'rgba(255, 255, 255, 0.9)');
      gradD.addColorStop(0.5, 'rgba(220, 235, 255, 0.3)');
      gradD.addColorStop(1, 'rgba(255, 255, 255, 0)');
      ctxD.fillStyle = gradD;
      ctxD.fillRect(0, 0, 32, 32);
      this.snowflakeTextures['dust'] = new THREE.CanvasTexture(cDust);
    }

    initParticles() {
      for (let i = 0; i < this.maxParticles; i++) {
        const i3 = i * 3;
        // Random positions inside volume bounds
        this.positions[i3] = (Math.random() - 0.5) * this.boxWidth;
        this.positions[i3 + 1] = this.bottomY + Math.random() * (this.topY - this.bottomY);
        this.positions[i3 + 2] = (Math.random() - 0.5) * this.boxDepth;

        // Velocity: fall speed with individual variance
        this.velocities[i3] = (Math.random() - 0.5) * 0.3;      // drift X
        this.velocities[i3 + 1] = 0.6 + Math.random() * 0.8;    // fall speed Y
        this.velocities[i3 + 2] = (Math.random() - 0.5) * 0.3;  // drift Z

        // Scale & phase for harmonic sway
        this.scales[i] = 0.6 + Math.random() * 0.9;
        this.phases[i] = Math.random() * Math.PI * 2;
        this.opacities[i] = 0.35 + Math.random() * 0.65;
      }

      this.geometry = new THREE.BufferGeometry();
      this.geometry.setAttribute('position', new THREE.BufferAttribute(this.positions, 3));
      this.geometry.setAttribute('scale', new THREE.BufferAttribute(this.scales, 1));
      this.geometry.setAttribute('alpha', new THREE.BufferAttribute(this.opacities, 1));

      this.material = new THREE.PointsMaterial({
        size: 1.4,
        map: this.snowflakeTextures['round'],
        transparent: true,
        opacity: 0.95,
        depthWrite: false,
        blending: THREE.AdditiveBlending,
        color: 0xffffff
      });

      this.points = new THREE.Points(this.geometry, this.material);
      this.points.frustumCulled = false;
      this.scene.add(this.points);
    }

    updateFromConfig() {
      if (!window.WinterConfig) return;
      const conf = window.WinterConfig.state.snowfall;

      this.points.visible = conf.enabled;
      this.currentCount = Math.min(this.maxParticles, Math.floor(conf.density));

      // Shape texture
      const tex = this.snowflakeTextures[conf.shape] || this.snowflakeTextures['round'];
      this.material.map = tex;
      this.material.size = conf.size;
      this.material.opacity = Math.min(1.0, conf.brightness);

      // Adjust particle geometry count
      this.geometry.setDrawRange(0, this.currentCount);
    }

    // Update mouse world position for interactive particle deflection
    setMousePosition(raycastPoint) {
      if (!raycastPoint) return;
      this.mouseVelocity.subVectors(raycastPoint, this.mouseWorldPos);
      this.mouseWorldPos.copy(raycastPoint);
    }

    animate(delta, elapsed, audioEnergy) {
      if (!this.points || !this.points.visible) return;

      const conf = window.WinterConfig ? window.WinterConfig.state.snowfall : { speed: 1.2, windStrength: 1.5, windDirection: 45 };
      const speedMultiplier = conf.speed;
      const windRad = (conf.windDirection || 45) * (Math.PI / 180);
      const windX = Math.cos(windRad) * conf.windStrength * 0.45;
      const windZ = Math.sin(windRad) * conf.windStrength * 0.45;

      const posAttr = this.geometry.attributes.position;
      const posArray = posAttr.array;

      const mX = this.mouseWorldPos.x;
      const mY = this.mouseWorldPos.y;
      const mZ = this.mouseWorldPos.z;
      const mSpeed = this.mouseVelocity.length();
      const cursorDistThreshold = 9.0;

      const count = this.currentCount;
      const dt = Math.min(delta, 0.05);

      for (let i = 0; i < count; i++) {
        const i3 = i * 3;

        // Individual sinusoidal flutter
        const phase = this.phases[i];
        const flutter = Math.sin(elapsed * 2.2 + phase) * 0.25;

        // Apply fall & wind velocity
        posArray[i3]     += (windX + this.velocities[i3] + flutter) * speedMultiplier * dt * 35;
        posArray[i3 + 1] -= this.velocities[i3 + 1] * speedMultiplier * dt * 35;
        posArray[i3 + 2] += (windZ + this.velocities[i3 + 2] + Math.cos(elapsed * 1.8 + phase) * 0.2) * speedMultiplier * dt * 35;

        // Interactive cursor reaction: gently deflect nearby flakes away
        if (mSpeed > 0.05) {
          const dx = posArray[i3] - mX;
          const dy = posArray[i3 + 1] - mY;
          const dz = posArray[i3 + 2] - mZ;
          const distSq = dx * dx + dy * dy + dz * dz;

          if (distSq < cursorDistThreshold * cursorDistThreshold && distSq > 0.1) {
            const dist = Math.sqrt(distSq);
            const force = (1.0 - dist / cursorDistThreshold) * 1.8;
            posArray[i3]     += (dx / dist) * force;
            posArray[i3 + 1] += (dy / dist) * force * 0.6;
            posArray[i3 + 2] += (dz / dist) * force;
          }
        }

        // Boundary wrapping
        if (posArray[i3 + 1] < this.bottomY) {
          posArray[i3 + 1] = this.topY;
          posArray[i3] = (Math.random() - 0.5) * this.boxWidth;
          posArray[i3 + 2] = (Math.random() - 0.5) * this.boxDepth;
        }

        // Horizontal wrapping
        const halfW = this.boxWidth / 2;
        const halfD = this.boxDepth / 2;
        if (posArray[i3] > halfW) posArray[i3] = -halfW;
        if (posArray[i3] < -halfW) posArray[i3] = halfW;
        if (posArray[i3 + 2] > halfD) posArray[i3 + 2] = -halfD;
        if (posArray[i3 + 2] < -halfD) posArray[i3 + 2] = halfD;
      }

      posAttr.needsUpdate = true;
    }
  }

  window.SnowfallSystem = SnowfallSystem;
})();
