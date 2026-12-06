import * as THREE from 'three';
import type { ProceduralTextureSet } from './textures';
import type { DimensionPhase, HeroSkinDef, HeroSkinId, PlatformDef, PowerUpKind3D, StageTheme } from './types';

export const HERO_SKINS: HeroSkinDef[] = [
  {
    id: 'crimson',
    name: 'Crimson Striker',
    hoodie: 0xdc2626,
    trim: 0xf8fafc,
    pants: 0x1d4ed8,
    pack: 0x18181b,
    blade: 0x93c5fd,
    hilt: 0xf59e0b,
    swatchHex: '#dc2626',
    accentHex: '#93c5fd',
  },
  {
    id: 'cyber',
    name: 'Azure Cyber',
    hoodie: 0x0891b2,
    trim: 0x67e8f9,
    pants: 0x0f172a,
    pack: 0x1e293b,
    blade: 0x22d3ee,
    hilt: 0xe2e8f0,
    swatchHex: '#06b6d4',
    accentHex: '#67e8f9',
  },
  {
    id: 'emerald',
    name: 'Emerald Ranger',
    hoodie: 0x059669,
    trim: 0xd9f99d,
    pants: 0x57534e,
    pack: 0x3f2e21,
    blade: 0x6ee7b7,
    hilt: 0xd97706,
    swatchHex: '#10b981',
    accentHex: '#a7f3d0',
  },
  {
    id: 'paladin',
    name: 'Solar Paladin',
    hoodie: 0xd97706,
    trim: 0xfef3c7,
    pants: 0xe2e8f0,
    pack: 0x78350f,
    blade: 0xfde047,
    hilt: 0xef4444,
    swatchHex: '#f59e0b',
    accentHex: '#fef08a',
  },
  {
    id: 'shadow',
    name: 'Cosmic Shadow',
    hoodie: 0x6d28d9,
    trim: 0xf0abfc,
    pants: 0x1e1b4b,
    pack: 0x09090b,
    blade: 0xe879f9,
    hilt: 0x38bdf8,
    swatchHex: '#7c3aed',
    accentHex: '#f0abfc',
  },
];

export interface HeroMaterials {
  hoodieMat: THREE.MeshStandardMaterial;
  trimMat: THREE.MeshStandardMaterial;
  jeansMat: THREE.MeshStandardMaterial;
  packMat: THREE.MeshStandardMaterial;
  bladeMat: THREE.MeshStandardMaterial;
  hiltMat: THREE.MeshStandardMaterial;
}

export interface HeroRig {
  group: THREE.Group;
  bodyPivot: THREE.Group;
  leftArm: THREE.Group;
  rightArm: THREE.Group;
  leftLeg: THREE.Group;
  rightLeg: THREE.Group;
  sword: THREE.Group;
  shadowBlob: THREE.Mesh;
  shieldBubble: THREE.Mesh;
  magnetRing: THREE.Mesh;
  materials: HeroMaterials;
}

export function applyHeroSkin(hero: HeroRig, skinId: HeroSkinId): void {
  const skin = HERO_SKINS.find((s) => s.id === skinId) ?? HERO_SKINS[0];
  hero.materials.hoodieMat.color.setHex(skin.hoodie);
  hero.materials.trimMat.color.setHex(skin.trim);
  hero.materials.jeansMat.color.setHex(skin.pants);
  hero.materials.packMat.color.setHex(skin.pack);
  hero.materials.bladeMat.color.setHex(skin.blade);
  hero.materials.hiltMat.color.setHex(skin.hilt);
}

export function createHeroModel(initialSkin: HeroSkinId = 'crimson'): HeroRig {
  const group = new THREE.Group();
  const bodyPivot = new THREE.Group();
  group.add(bodyPivot);

  const skin = HERO_SKINS.find((s) => s.id === initialSkin) ?? HERO_SKINS[0];
  const skinMat = new THREE.MeshStandardMaterial({ color: 0xf6c59c, roughness: 0.72, metalness: 0.02 });
  const hairMat = new THREE.MeshStandardMaterial({ color: 0x2a1810, roughness: 0.85, metalness: 0.05 });
  const hoodieMat = new THREE.MeshStandardMaterial({ color: skin.hoodie, roughness: 0.65, metalness: 0.05 });
  const trimMat = new THREE.MeshStandardMaterial({ color: skin.trim, roughness: 0.5, metalness: 0.05 });
  const jeansMat = new THREE.MeshStandardMaterial({ color: skin.pants, roughness: 0.78, metalness: 0.04 });
  const packMat = new THREE.MeshStandardMaterial({ color: skin.pack, roughness: 0.55, metalness: 0.15 });
  const bladeMat = new THREE.MeshStandardMaterial({ color: skin.blade, roughness: 0.22, metalness: 0.85 });
  const hiltMat = new THREE.MeshStandardMaterial({ color: skin.hilt, roughness: 0.3, metalness: 0.8 });

  // Torso (red zip hoodie)
  const torso = new THREE.Mesh(new THREE.BoxGeometry(0.62, 0.72, 0.38), hoodieMat);
  torso.position.y = 1.02;
  torso.castShadow = true;
  bodyPivot.add(torso);

  // White zipper stripe
  const zipper = new THREE.Mesh(new THREE.BoxGeometry(0.06, 0.68, 0.03), trimMat);
  zipper.position.set(0, 1.02, -0.19);
  bodyPivot.add(zipper);

  // Black backpack on back (+Z faces camera when running forward along -Z)
  const backpack = new THREE.Mesh(new THREE.BoxGeometry(0.46, 0.52, 0.24), packMat);
  backpack.position.set(0, 1.05, 0.27);
  backpack.castShadow = true;
  bodyPivot.add(backpack);

  const packBadge = new THREE.Mesh(new THREE.ConeGeometry(0.08, 0.12, 3), trimMat);
  packBadge.position.set(0, 1.08, 0.4);
  bodyPivot.add(packBadge);

  // Head
  const head = new THREE.Mesh(new THREE.SphereGeometry(0.28, 18, 16), skinMat);
  head.position.y = 1.62;
  head.castShadow = true;
  bodyPivot.add(head);

  // Spiky hair cap + tufts
  const hairCap = new THREE.Mesh(
    new THREE.SphereGeometry(0.3, 16, 12, 0, Math.PI * 2, 0, Math.PI * 0.62),
    hairMat
  );
  hairCap.position.set(0, 1.66, 0.03);
  hairCap.rotation.x = 0.22;
  bodyPivot.add(hairCap);

  const spikePositions: [number, number, number, number][] = [
    [-0.14, 1.88, -0.05, 0.3],
    [0.14, 1.88, -0.05, -0.3],
    [0, 1.92, 0.04, 0],
    [-0.2, 1.76, 0.1, 0.55],
    [0.2, 1.76, 0.1, -0.55],
  ];
  spikePositions.forEach(([sx, sy, sz, rz]) => {
    const spike = new THREE.Mesh(new THREE.ConeGeometry(0.11, 0.24, 6), hairMat);
    spike.position.set(sx, sy, sz);
    spike.rotation.z = rz;
    bodyPivot.add(spike);
  });

  // Eyes (facing -Z forward)
  const eyeMat = new THREE.MeshStandardMaterial({ color: 0x0f172a, roughness: 0.2 });
  const leftEye = new THREE.Mesh(new THREE.SphereGeometry(0.035, 8, 8), eyeMat);
  leftEye.position.set(-0.1, 1.63, -0.25);
  const rightEye = leftEye.clone();
  rightEye.position.x = 0.1;
  bodyPivot.add(leftEye, rightEye);

  // Articulated Arms
  const makeArm = (side: -1 | 1): THREE.Group => {
    const armPivot = new THREE.Group();
    armPivot.position.set(side * 0.4, 1.28, 0);
    const sleeve = new THREE.Mesh(new THREE.CapsuleGeometry(0.09, 0.34, 6, 10), hoodieMat);
    sleeve.position.y = -0.2;
    sleeve.castShadow = true;
    const hand = new THREE.Mesh(new THREE.SphereGeometry(0.085, 10, 10), skinMat);
    hand.position.y = -0.44;
    armPivot.add(sleeve, hand);
    return armPivot;
  };

  const leftArm = makeArm(-1);
  const rightArm = makeArm(1);
  bodyPivot.add(leftArm, rightArm);

  // Adventure Sword in right hand
  const sword = new THREE.Group();
  sword.position.set(0, -0.45, -0.08);
  sword.rotation.x = -Math.PI * 0.42;
  const guard = new THREE.Mesh(new THREE.BoxGeometry(0.24, 0.05, 0.06), hiltMat);
  const grip = new THREE.Mesh(new THREE.CylinderGeometry(0.03, 0.03, 0.16, 8), packMat);
  grip.position.y = -0.08;
  const blade = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.65, 0.03), bladeMat);
  blade.position.y = 0.34;
  const tip = new THREE.Mesh(new THREE.ConeGeometry(0.055, 0.14, 4), bladeMat);
  tip.position.y = 0.73;
  tip.rotation.y = Math.PI * 0.25;
  sword.add(guard, grip, blade, tip);
  rightArm.add(sword);

  // Articulated Legs + Red-and-White Sneakers
  const makeLeg = (side: -1 | 1): THREE.Group => {
    const legPivot = new THREE.Group();
    legPivot.position.set(side * 0.16, 0.66, 0);
    const leg = new THREE.Mesh(new THREE.CapsuleGeometry(0.11, 0.36, 6, 10), jeansMat);
    leg.position.y = -0.24;
    leg.castShadow = true;

    const shoeUpper = new THREE.Mesh(new THREE.BoxGeometry(0.24, 0.14, 0.36), hoodieMat);
    shoeUpper.position.set(0, -0.56, -0.06);
    shoeUpper.castShadow = true;

    const shoeSole = new THREE.Mesh(new THREE.BoxGeometry(0.25, 0.06, 0.38), trimMat);
    shoeSole.position.set(0, -0.63, -0.06);

    legPivot.add(leg, shoeUpper, shoeSole);
    return legPivot;
  };

  const leftLeg = makeLeg(-1);
  const rightLeg = makeLeg(1);
  bodyPivot.add(leftLeg, rightLeg);

  // Soft contact shadow blob
  const shadowBlob = new THREE.Mesh(
    new THREE.CircleGeometry(0.5, 20),
    new THREE.MeshBasicMaterial({
      color: 0x000000,
      transparent: true,
      opacity: 0.34,
      depthWrite: false,
    })
  );
  shadowBlob.rotation.x = -Math.PI / 2;
  shadowBlob.position.y = 0.03;
  group.add(shadowBlob);

  // Translucent Sky Shield bubble
  const shieldBubble = new THREE.Mesh(
    new THREE.SphereGeometry(1.15, 20, 16),
    new THREE.MeshStandardMaterial({
      color: 0x38bdf8,
      emissive: 0x0284c7,
      emissiveIntensity: 0.4,
      transparent: true,
      opacity: 0.28,
      roughness: 0.15,
      depthWrite: false,
    })
  );
  shieldBubble.position.y = 1.05;
  shieldBubble.visible = false;
  group.add(shieldBubble);

  // Golden Magnet aura ring
  const magnetRing = new THREE.Mesh(
    new THREE.TorusGeometry(1.1, 0.04, 8, 28),
    new THREE.MeshBasicMaterial({
      color: 0xfbbf24,
      transparent: true,
      opacity: 0.75,
    })
  );
  magnetRing.rotation.x = Math.PI / 2;
  magnetRing.position.y = 0.25;
  magnetRing.visible = false;
  group.add(magnetRing);

  return {
    group,
    bodyPivot,
    leftArm,
    rightArm,
    leftLeg,
    rightLeg,
    sword,
    shadowBlob,
    shieldBubble,
    magnetRing,
    materials: {
      hoodieMat,
      trimMat,
      jeansMat,
      packMat,
      bladeMat,
      hiltMat,
    },
  };
}

