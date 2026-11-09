/**
 * ============================================================================
 * SNOWMAN BY SIA — 3D WINTER NIGHT EXPERIENCE: PROCEDURAL 3D SNOWMAN
 * ============================================================================
 * Fully procedural 3D Snowman with realistic snow shader, accessories,
 * natural twig arms, woven scarf waving with wind, top hat / beanie,
 * hanging lantern with warm flickering point light, and interactive
 * head & eye cursor tracking.
 * ============================================================================
 */

(function () {
  'use strict';

  class SnowmanCharacter {
    constructor(scene) {
      this.scene = scene;
      this.root = new THREE.Group();
      this.root.name = 'Snowman';
      this.placeCharacterForViewport = () => {
        this.root.position.set(window.innerWidth <= 768 ? 5 : 9.5, 0, 0);
      };
      this.placeCharacterForViewport();
      window.addEventListener('resize', this.placeCharacterForViewport, { passive: true });
      this.scene.add(this.root);

      // Model sub-groups
      this.bodyGroup = new THREE.Group();
      this.headGroup = new THREE.Group();
      this.hatGroup = new THREE.Group();
      this.scarfGroup = new THREE.Group();
      this.armsGroup = new THREE.Group();
      this.accessoryGroup = new THREE.Group();

      this.root.add(this.bodyGroup);
      this.root.add(this.armsGroup);
      this.root.add(this.accessoryGroup);

      // Eye tracking references
      this.leftEye = null;
      this.rightEye = null;
      this.headMesh = null;
      this.torsoMesh = null;
      this.bottomMesh = null;
      this.lanternLight = null;
      this.cursorTargetX = 0;
      this.cursorTargetY = 0;

      // Scarf bones / segments for dynamic wind wave
      this.scarfTailSegments = [];

      this.materials = {};

      this.initMaterials();
      this.buildSnowman();
      this.updateFromConfig();
    }

    initMaterials() {
      // 1. Procedural Snow Material for Snowman (with subtle subsurface rim light)
      this.materials.snow = new THREE.MeshStandardMaterial({
        color: 0xf0f5fc,
        roughness: 0.8,
        metalness: 0.05,
        bumpScale: 0.04
      });

      // 2. Glossy Coal for eyes & chest buttons
      this.materials.coal = new THREE.MeshStandardMaterial({
        color: 0x111317,
        roughness: 0.35,
        metalness: 0.45
      });

      // 3. Carrot Nose (vibrant orange with matte roughness)
      this.materials.carrot = new THREE.MeshStandardMaterial({
        color: 0xf76707,
        roughness: 0.65,
        metalness: 0.05
      });

      // 4. Hat (Dark felt texture)
      this.materials.hat = new THREE.MeshStandardMaterial({
        color: 0x12151b,
        roughness: 0.85,
        metalness: 0.1
      });

      // 5. Hat Ribbon
      this.materials.ribbon = new THREE.MeshStandardMaterial({
        color: 0xc92a2a,
        roughness: 0.5,
        metalness: 0.2
      });

      // 6. Knit Wool Scarf
      this.materials.scarf = new THREE.MeshStandardMaterial({
        color: 0xc92a2a,
        roughness: 0.9,
        metalness: 0.05
      });

      // 7. Wood / Branch Arms
      this.materials.wood = new THREE.MeshStandardMaterial({
        color: 0x3e2723,
        roughness: 0.85,
        metalness: 0.05
      });

      // 8. Lantern metal & glass
      this.materials.lanternMetal = new THREE.MeshStandardMaterial({
        color: 0x212529,
        roughness: 0.4,
        metalness: 0.85
      });
      this.materials.lanternGlass = new THREE.MeshStandardMaterial({
        color: 0xffd43b,
        emissive: 0xffaa33,
        emissiveIntensity: 1.2,
        roughness: 0.2,
        transparent: true,
        opacity: 0.85
      });
    }

    buildSnowman() {
      // ─── 1. BODY SPHERES (Bottom, Torso) ───────────────────────────
      // Bottom Base Sphere
      const bottomGeo = new THREE.SphereGeometry(2.4, 48, 48);
      // Slightly flatten the sphere on bottom for natural snow weight
      bottomGeo.scale(1.05, 0.9, 1.05);
      this.bottomMesh = new THREE.Mesh(bottomGeo, this.materials.snow);
      this.bottomMesh.position.y = 2.0;
      this.bottomMesh.castShadow = true;
      this.bottomMesh.receiveShadow = true;
      this.bodyGroup.add(this.bottomMesh);

      // Torso / Middle Sphere
      const torsoGeo = new THREE.SphereGeometry(1.7, 48, 48);
      torsoGeo.scale(1.02, 0.95, 1.02);
      this.torsoMesh = new THREE.Mesh(torsoGeo, this.materials.snow);
      this.torsoMesh.position.y = 4.6;
      this.torsoMesh.castShadow = true;
      this.torsoMesh.receiveShadow = true;
      this.bodyGroup.add(this.torsoMesh);

      // Coal Buttons on chest
      for (let i = 0; i < 3; i++) {
        const btnGeo = new THREE.SphereGeometry(0.14, 16, 16);
        btnGeo.scale(1, 0.8, 1.3);
        const btn = new THREE.Mesh(btnGeo, this.materials.coal);
        btn.position.set(0, 4.3 + i * 0.7, 1.6 - i * 0.12);
        btn.rotation.x = -0.2;
        this.bodyGroup.add(btn);
      }

      // ─── 2. HEAD & FACIAL FEATURES ──────────────────────────────────
      this.headGroup.position.set(0, 6.7, 0);
      this.bodyGroup.add(this.headGroup);

      const headGeo = new THREE.SphereGeometry(1.2, 48, 48);
      this.headMesh = new THREE.Mesh(headGeo, this.materials.snow);
      this.headMesh.castShadow = true;
      this.headMesh.receiveShadow = true;
      this.headGroup.add(this.headMesh);

      // Eyes (Glossy black coal pebbles)
      const eyeGeo = new THREE.SphereGeometry(0.12, 24, 24);
      this.leftEye = new THREE.Mesh(eyeGeo, this.materials.coal);
      this.leftEye.position.set(-0.38, 0.22, 1.05);
      this.headGroup.add(this.leftEye);

      this.rightEye = new THREE.Mesh(eyeGeo, this.materials.coal);
      this.rightEye.position.set(0.38, 0.22, 1.05);
      this.headGroup.add(this.rightEye);

      // Carrot Nose
      const carrotGeo = new THREE.ConeGeometry(0.16, 1.1, 24);
      carrotGeo.rotateX(Math.PI / 2);
      this.noseMesh = new THREE.Mesh(carrotGeo, this.materials.carrot);
      this.noseMesh.position.set(0, 0.05, 1.6);
      this.noseMesh.castShadow = true;
      this.headGroup.add(this.noseMesh);

      // Pebble Smile
      for (let i = 0; i < 5; i++) {
        const smGeo = new THREE.SphereGeometry(0.065, 12, 12);
        const pebble = new THREE.Mesh(smGeo, this.materials.coal);
        const angle = (i - 2) * 0.28;
        const x = Math.sin(angle) * 0.55;
        const y = -0.32 - Math.abs(x) * 0.18;
        const z = Math.cos(angle) * 0.98;
        pebble.position.set(x, y, z);
        this.headGroup.add(pebble);
      }

      // ─── 3. HAT STYLES ──────────────────────────────────────────────
      this.headGroup.add(this.hatGroup);

      // Top Hat Assembly
      this.topHatGroup = new THREE.Group();
      // Brim
      const brimGeo = new THREE.CylinderGeometry(1.5, 1.55, 0.12, 36);
      const brimMesh = new THREE.Mesh(brimGeo, this.materials.hat);
      brimMesh.position.y = 1.05;
      this.topHatGroup.add(brimMesh);

      // Crown / Cylinder
      const crownGeo = new THREE.CylinderGeometry(1.05, 1.15, 1.5, 36);
      const crownMesh = new THREE.Mesh(crownGeo, this.materials.hat);
      crownMesh.position.y = 1.85;
      crownMesh.castShadow = true;
      this.topHatGroup.add(crownMesh);

      // Ribbon Band
      const ribbonGeo = new THREE.CylinderGeometry(1.16, 1.16, 0.28, 36);
      const ribbonMesh = new THREE.Mesh(ribbonGeo, this.materials.ribbon);
      ribbonMesh.position.y = 1.25;
      this.topHatGroup.add(ribbonMesh);

      // Beanie Hat Assembly
      this.beanieGroup = new THREE.Group();
      const beanieGeo = new THREE.SphereGeometry(1.28, 32, 24, 0, Math.PI * 2, 0, Math.PI * 0.65);
      const beanieMesh = new THREE.Mesh(beanieGeo, this.materials.ribbon);
      beanieMesh.position.y = 0.55;
      beanieMesh.rotation.x = -0.15;
      this.beanieGroup.add(beanieMesh);

      // Beanie Pompom
      const pompomGeo = new THREE.SphereGeometry(0.35, 24, 24);
      const pompom = new THREE.Mesh(pompomGeo, this.materials.snow);
      pompom.position.set(0, 1.9, -0.2);
      this.beanieGroup.add(pompom);

      this.hatGroup.add(this.topHatGroup);
      this.hatGroup.add(this.beanieGroup);

      // ─── 4. WOVEN KNIT SCARF ────────────────────────────────────────
      this.bodyGroup.add(this.scarfGroup);
      this.scarfGroup.position.set(0, 5.8, 0);

      // Torus ring around neck
      const neckWrapGeo = new THREE.TorusGeometry(1.3, 0.28, 24, 48);
      neckWrapGeo.rotateX(Math.PI / 2);
      const neckWrap = new THREE.Mesh(neckWrapGeo, this.materials.scarf);
      this.scarfGroup.add(neckWrap);

      // Flowing scarf tail segments (hierarchical bones for wind animation)
      let parentPart = this.scarfGroup;
      for (let s = 0; s < 4; s++) {
        const segGeo = new THREE.BoxGeometry(0.42, 0.45, 0.12);
        const segMesh = new THREE.Mesh(segGeo, this.materials.scarf);
        segMesh.position.set(s === 0 ? 0.75 : 0, s === 0 ? -0.3 : -0.4, s === 0 ? 0.9 : 0.04);
        parentPart.add(segMesh);
        this.scarfTailSegments.push(segMesh);
        parentPart = segMesh;
      }

      // ─── 5. WOODEN BRANCH ARMS ──────────────────────────────────────
      this.armsGroup.position.set(0, 4.8, 0);
      this.buildBranchArms();

      // ─── 6. ACCESSORY: VINTAGE KEROSENE LANTERN ─────────────────────
      this.buildLantern();
    }

    buildBranchArms() {
      // Left Arm (Branch stick + fingers)
      this.leftArm = new THREE.Group();
      this.leftArm.position.set(-1.6, 0, 0);
      const leftMainGeo = new THREE.CylinderGeometry(0.08, 0.13, 2.8, 12);
      leftMainGeo.rotateZ(Math.PI / 2.6);
      const leftMain = new THREE.Mesh(leftMainGeo, this.materials.wood);
      this.leftArm.add(leftMain);

      // Twig finger
      const twigGeo = new THREE.CylinderGeometry(0.04, 0.07, 1.0, 8);
      twigGeo.rotateZ(Math.PI / 1.8);
      const twigL = new THREE.Mesh(twigGeo, this.materials.wood);
      twigL.position.set(-1.1, 0.5, 0.2);
      this.leftArm.add(twigL);

      this.armsGroup.add(this.leftArm);

      // Right Arm (Reaching forward / holding lantern)
      this.rightArm = new THREE.Group();
      this.rightArm.position.set(1.6, 0, 0);
      const rightMainGeo = new THREE.CylinderGeometry(0.08, 0.13, 2.8, 12);
      rightMainGeo.rotateZ(-Math.PI / 2.6);
      const rightMain = new THREE.Mesh(rightMainGeo, this.materials.wood);
      this.rightArm.add(rightMain);

      const twigR = new THREE.Mesh(twigGeo, this.materials.wood);
      twigR.position.set(1.1, 0.5, 0.2);
      twigR.rotation.z = -0.4;
      this.rightArm.add(twigR);

      this.armsGroup.add(this.rightArm);
    }

    buildLantern() {
      this.lanternGroup = new THREE.Group();

      // Top cap & hook
      const capGeo = new THREE.ConeGeometry(0.35, 0.25, 16);
      const cap = new THREE.Mesh(capGeo, this.materials.lanternMetal);
      cap.position.y = 0.55;
      this.lanternGroup.add(cap);

      // Glass housing
      const glassGeo = new THREE.CylinderGeometry(0.24, 0.26, 0.55, 16);
      const glass = new THREE.Mesh(glassGeo, this.materials.lanternGlass);
      glass.position.y = 0.2;
      this.lanternGroup.add(glass);

      // Base
      const baseGeo = new THREE.CylinderGeometry(0.3, 0.32, 0.15, 16);
      const base = new THREE.Mesh(baseGeo, this.materials.lanternMetal);
      base.position.y = -0.15;
      this.lanternGroup.add(base);

      // Warm PointLight inside lantern
      this.lanternLight = new THREE.PointLight(0xffa726, 2.2, 14, 1.8);
      this.lanternLight.position.set(0, 0.25, 0);
      this.lanternLight.castShadow = true;
      this.lanternLight.shadow.bias = -0.002;
      this.lanternGroup.add(this.lanternLight);

      // Attach lantern to right twig hand tip
      this.lanternGroup.position.set(2.6, 4.4, 0.4);
      this.accessoryGroup.add(this.lanternGroup);
    }

    updateFromConfig() {
      if (!window.WinterConfig) return;
      const conf = window.WinterConfig.state.snowman;

      // Overall scale & proportions
      this.root.scale.set(conf.height, conf.height, conf.height);
      this.headGroup.scale.set(conf.headSize, conf.headSize, conf.headSize);

      // Snow color & roughness
      const snowCol = new THREE.Color(conf.snowColor);
      this.materials.snow.color.copy(snowCol);
      this.materials.snow.roughness = conf.snowRoughness;

      // Hat style
      this.topHatGroup.visible = (conf.hatStyle === 'tophat');
      this.beanieGroup.visible = (conf.hatStyle === 'beanie');
      this.materials.hat.color.set(conf.hatColor);
      this.materials.ribbon.color.set(conf.ribbonColor);

      // Scarf color
      this.materials.scarf.color.set(conf.scarfColor);

      // Accessory visibility
      this.lanternGroup.visible = (conf.accessory === 'lantern');
      if (this.lanternLight) {
        this.lanternLight.visible = (conf.accessory === 'lantern');
      }

      // Arm poses
      if (conf.armsPose === 'waving') {
        this.leftArm.rotation.z = 0.45;
        this.rightArm.rotation.z = -0.9;
      } else if (conf.armsPose === 'resting') {
        this.leftArm.rotation.z = -0.3;
        this.rightArm.rotation.z = 0.3;
      } else {
        // Welcoming
        this.leftArm.rotation.z = 0;
        this.rightArm.rotation.z = 0;
      }
    }

    // Interactive mouse tracking
    setCursorTarget(cursorNormX, cursorNormY) {
      this.cursorTargetX = THREE.MathUtils.clamp(cursorNormX, -1, 1);
      this.cursorTargetY = THREE.MathUtils.clamp(cursorNormY, -1, 1);
    }

    animate(delta, elapsed, audioEnergy) {
      const conf = window.WinterConfig ? window.WinterConfig.state.snowman : { idleBreathing: true };

      // Ease toward the pointer every frame so the head keeps moving even after
      // the pointer stops, and return it gently to neutral when tracking is off.
      const follow = 1 - Math.exp(-delta * 8);
      const cursorX = conf.headTracking ? this.cursorTargetX : 0;
      const cursorY = conf.headTracking ? this.cursorTargetY : 0;
      this.headGroup.rotation.y += (cursorX * 0.45 - this.headGroup.rotation.y) * follow;
      this.headGroup.rotation.x += (-cursorY * 0.25 - this.headGroup.rotation.x) * follow;
      if (this.leftEye && this.rightEye) {
        const eyeTargets = [
          [this.leftEye, -0.38 + cursorX * 0.04],
          [this.rightEye, 0.38 + cursorX * 0.04]
        ];
        eyeTargets.forEach(([eye, x]) => {
          eye.position.x += (x - eye.position.x) * follow;
          eye.position.y += (0.22 - cursorY * 0.04 - eye.position.y) * follow;
        });
      }

      // 1. Gentle breathing idle animation
      if (conf.idleBreathing) {
        const breath = Math.sin(elapsed * 1.8) * 0.025;
        this.torsoMesh.scale.set(1.02 + breath, 0.95 - breath * 0.5, 1.02 + breath);
        this.bottomMesh.scale.set(1.05 + breath * 0.7, 0.9 - breath * 0.3, 1.05 + breath * 0.7);
      }

      // 2. Scarf tails swaying with wind
      const windSway = Math.sin(elapsed * 3.2) * 0.18 + Math.cos(elapsed * 4.5) * 0.1;
      for (let i = 0; i < this.scarfTailSegments.length; i++) {
        const seg = this.scarfTailSegments[i];
        seg.rotation.z = (windSway * (i + 1) * 0.22);
        seg.rotation.y = (Math.sin(elapsed * 2.8 + i) * 0.15);
      }

      // 3. Lantern subtle swing and warm light flicker
      if (this.lanternGroup && this.lanternGroup.visible) {
        this.lanternGroup.rotation.z = Math.sin(elapsed * 2.1) * 0.12;
        this.lanternGroup.rotation.x = Math.cos(elapsed * 1.9) * 0.08;

        if (this.lanternLight) {
          // Warm flickering candle/kerosene flame
          const flicker = 1.0 + (Math.random() - 0.5) * 0.25 + (audioEnergy ? audioEnergy.bass * 0.4 : 0);
          this.lanternLight.intensity = 2.0 * flicker;
        }
      }
    }
  }

  window.SnowmanCharacter = SnowmanCharacter;
})();
