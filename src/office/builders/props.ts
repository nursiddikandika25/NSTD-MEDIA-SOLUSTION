import * as THREE from 'three';
import { OfficeMaterialLibrary } from '../materials';

export function createBox(
  w: number,
  h: number,
  d: number,
  mat: THREE.Material,
  castShadow = true,
  receiveShadow = true,
): THREE.Mesh {
  const geo = new THREE.BoxGeometry(w, h, d);
  const mesh = new THREE.Mesh(geo, mat);
  mesh.castShadow = castShadow;
  mesh.receiveShadow = receiveShadow;
  return mesh;
}

/**
 * Multi-part potted indoor plant (planter, brass trim, soil, stems, layered foliage).
 * Bottom-center pivot at y = 0.
 */
export function buildIndoorPlant(
  mats: OfficeMaterialLibrary,
  scale = 1,
): THREE.Group {
  const group = new THREE.Group();

  // 1. Ceramic planter pot
  const potGeo = new THREE.CylinderGeometry(0.26, 0.19, 0.44, 16);
  const pot = new THREE.Mesh(potGeo, mats.ceramicPlanter);
  pot.position.y = 0.22;
  pot.castShadow = true;
  pot.receiveShadow = true;
  group.add(pot);

  // 2. Brass accent collar
  const collarGeo = new THREE.CylinderGeometry(0.265, 0.265, 0.04, 16);
  const collar = new THREE.Mesh(collarGeo, mats.brushedBrass);
  collar.position.y = 0.41;
  group.add(collar);

  // 3. Soil bed
  const soilGeo = new THREE.CylinderGeometry(0.23, 0.23, 0.03, 14);
  const soil = new THREE.Mesh(soilGeo, mats.walnutWood);
  soil.position.y = 0.43;
  group.add(soil);

  // 4. Stems & foliage canopy layers
  const stemGeo = new THREE.CylinderGeometry(0.025, 0.035, 0.75, 8);
  const stem = new THREE.Mesh(stemGeo, mats.walnutWood);
  stem.position.y = 0.78;
  stem.castShadow = true;
  group.add(stem);

  const leafPositions: [number, number, number, number, boolean][] = [
    [0, 1.18, 0, 0.28, false],
    [-0.18, 0.96, 0.12, 0.21, true],
    [0.19, 1.02, -0.1, 0.22, false],
    [0.1, 0.88, 0.18, 0.18, true],
    [-0.14, 1.12, -0.15, 0.2, false],
  ];

  leafPositions.forEach(([x, y, z, r, dark]) => {
    const leafGeo = new THREE.DodecahedronGeometry(r, 1);
    const leaf = new THREE.Mesh(leafGeo, dark ? mats.foliageDark : mats.foliageLight);
    leaf.position.set(x, y, z);
    leaf.scale.set(1.15, 0.78, 1.15);
    leaf.castShadow = true;
    leaf.receiveShadow = true;
    group.add(leaf);
  });

  group.scale.setScalar(scale);
  return group;
}

/**
 * Multi-part outdoor architectural tree (planter/root base, trunk, 2 branches, 4 canopy clusters).
 */
export function buildOutdoorTree(
  mats: OfficeMaterialLibrary,
  scale = 1,
): THREE.Group {
  const group = new THREE.Group();

  const trunkGeo = new THREE.CylinderGeometry(0.11, 0.17, 1.9, 10);
  const trunk = new THREE.Mesh(trunkGeo, mats.walnutWood);
  trunk.position.y = 0.95;
  trunk.castShadow = true;
  trunk.receiveShadow = true;
  group.add(trunk);

  const branch1 = new THREE.Mesh(
    new THREE.CylinderGeometry(0.06, 0.09, 0.9, 8),
    mats.walnutWood,
  );
  branch1.position.set(-0.22, 1.75, 0.1);
  branch1.rotation.z = 0.52;
  branch1.castShadow = true;
  group.add(branch1);

  const branch2 = new THREE.Mesh(
    new THREE.CylinderGeometry(0.06, 0.08, 0.85, 8),
    mats.walnutWood,
  );
  branch2.position.set(0.24, 1.85, -0.12);
  branch2.rotation.z = -0.46;
  branch2.castShadow = true;
  group.add(branch2);

  const canopies: [number, number, number, number, boolean][] = [
    [0, 2.65, 0, 0.95, false],
    [-0.55, 2.25, 0.28, 0.72, true],
    [0.58, 2.35, -0.22, 0.75, false],
    [0.08, 2.4, 0.5, 0.65, true],
  ];

  canopies.forEach(([x, y, z, rad, dark]) => {
    const geo = new THREE.IcosahedronGeometry(rad, 1);
    const mesh = new THREE.Mesh(geo, dark ? mats.foliageDark : mats.foliageLight);
    mesh.position.set(x, y, z);
    mesh.scale.set(1.12, 0.85, 1.12);
    mesh.castShadow = true;
    mesh.receiveShadow = true;
    group.add(mesh);
  });

  group.scale.setScalar(scale);
  return group;
}

/**
 * Ergonomic task/conference chair (5-star base, gas lift, seat cushion, lumbar backrest, armrests).
 * Bottom-center pivot at y = 0, facing +Z.
 */