export function createMushroomEnemyModel(): THREE.Group {
  const g = new THREE.Group();
  const capMat = new THREE.MeshStandardMaterial({ color: 0x7c3f18, roughness: 0.55 });
  const stalkMat = new THREE.MeshStandardMaterial({ color: 0xfde6c4, roughness: 0.75 });
  const bootMat = new THREE.MeshStandardMaterial({ color: 0x3b1f0e, roughness: 0.7 });
  const eyeWhite = new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: 0.3 });
  const pupilMat = new THREE.MeshStandardMaterial({ color: 0x0f172a, roughness: 0.2 });

  const cap = new THREE.Mesh(
    new THREE.SphereGeometry(0.56, 18, 12, 0, Math.PI * 2, 0, Math.PI * 0.62),
    capMat
  );
  cap.position.y = 0.62;
  cap.scale.set(1.1, 0.9, 1.05);
  cap.castShadow = true;

  const stalk = new THREE.Mesh(new THREE.CylinderGeometry(0.32, 0.38, 0.48, 14), stalkMat);
  stalk.position.y = 0.38;
  stalk.castShadow = true;

  const leftFoot = new THREE.Mesh(new THREE.SphereGeometry(0.18, 12, 10), bootMat);
  leftFoot.scale.set(1, 0.65, 1.35);
  leftFoot.position.set(-0.22, 0.12, 0.04);
  const rightFoot = leftFoot.clone();
  rightFoot.position.x = 0.22;

  const leftEye = new THREE.Mesh(new THREE.SphereGeometry(0.09, 10, 10), eyeWhite);
  leftEye.scale.set(0.8, 1.25, 0.5);
  leftEye.position.set(-0.14, 0.54, 0.35);
  const rightEye = leftEye.clone();
  rightEye.position.x = 0.14;

  const pL = new THREE.Mesh(new THREE.SphereGeometry(0.045, 8, 8), pupilMat);
  pL.position.set(-0.14, 0.53, 0.39);
  const pR = pL.clone();
  pR.position.x = 0.14;

  const browL = new THREE.Mesh(new THREE.BoxGeometry(0.18, 0.045, 0.05), bootMat);
  browL.position.set(-0.15, 0.66, 0.38);
  browL.rotation.z = -0.35;
  const browR = browL.clone();
  browR.position.x = 0.15;
  browR.rotation.z = 0.35;

  g.add(cap, stalk, leftFoot, rightFoot, leftEye, rightEye, pL, pR, browL, browR);
  return g;
}

