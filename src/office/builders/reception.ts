import * as THREE from 'three';
import { OfficeMaterialLibrary } from '../materials';
import { buildIndoorPlant, buildOfficeChair, createBox } from './props';

export function buildReceptionArea(mats: OfficeMaterialLibrary): THREE.Group {
  const group = new THREE.Group();

  // =========================================================
  // 1. RECEPTION FEATURE BACKDROP WALL + NSTD MEDIA SOLUSTION LOGO
  // =========================================================
  const featureWall = new THREE.Group();
  featureWall.position.set(0, 0, 0.58);

  // Structural core wall (leaves generous corridors on left and right to Open Workspace)
  const wallCore = createBox(5.4, 3.35, 0.24, mats.darkArchitecturalMetal);
  wallCore.position.set(0, 1.675, 0);
  featureWall.add(wallCore);

  // Central wood-slat architectural panel
  const slatPanel = createBox(4.3, 3.22, 0.06, mats.woodSlatWall);
  slatPanel.position.set(0, 1.63, 0.14);
  featureWall.add(slatPanel);

  // Left & Right warm LED vertical halo coves framing the wood slats
  [-2.18, 2.18].forEach((lx) => {
    const strip = createBox(0.045, 3.16, 0.04, mats.ledWarmStrip, false, false);
    strip.position.set(lx, 1.62, 0.14);
    featureWall.add(strip);

    const trim = createBox(0.48, 3.35, 0.05, mats.concreteWall);
    trim.position.set(lx > 0 ? lx + 0.27 : lx - 0.27, 1.675, 0.13);
    featureWall.add(trim);
  });

  // Top & Bottom horizontal brushed brass architectural rails
  const topRail = createBox(5.44, 0.06, 0.3, mats.brushedBrass);
  topRail.position.set(0, 3.34, 0.01);
  featureWall.add(topRail);

  const plinthBase = createBox(5.44, 0.12, 0.3, mats.darkArchitecturalMetal);
  plinthBase.position.set(0, 0.06, 0.01);
  featureWall.add(plinthBase);

  // CENTERPIECE MOUNTED LOGO BEHIND RECEPTION DESK: NSTD MEDIA SOLUSTION
  // Halo warm LED backing plate
  const logoHalo = createBox(3.62, 1.38, 0.03, mats.ledWarmStrip, false, false);
  logoHalo.position.set(0, 2.02, 0.175);
  featureWall.add(logoHalo);

  // Raised 3D dark metallic plaque with brushed brass border
  const logoFrame = createBox(3.56, 1.32, 0.06, mats.brushedBrass);
  logoFrame.position.set(0, 2.02, 0.205);
  featureWall.add(logoFrame);

  const logoBacking = createBox(3.48, 1.24, 0.05, mats.darkArchitecturalMetal);
  logoBacking.position.set(0, 2.02, 0.22);
  featureWall.add(logoBacking);

  // High-resolution NSTD MEDIA SOLUSTION sign face
  const logoFace = new THREE.Mesh(
    new THREE.PlaneGeometry(3.42, 1.18),
    mats.receptionSignMat,
  );
  logoFace.position.set(0, 2.02, 0.248);
  featureWall.add(logoFace);

  // Rear face of feature wall facing the Open Workspace (clean acoustic wood finish)
  const rearSlat = createBox(4.3, 3.22, 0.05, mats.woodSlatWall);
  rearSlat.position.set(0, 1.63, -0.14);
  featureWall.add(rearSlat);

  group.add(featureWall);

  // =========================================================
  // 2. MEJA RESEPSIONIS (MULTI-PART COMPOSITE RECEPTION DESK)
  // =========================================================
  const deskGroup = new THREE.Group();
  deskGroup.position.set(0, 0, 2.38);

  // 1. Recessed toe-kick plinth
  const toeKick = createBox(3.65, 0.1, 0.84, mats.darkArchitecturalMetal);
  toeKick.position.set(0, 0.05, 0);
  deskGroup.add(toeKick);

  // 2. Warm LED under-glow strip beneath front fascia
  const underGlow = createBox(3.55, 0.03, 0.04, mats.ledWarmStrip, false, false);
  underGlow.position.set(0, 0.11, 0.43);
  deskGroup.add(underGlow);

  // 3. White veined marble front monolith
  const frontFascia = createBox(3.75, 0.96, 0.18, mats.marbleSurface);
  frontFascia.position.set(0, 0.58, 0.38);
  deskGroup.add(frontFascia);

  // 4. Angled/chamfered side wings
  [-1.92, 1.92].forEach((wx) => {
    const wing = createBox(0.14, 1.06, 0.96, mats.marbleSurface);
    wing.position.set(wx, 0.55, 0);
    deskGroup.add(wing);

    const brassInlay = createBox(0.03, 0.94, 0.04, mats.brushedBrass);
    brassInlay.position.set(wx > 0 ? wx - 0.11 : wx + 0.11, 0.58, 0.465);
    deskGroup.add(brassInlay);
  });

  // 5. Warm oak upper transaction counter & lower inner worktop
  const upperCounter = createBox(3.96, 0.06, 0.34, mats.oakWood);
  upperCounter.position.set(0, 1.09, 0.32);
  deskGroup.add(upperCounter);

  const lowerWorktop = createBox(3.68, 0.045, 0.72, mats.oakWood);
  lowerWorktop.position.set(0, 0.76, -0.05);
  deskGroup.add(lowerWorktop);

  // 6. Receptionist dual terminals (facing receptionist at -Z)
  [-0.85, 0.85].forEach((mx) => {
    const stand = createBox(0.08, 0.24, 0.06, mats.darkArchitecturalMetal);
    stand.position.set(mx, 0.9, 0.05);
    deskGroup.add(stand);

    const bezel = createBox(0.54, 0.32, 0.024, mats.darkArchitecturalMetal);
    bezel.position.set(mx, 1.0, 0.01);
    deskGroup.add(bezel);

    const screen = new THREE.Mesh(
      new THREE.PlaneGeometry(0.5, 0.28),
      mats.screenReceptionMat,
    );
    screen.position.set(mx, 1.0, -0.004);
    screen.rotation.y = Math.PI;
    deskGroup.add(screen);
  });

  // Guest check-in tablet stand on upper counter
  const tabletBase = createBox(0.16, 0.03, 0.14, mats.darkArchitecturalMetal);
  tabletBase.position.set(0.15, 1.135, 0.32);
  deskGroup.add(tabletBase);

  const tabletScreen = createBox(0.24, 0.16, 0.015, mats.screenPresentationMat);
  tabletScreen.position.set(0.15, 1.2, 0.31);
  tabletScreen.rotation.x = -0.35;
  deskGroup.add(tabletScreen);

  // Receptionist decorative table vase & floral accent
  const vase = new THREE.Mesh(
    new THREE.CylinderGeometry(0.06, 0.045, 0.2, 12),
    mats.brushedBrass,
  );
  vase.position.set(-1.35, 1.22, 0.32);
  deskGroup.add(vase);

  const flowerTop = new THREE.Mesh(
    new THREE.DodecahedronGeometry(0.11, 1),
    mats.foliageLight,
  );
  flowerTop.position.set(-1.35, 1.35, 0.32);
  deskGroup.add(flowerTop);

  group.add(deskGroup);

  // Two receptionist ergonomic chairs behind desk
  [-0.85, 0.85].forEach((cx) => {
    const chair = buildOfficeChair(mats, mats.meshChairFabric, false);
    chair.position.set(cx, 0.02, 1.48);
    chair.rotation.y = 0; // facing +Z toward reception desk & guests
    group.add(chair);
  });

  // =========================================================
  // 3. WAITING LOUNGE & LOBBY ACCENTS
  // =========================================================
  // Woven area rug on left side of lobby (offset Y=0.032 to stay crisp above terrazzo)
  const rug = createBox(3.4, 0.018, 2.8, mats.charcoalFabric, false, true);
  rug.position.set(-3.35, 0.03, 4.15);
  group.add(rug);

  // Modern 3-seater sofa
  const sofa = new THREE.Group();
  sofa.position.set(-3.55, 0.04, 5.05);
  sofa.rotation.y = Math.PI; // facing -Z into lounge

  const sofaBase = createBox(2.2, 0.16, 0.86, mats.walnutWood);
  sofaBase.position.y = 0.2;
  sofa.add(sofaBase);

  [-0.98, 0.98].forEach((lx) => {
    [-0.36, 0.36].forEach((lz) => {
      const leg = createBox(0.06, 0.14, 0.06, mats.darkArchitecturalMetal);
      leg.position.set(lx, 0.07, lz);
      sofa.add(leg);
    });
  });

  const sofaSeat = createBox(2.05, 0.16, 0.78, mats.charcoalFabric);
  sofaSeat.position.set(0, 0.36, 0.04);
  sofa.add(sofaSeat);

  const sofaBack = createBox(2.12, 0.44, 0.16, mats.charcoalFabric);
  sofaBack.position.set(0, 0.62, -0.34);
  sofa.add(sofaBack);

  [-1.02, 1.02].forEach((ax) => {
    const arm = createBox(0.14, 0.36, 0.84, mats.charcoalFabric);
    arm.position.set(ax, 0.48, 0);
    sofa.add(arm);
  });
  group.add(sofa);

  // Caramel leather lounge accent chair
  const accentChair = new THREE.Group();
  accentChair.position.set(-2.1, 0.04, 3.65);
  accentChair.rotation.y = -Math.PI * 0.65;

  const acSeat = createBox(0.74, 0.14, 0.72, mats.caramelLeather);
  acSeat.position.y = 0.34;
  accentChair.add(acSeat);

  const acBack = createBox(0.74, 0.42, 0.14, mats.caramelLeather);
  acBack.position.set(0, 0.56, -0.29);
  accentChair.add(acBack);

  const acFrame = createBox(0.78, 0.28, 0.74, mats.walnutWood);
  acFrame.position.y = 0.16;
  accentChair.add(acFrame);
  group.add(accentChair);

  // Travertine coffee table
  const coffeeTable = new THREE.Group();
  coffeeTable.position.set(-3.45, 0.04, 3.75);

  const ctTop = createBox(1.25, 0.05, 0.68, mats.marbleSurface);
  ctTop.position.y = 0.38;
  coffeeTable.add(ctTop);

  [-0.45, 0.45].forEach((px) => {
    const ped = createBox(0.18, 0.36, 0.42, mats.walnutWood);
    ped.position.set(px, 0.18, 0);
    coffeeTable.add(ped);
  });

  // Agency portfolio book on coffee table
  const book = createBox(0.32, 0.028, 0.24, mats.darkArchitecturalMetal);
  book.position.set(0.12, 0.42, 0.05);
  book.rotation.y = 0.25;
  coffeeTable.add(book);
  group.add(coffeeTable);

  // Lobby indoor plants flanking doors & feature logo wall
  const lobbyPlants: [number, number, number][] = [
    [-2.4, 5.85, 1.0],
    [2.4, 5.85, 1.0],
    [-3.15, 0.85, 1.15],
    [3.15, 0.85, 1.15],
  ];
  lobbyPlants.forEach(([px, pz, sc]) => {
    const plant = buildIndoorPlant(mats, sc);
    plant.position.set(px, 0.02, pz);
    group.add(plant);
  });

  // Digital Welcome Kiosk on East side of lobby
  const kiosk = new THREE.Group();
  kiosk.position.set(3.9, 0.02, 4.4);
  kiosk.rotation.y = -0.55;

  const kioskBase = createBox(0.6, 0.06, 0.45, mats.darkArchitecturalMetal);
  kioskBase.position.y = 0.03;
  kiosk.add(kioskBase);

  const kioskPillar = createBox(0.24, 1.38, 0.12, mats.darkArchitecturalMetal);
  kioskPillar.position.y = 0.72;
  kiosk.add(kioskPillar);

  const kioskHead = createBox(0.56, 0.84, 0.06, mats.darkArchitecturalMetal);
  kioskHead.position.set(0, 1.48, 0.04);
  kioskHead.rotation.x = -0.15;
  kiosk.add(kioskHead);

  const kioskScreen = new THREE.Mesh(
    new THREE.PlaneGeometry(0.48, 0.76),
    mats.totemSignMat,
  );
  kioskScreen.position.set(0, 1.48, 0.074);
  kioskScreen.rotation.x = -0.15;
  kiosk.add(kioskScreen);

  group.add(kiosk);

  return group;
}
