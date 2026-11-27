import * as THREE from 'three';
import { OfficeMaterialLibrary } from '../materials';
import {
  buildIndoorPlant,
  buildOfficeChair,
  buildWorkstationDesk,
  createBox,
} from './props';

export function buildOfficeRooms(mats: OfficeMaterialLibrary): THREE.Group {
  const group = new THREE.Group();

  // =========================================================
  // 1. RUANG KERJA TERBUKA (OPEN WORKSPACE - 8 WORKSTATIONS)
  // =========================================================
  const buildWorkCluster = (cx: number, cz: number) => {
    const cluster = new THREE.Group();
    cluster.position.set(cx, 0.02, cz);

    const spine = createBox(3.25, 0.56, 0.06, mats.acousticPanel);
    spine.position.set(0, 1.0, 0);
    cluster.add(spine);

    const spineTrim = createBox(3.26, 0.04, 0.07, mats.darkArchitecturalMetal);
    spineTrim.position.set(0, 1.29, 0);
    cluster.add(spineTrim);

    [-0.82, 0.82].forEach((dx) => {
      const deskN = buildWorkstationDesk(mats, mats.screenTimelineMat);
      deskN.position.set(dx, 0, -0.44);
      deskN.rotation.y = Math.PI;
      cluster.add(deskN);

      const chairN = buildOfficeChair(mats, mats.meshChairFabric);
      chairN.position.set(dx, 0, -1.16);
      chairN.rotation.y = 0;
      cluster.add(chairN);

      const deskS = buildWorkstationDesk(mats, mats.screenPresentationMat);
      deskS.position.set(dx, 0, 0.44);
      deskS.rotation.y = 0;
      cluster.add(deskS);

      const chairS = buildOfficeChair(mats, mats.meshChairFabric);
      chairS.position.set(dx, 0, 1.16);
      chairS.rotation.y = Math.PI;
      cluster.add(chairS);
    });

    group.add(cluster);
  };

  buildWorkCluster(-2.1, -3.5);
  buildWorkCluster(3.1, -3.5);

  // Collaboration / Scrum Table between clusters & rear rooms
  const collabIsland = new THREE.Group();
  collabIsland.position.set(0.5, 0.02, -7.2);

  const islandTop = createBox(2.8, 0.06, 1.05, mats.oakWood);
  islandTop.position.y = 0.92;
  collabIsland.add(islandTop);

  [-1.1, 1.1].forEach((lx) => {
    const leg = createBox(0.08, 0.9, 0.82, mats.darkArchitecturalMetal);
    leg.position.set(lx, 0.45, 0);
    collabIsland.add(leg);
  });

  [-0.8, 0, 0.8].forEach((sx) => {
    const stool = new THREE.Group();
    stool.position.set(sx, 0, 0.76);
    const base = new THREE.Mesh(
      new THREE.CylinderGeometry(0.18, 0.2, 0.03, 12),
      mats.darkArchitecturalMetal,
    );
    base.position.y = 0.015;
    stool.add(base);
    const pole = new THREE.Mesh(
      new THREE.CylinderGeometry(0.028, 0.028, 0.62, 10),
      mats.chromeMetal,
    );
    pole.position.y = 0.32;
    stool.add(pole);
    const seat = new THREE.Mesh(
      new THREE.CylinderGeometry(0.19, 0.18, 0.06, 16),
      mats.caramelLeather,
    );
    seat.position.y = 0.65;
    stool.add(seat);
    collabIsland.add(stool);
  });
  group.add(collabIsland);

  const workPlant = buildIndoorPlant(mats, 1.05);
  workPlant.position.set(-4.7, 0.02, -8.5);
  group.add(workPlant);

  // =========================================================
  // 2. RUANG RAPAT UTAMA (EXECUTIVE BOARDROOM)
  // =========================================================
  const meetingGroup = new THREE.Group();
  meetingGroup.position.set(-9.5, 0.02, 3.4);

  const confTop = createBox(3.8, 0.06, 1.38, mats.oakWood);
  confTop.position.y = 0.75;
  meetingGroup.add(confTop);

  [-1.3, 1.3].forEach((tx) => {
    const leg = createBox(0.14, 0.73, 0.85, mats.darkArchitecturalMetal);
    leg.position.set(tx, 0.365, 0);
    meetingGroup.add(leg);
  });

  const cableBox = createBox(1.4, 0.015, 0.16, mats.darkArchitecturalMetal, false, true);
  cableBox.position.set(0, 0.785, 0);
  meetingGroup.add(cableBox);

  [-1.15, 0, 1.15].forEach((cx) => {
    const cTop = buildOfficeChair(mats, mats.caramelLeather, true);
    cTop.position.set(cx, 0, -0.98);
    cTop.rotation.y = 0;
    meetingGroup.add(cTop);

    const cBot = buildOfficeChair(mats, mats.caramelLeather, true);
    cBot.position.set(cx, 0, 0.98);
    cBot.rotation.y = Math.PI;
    meetingGroup.add(cBot);
  });

  [-2.25, 2.25].forEach((hx, idx) => {
    const headChair = buildOfficeChair(mats, mats.caramelLeather, true);
    headChair.position.set(hx, 0, 0);
    headChair.rotation.y = idx === 0 ? Math.PI / 2 : -Math.PI / 2;
    meetingGroup.add(headChair);
  });

  const tvFrame = createBox(0.08, 1.55, 2.7, mats.darkArchitecturalMetal);
  tvFrame.position.set(-3.84, 1.78, 0);
  meetingGroup.add(tvFrame);

  const tvScreen = new THREE.Mesh(
    new THREE.PlaneGeometry(2.58, 1.44),
    mats.screenPresentationMat,
  );
  tvScreen.position.set(-3.79, 1.78, 0);
  tvScreen.rotation.y = Math.PI / 2;
  meetingGroup.add(tvScreen);

  const credenza = createBox(2.2, 0.72, 0.45, mats.walnutWood);
  credenza.position.set(-0.4, 0.36, -2.7);
  meetingGroup.add(credenza);

  const pendantBar = createBox(2.8, 0.06, 0.12, mats.darkArchitecturalMetal, false, false);
  pendantBar.position.set(0, 2.65, 0);
  meetingGroup.add(pendantBar);

  const pendantGlow = createBox(2.7, 0.025, 0.08, mats.ledWarmStrip, false, false);
  pendantGlow.position.set(0, 2.61, 0);
  meetingGroup.add(pendantGlow);

  const meetingPlant = buildIndoorPlant(mats, 0.95);
  meetingPlant.position.set(-3.2, 0, -2.5);
  meetingGroup.add(meetingPlant);

  group.add(meetingGroup);

  // =========================================================
  // 3. STUDIO SHOOTING & PRODUKSI VIDEO CONTENT (SOUNDSTAGE)
  // =========================================================
  const studioGroup = new THREE.Group();
  studioGroup.position.set(-12.5, 0.02, -6.5);

  // Acoustic dark foam panels along West & North soundstage walls
  for (let i = -5; i <= 5; i++) {
    const panel = createBox(0.08, 2.35, 0.95, mats.acousticPanel);
    panel.position.set(-6.85, 1.65, i * 1.15);
    studioGroup.add(panel);
  }

  // SET 1: Main White Cyclorama Stage (West-Center of Studio)
  const cycFloor = createBox(3.4, 0.03, 5.2, mats.cycloramaWhite, false, true);
  cycFloor.position.set(-4.8, 0.02, 2.2);
  studioGroup.add(cycFloor);

  const cycWall = createBox(0.1, 2.85, 5.2, mats.cycloramaWhite);
  cycWall.position.set(-6.45, 1.425, 2.2);
  studioGroup.add(cycWall);

  // Talkshow / Video Content Interview Set on Cyclorama
  const setRug = createBox(2.2, 0.02, 2.8, mats.charcoalFabric, false, true);
  setRug.position.set(-4.6, 0.045, 2.2);
  studioGroup.add(setRug);

  const hostTable = new THREE.Mesh(
    new THREE.CylinderGeometry(0.42, 0.35, 0.56, 20),
    mats.oakWood,
  );
  hostTable.position.set(-4.6, 0.32, 2.2);
  hostTable.castShadow = true;
  studioGroup.add(hostTable);

  [-0.95, 0.95].forEach((sz, idx) => {
    const guestChair = buildOfficeChair(mats, mats.caramelLeather, false);
    guestChair.position.set(-4.95, 0.04, 2.2 + sz);
    guestChair.rotation.y = idx === 0 ? 0.45 : Math.PI - 0.45;
    studioGroup.add(guestChair);
  });

  // SET 2: Chroma-Key Green Screen Corner (South-West of Studio)
  const gsFloor = createBox(3.8, 0.025, 3.2, mats.greenScreenMat, false, true);
  gsFloor.position.set(-4.5, 0.02, -4.8);
  studioGroup.add(gsFloor);

  const gsBack = createBox(3.8, 2.75, 0.08, mats.greenScreenMat);
  gsBack.position.set(-4.5, 1.375, -6.4);
  studioGroup.add(gsBack);

  const gsSide = createBox(0.08, 2.75, 3.2, mats.greenScreenMat);
  gsSide.position.set(-6.4, 1.375, -4.8);
  studioGroup.add(gsSide);

  // Overhead Aluminum Lighting Truss Grid (y = 3.15m)
  const trussZPositions = [0.2, 4.2];
  trussZPositions.forEach((tz) => {
    const bar = createBox(5.6, 0.14, 0.14, mats.chromeMetal, false, false);
    bar.position.set(-3.6, 3.15, tz);
    studioGroup.add(bar);
  });
  [-6.2, -1.0].forEach((tx) => {
    const cross = createBox(0.14, 0.14, 4.2, mats.chromeMetal, false, false);
    cross.position.set(tx, 3.15, 2.2);
    studioGroup.add(cross);
  });

  // 4 Studio LED Panel Fixtures mounted on Truss
  [
    [-2.4, 0.2],
    [-4.8, 0.2],
    [-2.4, 4.2],
    [-4.8, 4.2],
  ].forEach(([lx, lz]) => {
    const ledFixture = createBox(0.55, 0.35, 0.1, mats.darkArchitecturalMetal);
    ledFixture.position.set(lx, 2.95, lz);
    ledFixture.rotation.x = lz < 2 ? 0.5 : -0.5;
    studioGroup.add(ledFixture);

    const glowFace = new THREE.Mesh(
      new THREE.PlaneGeometry(0.48, 0.28),
      mats.softboxGlow,
    );
    glowFace.position.set(lx, 2.94, lz + (lz < 2 ? 0.06 : -0.06));
    glowFace.rotation.x = lz < 2 ? 0.5 : -0.5;
    if (lz >= 2) glowFace.rotation.y = Math.PI;
    studioGroup.add(glowFace);
  });

  // Two Studio Softbox Stands on Floor
  const buildSoftbox = (sx: number, sz: number, aimX: number, aimZ: number) => {
    const sb = new THREE.Group();
    sb.position.set(sx, 0, sz);
    sb.lookAt(aimX, 1.4, aimZ);

    const pole = new THREE.Mesh(
      new THREE.CylinderGeometry(0.025, 0.035, 1.8, 10),
      mats.darkArchitecturalMetal,
    );
    pole.position.y = 0.9;
    sb.add(pole);

    for (let i = 0; i < 3; i++) {
      const a = (i * Math.PI * 2) / 3;
      const leg = createBox(0.025, 0.025, 0.54, mats.darkArchitecturalMetal);
      leg.position.set(Math.sin(a) * 0.22, 0.14, Math.cos(a) * 0.22);
      leg.rotation.y = a;
      leg.rotation.x = 0.45;
      sb.add(leg);
    }

    const headBox = createBox(0.72, 0.54, 0.24, mats.darkArchitecturalMetal);
    headBox.position.set(0, 1.82, 0);
    sb.add(headBox);

    const diffuser = new THREE.Mesh(
      new THREE.PlaneGeometry(0.66, 0.48),
      mats.softboxGlow,
    );
    diffuser.position.set(0, 1.82, 0.125);
    sb.add(diffuser);

    studioGroup.add(sb);
  };

  buildSoftbox(-1.5, 0.2, -16.8, -4.3);
  buildSoftbox(-1.5, 4.2, -16.8, -4.3);
  buildSoftbox(-1.8, -3.4, -17.0, -11.3);

  // Camera Dolly Track + Cinema Camera Rig
  const dollyGroup = new THREE.Group();
  dollyGroup.position.set(-1.3, 0, 2.2);

  [-0.36, 0.36].forEach((rz) => {
    const rail = createBox(3.6, 0.05, 0.05, mats.chromeMetal);
    rail.position.set(0, 0.025, rz);
    dollyGroup.add(rail);
  });

  const dollyCart = createBox(0.95, 0.08, 0.85, mats.darkArchitecturalMetal);
  dollyCart.position.set(0, 0.1, 0);
  dollyGroup.add(dollyCart);

  const camPedestal = new THREE.Mesh(
    new THREE.CylinderGeometry(0.05, 0.07, 1.15, 12),
    mats.darkArchitecturalMetal,
  );
  camPedestal.position.set(0, 0.72, 0);
  dollyGroup.add(camPedestal);

  const camBody = createBox(0.36, 0.24, 0.26, mats.darkArchitecturalMetal);
  camBody.position.set(0, 1.38, 0);
  dollyGroup.add(camBody);

  const camLens = new THREE.Mesh(
    new THREE.CylinderGeometry(0.08, 0.095, 0.28, 16),
    mats.chromeMetal,
  );
  camLens.rotation.z = Math.PI / 2;
  camLens.position.set(-0.28, 1.38, 0);
  dollyGroup.add(camLens);

  const matteBox = createBox(0.08, 0.22, 0.28, mats.darkArchitecturalMetal);
  matteBox.position.set(-0.44, 1.38, 0);
  dollyGroup.add(matteBox);

  studioGroup.add(dollyGroup);

  // Director's Video Village Cart + Folding Director Chairs
  const villageCart = new THREE.Group();
  villageCart.position.set(0.5, 0, 4.2);
  villageCart.rotation.y = -0.35;

  const cartFrame = createBox(0.95, 0.95, 0.52, mats.darkArchitecturalMetal);
  cartFrame.position.y = 0.475;
  villageCart.add(cartFrame);

  const cartMonBezel = createBox(0.84, 0.48, 0.04, mats.darkArchitecturalMetal);
  cartMonBezel.position.set(0, 1.25, 0);
  villageCart.add(cartMonBezel);

  const cartMonScreen = new THREE.Mesh(
    new THREE.PlaneGeometry(0.78, 0.42),
    mats.screenTimelineMat,
  );
  cartMonScreen.position.set(0, 1.25, -0.025);
  cartMonScreen.rotation.y = Math.PI;
  villageCart.add(cartMonScreen);
  studioGroup.add(villageCart);

  // Post-Production & Color Grading Control Room (South-East corner of Studio)
  const editDesk1 = buildWorkstationDesk(mats, mats.screenTimelineMat);
  editDesk1.position.set(4.2, 0, -5.8);
  editDesk1.rotation.y = 0;
  studioGroup.add(editDesk1);

  const editChair1 = buildOfficeChair(mats, mats.meshChairFabric, true);
  editChair1.position.set(4.2, 0, -5.05);
  editChair1.rotation.y = Math.PI;
  studioGroup.add(editChair1);

  // ON AIR Studio Sign above Control Room Glass
  const studioOnAir = new THREE.Mesh(
    new THREE.PlaneGeometry(1.15, 0.42),
    mats.onAirMat,
  );
  studioOnAir.position.set(4.5, 2.82, -2.4);
  studioGroup.add(studioOnAir);

  group.add(studioGroup);

  // Talent Wardrobe & Makeup Vanity Prep Room (Front-West: X: -19.5..-13.5, Z: 0.5..6.5)
  const talentGroup = new THREE.Group();
  talentGroup.position.set(-16.5, 0.02, 3.5);

  // Makeup Vanity Station along West Wall
  const vanityDesk = createBox(0.58, 0.76, 2.4, mats.oakWood);
  vanityDesk.position.set(-2.5, 0.38, 0);
  talentGroup.add(vanityDesk);

  const vanityMirror = createBox(0.06, 1.15, 2.1, mats.chromeMetal);
  vanityMirror.position.set(-2.74, 1.38, 0);
  talentGroup.add(vanityMirror);

  [-0.95, 0.95].forEach((mz) => {
    const strip = createBox(0.04, 1.05, 0.05, mats.ledWarmStrip, false, false);
    strip.position.set(-2.68, 1.38, mz);
    talentGroup.add(strip);
  });

  [-0.55, 0.55].forEach((sz) => {
    const stool = new THREE.Mesh(
      new THREE.CylinderGeometry(0.2, 0.22, 0.46, 16),
      mats.caramelLeather,
    );
    stool.position.set(-1.75, 0.23, sz);
    stool.castShadow = true;
    talentGroup.add(stool);
  });

  // Rolling Wardrobe Rack along North Wall
  const rackBase = createBox(1.8, 0.05, 0.5, mats.darkArchitecturalMetal);
  rackBase.position.set(0.3, 0.08, 2.35);
  talentGroup.add(rackBase);

  [-0.82, 0.82].forEach((rx) => {
    const post = createBox(0.04, 1.65, 0.04, mats.chromeMetal);
    post.position.set(0.3 + rx, 0.9, 2.35);
    talentGroup.add(post);
  });

  const rackRail = createBox(1.72, 0.04, 0.04, mats.chromeMetal);
  rackRail.position.set(0.3, 1.72, 2.35);
  talentGroup.add(rackRail);

  const garmentColors = [mats.charcoalFabric, mats.caramelLeather, mats.acousticPanel, mats.cycloramaWhite];
  for (let g = 0; g < 6; g++) {
    const garment = createBox(0.16, 0.82, 0.44, garmentColors[g % garmentColors.length]);
    garment.position.set(-0.32 + g * 0.24, 1.25, 2.35);
    talentGroup.add(garment);
  }

  group.add(talentGroup);

  // =========================================================
  // 4. STUDIO PODCAST & AUDIO BOOTH (X: -5.5..+0.5, Z: -13.5..-9.5)
  // =========================================================
  const podcastGroup = new THREE.Group();
  podcastGroup.position.set(-2.5, 0.02, -11.5);

  // Acoustic treatment panels on rear wall
  for (let i = -2; i <= 2; i++) {
    const ap = createBox(0.95, 2.2, 0.07, mats.acousticPanel);
    ap.position.set(i * 1.1, 1.55, -1.88);
    podcastGroup.add(ap);
  }

  // ON AIR illuminated plaque
  const podOnAir = new THREE.Mesh(
    new THREE.PlaneGeometry(1.1, 0.42),
    mats.onAirMat,
  );
  podOnAir.position.set(0, 2.68, -1.83);
  podcastGroup.add(podOnAir);

  // Round Podcast Broadcast Table
  const podTableTop = new THREE.Mesh(
    new THREE.CylinderGeometry(0.92, 0.92, 0.06, 28),
    mats.walnutWood,
  );
  podTableTop.position.y = 0.75;
  podTableTop.castShadow = true;
  podTableTop.receiveShadow = true;
  podcastGroup.add(podTableTop);

  const podPed = new THREE.Mesh(
    new THREE.CylinderGeometry(0.16, 0.34, 0.72, 16),
    mats.darkArchitecturalMetal,
  );
  podPed.position.y = 0.36;
  podcastGroup.add(podPed);

  // 4 Chairs + 4 Boom Microphones around podcast table
  for (let i = 0; i < 4; i++) {
    const angle = (i * Math.PI) / 2 + Math.PI / 4;
    const pc = buildOfficeChair(mats, mats.caramelLeather, false);
    pc.position.set(Math.sin(angle) * 1.28, 0, Math.cos(angle) * 1.28);
    pc.rotation.y = angle + Math.PI;
    podcastGroup.add(pc);

    // Boom arm + broadcast mic
    const micBase = new THREE.Group();
    micBase.position.set(Math.sin(angle) * 0.65, 0.78, Math.cos(angle) * 0.65);
    micBase.rotation.y = angle;
    const arm = createBox(0.03, 0.32, 0.03, mats.darkArchitecturalMetal);
    arm.position.set(0, 0.16, 0);
    micBase.add(arm);
    const micHead = new THREE.Mesh(
      new THREE.CylinderGeometry(0.035, 0.035, 0.14, 10),
      mats.chromeMetal,
    );
    micHead.rotation.x = Math.PI / 3;
    micHead.position.set(0, 0.33, -0.06);
    micBase.add(micHead);
    podcastGroup.add(micBase);
  }

  group.add(podcastGroup);

  // =========================================================
  // 5. RUANG SANTAI & HIBURAN KARYAWAN (X: +0.5..+6.5, Z: -13.5..-9.5)
  // =========================================================
  const loungeGroup = new THREE.Group();
  loungeGroup.position.set(3.5, 0.02, -11.5);

  // Billiard / Pool Table
  const poolGroup = new THREE.Group();
  poolGroup.position.set(-0.7, 0, -0.1);

  const poolFrame = createBox(2.25, 0.22, 1.25, mats.walnutWood);
  poolFrame.position.y = 0.74;
  poolGroup.add(poolFrame);

  const poolCloth = createBox(1.98, 0.03, 0.98, mats.billiardFelt, false, true);
  poolCloth.position.y = 0.845;
  poolGroup.add(poolCloth);

  [-0.92, 0.92].forEach((lx) => {
    [-0.46, 0.46].forEach((lz) => {
      const leg = createBox(0.14, 0.68, 0.14, mats.darkArchitecturalMetal);
      leg.position.set(lx, 0.34, lz);
      poolGroup.add(leg);
    });
  });

  // Cue stick resting on table
  const cue = new THREE.Mesh(
    new THREE.CylinderGeometry(0.012, 0.022, 1.35, 8),
    mats.oakWood,
  );
  cue.rotation.z = Math.PI / 2;
  cue.rotation.y = 0.18;
  cue.position.set(0.1, 0.87, 0.22);
  poolGroup.add(cue);

  loungeGroup.add(poolGroup);

  // Relaxing Lounge Sofa & Gaming TV Corner (East side of Lounge)
  const gameSofa = createBox(1.85, 0.42, 0.82, mats.charcoalFabric);
  gameSofa.position.set(1.65, 0.21, 0.65);
  loungeGroup.add(gameSofa);

  const gameBack = createBox(1.85, 0.45, 0.16, mats.charcoalFabric);
  gameBack.position.set(1.65, 0.52, 0.98);
  loungeGroup.add(gameBack);

  const tvConsole = createBox(1.5, 0.42, 0.4, mats.walnutWood);
  tvConsole.position.set(1.65, 0.21, -1.65);
  loungeGroup.add(tvConsole);

  const loungeTv = createBox(1.38, 0.82, 0.06, mats.darkArchitecturalMetal);
  loungeTv.position.set(1.65, 1.38, -1.85);
  loungeGroup.add(loungeTv);

  const loungeScreen = new THREE.Mesh(
    new THREE.PlaneGeometry(1.28, 0.74),
    mats.screenPresentationMat,
  );
  loungeScreen.position.set(1.65, 1.38, -1.81);
  loungeGroup.add(loungeScreen);

  group.add(loungeGroup);

  // =========================================================
  // 6. COFFEE SHOP KARYAWAN "NSTD BREW & CHILL" (X: +5.5..+13.5, Z: +0.5..+6.5)
  // =========================================================
  const coffeeGroup = new THREE.Group();
  coffeeGroup.position.set(9.5, 0.02, 3.5);

  // Menu board on North wall
  const menuBoard = new THREE.Mesh(
    new THREE.PlaneGeometry(3.2, 1.35),
    mats.coffeeMenuMat,
  );
  menuBoard.position.set(-0.3, 2.28, -2.92);
  coffeeGroup.add(menuBoard);

  // Espresso Bar Counter (L-shaped)
  const barBase = createBox(4.3, 0.96, 0.78, mats.walnutWood);
  barBase.position.set(-0.4, 0.48, -1.85);
  coffeeGroup.add(barBase);

  const barTop = createBox(4.42, 0.06, 0.86, mats.marbleSurface);
  barTop.position.set(-0.4, 0.99, -1.85);
  coffeeGroup.add(barTop);

  // Commercial Espresso Machine
  const espBody = createBox(0.68, 0.44, 0.44, mats.chromeMetal);
  espBody.position.set(-1.35, 1.24, -1.9);
  coffeeGroup.add(espBody);

  const espTop = createBox(0.7, 0.06, 0.46, mats.brushedBrass);
  espTop.position.set(-1.35, 1.48, -1.9);
  coffeeGroup.add(espTop);

  // Glass Pastry Display Case on counter
  const pastryCase = createBox(0.95, 0.48, 0.52, mats.glassPartition, false, false);
  pastryCase.position.set(0.85, 1.26, -1.85);
  coffeeGroup.add(pastryCase);

  const pastryTray = createBox(0.86, 0.03, 0.44, mats.oakWood);
  pastryTray.position.set(0.85, 1.15, -1.85);
  coffeeGroup.add(pastryTray);

  // 3 Hanging Warm Cafe Pendant Lights over Bar
  [-1.5, -0.4, 0.7].forEach((px) => {
    const shade = new THREE.Mesh(
      new THREE.ConeGeometry(0.18, 0.22, 16),
      mats.darkArchitecturalMetal,
    );
    shade.position.set(px, 2.55, -1.85);
    coffeeGroup.add(shade);

    const bulb = new THREE.Mesh(
      new THREE.SphereGeometry(0.06, 10, 10),
      mats.ledWarmStrip,
    );
    bulb.position.set(px, 2.44, -1.85);
    coffeeGroup.add(bulb);
  });

  // 4 High Bar Stools in front of espresso bar
  [-1.65, -0.8, 0.05, 0.9].forEach((bx) => {
    const stool = new THREE.Group();
    stool.position.set(bx, 0, -1.12);
    const pole = new THREE.Mesh(
      new THREE.CylinderGeometry(0.028, 0.028, 0.68, 10),
      mats.darkArchitecturalMetal,
    );
    pole.position.y = 0.34;
    stool.add(pole);
    const base = new THREE.Mesh(
      new THREE.CylinderGeometry(0.18, 0.2, 0.03, 12),
      mats.darkArchitecturalMetal,
    );
    base.position.y = 0.015;
    stool.add(base);
    const pad = new THREE.Mesh(
      new THREE.CylinderGeometry(0.18, 0.17, 0.06, 16),
      mats.caramelLeather,
    );
    pad.position.y = 0.7;
    stool.add(pad);
    coffeeGroup.add(stool);
  });

  // Clear walkway along East Partition Wall leading unobstructed into Area Mushola doorway

  // Two Bistro Cafe Tables + Chairs
  [
    [-1.4, 1.25],
    [1.8, 1.25],
  ].forEach(([cx, cz]) => {
    const cafeTable = new THREE.Group();
    cafeTable.position.set(cx, 0, cz);

    const tBase = new THREE.Mesh(
      new THREE.CylinderGeometry(0.24, 0.27, 0.04, 16),
      mats.darkArchitecturalMetal,
    );
    tBase.position.y = 0.02;
    cafeTable.add(tBase);

    const tLeg = new THREE.Mesh(
      new THREE.CylinderGeometry(0.035, 0.035, 0.72, 10),
      mats.darkArchitecturalMetal,
    );
    tLeg.position.y = 0.36;
    cafeTable.add(tLeg);

    const tTop = new THREE.Mesh(
      new THREE.CylinderGeometry(0.48, 0.48, 0.04, 24),
      mats.oakWood,
    );
    tTop.position.y = 0.74;
    tTop.castShadow = true;
    tTop.receiveShadow = true;
    cafeTable.add(tTop);

    [-0.72, 0.72].forEach((dx, idx) => {
      const c = buildOfficeChair(mats, mats.charcoalFabric, false);
      c.position.set(dx, 0, 0);
      c.rotation.y = idx === 0 ? Math.PI / 2 : -Math.PI / 2;
      cafeTable.add(c);
    });

    coffeeGroup.add(cafeTable);
  });

  const coffeePlant = buildIndoorPlant(mats, 1.0);
  coffeePlant.position.set(3.1, 0, -2.4);
  coffeeGroup.add(coffeePlant);

  group.add(coffeeGroup);

  // =========================================================
  // 7. AREA MUSHOLA & TEMPAT WUDHU (X: +13.5..+19.5, Z: +0.5..+6.5)
  // =========================================================
  const musholaGroup = new THREE.Group();
  musholaGroup.position.set(16.5, 0.02, 3.5);

  // Shoe Rack by Mushola entrance (South-West edge)
  const shoeRack = createBox(0.38, 0.72, 1.3, mats.oakWood);
  shoeRack.position.set(-2.6, 0.36, 1.75);
  musholaGroup.add(shoeRack);

  // Tempat Wudhu (Ablution Station tucked cleanly in North-West alcove Z_world: 0.68..2.52, clear of doorway!)
  const wudhuBasin = createBox(0.85, 0.42, 1.84, mats.wudhuTile);
  wudhuBasin.position.set(-2.35, 0.21, -1.9);
  musholaGroup.add(wudhuBasin);

  const wudhuSplash = createBox(0.14, 1.25, 1.84, mats.wudhuTile);
  wudhuSplash.position.set(-2.78, 0.625, -1.9);
  musholaGroup.add(wudhuSplash);

  [-2.5, -1.9, -1.3].forEach((fz) => {
    const faucet = createBox(0.22, 0.04, 0.04, mats.chromeMetal);
    faucet.position.set(-2.6, 0.72, fz);
    musholaGroup.add(faucet);
  });

  // Low oak screen separating Wudhu from Prayer Carpet (leaving wide 0.85m Wudhu lane & clear doorway)
  const wudhuScreen = createBox(0.1, 1.85, 1.96, mats.woodSlatWall);
  wudhuScreen.position.set(-1.1, 0.925, -1.9);
  musholaGroup.add(wudhuScreen);

  // Mihrab Arch Feature Wall (facing Qibla along North wall at Z = -2.92)
  const mihrabBacking = createBox(3.4, 3.1, 0.14, mats.woodSlatWall);
  mihrabBacking.position.set(0.85, 1.55, -2.92);
  musholaGroup.add(mihrabBacking);

  const mihrabArchL = createBox(0.32, 2.55, 0.22, mats.oakWood);
  mihrabArchL.position.set(-0.05, 1.275, -2.85);
  musholaGroup.add(mihrabArchL);

  const mihrabArchR = createBox(0.32, 2.55, 0.22, mats.oakWood);
  mihrabArchR.position.set(1.75, 1.275, -2.85);
  musholaGroup.add(mihrabArchR);

  const mihrabCrown = createBox(2.12, 0.36, 0.24, mats.oakWood);
  mihrabCrown.position.set(0.85, 2.72, -2.85);
  musholaGroup.add(mihrabCrown);

  const mihrabLed = createBox(1.48, 0.04, 0.04, mats.ledWarmStrip, false, false);
  mihrabLed.position.set(0.85, 2.52, -2.8);
  musholaGroup.add(mihrabLed);

  // Rak Al-Qur'an & Mukena in South-East corner of Mushola
  const prayerCab = createBox(0.46, 1.45, 1.35, mats.walnutWood);
  prayerCab.position.set(2.65, 0.725, 1.85);
  musholaGroup.add(prayerCab);

  const musholaPlant = buildIndoorPlant(mats, 0.95);
  musholaPlant.position.set(2.4, 0, -2.4);
  musholaGroup.add(musholaPlant);

  group.add(musholaGroup);

  // =========================================================
  // 8. RUANG DIREKTUR (X: +6.5..+13.5, Z: -13.5..+0.4)
  // =========================================================
  const dirGroup = new THREE.Group();
  dirGroup.position.set(10.0, 0.02, -5.0);

  const execTop = createBox(2.25, 0.06, 0.96, mats.walnutWood);
  execTop.position.set(0.3, 0.75, -0.8);
  dirGroup.add(execTop);

  const execReturn = createBox(0.76, 0.06, 1.35, mats.walnutWood);
  execReturn.position.set(1.04, 0.75, -1.85);
  dirGroup.add(execReturn);

  const execModesty = createBox(2.1, 0.68, 0.05, mats.walnutWood);
  execModesty.position.set(0.3, 0.38, -0.38);
  dirGroup.add(execModesty);

  const execPed = createBox(0.55, 0.7, 0.85, mats.darkArchitecturalMetal);
  execPed.position.set(-0.5, 0.35, -0.8);
  dirGroup.add(execPed);

  const dirMon = createBox(0.84, 0.36, 0.03, mats.darkArchitecturalMetal);
  dirMon.position.set(0.25, 1.0, -0.58);
  dirGroup.add(dirMon);

  const dirScreen = new THREE.Mesh(
    new THREE.PlaneGeometry(0.8, 0.32),
    mats.screenPresentationMat,
  );
  dirScreen.position.set(0.25, 1.0, -0.6);
  dirScreen.rotation.y = Math.PI;
  dirGroup.add(dirScreen);

  const dirChair = buildOfficeChair(mats, mats.caramelLeather, true);
  dirChair.position.set(0.25, 0, -1.65);
  dirChair.rotation.y = 0;
  dirGroup.add(dirChair);

  [-0.35, 0.85].forEach((gx) => {
    const guestC = buildOfficeChair(mats, mats.charcoalFabric, false);
    guestC.position.set(gx, 0, 0.35);
    guestC.rotation.y = Math.PI;
    dirGroup.add(guestC);
  });

  const shelfBack = createBox(3.4, 2.55, 0.38, mats.walnutWood);
  shelfBack.position.set(0.2, 1.275, -7.95);
  dirGroup.add(shelfBack);

  for (let sy = 0.55; sy <= 2.15; sy += 0.52) {
    const bookRow = createBox(2.8, 0.24, 0.26, mats.darkArchitecturalMetal);
    bookRow.position.set(0.2, sy, -7.86);
    dirGroup.add(bookRow);
  }

  const dirPlant = buildIndoorPlant(mats, 1.15);
  dirPlant.position.set(2.7, 0, 4.2);
  dirGroup.add(dirPlant);

  group.add(dirGroup);

  // =========================================================
  // 9. RUANG WELLNESS / KESEHATAN & LOKER (X: +13.5..+19.5, Z: -6.5..+0.4)
  // =========================================================
  const wellnessGroup = new THREE.Group();
  wellnessGroup.position.set(16.5, 0.02, -3.0);

  // Employee Lockers along East Wall
  for (let l = 0; l < 4; l++) {
    const locker = createBox(0.55, 1.95, 0.62, mats.darkArchitecturalMetal);
    locker.position.set(2.55, 0.975, -2.0 + l * 0.72);
    wellnessGroup.add(locker);

    const lockerDoor = createBox(0.03, 1.82, 0.56, mats.oakWood);
    lockerDoor.position.set(2.26, 0.975, -2.0 + l * 0.72);
    wellnessGroup.add(lockerDoor);
  }

  // Wellness / Rest Daybed & Medical Cabinet
  const daybed = createBox(1.95, 0.42, 0.95, mats.charcoalFabric);
  daybed.position.set(-0.2, 0.21, -2.4);
  wellnessGroup.add(daybed);

  const pillow = createBox(0.36, 0.16, 0.74, mats.cycloramaWhite);
  pillow.position.set(-0.92, 0.48, -2.4);
  wellnessGroup.add(pillow);

  const medCab = createBox(0.95, 1.65, 0.42, mats.cycloramaWhite);
  medCab.position.set(-0.8, 0.825, 2.8);
  wellnessGroup.add(medCab);

  group.add(wellnessGroup);

  // =========================================================
  // 10. RUANG TRAINING & WORKSHOP KREATIF (X: +13.5..+19.5, Z: -13.5..-6.5)
  // =========================================================
  const trainingGroup = new THREE.Group();
  trainingGroup.position.set(16.5, 0.02, -10.0);

  // Large Training Screen on South-Rear Wall
  const trainFrame = createBox(2.9, 1.45, 0.08, mats.darkArchitecturalMetal);
  trainFrame.position.set(0, 1.85, -3.32);
  trainingGroup.add(trainFrame);

  const trainScreen = new THREE.Mesh(
    new THREE.PlaneGeometry(2.76, 1.32),
    mats.screenPresentationMat,
  );
  trainScreen.position.set(0, 1.85, -3.27);
  trainingGroup.add(trainScreen);

  // 2 Rows of Training Workshop Tables + Chairs
  [-0.5, 1.35].forEach((tz) => {
    const tTable = createBox(3.4, 0.05, 0.75, mats.oakWood);
    tTable.position.set(0, 0.74, tz);
    trainingGroup.add(tTable);

    [-1.45, 1.45].forEach((tx) => {
      const tLeg = createBox(0.06, 0.72, 0.65, mats.darkArchitecturalMetal);
      tLeg.position.set(tx, 0.36, tz);
      trainingGroup.add(tLeg);
    });

    [-1.0, 0, 1.0].forEach((cx) => {
      const tc = buildOfficeChair(mats, mats.meshChairFabric, false);
      tc.position.set(cx, 0, tz + 0.68);
      tc.rotation.y = Math.PI;
      trainingGroup.add(tc);
    });
  });

  group.add(trainingGroup);

  return group;
}