export function createKoopaEnemyModel(isBoss = false): THREE.Group {
  const g = new THREE.Group();
  const scale = isBoss ? 1.75 : 1;
  g.scale.setScalar(scale);

  const skinMat = new THREE.MeshStandardMaterial({ color: 0xfacc15, roughness: 0.6 });
  const shellMat = new THREE.MeshStandardMaterial({
    color: isBoss ? 0x4338ca : 0xdc2626,
    roughness: 0.28,
    metalness: isBoss ? 0.4 : 0.12,
  });
  const rimMat = new THREE.MeshStandardMaterial({ color: 0xfef3c7, roughness: 0.45 });
  const bootMat = new THREE.MeshStandardMaterial({ color: isBoss ? 0x1e293b : 0x16a34a, roughness: 0.65 });

  // Shell
  const shell = new THREE.Mesh(new THREE.SphereGeometry(0.48, 18, 14), shellMat);
  shell.scale.set(0.95, 1.05, 1.15);
  shell.position.set(0, 0.66, -0.08);
  shell.castShadow = true;

  const shellRim = new THREE.Mesh(new THREE.TorusGeometry(0.46, 0.07, 10, 22), rimMat);
  shellRim.rotation.x = Math.PI * 0.42;
  shellRim.position.set(0, 0.52, -0.05);

  // Belly & Head
  const belly = new THREE.Mesh(new THREE.CylinderGeometry(0.32, 0.34, 0.56, 14), rimMat);
  belly.position.set(0, 0.54, 0.1);

  const head = new THREE.Mesh(new THREE.SphereGeometry(0.24, 14, 12), skinMat);
  head.position.set(0, 1.06, 0.25);
  head.castShadow = true;

  const snout = new THREE.Mesh(new THREE.SphereGeometry(0.14, 12, 10), skinMat);
  snout.scale.set(1.1, 0.8, 1.25);
  snout.position.set(0, 0.98, 0.43);

  const eyeMat = new THREE.MeshStandardMaterial({ color: isBoss ? 0xf43f5e : 0x0f172a, roughness: 0.2 });
  const eyeL = new THREE.Mesh(new THREE.SphereGeometry(0.045, 8, 8), eyeMat);
  eyeL.position.set(-0.09, 1.12, 0.44);
  const eyeR = eyeL.clone();
  eyeR.position.x = 0.09;

  const footL = new THREE.Mesh(new THREE.BoxGeometry(0.22, 0.16, 0.32), bootMat);
  footL.position.set(-0.22, 0.08, 0.1);
  const footR = footL.clone();
  footR.position.x = 0.22;

  g.add(shell, shellRim, belly, head, snout, eyeL, eyeR, footL, footR);

  if (isBoss) {
    const crownMat = new THREE.MeshStandardMaterial({ color: 0xf59e0b, roughness: 0.25, metalness: 0.85 });
    for (let i = -1; i <= 1; i++) {
      const horn = new THREE.Mesh(new THREE.ConeGeometry(0.08, 0.26, 6), crownMat);
      horn.position.set(i * 0.14, 1.36, 0.22);
      g.add(horn);
    }
  }

  return g;
}

export function createSentinelEnemyModel(): THREE.Group {
  const g = new THREE.Group();
  const bodyMat = new THREE.MeshStandardMaterial({
    color: 0x312e81,
    roughness: 0.3,
    metalness: 0.68,
  });
  const trimMat = new THREE.MeshStandardMaterial({
    color: 0xf43f5e,
    emissive: 0xe11d48,
    emissiveIntensity: 0.6,
    roughness: 0.22,
  });
  const hornMat = new THREE.MeshStandardMaterial({
    color: 0xfde047,
    roughness: 0.28,
    metalness: 0.78,
  });

  const core = new THREE.Mesh(new THREE.OctahedronGeometry(0.46, 0), bodyMat);
  core.position.y = 0.65;
  core.castShadow = true;

  const ring = new THREE.Mesh(new THREE.TorusGeometry(0.55, 0.065, 8, 20), trimMat);
  ring.rotation.x = Math.PI / 2;
  ring.position.y = 0.65;

  const visor = new THREE.Mesh(new THREE.BoxGeometry(0.42, 0.14, 0.24), trimMat);
  visor.position.set(0, 0.72, 0.34);

  const crest = new THREE.Mesh(new THREE.ConeGeometry(0.16, 0.42, 4), hornMat);
  crest.position.set(0, 1.24, 0);

  const footL = new THREE.Mesh(new THREE.ConeGeometry(0.14, 0.32, 6), hornMat);
  footL.rotation.x = Math.PI;
  footL.position.set(-0.22, 0.16, 0);
  const footR = footL.clone();
  footR.position.x = 0.22;

  g.add(core, ring, visor, crest, footL, footR);
  return g;
}

