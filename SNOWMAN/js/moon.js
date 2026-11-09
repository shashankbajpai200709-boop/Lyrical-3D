/**
 * ============================================================================
 * SNOWMAN BY SIA — 3D WINTER NIGHT EXPERIENCE: PROCEDURAL MOON ENGINE
 * ============================================================================
 * Custom procedural 3D Moon with lunar surface crater map, dynamic phases
 * (Full, Gibbous, Half, Crescent, New, Supermoon), volumetric glow halo,
 * color customization, and directional moonlight casting soft winter shadows.
 * ============================================================================
 */

(function () {
  'use strict';

  class MoonSystem {
    constructor(scene) {
      this.scene = scene;
      this.group = new THREE.Group();
      this.group.name = 'MoonSystem';
      this.scene.add(this.group);

      this.moonMesh = null;
      this.glowMesh = null;
      this.haloMesh = null;
      this.directionalLight = null;
      this.lightTarget = null;

      this.moonTexture = null;
      this.glowTexture = null;

      this.initTextures();
      this.initLight();
      this.initMeshes();
      this.updateFromConfig();
    }

    // Generate high-definition procedural lunar surface texture with craters & maria
    initTextures() {
      const size = 1024;
      const canvas = document.createElement('canvas');
      canvas.width = size;
      canvas.height = size;
      const ctx = canvas.getContext('2d');

      // Base lunar regolith grey gradient
      const bgGrad = ctx.createRadialGradient(size / 2, size / 2, 20, size / 2, size / 2, size / 2);
      bgGrad.addColorStop(0, '#f2f4fa');
      bgGrad.addColorStop(0.7, '#dce3f0');
      bgGrad.addColorStop(1, '#b0bdd4');
      ctx.fillStyle = bgGrad;
      ctx.fillRect(0, 0, size, size);

      // Procedural lunar maria (dark basalt plains: Sea of Tranquility, Oceanus Procellarum)
      const mariaColors = ['rgba(110, 125, 145, 0.45)', 'rgba(85, 98, 120, 0.4)', 'rgba(70, 82, 105, 0.35)'];
      for (let i = 0; i < 18; i++) {
        const x = (0.2 + Math.random() * 0.6) * size;
        const y = (0.2 + Math.random() * 0.6) * size;
        const r = (0.08 + Math.random() * 0.22) * size;
        const grad = ctx.createRadialGradient(x, y, 0, x, y, r);
        grad.addColorStop(0, mariaColors[i % mariaColors.length]);
        grad.addColorStop(0.8, 'rgba(100, 115, 135, 0.15)');
        grad.addColorStop(1, 'rgba(120, 135, 155, 0)');
        ctx.fillStyle = grad;
        ctx.beginPath();
        ctx.arc(x, y, r, 0, Math.PI * 2);
        ctx.fill();
      }

      // Procedural craters with highlighted rims & shadow depressions
      for (let i = 0; i < 90; i++) {
        const cx = Math.random() * size;
        const cy = Math.random() * size;
        const cr = 4 + Math.random() * 26;

        // Crater shadow interior
        ctx.fillStyle = 'rgba(60, 70, 85, 0.55)';
        ctx.beginPath();
        ctx.arc(cx, cy, cr, 0, Math.PI * 2);
        ctx.fill();

        // Crater bright illuminated rim
        ctx.strokeStyle = 'rgba(255, 255, 255, 0.65)';
        ctx.lineWidth = Math.max(1, cr * 0.18);
        ctx.beginPath();
        ctx.arc(cx - cr * 0.15, cy - cr * 0.15, cr, 0.8 * Math.PI, 1.8 * Math.PI);
        ctx.stroke();
      }

      this.moonTexture = new THREE.CanvasTexture(canvas);
      this.moonTexture.wrapS = THREE.RepeatWrapping;
      this.moonTexture.wrapT = THREE.ClampToEdgeWrapping;

      // Glow halo texture
      const haloCanvas = document.createElement('canvas');
      haloCanvas.width = 256;
      haloCanvas.height = 256;
      const hCtx = haloCanvas.getContext('2d');
      const hGrad = hCtx.createRadialGradient(128, 128, 0, 128, 128, 128);
      hGrad.addColorStop(0, 'rgba(255, 255, 255, 0.95)');
      hGrad.addColorStop(0.2, 'rgba(180, 220, 255, 0.45)');
      hGrad.addColorStop(0.5, 'rgba(140, 190, 255, 0.15)');
      hGrad.addColorStop(1, 'rgba(100, 160, 255, 0)');
      hCtx.fillStyle = hGrad;
      hCtx.fillRect(0, 0, 256, 256);

      this.glowTexture = new THREE.CanvasTexture(haloCanvas);
    }

    initLight() {
      this.lightTarget = new THREE.Object3D();
      this.lightTarget.position.set(0, 0, 0);
      this.scene.add(this.lightTarget);

      this.directionalLight = new THREE.DirectionalLight(0xdde8ff, 1.4);
      this.directionalLight.castShadow = true;
      this.directionalLight.shadow.mapSize.width = 2048;
      this.directionalLight.shadow.mapSize.height = 2048;
      this.directionalLight.shadow.camera.near = 10;
      this.directionalLight.shadow.camera.far = 450;

      const d = 50;
      this.directionalLight.shadow.camera.left = -d;
      this.directionalLight.shadow.camera.right = d;
      this.directionalLight.shadow.camera.top = d;
      this.directionalLight.shadow.camera.bottom = -d;
      this.directionalLight.shadow.bias = -0.0008;

      this.directionalLight.target = this.lightTarget;
      this.scene.add(this.directionalLight);
    }

    initMeshes() {
      // 1. Moon Sphere with custom shader for dynamic moon phases
      const geo = new THREE.SphereGeometry(1, 64, 64);

      // Custom phase & illumination shader
      this.moonMaterial = new THREE.ShaderMaterial({
        uniforms: {
          uTexture: { value: this.moonTexture },
          uColor: { value: new THREE.Color(0xf2f6ff) },
          uBrightness: { value: 2.2 },
          uPhase: { value: 1.0 }, // 1.0 = Full, 0.5 = Half, 0.25 = Crescent, 0.0 = New
          uPhaseDirection: { value: new THREE.Vector3(1, 0, 0) },
          uGlowIntensity: { value: 1.5 }
        },
        vertexShader: `
          varying vec2 vUv;
          varying vec3 vNormal;
          varying vec3 vViewPosition;
          void main() {
            vUv = uv;
            vNormal = normalize(normalMatrix * normal);
            vec4 mvPosition = modelViewMatrix * vec4(position, 1.0);
            vViewPosition = -mvPosition.xyz;
            gl_Position = projectionMatrix * mvPosition;
          }
        `,
        fragmentShader: `
          uniform sampler2D uTexture;
          uniform vec3 uColor;
          uniform float uBrightness;
          uniform float uPhase;
          uniform vec3 uPhaseDirection;
          varying vec2 vUv;
          varying vec3 vNormal;
          varying vec3 vViewPosition;

          void main() {
            vec4 tex = texture2D(uTexture, vUv);
            vec3 normal = normalize(vNormal);

            // Phase illumination factor based on normal dot with phase direction
            float nDotP = dot(normal, normalize(uPhaseDirection));

            // Map phase: 1.0 = full light, 0.5 = half, 0.25 = crescent, 0.0 = new
            float lightThreshold = 1.0 - (uPhase * 2.0);
            float phaseLight = smoothstep(lightThreshold - 0.25, lightThreshold + 0.25, nDotP);

            // Earthshine / dark side subtle glow
            float darkSideGlow = 0.04;
            float totalLight = max(phaseLight, darkSideGlow);

            // Rim / limb brightening
            float viewDot = dot(normal, vec3(0.0, 0.0, 1.0));
            float rim = pow(1.0 - max(0.0, viewDot), 2.5) * 0.4 * uPhase;

            vec3 finalColor = tex.rgb * uColor * (totalLight * uBrightness + rim);
            gl_FragColor = vec4(finalColor, 1.0);
          }
        `,
        side: THREE.FrontSide
      });

      this.moonMesh = new THREE.Mesh(geo, this.moonMaterial);
      this.group.add(this.moonMesh);

      // 2. Volumetric Glow Sprite (Soft inner corona)
      const glowMat = new THREE.SpriteMaterial({
        map: this.glowTexture,
        color: 0xaaccff,
        transparent: true,
        opacity: 0.85,
        blending: THREE.AdditiveBlending,
        depthWrite: false
      });
      this.glowMesh = new THREE.Sprite(glowMat);
      this.group.add(this.glowMesh);

      // 3. Wide Atmospheric Halo (Subtle outer ring)
      const haloMat = new THREE.SpriteMaterial({
        map: this.glowTexture,
        color: 0x88bbff,
        transparent: true,
        opacity: 0.4,
        blending: THREE.AdditiveBlending,
        depthWrite: false
      });
      this.haloMesh = new THREE.Sprite(haloMat);
      this.group.add(this.haloMesh);
    }

    updateFromConfig() {
      if (!window.WinterConfig) return;
      const conf = window.WinterConfig.state.moon;
      const presets = window.WinterConfig.presets.moonColors;

      // Position
      this.group.position.set(conf.posX, conf.posY, conf.posZ);
      this.directionalLight.position.set(conf.posX, conf.posY, conf.posZ);

      // Moon Color determination
      let chosenColorHex = conf.color;
      let chosenLightHex = conf.color;
      let chosenGlowHex = conf.color;

      if (conf.colorPreset && presets[conf.colorPreset]) {
        chosenColorHex = presets[conf.colorPreset].color;
        chosenLightHex = presets[conf.colorPreset].light;
        chosenGlowHex = presets[conf.colorPreset].glow;
      }

      const colorObj = new THREE.Color(chosenColorHex);
      const lightObj = new THREE.Color(chosenLightHex);
      const glowObj = new THREE.Color(chosenGlowHex);

      // Moon Scale
      let actualSize = conf.size;
      if (conf.type === 'supermoon') {
        actualSize *= 1.35;
      }
      this.moonMesh.scale.set(actualSize, actualSize, actualSize);
      this.glowMesh.scale.set(actualSize * 3.2, actualSize * 3.2, 1);
      this.haloMesh.scale.set(actualSize * 6.5, actualSize * 6.5, 1);

      // Moon Material Uniforms
      this.moonMaterial.uniforms.uColor.value.copy(colorObj);
      this.moonMaterial.uniforms.uBrightness.value = conf.brightness * (conf.type === 'supermoon' ? 1.4 : 1.0);

      // Moon Phase calculation
      let phaseVal = 1.0;
      let phaseDir = new THREE.Vector3(1, 0.2, 0.3).normalize();

      switch (conf.type) {
        case 'full':
        case 'supermoon':
          phaseVal = 1.0;
          break;
        case 'gibbous':
          phaseVal = 0.75;
          break;
        case 'half':
          phaseVal = 0.5;
          break;
        case 'crescent':
          phaseVal = 0.22;
          break;
        case 'new':
          phaseVal = 0.02;
          break;
        default:
          phaseVal = 1.0;
      }

      this.moonMaterial.uniforms.uPhase.value = phaseVal;
      this.moonMaterial.uniforms.uPhaseDirection.value.copy(phaseDir);

      // Glow & Halo settings
      this.glowMesh.visible = conf.halo;
      this.haloMesh.visible = conf.halo;
      this.glowMesh.material.color.copy(glowObj);
      this.haloMesh.material.color.copy(glowObj);

      const glowOp = 0.55 * conf.glowIntensity * (conf.type === 'new' ? 0.2 : 1.0);
      this.glowMesh.material.opacity = Math.min(1.0, glowOp);
      this.haloMesh.material.opacity = Math.min(1.0, glowOp * 0.45);

      // Directional Light
      this.directionalLight.color.copy(lightObj);
      this.directionalLight.intensity = conf.lightIntensity * (conf.type === 'new' ? 0.15 : (conf.type === 'supermoon' ? 1.5 : 1.0));
      this.directionalLight.shadow.intensity = conf.shadowIntensity;
    }

    animate(delta, elapsed, audioEnergy) {
      // Very slow subtle lunar axial rotation
      this.moonMesh.rotation.y = elapsed * 0.008;

      // Subtle atmospheric breathing / pulse reactive to audio
      const pulse = 1.0 + Math.sin(elapsed * 1.5) * 0.03 + (audioEnergy ? audioEnergy.bass * 0.1 : 0);
      const baseSize = window.WinterConfig ? window.WinterConfig.get('moon.size', 14) : 14;
      const glowScale = baseSize * 3.2 * pulse;
      this.glowMesh.scale.set(glowScale, glowScale, 1);
    }
  }

  window.MoonSystem = MoonSystem;
})();