export function buildOfficeChair(
  mats: OfficeMaterialLibrary,
  seatMaterial: THREE.Material,
  isExecutive = false,
): THREE.Group {
  const group = new THREE.Group();

  // 1. 5-star caster legs
  for (let i = 0; i < 5; i++) {
    const angle = (i * Math.PI * 2) / 5;
    const leg = createBox(0.04, 0.04, 0.28, mats.chromeMetal, false, true);
    leg.position.set(Math.sin(angle) * 0.14, 0.04, Math.cos(angle) * 0.14);
    leg.rotation.y = angle;
    group.add(leg);
  }

  // 2. Pneumatic cylinder
  const stem = new THREE.Mesh(
    new THREE.CylinderGeometry(0.032, 0.035, 0.36, 10),
    mats.darkArchitecturalMetal,
  );
  stem.position.y = 0.22;
  group.add(stem);

  // 3. Seat cushion
  const seat = createBox(0.48, 0.07, 0.46, seatMaterial);
  seat.position.set(0, 0.44, 0.02);
  group.add(seat);

  // 4. Backrest spine & cushion
  const spine = createBox(0.07, 0.44, 0.04, mats.darkArchitecturalMetal);
  spine.position.set(0, 0.65, -0.22);
  spine.rotation.x = -0.1;
  group.add(spine);

  const backH = isExecutive ? 0.64 : 0.48;
  const back = createBox(0.45, backH, 0.06, seatMaterial);
  back.position.set(0, 0.48 + backH * 0.5, -0.2);
  back.rotation.x = -0.1;
  group.add(back);

  // 5. Left & right armrests
  [-0.25, 0.25].forEach((ax) => {
    const armPost = createBox(0.035, 0.19, 0.04, mats.darkArchitecturalMetal, false, true);
    armPost.position.set(ax, 0.53, 0.0);
    group.add(armPost);

    const armPad = createBox(0.06, 0.03, 0.26, mats.darkArchitecturalMetal, false, true);
    armPad.position.set(ax, 0.63, 0.03);
    group.add(armPad);
  });

  return group;
}

/**
 * Dual-monitor workstation desk (steel frame, oak top, 2 widescreen displays, keyboard/mouse, desk lamp).
 * Bottom-center pivot at y = 0, user sits on +Z side facing -Z.
 */
export function buildWorkstationDesk(
  mats: OfficeMaterialLibrary,
  screenMat: THREE.Material,
): THREE.Group {
  const group = new THREE.Group();

  // 1. Oak tabletop
  const top = createBox(1.55, 0.045, 0.78, mats.oakWood);
  top.position.y = 0.74;
  group.add(top);

  // 2. Dark steel leg frames
  [-0.71, 0.71].forEach((lx) => {
    const legF = createBox(0.045, 0.72, 0.045, mats.darkArchitecturalMetal);
    legF.position.set(lx, 0.36, 0.32);
    group.add(legF);

    const legB = createBox(0.045, 0.72, 0.045, mats.darkArchitecturalMetal);
    legB.position.set(lx, 0.36, -0.32);
    group.add(legB);

    const foot = createBox(0.045, 0.03, 0.68, mats.darkArchitecturalMetal, false, true);
    foot.position.set(lx, 0.015, 0);
    group.add(foot);
  });

  // 3. Modesty / cable tray
  const tray = createBox(1.38, 0.14, 0.03, mats.darkArchitecturalMetal);
  tray.position.set(0, 0.62, -0.3);
  group.add(tray);

  // 4. Dual monitors on central arm
  const armBase = createBox(0.08, 0.28, 0.06, mats.darkArchitecturalMetal);
  armBase.position.set(0, 0.9, -0.28);
  group.add(armBase);

  [-0.31, 0.31].forEach((mx, idx) => {
    const monGroup = new THREE.Group();
    monGroup.position.set(mx, 1.01, -0.22);
    monGroup.rotation.y = idx === 0 ? 0.14 : -0.14;

    const bezel = createBox(0.56, 0.33, 0.024, mats.darkArchitecturalMetal);
    monGroup.add(bezel);

    const screen = new THREE.Mesh(new THREE.PlaneGeometry(0.52, 0.29), screenMat);
    screen.position.z = 0.013;
    monGroup.add(screen);

    group.add(monGroup);
  });

  // 5. Keyboard & mouse pad
  const matPad = createBox(0.68, 0.008, 0.26, mats.charcoalFabric, false, true);
  matPad.position.set(0, 0.768, 0.16);
  group.add(matPad);

  const keyboard = createBox(0.36, 0.014, 0.12, mats.darkArchitecturalMetal, false, true);
  keyboard.position.set(-0.06, 0.778, 0.16);
  group.add(keyboard);

  const mouse = createBox(0.06, 0.02, 0.095, mats.darkArchitecturalMetal, false, true);
  mouse.position.set(0.22, 0.78, 0.16);
  group.add(mouse);

  // 6. Minimalist task lamp
  const lampBase = new THREE.Mesh(
    new THREE.CylinderGeometry(0.065, 0.07, 0.02, 12),
    mats.brushedBrass,
  );
  lampBase.position.set(-0.6, 0.77, -0.14);
  group.add(lampBase);

  const lampPost = createBox(0.02, 0.36, 0.02, mats.darkArchitecturalMetal, false, false);
  lampPost.position.set(-0.6, 0.95, -0.14);
  group.add(lampPost);

  const lampHead = createBox(0.22, 0.025, 0.05, mats.brushedBrass, false, false);
  lampHead.position.set(-0.52, 1.13, -0.14);
  group.add(lampHead);

  return group;
}