export function createFloatingIslandGroup(
  def: PlatformDef,
  textures: ProceduralTextureSet,
  theme: StageTheme = 'meadow'
): { group: THREE.Group; waterfallMesh: THREE.Mesh | null } {
  const group = new THREE.Group();
  const { w, h, d } = def;
  const biome = textures.biomes[theme];

  const grassMat = new THREE.MeshStandardMaterial({
    map: biome.top,
    roughness: theme === 'frost' ? 0.28 : 0.84,
    metalness: theme === 'frost' ? 0.15 : 0.03,
  });
  const cliffMat = new THREE.MeshStandardMaterial({
    map: biome.cliff,
    roughness: theme === 'frost' ? 0.35 : 0.9,
    metalness: theme === 'cosmic' || theme === 'twilight' ? 0.14 : 0.04,
  });

  // Top biome surface cap (y from -0.45 to 0)
  const grassCap = new THREE.Mesh(new THREE.BoxGeometry(w + 0.35, 0.45, d + 0.35), grassMat);
  grassCap.position.y = -0.225;
  grassCap.receiveShadow = true;
  grassCap.castShadow = true;
  group.add(grassCap);

  // Rocky cliff body beneath
  const cliffH = Math.max(1.2, h - 0.45);
  const cliffBody = new THREE.Mesh(new THREE.BoxGeometry(w, cliffH, d), cliffMat);
  cliffBody.position.y = -0.45 - cliffH / 2;
  cliffBody.receiveShadow = true;
  cliffBody.castShadow = true;
  group.add(cliffBody);

  // Tapered rocky underside spire so island looks suspended in the sky
  const spire = new THREE.Mesh(
    new THREE.ConeGeometry(Math.min(w, d) * 0.48, Math.max(2.2, Math.min(w, d) * 0.5), 6),
    cliffMat
  );
  spire.rotation.x = Math.PI;
  spire.position.y = -0.45 - cliffH - spire.geometry.parameters.height * 0.45;
  group.add(spire);

  // Biome-specific decorative props on larger islands
  if (w >= 6 && d >= 6) {
    const propOffsets: [number, number][] = [
      [-w * 0.42, -d * 0.42],
      [w * 0.42, -d * 0.38],
      [-w * 0.4, d * 0.4],
    ];
    if (theme === 'meadow') {
      const bushMat = new THREE.MeshStandardMaterial({ color: 0x16a34a, roughness: 0.8 });
      propOffsets.forEach(([bx, bz], idx) => {
        const bush = new THREE.Mesh(new THREE.SphereGeometry(0.45 + idx * 0.08, 10, 8), bushMat);
        bush.position.set(bx, 0.28, bz);
        bush.castShadow = true;
        group.add(bush);
      });
    } else if (theme === 'bamboo') {
      const stalkMat = new THREE.MeshStandardMaterial({ color: 0x4ade80, roughness: 0.55 });
      const lanternMat = new THREE.MeshStandardMaterial({
        color: 0xfef08a,
        emissive: 0xf59e0b,
        emissiveIntensity: 0.55,
        roughness: 0.3,
      });
      propOffsets.forEach(([bx, bz], idx) => {
        const hStalk = 1.6 + idx * 0.4;
        const stalk = new THREE.Mesh(new THREE.CylinderGeometry(0.14, 0.17, hStalk, 8), stalkMat);
        stalk.position.set(bx, hStalk / 2, bz);
        stalk.castShadow = true;
        const lantern = new THREE.Mesh(new THREE.SphereGeometry(0.18, 10, 8), lanternMat);
        lantern.position.set(bx + 0.22, hStalk * 0.72, bz);
        group.add(stalk, lantern);
      });
    } else if (theme === 'coral') {
      const coralMat = new THREE.MeshStandardMaterial({ color: 0xfb7185, roughness: 0.65 });
      const pearlMat = new THREE.MeshStandardMaterial({
        color: 0xf0fdfa,
        emissive: 0x2dd4bf,
        emissiveIntensity: 0.45,
        roughness: 0.15,
      });
      propOffsets.forEach(([bx, bz], idx) => {
        const branch = new THREE.Mesh(new THREE.ConeGeometry(0.28, 1.0 + idx * 0.25, 7), coralMat);
        branch.position.set(bx, 0.5 + idx * 0.12, bz);
        branch.rotation.z = idx % 2 === 0 ? 0.18 : -0.18;
        const pearl = new THREE.Mesh(new THREE.SphereGeometry(0.18, 10, 10), pearlMat);
        pearl.position.set(bx + 0.25, 0.22, bz);
        group.add(branch, pearl);
      });
    } else if (theme === 'sunset') {
      const sandstone = new THREE.MeshStandardMaterial({ color: 0xea580c, roughness: 0.85 });
      const gemMat = new THREE.MeshStandardMaterial({
        color: 0xfde047,
        emissive: 0xd97706,
        emissiveIntensity: 0.35,
        roughness: 0.25,
      });
      propOffsets.forEach(([bx, bz], idx) => {
        const hCol = 1.0 + idx * 0.35;
        const col = new THREE.Mesh(new THREE.CylinderGeometry(0.24, 0.34, hCol, 6), sandstone);
        col.position.set(bx, hCol / 2, bz);
        col.castShadow = true;
        const cap = new THREE.Mesh(new THREE.OctahedronGeometry(0.22, 0), gemMat);
        cap.position.set(bx, hCol + 0.2, bz);
        group.add(col, cap);
      });
    } else if (theme === 'frost') {
      const iceMat = new THREE.MeshStandardMaterial({
        color: 0x7dd3fc,
        emissive: 0x0284c7,
        emissiveIntensity: 0.28,
        roughness: 0.15,
        metalness: 0.35,
      });
      propOffsets.forEach(([bx, bz], idx) => {
        const hCone = 1.1 + idx * 0.35;
        const crystal = new THREE.Mesh(new THREE.ConeGeometry(0.32, hCone, 5), iceMat);
        crystal.position.set(bx, hCone / 2, bz);
        crystal.castShadow = true;
        const shard = new THREE.Mesh(new THREE.ConeGeometry(0.18, hCone * 0.65, 5), iceMat);
        shard.position.set(bx + 0.24, hCone * 0.3, bz + 0.14);
        shard.rotation.z = -0.35;
        group.add(crystal, shard);
      });
    } else if (theme === 'clockwork') {
      const brassMat = new THREE.MeshStandardMaterial({
        color: 0xd97706,
        roughness: 0.28,
        metalness: 0.82,
      });
      const ironMat = new THREE.MeshStandardMaterial({
        color: 0x475569,
        roughness: 0.45,
        metalness: 0.72,
      });
      propOffsets.forEach(([bx, bz], idx) => {
        const hP = 0.8 + idx * 0.3;
        const pipe = new THREE.Mesh(new THREE.CylinderGeometry(0.2, 0.24, hP, 10), ironMat);
        pipe.position.set(bx, hP / 2, bz);
        const cog = new THREE.Mesh(new THREE.CylinderGeometry(0.45, 0.45, 0.12, 8), brassMat);
        cog.position.set(bx, hP + 0.08, bz);
        group.add(pipe, cog);
      });
    } else if (theme === 'jungle') {
      const totemMat = new THREE.MeshStandardMaterial({ color: 0x57534e, roughness: 0.86 });
      const leafMat = new THREE.MeshStandardMaterial({ color: 0x10b981, roughness: 0.7 });
      propOffsets.forEach(([bx, bz], idx) => {
        const trunk = new THREE.Mesh(new THREE.CylinderGeometry(0.22, 0.28, 1.3 + idx * 0.25, 7), totemMat);
        trunk.position.set(bx, (1.3 + idx * 0.25) / 2, bz);
        const crown = new THREE.Mesh(new THREE.ConeGeometry(0.65, 0.55, 6), leafMat);
        crown.position.set(bx, 1.4 + idx * 0.25, bz);
        group.add(trunk, crown);
      });
    } else if (theme === 'storm') {
      const rodMat = new THREE.MeshStandardMaterial({ color: 0x334155, roughness: 0.35, metalness: 0.75 });
      const sparkMat = new THREE.MeshStandardMaterial({
        color: 0x38bdf8,
        emissive: 0x0284c7,
        emissiveIntensity: 0.85,
        roughness: 0.2,
      });
      propOffsets.forEach(([bx, bz], idx) => {
        const hRod = 1.2 + idx * 0.35;
        const rod = new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.16, hRod, 8), rodMat);
        rod.position.set(bx, hRod / 2, bz);
        const spark = new THREE.Mesh(new THREE.OctahedronGeometry(0.22, 0), sparkMat);
        spark.position.set(bx, hRod + 0.2, bz);
        group.add(rod, spark);
      });
    } else if (theme === 'volcanic') {
      const rockMat = new THREE.MeshStandardMaterial({ color: 0x27272a, roughness: 0.88 });
      const magmaMat = new THREE.MeshStandardMaterial({
        color: 0xf97316,
        emissive: 0xea580c,
        emissiveIntensity: 0.8,
        roughness: 0.3,
      });
      propOffsets.forEach(([bx, bz], idx) => {
        const hRock = 0.9 + idx * 0.3;
        const spireRock = new THREE.Mesh(new THREE.ConeGeometry(0.38, hRock, 5), rockMat);
        spireRock.position.set(bx, hRock / 2, bz);
        spireRock.castShadow = true;
        const ember = new THREE.Mesh(new THREE.SphereGeometry(0.16, 8, 8), magmaMat);
        ember.position.set(bx, hRock + 0.08, bz);
        group.add(spireRock, ember);
      });
    } else if (theme === 'crystal') {
      const qMat = new THREE.MeshStandardMaterial({
        color: 0xf0abfc,
        emissive: 0xa21caf,
        emissiveIntensity: 0.5,
        roughness: 0.15,
        metalness: 0.4,
      });
      propOffsets.forEach(([bx, bz], idx) => {
        const hQ = 1.2 + idx * 0.32;
        const shard = new THREE.Mesh(new THREE.OctahedronGeometry(0.34, 0), qMat);
        shard.scale.set(0.8, hQ * 1.4, 0.8);
        shard.position.set(bx, hQ * 0.55, bz);
        group.add(shard);
      });
    } else if (theme === 'cyber') {
      const carbonMat = new THREE.MeshStandardMaterial({ color: 0x0f172a, roughness: 0.3, metalness: 0.75 });
      const neonMat = new THREE.MeshStandardMaterial({
        color: 0x22d3ee,
        emissive: 0x06b6d4,
        emissiveIntensity: 0.9,
        roughness: 0.2,
      });
      propOffsets.forEach(([bx, bz], idx) => {
        const hP = 1.1 + idx * 0.3;
        const pylon = new THREE.Mesh(new THREE.BoxGeometry(0.28, hP, 0.28), carbonMat);
        pylon.position.set(bx, hP / 2, bz);
        const halo = new THREE.Mesh(new THREE.TorusGeometry(0.28, 0.04, 6, 16), neonMat);
        halo.rotation.x = Math.PI / 2;
        halo.position.set(bx, hP + 0.15, bz);
        group.add(pylon, halo);
      });
    } else if (theme === 'solar') {
      const goldMat = new THREE.MeshStandardMaterial({ color: 0xfbbf24, roughness: 0.25, metalness: 0.85 });
      const sunMat = new THREE.MeshStandardMaterial({
        color: 0xfef08a,
        emissive: 0xf59e0b,
        emissiveIntensity: 0.9,
        roughness: 0.2,
      });
      propOffsets.forEach(([bx, bz], idx) => {
        const pillar = new THREE.Mesh(new THREE.CylinderGeometry(0.18, 0.28, 1.1 + idx * 0.25, 8), goldMat);
        pillar.position.set(bx, (1.1 + idx * 0.25) / 2, bz);
        const orb = new THREE.Mesh(new THREE.SphereGeometry(0.24, 10, 10), sunMat);
        orb.position.set(bx, 1.35 + idx * 0.25, bz);
        group.add(pillar, orb);
      });
    } else {
      const obMat = new THREE.MeshStandardMaterial({
        color: theme === 'cosmic' ? 0x1e1b4b : theme === 'abyss' ? 0x18181b : 0x312e81,
        roughness: 0.4,
        metalness: 0.45,
      });
      const runeMat = new THREE.MeshStandardMaterial({
        color: theme === 'cosmic' ? 0x38bdf8 : theme === 'abyss' ? 0xf43f5e : 0xe879f9,
        emissive: theme === 'cosmic' ? 0x0284c7 : theme === 'abyss' ? 0xbe123c : 0xa21caf,
        emissiveIntensity: 0.75,
        roughness: 0.2,
      });
      propOffsets.forEach(([bx, bz], idx) => {
        const hOb = 1.2 + idx * 0.35;
        const pillar = new THREE.Mesh(new THREE.BoxGeometry(0.42, hOb, 0.42), obMat);
        pillar.position.set(bx, hOb / 2, bz);
        pillar.castShadow = true;
        const orb = new THREE.Mesh(new THREE.OctahedronGeometry(0.22, 0), runeMat);
        orb.position.set(bx, hOb + 0.35, bz);
        group.add(pillar, orb);
      });
    }
  }

  // Optional Stone Archway
  if (def.hasArch) {
    const archMat = new THREE.MeshStandardMaterial({
      map: biome.cliff,
      roughness: 0.88,
    });
    const pillarL = new THREE.Mesh(new THREE.BoxGeometry(0.9, 3.6, 0.9), archMat);
    pillarL.position.set(-w * 0.32, 1.8, -d * 0.25);
    pillarL.castShadow = true;
    const pillarR = pillarL.clone();
    pillarR.position.x = -w * 0.32 + 3.0;
    const lintel = new THREE.Mesh(new THREE.BoxGeometry(4.2, 0.8, 1.1), archMat);
    lintel.position.set(-w * 0.32 + 1.5, 3.9, -d * 0.25);
    lintel.castShadow = true;
    group.add(pillarL, pillarR, lintel);
  }

  // Optional Cascading Waterfall / Lavafall
  let waterfallMesh: THREE.Mesh | null = null;
  if (def.hasWaterfall) {
    const emissiveHex =
      theme === 'volcanic'
        ? 0xea580c
        : theme === 'sunset' || theme === 'solar' || theme === 'clockwork'
          ? 0xd97706
          : theme === 'frost' || theme === 'cyber' || theme === 'storm'
            ? 0x06b6d4
            : theme === 'bamboo' || theme === 'jungle'
              ? 0x10b981
              : theme === 'coral'
                ? 0x14b8a6
                : theme === 'crystal' || theme === 'twilight' || theme === 'abyss' || theme === 'cosmic'
                  ? 0x7c3aed
                  : 0x0284c7;
    const wfMat = new THREE.MeshStandardMaterial({
      map: biome.flow,
      emissive: new THREE.Color(emissiveHex),
      emissiveIntensity: theme === 'volcanic' || theme === 'solar' ? 0.65 : 0.38,
      transparent: true,
      opacity: 0.88,
      roughness: 0.2,
    });
    waterfallMesh = new THREE.Mesh(new THREE.PlaneGeometry(2.2, 16), wfMat);
    waterfallMesh.position.set(w * 0.5 + 0.18, -8.1, 0);
    waterfallMesh.rotation.y = Math.PI / 2;
    group.add(waterfallMesh);
  }

  return { group, waterfallMesh };
}

