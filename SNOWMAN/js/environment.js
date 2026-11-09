/**
 * ============================================================================
 * SNOWMAN BY SIA — 3D WINTER NIGHT EXPERIENCE: ENVIRONMENT & MAGICAL FX
 * ============================================================================
 * Features:
 * - Distant snow-covered mountain ridges
 * - Winter pine / fir forest with snow-capped branches
 * - Cozy wooden winter cabin with warm glowing windows & chimney smoke
 * - Dynamic Aurora Borealis (Northern Lights) waving GLSL shader
 * - Starfield with twinkling stars & periodic shooting stars
 * ============================================================================
 */

(function () {
  'use strict';

  class EnvironmentSystem {
    constructor(scene) {
      this.scene = scene;
      this.group = new THREE.Group();
      this.group.name = 'EnvironmentSystem';
      this.scene.add(this.group);

      this.treesGroup = new THREE.Group();
      this.mountainsGroup = new THREE.Group();
      this.cabinGroup = new THREE.Group();
      this.auroraMesh = null;
      this.starPoints = null;
      this.shootingStarMesh = null;

      this.group.add(this.mountainsGroup);
      this.group.add(this.treesGroup);
      this.group.add(this.cabinGroup);

      // Shooting star state
      this.shootingStarActive = false;
      this.shootingStarTimer = 4.0;
      this.shootingStarProgress = 0;
      this.shootingStarStart = new THREE.Vector3();
      this.shootingStarEnd = new THREE.Vector3();

      this.initMountains();
      this.initPineForest();
      this.initCabin();
      this.initAuroraBorealis();
      this.initStarfield();
      this.initShootingStars();
      this.updateFromConfig();
    }

    // ─── 1. DISTANT SNOW-COVERED MOUNTAIN RIDGES ──────────────────────
    initMountains() {
      const mtnMat = new THREE.MeshStandardMaterial({
        color: 0x1a263d,
        roughness: 0.9,
        metalness: 0.1,
        flatShading: true
      });

      const snowCapMat = new THREE.MeshStandardMaterial({
        color: 0xd8e6fc,
        roughness: 0.75,
        metalness: 0.05,
        flatShading: true
      });

      // Ring of 8 mountain peaks in the far distance
      const numPeaks = 9;
      for (let i = 0; i < numPeaks; i++) {
        const angle = (i / numPeaks) * Math.PI * 1.5 - Math.PI * 0.75;
        const dist = 170 + Math.random() * 40;
        const x = Math.sin(angle) * dist;
        const z = -Math.cos(angle) * dist;
        const height = 45 + Math.random() * 35;
        const baseRadius = 35 + Math.random() * 20;

        const mtnGeo = new THREE.ConeGeometry(baseRadius, height, 7);
        mtnGeo.translate(0, height / 2 - 4, 0);

        const mtnMesh = new THREE.Mesh(mtnGeo, mtnMat);
        mtnMesh.position.set(x, 0, z);
        mtnMesh.rotation.y = Math.random() * Math.PI;
        this.mountainsGroup.add(mtnMesh);

        // Snow cap peak
        const capGeo = new THREE.ConeGeometry(baseRadius * 0.42, height * 0.45, 7);
        capGeo.translate(0, height * 0.76, 0);
        const capMesh = new THREE.Mesh(capGeo, snowCapMat);
        capMesh.position.set(x, 0, z);
        capMesh.rotation.y = mtnMesh.rotation.y;
        this.mountainsGroup.add(capMesh);
      }
    }

    // ─── 2. PROCEDURAL SNOW-LADEN PINE TREES ───────────────────────────
    initPineForest() {
      const trunkMat = new THREE.MeshStandardMaterial({ color: 0x2b1d16, roughness: 0.9 });
      const pineFoliageMat = new THREE.MeshStandardMaterial({ color: 0x13271c, roughness: 0.85, flatShading: true });
      const snowCoverMat = new THREE.MeshStandardMaterial({ color: 0xecf3fd, roughness: 0.75, flatShading: true });

      // Generate a cluster of 36 natural pine trees
      const treeCoords = [
        // Left flank
        { x: -18, z: -12, s: 1.1 }, { x: -24, z: -18, s: 1.35 }, { x: -14, z: -25, s: 1.0 },
        { x: -32, z: -10, s: 1.5 }, { x: -28, z: -30, s: 1.6 },  { x: -38, z: -22, s: 1.4 },
        { x: -20, z: -38, s: 1.2 }, { x: -12, z: -42, s: 1.1 },  { x: -45, z: -35, s: 1.8 },
        // Right flank
        { x: 19, z: -14, s: 1.2 },  { x: 26, z: -20, s: 1.4 },   { x: 16, z: -28, s: 0.95 },
        { x: 34, z: -12, s: 1.6 },  { x: 30, z: -32, s: 1.5 },   { x: 42, z: -24, s: 1.45 },
        { x: 22, z: -40, s: 1.3 },  { x: 14, z: -46, s: 1.15 },  { x: 48, z: -38, s: 1.7 },
        // Deep background
        { x: -8, z: -55, s: 1.4 },  { x: 6, z: -58, s: 1.5 },    { x: -22, z: -65, s: 1.6 },
        { x: 24, z: -62, s: 1.7 },  { x: 0, z: -70, s: 1.8 },    { x: -16, z: -75, s: 1.5 },
        { x: 18, z: -78, s: 1.6 }
      ];

      treeCoords.forEach(c => {
        const tree = this.createPineTree(trunkMat, pineFoliageMat, snowCoverMat);
        tree.position.set(c.x, 0, c.z);
        tree.scale.set(c.s, c.s, c.s);
        tree.rotation.y = Math.random() * Math.PI * 2;
        this.treesGroup.add(tree);
      });
    }

    createPineTree(trunkMat, foliageMat, snowMat) {
      const tree = new THREE.Group();

      // Trunk
      const trunkGeo = new THREE.CylinderGeometry(0.28, 0.42, 2.8, 8);
      trunkGeo.translate(0, 1.4, 0);
      const trunk = new THREE.Mesh(trunkGeo, trunkMat);
      trunk.castShadow = true;
      tree.add(trunk);

      // 3 Tiers of pine needle cones with snow caps on top
      const tiers = [
        { radius: 2.8, height: 3.2, y: 2.4 },
        { radius: 2.2, height: 2.8, y: 4.2 },
        { radius: 1.5, height: 2.4, y: 5.8 }
      ];

      tiers.forEach((t, idx) => {
        // Green foliage cone
        const coneGeo = new THREE.ConeGeometry(t.radius, t.height, 8);
        coneGeo.translate(0, t.height / 2, 0);
        const cone = new THREE.Mesh(coneGeo, foliageMat);
        cone.position.y = t.y;
        cone.castShadow = true;
        cone.receiveShadow = true;
        tree.add(cone);

        // Snow layer resting on top of foliage
        const snowGeo = new THREE.ConeGeometry(t.radius * 0.95, t.height * 0.42, 8);
        snowGeo.translate(0, t.height * 0.72, 0);
        const snow = new THREE.Mesh(snowGeo, snowMat);
        snow.position.y = t.y;
        tree.add(snow);
      });

      return tree;
    }

    // ─── 3. DISTANT COZY CABIN WITH GLOWING WINDOWS ───────────────────
    initCabin() {
      const cabin = new THREE.Group();
      cabin.position.set(-30, 0, -42);
      cabin.scale.set(1.4, 1.4, 1.4);
      cabin.rotation.y = 0.55;

      const logMat = new THREE.MeshStandardMaterial({ color: 0x3d271d, roughness: 0.9 });
      const roofSnowMat = new THREE.MeshStandardMaterial({ color: 0xf0f5fc, roughness: 0.75 });
      const windowGlassMat = new THREE.MeshStandardMaterial({
        color: 0xffb74d,
        emissive: 0xff9800,
        emissiveIntensity: 1.8,
        roughness: 0.2
      });

      // Cabin Body
      const bodyGeo = new THREE.BoxGeometry(5.2, 3.2, 4.4);
      bodyGeo.translate(0, 1.6, 0);
      const body = new THREE.Mesh(bodyGeo, logMat);
      body.castShadow = true;
      body.receiveShadow = true;
      cabin.add(body);

      // Slanted Roof with heavy snow
      const roofGeo = new THREE.ConeGeometry(4.5, 2.2, 4);
      roofGeo.rotateY(Math.PI / 4);
      roofGeo.translate(0, 4.2, 0);
      const roof = new THREE.Mesh(roofGeo, roofSnowMat);
      cabin.add(roof);

      // Chimney & Smoke point
      const chimneyGeo = new THREE.BoxGeometry(0.7, 2.2, 0.7);
      chimneyGeo.translate(1.4, 4.8, 0.6);
      const chimney = new THREE.Mesh(chimneyGeo, logMat);
      cabin.add(chimney);

      // Glowing warm windows
      const winGeo = new THREE.PlaneGeometry(1.0, 1.1);
      const winFront = new THREE.Mesh(winGeo, windowGlassMat);
      winFront.position.set(0.9, 1.6, 2.22);
      cabin.add(winFront);

      const winSide = new THREE.Mesh(winGeo, windowGlassMat);
      winSide.position.set(2.62, 1.6, 0);
      winSide.rotation.y = Math.PI / 2;
      cabin.add(winSide);

      // Warm amber point light inside cabin spilling out
      this.cabinLight = new THREE.PointLight(0xffa726, 2.5, 28, 1.6);
      this.cabinLight.position.set(-28, 2.5, -39);
      this.group.add(this.cabinLight);

      this.cabinGroup.add(cabin);
    }

    // ─── 4. AURORA BOREALIS (NORTHERN LIGHTS) SHADER ──────────────────
    initAuroraBorealis() {
      // Curved ribbon cylinder spanning the northern horizon
      const geo = new THREE.CylinderGeometry(180, 210, 60, 48, 16, true, Math.PI * 0.25, Math.PI * 1.5);

      this.auroraMaterial = new THREE.ShaderMaterial({
        uniforms: {
          uTime: { value: 0 },
          uColor1: { value: new THREE.Color(0x2af598) }, // Emerald green
          uColor2: { value: new THREE.Color(0x009efd) }, // Cyan / Violet
          uSpeed: { value: 0.8 },
          uEnabled: { value: 1.0 }
        },
        vertexShader: `
          varying vec2 vUv;
          varying vec3 vNormal;
          varying vec3 vPos;
          uniform float uTime;
          uniform float uSpeed;

          void main() {
            vUv = uv;
            vNormal = normal;
            vec3 pos = position;

            // Animated waving ribbon displacement
            float wave1 = sin(pos.x * 0.02 + uTime * uSpeed * 0.8) * 12.0;
            float wave2 = cos(pos.z * 0.025 + uTime * uSpeed * 0.6) * 10.0;
            pos.y += wave1 * (uv.y * 0.8);
            pos.x += wave2 * (uv.y * 0.6);

            vPos = pos;
            gl_Position = projectionMatrix * modelViewMatrix * vec4(pos, 1.0);
          }
        `,
        fragmentShader: `
          varying vec2 vUv;
          varying vec3 vPos;
          uniform float uTime;
          uniform vec3 uColor1;
          uniform vec3 uColor2;
          uniform float uEnabled;

          void main() {
            if (uEnabled < 0.5) discard;

            // Vertical fade: zero at bottom and top, bright in middle
            float verticalFade = sin(vUv.y * 3.14159);
            verticalFade = pow(verticalFade, 1.6);

            // Shifting vertical curtains
            float curtain = sin(vUv.x * 32.0 + sin(uTime * 0.4 + vUv.y * 4.0) * 4.0) * 0.5 + 0.5;
            float curtain2 = cos(vUv.x * 48.0 - uTime * 0.3) * 0.5 + 0.5;
            float curtainMix = mix(curtain, curtain2, 0.45);

            // Color gradient blend
            vec3 auroraCol = mix(uColor1, uColor2, sin(vUv.x * 3.0 + uTime * 0.2) * 0.5 + 0.5);

            float alpha = verticalFade * (0.35 + curtainMix * 0.65) * 0.55;

            gl_FragColor = vec4(auroraCol, alpha);
          }
        `,
        transparent: true,
        blending: THREE.AdditiveBlending,
        side: THREE.DoubleSide,
        depthWrite: false
      });

      this.auroraMesh = new THREE.Mesh(geo, this.auroraMaterial);
      this.auroraMesh.position.set(0, 45, 0);
      this.group.add(this.auroraMesh);
    }

    // ─── 5. STARFIELD WITH TWINKLE ANIMATION ──────────────────────────
    initStarfield() {
      const starCount = 1400;
      const geo = new THREE.BufferGeometry();
      const pos = new Float32Array(starCount * 3);
      const sizes = new Float32Array(starCount);
      const phases = new Float32Array(starCount);

      for (let i = 0; i < starCount; i++) {
        const i3 = i * 3;
        // Upper celestial hemisphere
        const radius = 280 + Math.random() * 20;
        const theta = Math.random() * Math.PI * 2;
        const phi = Math.acos(0.08 + Math.random() * 0.92); // Stay above horizon

        pos[i3] = radius * Math.sin(phi) * Math.cos(theta);
        pos[i3 + 1] = radius * Math.cos(phi);
        pos[i3 + 2] = radius * Math.sin(phi) * Math.sin(theta);

        sizes[i] = 1.0 + Math.random() * 2.2;
        phases[i] = Math.random() * Math.PI * 2;
      }

      geo.setAttribute('position', new THREE.BufferAttribute(pos, 3));
      geo.setAttribute('size', new THREE.BufferAttribute(sizes, 1));
      geo.setAttribute('phase', new THREE.BufferAttribute(phases, 1));

      // Twinkle point material
      this.starMaterial = new THREE.PointsMaterial({
        color: 0xe0ecff,
        size: 1.8,
        transparent: true,
        opacity: 0.85,
        blending: THREE.AdditiveBlending,
        depthWrite: false
      });

      this.starPoints = new THREE.Points(geo, this.starMaterial);
      this.group.add(this.starPoints);
    }

    // ─── 6. SHOOTING STARS / METEORS ──────────────────────────────────
    initShootingStars() {
      const lineGeo = new THREE.BufferGeometry();
      const linePos = new Float32Array([0, 0, 0, -12, -7, 6]);
      lineGeo.setAttribute('position', new THREE.BufferAttribute(linePos, 3));

      this.shootingStarMaterial = new THREE.LineBasicMaterial({
        color: 0x99ddff,
        transparent: true,
        opacity: 0,
        blending: THREE.AdditiveBlending
      });

      this.shootingStarMesh = new THREE.Line(lineGeo, this.shootingStarMaterial);
      this.group.add(this.shootingStarMesh);
    }

    triggerShootingStar() {
      this.shootingStarActive = true;
      this.shootingStarProgress = 0;

      // Random starting point in upper sky
      const startX = -120 + Math.random() * 240;
      const startY = 120 + Math.random() * 50;
      const startZ = -180 + Math.random() * 80;

      this.shootingStarStart.set(startX, startY, startZ);
      this.shootingStarEnd.set(startX + (Math.random() > 0.5 ? 40 : -40), startY - 25, startZ + 30);
    }

    updateFromConfig() {
      if (!window.WinterConfig) return;
      const conf = window.WinterConfig.state.environment;

      // Aurora
      this.auroraMesh.visible = conf.auroraEnabled;
      this.auroraMaterial.uniforms.uEnabled.value = conf.auroraEnabled ? 1.0 : 0.0;
      this.auroraMaterial.uniforms.uColor1.value.set(conf.auroraColor1);
      this.auroraMaterial.uniforms.uColor2.value.set(conf.auroraColor2);
      this.auroraMaterial.uniforms.uSpeed.value = conf.auroraSpeed;

      // Cabin
      if (this.cabinLight) {
        this.cabinLight.visible = conf.cabinGlow;
      }
    }

    animate(delta, elapsed, audioEnergy) {
      // 1. Update Aurora Shader time
      if (this.auroraMaterial && this.auroraMesh.visible) {
        this.auroraMaterial.uniforms.uTime.value = elapsed;
      }

      // 2. Star Twinkling
      if (this.starMaterial) {
        const twinkle = 0.75 + Math.sin(elapsed * 3.5) * 0.15 + (audioEnergy ? audioEnergy.treble * 0.15 : 0);
        this.starMaterial.opacity = Math.min(1.0, twinkle);
      }

      // 3. Shooting Star Timer & Progression
      if (!this.shootingStarActive) {
        this.shootingStarTimer -= delta;
        if (this.shootingStarTimer <= 0) {
          this.triggerShootingStar();
          this.shootingStarTimer = 6.0 + Math.random() * 9.0; // every 6-15s
        }
      } else {
        this.shootingStarProgress += delta * 1.6;
        if (this.shootingStarProgress >= 1.0) {
          this.shootingStarActive = false;
          this.shootingStarMaterial.opacity = 0;
        } else {
          const t = this.shootingStarProgress;
          this.shootingStarMesh.position.lerpVectors(this.shootingStarStart, this.shootingStarEnd, t);
          // Fade in and out
          const alpha = Math.sin(t * Math.PI);
          this.shootingStarMaterial.opacity = alpha * 0.9;
        }
      }
    }
  }

  window.EnvironmentSystem = EnvironmentSystem;
})();