export function createWoodenBridgeGroup(
  def: PlatformDef,
  textures: ProceduralTextureSet
): THREE.Group {
  const g = new THREE.Group();
  const { w, d } = def;
  const woodMat = new THREE.MeshStandardMaterial({ map: textures.woodPlank, roughness: 0.8 });
  const ropeMat = new THREE.MeshStandardMaterial({ color: 0xd6b078, roughness: 0.9 });

  const plankCount = Math.max(4, Math.floor(Math.max(w, d) / 0.9));
  const alongZ = d > w;
  for (let i = 0; i < plankCount; i++) {
    const t = (i + 0.5) / plankCount - 0.5;
    const sag = Math.sin(((i + 0.5) / plankCount) * Math.PI) * -0.14;
    const plank = new THREE.Mesh(
      new THREE.BoxGeometry(alongZ ? w : w / plankCount - 0.08, 0.24, alongZ ? d / plankCount - 0.08 : d),
      woodMat
    );
    if (alongZ) {
      plank.position.set(0, -0.12 + sag, t * d);
    } else {
      plank.position.set(t * w, -0.12 + sag, 0);
    }
    plank.castShadow = true;
    plank.receiveShadow = true;
    g.add(plank);
  }

  // Side railing posts
  const postPositions = [-0.45, 0, 0.45];
  postPositions.forEach((t) => {
    [-1, 1].forEach((side) => {
      const post = new THREE.Mesh(new THREE.CylinderGeometry(0.07, 0.08, 0.9, 8), woodMat);
      if (alongZ) {
        post.position.set(side * (w * 0.48), 0.35, t * d);
      } else {
        post.position.set(t * w, 0.35, side * (d * 0.48));
      }
      g.add(post);
    });
  });

  [-1, 1].forEach((side) => {
    const rail = new THREE.Mesh(
      new THREE.CylinderGeometry(0.035, 0.035, alongZ ? d : w, 8),
      ropeMat
    );
    if (alongZ) {
      rail.rotation.x = Math.PI / 2;
      rail.position.set(side * (w * 0.48), 0.72, 0);
    } else {
      rail.rotation.z = Math.PI / 2;
      rail.position.set(0, 0.72, side * (d * 0.48));
    }
    g.add(rail);
  });

  return g;
}

export function createPhase4DGroup(
  def: PlatformDef,
  phase: DimensionPhase
): { group: THREE.Group; material: THREE.MeshStandardMaterial } {
  const g = new THREE.Group();
  const color = phase === 'A' ? 0x38bdf8 : 0xc084fc;
  const material = new THREE.MeshStandardMaterial({
    color,
    emissive: new THREE.Color(color),
    emissiveIntensity: 0.45,
    roughness: 0.2,
    metalness: 0.35,
    transparent: true,
    opacity: 0.92,
  });

  const slab = new THREE.Mesh(new THREE.BoxGeometry(def.w, 0.42, def.d), material);
  slab.position.y = -0.21;
  g.add(slab);

  const frame = new THREE.Mesh(
    new THREE.BoxGeometry(def.w + 0.1, 0.1, def.d + 0.1),
    new THREE.MeshStandardMaterial({ color: 0xfef3c7, roughness: 0.3, metalness: 0.7 })
  );
  frame.position.y = -0.05;
  g.add(frame);

  return { group: g, material };
}

export function createCastleGoalGroup(
  textures: ProceduralTextureSet,
  theme: StageTheme = 'meadow'
): THREE.Group {
  const g = new THREE.Group();
  const roofHex =
    theme === 'frost' || theme === 'storm'
      ? 0x0284c7
      : theme === 'volcanic'
        ? 0xea580c
        : theme === 'twilight' || theme === 'crystal'
          ? 0x7c3aed
          : theme === 'cosmic' || theme === 'cyber'
            ? 0x06b6d4
            : theme === 'bamboo' || theme === 'jungle'
              ? 0x059669
              : theme === 'coral'
                ? 0x14b8a6
                : theme === 'solar' || theme === 'clockwork' || theme === 'sunset'
                  ? 0xd97706
                  : theme === 'abyss'
                    ? 0xbe123c
                    : 0xdc2626;
  const wallTint =
    theme === 'volcanic' || theme === 'abyss' || theme === 'cyber'
      ? 0x71717a
      : theme === 'cosmic' || theme === 'crystal'
        ? 0xc7d2fe
        : theme === 'frost'
          ? 0xf0f9ff
          : theme === 'solar'
            ? 0xfef3c7
            : 0xe2e8f0;
  const wallMat = new THREE.MeshStandardMaterial({
    map: textures.biomes[theme].cliff,
    color: wallTint,
    roughness: 0.72,
  });
  const roofMat = new THREE.MeshStandardMaterial({ color: roofHex, roughness: 0.42, metalness: 0.18 });
  const doorMat = new THREE.MeshStandardMaterial({ map: textures.woodPlank, roughness: 0.8 });
  const goldMat = new THREE.MeshStandardMaterial({ color: 0xfbbf24, roughness: 0.25, metalness: 0.85 });

  // Main keep
  const keep = new THREE.Mesh(new THREE.BoxGeometry(5.2, 4.4, 4.4), wallMat);
  keep.position.y = 2.2;
  keep.castShadow = true;
  keep.receiveShadow = true;
  g.add(keep);

  // Central spire
  const centerTower = new THREE.Mesh(new THREE.CylinderGeometry(1.1, 1.25, 3.6, 12), wallMat);
  centerTower.position.y = 5.6;
  centerTower.castShadow = true;
  const centerRoof = new THREE.Mesh(new THREE.ConeGeometry(1.4, 2.4, 12), roofMat);
  centerRoof.position.y = 8.4;
  centerRoof.castShadow = true;
  g.add(centerTower, centerRoof);

  // 4 corner towers with red spires
  const corners: [number, number][] = [
    [-2.4, -2.0],
    [2.4, -2.0],
    [-2.4, 2.0],
    [2.4, 2.0],
  ];
  corners.forEach(([cx, cz]) => {
    const tower = new THREE.Mesh(new THREE.CylinderGeometry(0.75, 0.85, 5.2, 10), wallMat);
    tower.position.set(cx, 2.6, cz);
    tower.castShadow = true;
    const roof = new THREE.Mesh(new THREE.ConeGeometry(1.0, 1.8, 10), roofMat);
    roof.position.set(cx, 6.0, cz);
    roof.castShadow = true;
    g.add(tower, roof);
  });

  // Grand arched castle door (facing +Z toward approaching hero)
  const gate = new THREE.Mesh(new THREE.BoxGeometry(1.8, 2.3, 0.3), doorMat);
  gate.position.set(0, 1.15, 2.22);
  g.add(gate);

  // Flag & Crown Star on peak
  const pole = new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.05, 1.4, 6), goldMat);
  pole.position.y = 10.1;
  const flag = new THREE.Mesh(new THREE.BoxGeometry(0.9, 0.45, 0.06), roofMat);
  flag.position.set(0.45, 10.5, 0);
  g.add(pole, flag);

  return g;
}

export function createQuestionBlockGroup(textures: ProceduralTextureSet): {
  group: THREE.Group;
  mesh: THREE.Mesh;
} {
  const g = new THREE.Group();
  const mat = new THREE.MeshStandardMaterial({
    map: textures.questionBlock,
    roughness: 0.45,
    metalness: 0.15,
  });
  const mesh = new THREE.Mesh(new THREE.BoxGeometry(1.1, 1.1, 1.1), mat);
  mesh.castShadow = true;
  mesh.receiveShadow = true;
  g.add(mesh);
  return { group: g, mesh };
}

export function createCrateGroup(textures: ProceduralTextureSet): THREE.Group {
  const g = new THREE.Group();
  const mat = new THREE.MeshStandardMaterial({ map: textures.woodPlank, roughness: 0.85 });
  const box = new THREE.Mesh(new THREE.BoxGeometry(1.15, 1.15, 1.15), mat);
  box.position.y = 0.575;
  box.castShadow = true;
  box.receiveShadow = true;

  const rimMat = new THREE.MeshStandardMaterial({ color: 0x78350f, roughness: 0.75 });
  const brace = new THREE.Mesh(new THREE.BoxGeometry(1.2, 0.14, 1.2), rimMat);
  brace.position.y = 0.575;
  g.add(box, brace);
  return g;
}

export function createCoinGroup(): THREE.Group {
  const g = new THREE.Group();
  const goldMat = new THREE.MeshStandardMaterial({
    color: 0xfbbf24,
    emissive: 0x78350f,
    emissiveIntensity: 0.25,
    roughness: 0.2,
    metalness: 0.85,
  });
  const coin = new THREE.Mesh(new THREE.CylinderGeometry(0.42, 0.42, 0.14, 18), goldMat);
  coin.rotation.x = Math.PI / 2;
  coin.castShadow = true;
  const innerRim = new THREE.Mesh(
    new THREE.TorusGeometry(0.28, 0.04, 8, 18),
    new THREE.MeshStandardMaterial({ color: 0xfef08a, roughness: 0.2, metalness: 0.9 })
  );
  innerRim.position.z = 0.06;
  g.add(coin, innerRim);
  return g;
}

export function createStarGroup(): THREE.Group {
  const g = new THREE.Group();
  const starShape = new THREE.Shape();
  const outerR = 0.65;
  const innerR = 0.28;
  for (let i = 0; i < 10; i++) {
    const r = i % 2 === 0 ? outerR : innerR;
    const angle = (i * Math.PI) / 5 - Math.PI / 2;
    const x = Math.cos(angle) * r;
    const y = -Math.sin(angle) * r;
    if (i === 0) starShape.moveTo(x, y);
    else starShape.lineTo(x, y);
  }
  starShape.closePath();

  const geo = new THREE.ExtrudeGeometry(starShape, {
    depth: 0.22,
    bevelEnabled: true,
    bevelThickness: 0.06,
    bevelSize: 0.05,
    bevelSegments: 2,
  });
  geo.center();

  const mat = new THREE.MeshStandardMaterial({
    color: 0xfde047,
    emissive: 0xf59e0b,
    emissiveIntensity: 0.55,
    roughness: 0.2,
    metalness: 0.8,
  });
  const mesh = new THREE.Mesh(geo, mat);
  mesh.castShadow = true;
  g.add(mesh);
  return g;
}

export function createCheckpointGroup(): { group: THREE.Group; banner: THREE.Mesh } {
  const g = new THREE.Group();
  const poleMat = new THREE.MeshStandardMaterial({ color: 0x94a3b8, roughness: 0.35, metalness: 0.7 });
  const bannerMat = new THREE.MeshStandardMaterial({
    color: 0x64748b,
    emissive: 0x000000,
    roughness: 0.5,
  });

  const base = new THREE.Mesh(new THREE.CylinderGeometry(0.35, 0.45, 0.3, 10), poleMat);
  base.position.y = 0.15;
  const pole = new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.08, 2.6, 8), poleMat);
  pole.position.y = 1.3;
  const banner = new THREE.Mesh(new THREE.BoxGeometry(0.95, 0.55, 0.08), bannerMat);
  banner.position.set(0.48, 2.2, 0);

  g.add(base, pole, banner);
  return { group: g, banner };
}

export function createPowerUp3DModel(kind: PowerUpKind3D): THREE.Group {
  const g = new THREE.Group();

  if (kind === 'shield') {
    const core = new THREE.Mesh(
      new THREE.OctahedronGeometry(0.45, 0),
      new THREE.MeshStandardMaterial({
        color: 0x38bdf8,
        emissive: 0x0284c7,
        emissiveIntensity: 0.5,
        roughness: 0.15,
        metalness: 0.65,
      })
    );
    const ring = new THREE.Mesh(
      new THREE.TorusGeometry(0.58, 0.05, 8, 22),
      new THREE.MeshStandardMaterial({ color: 0xe0f2fe, roughness: 0.25, metalness: 0.8 })
    );
    g.add(core, ring);
    return g;
  }

  if (kind === 'magnet') {
    const arch = new THREE.Mesh(
      new THREE.TorusGeometry(0.36, 0.11, 10, 18, Math.PI),
      new THREE.MeshStandardMaterial({ color: 0xef4444, roughness: 0.35, metalness: 0.4 })
    );
    const tipMat = new THREE.MeshStandardMaterial({ color: 0xf1f5f9, roughness: 0.25, metalness: 0.85 });
    const tipL = new THREE.Mesh(new THREE.BoxGeometry(0.22, 0.22, 0.22), tipMat);
    tipL.position.set(-0.36, -0.1, 0);
    const tipR = tipL.clone();
    tipR.position.x = 0.36;
    g.add(arch, tipL, tipR);
    return g;
  }

  if (kind === 'speed') {
    const orb = new THREE.Mesh(
      new THREE.ConeGeometry(0.4, 0.78, 6),
      new THREE.MeshStandardMaterial({
        color: 0xf59e0b,
        emissive: 0xd97706,
        emissiveIntensity: 0.55,
        roughness: 0.25,
        metalness: 0.7,
      })
    );
    orb.rotation.z = -Math.PI * 0.2;
    const wingMat = new THREE.MeshStandardMaterial({ color: 0xfef3c7, roughness: 0.4 });
    const wingL = new THREE.Mesh(new THREE.BoxGeometry(0.45, 0.12, 0.06), wingMat);
    wingL.position.set(-0.32, 0.1, 0);
    wingL.rotation.z = 0.4;
    const wingR = wingL.clone();
    wingR.position.x = 0.32;
    wingR.rotation.z = -0.4;
    g.add(orb, wingL, wingR);
    return g;
  }

  // Heart pickup
  const heartMat = new THREE.MeshStandardMaterial({
    color: 0xf43f5e,
    emissive: 0xbe123c,
    emissiveIntensity: 0.45,
    roughness: 0.25,
    metalness: 0.2,
  });
  const lobeL = new THREE.Mesh(new THREE.SphereGeometry(0.25, 12, 10), heartMat);
  lobeL.position.set(-0.18, 0.14, 0);
  const lobeR = lobeL.clone();
  lobeR.position.x = 0.18;
  const bottom = new THREE.Mesh(new THREE.ConeGeometry(0.38, 0.5, 12), heartMat);
  bottom.rotation.x = Math.PI;
  bottom.position.y = -0.14;
  g.add(lobeL, lobeR, bottom);
  return g;
}

export function createSpringPadModel(): { group: THREE.Group; cap: THREE.Mesh } {
  const g = new THREE.Group();
  const base = new THREE.Mesh(
    new THREE.CylinderGeometry(0.75, 0.85, 0.18, 16),
    new THREE.MeshStandardMaterial({ color: 0x334155, roughness: 0.6, metalness: 0.5 })
  );
  base.position.y = 0.09;

  const coil = new THREE.Mesh(
    new THREE.CylinderGeometry(0.35, 0.35, 0.35, 12),
    new THREE.MeshStandardMaterial({ color: 0xfbbf24, roughness: 0.3, metalness: 0.85 })
  );
  coil.position.y = 0.32;

  const cap = new THREE.Mesh(
    new THREE.CylinderGeometry(0.78, 0.78, 0.22, 18),
    new THREE.MeshStandardMaterial({
      color: 0xef4444,
      emissive: 0x991b1b,
      emissiveIntensity: 0.25,
      roughness: 0.35,
    })
  );
  cap.position.y = 0.56;
  cap.castShadow = true;

  g.add(base, coil, cap);
  return { group: g, cap };
}

export function createBoostRingModel(): THREE.Group {
  const g = new THREE.Group();
  const outerMat = new THREE.MeshStandardMaterial({
    color: 0x38bdf8,
    emissive: 0x0284c7,
    emissiveIntensity: 0.6,
    roughness: 0.2,
    metalness: 0.7,
  });
  const innerMat = new THREE.MeshStandardMaterial({
    color: 0xfde047,
    emissive: 0xf59e0b,
    emissiveIntensity: 0.7,
    roughness: 0.2,
    metalness: 0.85,
  });

  const outer = new THREE.Mesh(new THREE.TorusGeometry(1.25, 0.11, 10, 28), outerMat);
  const inner = new THREE.Mesh(new THREE.TorusGeometry(0.95, 0.06, 8, 24), innerMat);
  g.add(outer, inner);
  return g;
}

export function createCrumblePlatformGroup(
  def: PlatformDef,
  theme: StageTheme
): THREE.Group {
  const g = new THREE.Group();
  const coreHex =
    theme === 'frost'
      ? 0xbae6fd
      : theme === 'volcanic'
        ? 0x44403c
        : theme === 'cosmic'
          ? 0x312e81
          : 0x6d28d9;
  const trimHex =
    theme === 'frost' ? 0x38bdf8 : theme === 'volcanic' ? 0xf97316 : 0xe879f9;

  const coreMat = new THREE.MeshStandardMaterial({
    color: coreHex,
    roughness: theme === 'frost' ? 0.25 : 0.7,
    metalness: 0.2,
  });
  const crackMat = new THREE.MeshStandardMaterial({
    color: trimHex,
    emissive: new THREE.Color(trimHex),
    emissiveIntensity: 0.5,
    roughness: 0.3,
  });

  const slab = new THREE.Mesh(new THREE.BoxGeometry(def.w, def.h, def.d), coreMat);
  slab.position.y = -def.h / 2;
  slab.castShadow = true;
  slab.receiveShadow = true;

  const rim = new THREE.Mesh(
    new THREE.BoxGeometry(def.w + 0.12, 0.1, def.d + 0.12),
    crackMat
  );
  rim.position.y = -0.05;

  const crackA = new THREE.Mesh(new THREE.BoxGeometry(def.w * 0.85, 0.06, 0.08), crackMat);
  crackA.position.y = 0.01;
  crackA.rotation.y = 0.4;
  const crackB = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.06, def.d * 0.85), crackMat);
  crackB.position.y = 0.01;
  crackB.rotation.y = -0.35;

  g.add(slab, rim, crackA, crackB);
  return g;
}

export function createSpikeClusterModel(theme: StageTheme): THREE.Group {
  const g = new THREE.Group();
  const baseMat = new THREE.MeshStandardMaterial({
    color: 0x334155,
    roughness: 0.5,
    metalness: 0.6,
  });
  const spikeMat = new THREE.MeshStandardMaterial({
    color: theme === 'frost' ? 0xe0f2fe : theme === 'volcanic' ? 0xfb923c : 0xe2e8f0,
    emissive: new THREE.Color(theme === 'volcanic' ? 0xea580c : theme === 'frost' ? 0x0284c7 : 0x000000),
    emissiveIntensity: theme === 'volcanic' ? 0.45 : 0.2,
    roughness: 0.22,
    metalness: 0.78,
  });

  const plate = new THREE.Mesh(new THREE.BoxGeometry(1.3, 0.12, 1.3), baseMat);
  plate.position.y = 0.06;
  plate.receiveShadow = true;
  g.add(plate);

  const offsets: [number, number][] = [
    [-0.32, -0.32],
    [0.32, -0.32],
    [-0.32, 0.32],
    [0.32, 0.32],
  ];
  offsets.forEach(([sx, sz]) => {
    const cone = new THREE.Mesh(new THREE.ConeGeometry(0.2, 0.85, 6), spikeMat);
    cone.position.set(sx, 0.48, sz);
    cone.castShadow = true;
    g.add(cone);
  });

  return g;
}

export function createBeamHazardModel(length: number, theme: StageTheme): THREE.Group {
  const g = new THREE.Group();
  const beamColor = theme === 'volcanic' ? 0xf97316 : theme === 'twilight' ? 0xe879f9 : 0x38bdf8;

  const hubMat = new THREE.MeshStandardMaterial({
    color: 0x1e293b,
    roughness: 0.35,
    metalness: 0.8,
  });
  const hub = new THREE.Mesh(new THREE.CylinderGeometry(0.45, 0.55, 0.9, 12), hubMat);
  hub.position.y = 0.45;
  hub.castShadow = true;
  const cap = new THREE.Mesh(
    new THREE.SphereGeometry(0.32, 12, 10),
    new THREE.MeshStandardMaterial({
      color: beamColor,
      emissive: new THREE.Color(beamColor),
      emissiveIntensity: 0.8,
      roughness: 0.2,
    })
  );
  cap.position.y = 0.92;

  const beamMat = new THREE.MeshStandardMaterial({
    color: beamColor,
    emissive: new THREE.Color(beamColor),
    emissiveIntensity: 0.9,
    roughness: 0.15,
  });
  const beam = new THREE.Mesh(new THREE.CylinderGeometry(0.14, 0.14, length, 10), beamMat);
  beam.rotation.z = Math.PI / 2;
  beam.position.set(length / 2, 0.55, 0);

  const tip = new THREE.Mesh(new THREE.SphereGeometry(0.22, 10, 10), beamMat);
  tip.position.set(length, 0.55, 0);

  g.add(hub, cap, beam, tip);
  return g;
}

export function createUpdraftVentModel(height: number, theme: StageTheme): THREE.Group {
  const g = new THREE.Group();
  const colorHex =
    theme === 'volcanic' || theme === 'solar'
      ? 0xf97316
      : theme === 'cosmic' || theme === 'crystal' || theme === 'abyss'
        ? 0xc084fc
        : theme === 'coral' || theme === 'bamboo'
          ? 0x2dd4bf
          : 0x67e8f9;

  const base = new THREE.Mesh(
    new THREE.TorusGeometry(0.95, 0.16, 10, 24),
    new THREE.MeshStandardMaterial({ color: 0x334155, roughness: 0.5, metalness: 0.7 })
  );
  base.rotation.x = Math.PI / 2;
  base.position.y = 0.12;

  const colMat = new THREE.MeshBasicMaterial({
    color: colorHex,
    transparent: true,
    opacity: 0.22,
    depthWrite: false,
    side: THREE.DoubleSide,
  });
  const col = new THREE.Mesh(new THREE.CylinderGeometry(0.95, 0.75, height, 16, 1, true), colMat);
  col.position.y = height / 2;

  g.add(base, col);

  const ringMat = new THREE.MeshBasicMaterial({
    color: colorHex,
    transparent: true,
    opacity: 0.55,
  });
  for (let i = 1; i <= 3; i++) {
    const r = new THREE.Mesh(new THREE.TorusGeometry(0.75, 0.04, 6, 20), ringMat);
    r.rotation.x = Math.PI / 2;
    r.position.y = (height / 3.5) * i;
    g.add(r);
  }

  return g;
}

export function createConveyorPlatformGroup(
  def: PlatformDef,
  textures: ProceduralTextureSet
): { group: THREE.Group; beltTexture: THREE.CanvasTexture } {
  const g = new THREE.Group();
  const beltTexture = textures.conveyorBelt.clone();
  beltTexture.needsUpdate = true;

  // Orient texture chevrons toward conveyor push vector
  const cx = def.conveyorX ?? 0;
  const cz = def.conveyorZ ?? 0;
  if (Math.abs(cx) > Math.abs(cz)) {
    beltTexture.center.set(0.5, 0.5);
    beltTexture.rotation = cx > 0 ? Math.PI / 2 : -Math.PI / 2;
  } else if (cz > 0) {
    beltTexture.center.set(0.5, 0.5);
    beltTexture.rotation = Math.PI;
  }

  const hullMat = new THREE.MeshStandardMaterial({
    color: 0x334155,
    roughness: 0.45,
    metalness: 0.72,
  });
  const trimMat = new THREE.MeshStandardMaterial({
    color: 0xf59e0b,
    roughness: 0.3,
    metalness: 0.65,
  });
  const beltMat = new THREE.MeshStandardMaterial({
    map: beltTexture,
    roughness: 0.65,
    metalness: 0.15,
  });

  const base = new THREE.Mesh(new THREE.BoxGeometry(def.w, def.h, def.d), hullMat);
  base.position.y = -def.h / 2 - 0.03;
  base.castShadow = true;
  base.receiveShadow = true;

  const topBelt = new THREE.Mesh(new THREE.BoxGeometry(def.w - 0.12, 0.08, def.d - 0.12), beltMat);
  topBelt.position.y = -0.02;
  topBelt.receiveShadow = true;

  const railL = new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.14, def.d + 0.06), trimMat);
  railL.position.set(-def.w / 2 + 0.04, -0.04, 0);
  const railR = railL.clone();
  railR.position.x = def.w / 2 - 0.04;

  g.add(base, topBelt, railL, railR);
  return { group: g, beltTexture };
}

export function createPulsePlatformGroup(
  def: PlatformDef,
  theme: StageTheme
): { group: THREE.Group; material: THREE.MeshStandardMaterial } {
  const g = new THREE.Group();
  const color =
    theme === 'cyber' || theme === 'storm'
      ? 0x22d3ee
      : theme === 'solar'
        ? 0xfbbf24
        : theme === 'abyss'
          ? 0xf43f5e
          : 0xa855f7;
  const material = new THREE.MeshStandardMaterial({
    color,
    emissive: new THREE.Color(color),
    emissiveIntensity: 0.55,
    roughness: 0.22,
    metalness: 0.35,
    transparent: true,
    opacity: 0.94,
  });

  const slab = new THREE.Mesh(new THREE.BoxGeometry(def.w, def.h, def.d), material);
  slab.position.y = -def.h / 2;
  g.add(slab);

  const rim = new THREE.Mesh(
    new THREE.BoxGeometry(def.w + 0.1, 0.08, def.d + 0.1),
    new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: 0.3, metalness: 0.7 })
  );
  rim.position.y = -0.04;
  g.add(rim);

  return { group: g, material };
}

export function createPendulumHazardModel(
  pivotHeight: number,
  theme: StageTheme
): { group: THREE.Group; arm: THREE.Group } {
  const group = new THREE.Group();
  const frameMat = new THREE.MeshStandardMaterial({
    color: 0x334155,
    roughness: 0.45,
    metalness: 0.75,
  });
  const orbHex =
    theme === 'solar' || theme === 'volcanic'
      ? 0xf97316
      : theme === 'cyber' || theme === 'storm'
        ? 0x22d3ee
        : theme === 'clockwork'
          ? 0xd97706
          : 0xf43f5e;
  const orbMat = new THREE.MeshStandardMaterial({
    color: orbHex,
    emissive: new THREE.Color(orbHex),
    emissiveIntensity: 0.65,
    roughness: 0.25,
    metalness: 0.65,
  });

  const pivotHub = new THREE.Mesh(new THREE.SphereGeometry(0.32, 10, 10), frameMat);
  group.add(pivotHub);

  const arm = new THREE.Group();
  const rodLen = Math.max(2.0, pivotHeight - 0.85);
  const rod = new THREE.Mesh(new THREE.CylinderGeometry(0.07, 0.07, rodLen, 8), frameMat);
  rod.position.y = -rodLen / 2;

  const orb = new THREE.Mesh(new THREE.DodecahedronGeometry(0.68, 0), orbMat);
  orb.position.y = -rodLen;
  orb.castShadow = true;

  const ring = new THREE.Mesh(new THREE.TorusGeometry(0.75, 0.06, 6, 18), frameMat);
  ring.position.y = -rodLen;

  arm.add(rod, orb, ring);
  group.add(arm);
  return { group, arm };
}

export function createBumperModel(theme: StageTheme): THREE.Group {
  const g = new THREE.Group();
  const coreHex =
    theme === 'cyber' || theme === 'crystal'
      ? 0x38bdf8
      : theme === 'solar'
        ? 0xfde047
        : 0xf43f5e;

  const base = new THREE.Mesh(
    new THREE.CylinderGeometry(0.6, 0.72, 0.25, 14),
    new THREE.MeshStandardMaterial({ color: 0x1e293b, roughness: 0.45, metalness: 0.75 })
  );
  base.position.y = 0.125;

  const orb = new THREE.Mesh(
    new THREE.SphereGeometry(0.68, 16, 14),
    new THREE.MeshStandardMaterial({
      color: coreHex,
      emissive: new THREE.Color(coreHex),
      emissiveIntensity: 0.65,
      roughness: 0.2,
      metalness: 0.45,
    })
  );
  orb.position.y = 0.75;
  orb.castShadow = true;

  const ring = new THREE.Mesh(
    new THREE.TorusGeometry(0.86, 0.08, 8, 22),
    new THREE.MeshStandardMaterial({ color: 0xfef3c7, roughness: 0.25, metalness: 0.8 })
  );
  ring.rotation.x = Math.PI / 2;
  ring.position.y = 0.75;

  g.add(base, orb, ring);
  return g;
}

