import * as THREE from 'three';
import { OfficeMaterialLibrary } from '../materials';
import { buildOutdoorTree, createBox } from './props';

export function buildOfficeArchitecture(mats: OfficeMaterialLibrary): THREE.Group {
  const group = new THREE.Group();
  const wallH = 3.4;
  const wallT = 0.22;

  // =========================================================
  // 1. GROUNDS, ROADWAY & ENTRANCE PLAZA (No Floating Void)
  // =========================================================
  const lawn = new THREE.Mesh(new THREE.PlaneGeometry(210, 210), mats.lawnGround);
  lawn.rotation.x = -Math.PI / 2;
  lawn.position.y = -0.08;
  lawn.receiveShadow = true;
  group.add(lawn);

  // Approach driveway/street in front of the gate
  const road = new THREE.Mesh(new THREE.PlaneGeometry(210, 14), mats.asphaltRoad);
  road.rotation.x = -Math.PI / 2;
  road.position.set(0, -0.05, 22.5);
  road.receiveShadow = true;
  group.add(road);

  // Curb between road and plaza
  const curb = createBox(44, 0.12, 0.4, mats.concreteWall, false, true);
  curb.position.set(0, -0.01, 15.6);
  group.add(curb);

  // Stone paved front entrance plaza (from Z = 6.5 out to Z = 15.5)
  const plaza = createBox(40.5, 0.08, 9.2, mats.plazaPaver, false, true);
  plaza.position.set(0, -0.03, 11.0);
  group.add(plaza);

  // Dark architectural inlay walkway strip from gate to main glass door
  const walkwayRunner = createBox(3.4, 0.02, 7.6, mats.darkArchitecturalMetal, false, true);
  walkwayRunner.position.set(0, 0.015, 10.3);
  group.add(walkwayRunner);

  // =========================================================
  // 2. GERBANG DEPAN PINTU UTAMA (MAIN ENTRANCE GATE)
  // =========================================================
  const gateGroup = new THREE.Group();
  gateGroup.position.set(0, 0, 12.6);

  [-4.1, 4.1].forEach((px) => {
    const pillarCore = createBox(0.95, 4.45, 1.3, mats.concreteWall);
    pillarCore.position.set(px, 2.225, 0);
    gateGroup.add(pillarCore);

    const pillarBase = createBox(1.02, 0.45, 1.38, mats.darkArchitecturalMetal);
    pillarBase.position.set(px, 0.225, 0);
    gateGroup.add(pillarBase);

    const ledSlot = createBox(0.06, 3.6, 0.04, mats.ledWarmStrip, false, false);
    ledSlot.position.set(px > 0 ? px - 0.49 : px + 0.49, 2.2, 0.65);
    gateGroup.add(ledSlot);
  });

  const canopy = createBox(9.6, 1.18, 1.55, mats.darkArchitecturalMetal);
  canopy.position.set(0, 4.05, 0);
  gateGroup.add(canopy);

  const brassCrown = createBox(9.66, 0.08, 1.6, mats.brushedBrass);
  brassCrown.position.set(0, 4.66, 0);
  gateGroup.add(brassCrown);

  const brassSoffit = createBox(8.2, 0.05, 1.48, mats.brushedBrass);
  brassSoffit.position.set(0, 3.45, 0);
  gateGroup.add(brassSoffit);

  // PROMINENT FRONT GATE SIGN: NSTD MEDIA SOLUSTION
  const gateSignBacking = createBox(7.0, 1.02, 0.1, mats.darkArchitecturalMetal);
  gateSignBacking.position.set(0, 4.05, 0.78);
  gateGroup.add(gateSignBacking);

  const gateSignFront = new THREE.Mesh(
    new THREE.PlaneGeometry(6.85, 0.94),
    mats.gateSignMat,
  );
  gateSignFront.position.set(0, 4.05, 0.84);
  gateGroup.add(gateSignFront);

  const gateSignRear = new THREE.Mesh(
    new THREE.PlaneGeometry(6.85, 0.94),
    mats.gateSignMat,
  );
  gateSignRear.position.set(0, 4.05, -0.79);
  gateSignRear.rotation.y = Math.PI;
  gateGroup.add(gateSignRear);

  // Flanking low perimeter fence walls extending to campus edges
  [-12.1, 12.1].forEach((wx) => {
    const lowWall = createBox(14.8, 1.15, 0.35, mats.concreteWall);
    lowWall.position.set(wx, 0.575, 0);
    gateGroup.add(lowWall);

    const coping = createBox(14.85, 0.08, 0.42, mats.darkArchitecturalMetal);
    coping.position.set(wx, 1.18, 0);
    gateGroup.add(coping);
  });

  // Standing Pylon / Totem Sign beside gate (front-left plaza)
  const totemGroup = new THREE.Group();
  totemGroup.position.set(-5.8, 0, 1.25);
  totemGroup.rotation.y = 0.22;

  const totemPlinth = createBox(1.1, 0.24, 0.48, mats.concreteWall);
  totemPlinth.position.y = 0.12;
  totemGroup.add(totemPlinth);

  const totemBody = createBox(0.95, 2.35, 0.26, mats.darkArchitecturalMetal);
  totemBody.position.y = 1.41;
  totemGroup.add(totemBody);

  const totemFace = new THREE.Mesh(new THREE.PlaneGeometry(0.88, 2.2), mats.totemSignMat);
  totemFace.position.set(0, 1.42, 0.135);
  totemGroup.add(totemFace);

  const totemSideStrip = createBox(0.05, 2.35, 0.28, mats.brushedBrass);
  totemSideStrip.position.set(0.49, 1.41, 0);
  totemGroup.add(totemSideStrip);

  gateGroup.add(totemGroup);

  // Pathway bollard lights
  [-2.05, 2.05].forEach((bx) => {
    [8.2, 10.4].forEach((bz) => {
      const bollard = createBox(0.14, 0.65, 0.14, mats.darkArchitecturalMetal);
      bollard.position.set(bx, 0.325, bz - 12.6);
      gateGroup.add(bollard);

      const bollardGlow = createBox(0.15, 0.08, 0.15, mats.ledWarmStrip, false, false);
      bollardGlow.position.set(bx, 0.56, bz - 12.6);
      gateGroup.add(bollardGlow);
    });
  });

  group.add(gateGroup);

  // Campus trees
  const treeCoords: [number, number, number][] = [
    [-16.8, 14.6, 1.15],
    [16.8, 14.6, 1.1],
    [-21.8, 7.5, 1.2],
    [21.8, 7.5, 1.2],
    [-21.8, -6.5, 1.15],
    [21.8, -6.5, 1.2],
    [-14.5, -16.5, 1.1],
    [14.5, -16.5, 1.1],
  ];
  treeCoords.forEach(([tx, tz, sc]) => {
    const tree = buildOutdoorTree(mats, sc);
    tree.position.set(tx, -0.05, tz);
    group.add(tree);
  });

  // =========================================================
  // 3. EXPANDED INTERIOR FLOOR SLAB (39m x 20m) & ZONED FINISHES
  // =========================================================
  const mainSlab = createBox(39.4, 0.14, 20.4, mats.concreteWall, false, true);
  mainSlab.position.set(0, -0.07, -3.5);
  group.add(mainSlab);

  const addFloorPlane = (
    w: number,
    d: number,
    cx: number,
    cz: number,
    mat: THREE.Material,
  ) => {
    const m = new THREE.Mesh(new THREE.PlaneGeometry(w, d), mat);
    m.rotation.x = -Math.PI / 2;
    m.position.set(cx, 0.02, cz);
    m.receiveShadow = true;
    group.add(m);
  };

  // Lobby & Reception (X: -5.5..+5.5, Z: 0.5..6.5)
  addFloorPlane(11.0, 6.0, 0, 3.5, mats.terrazzoFloor);

  // Open Workspace (X: -5.5..+6.5, Z: -9.5..0.5)
  addFloorPlane(12.0, 10.0, 0.5, -4.5, mats.carpetFloor);

  // Meeting Room (X: -13.5..-5.5, Z: 0.5..6.5)
  addFloorPlane(8.0, 6.0, -9.5, 3.5, mats.timberFloor);

  // Talent Wardrobe & Gear Prep Room (X: -19.5..-13.5, Z: 0.5..6.5)
  addFloorPlane(6.0, 6.0, -16.5, 3.5, mats.timberFloor);

  // Studio Shooting & Video Content Soundstage (X: -19.5..-5.5, Z: -13.5..0.5)
  addFloorPlane(14.0, 14.0, -12.5, -6.5, mats.carpetFloor);

  // Studio Podcast & Audio Booth (X: -5.5..+0.5, Z: -13.5..-9.5)
  addFloorPlane(6.0, 4.0, -2.5, -11.5, mats.carpetFloor);

  // Ruang Santai & Game Lounge (X: +0.5..+6.5, Z: -13.5..-9.5)
  addFloorPlane(6.0, 4.0, 3.5, -11.5, mats.timberFloor);

  // Coffee Shop & Lounge Karyawan (X: +5.5..+13.5, Z: 0.5..6.5)
  addFloorPlane(8.0, 6.0, 9.5, 3.5, mats.timberFloor);

  // Area Mushola & Wudhu (X: +13.5..+19.5, Z: 0.5..6.5)
  // Wudhu tiled strip on west entrance edge, emerald sajadah carpet on main prayer floor
  addFloorPlane(1.8, 6.0, 14.4, 3.5, mats.wudhuTile);
  addFloorPlane(4.2, 6.0, 17.4, 3.5, mats.musholaCarpet);

  // Director's Suite (X: +6.5..+13.5, Z: -13.5..0.5)
  addFloorPlane(7.0, 14.0, 10.0, -6.5, mats.timberFloor);

  // Wellness / Nursing & Locker Room (X: +13.5..+19.5, Z: -6.5..0.5)
  addFloorPlane(6.0, 7.0, 16.5, -3.0, mats.terrazzoFloor);

  // Ruang Training & Creative Workshop (X: +13.5..+19.5, Z: -13.5..-6.5)
  addFloorPlane(6.0, 7.0, 16.5, -10.0, mats.carpetFloor);

  // =========================================================
  // 4. EXTERIOR PERIMETER WALLS & MAIN ENTRANCE GLASS DOORS
  // =========================================================
  // Rear wall (Z = -13.5)
  const rearWall = createBox(39.22, wallH, wallT, mats.concreteWall);
  rearWall.position.set(0, wallH / 2, -13.5);
  group.add(rearWall);

  // West exterior wall (X = -19.5)
  const westWall = createBox(wallT, wallH, 20.2, mats.concreteWall);
  westWall.position.set(-19.5, wallH / 2, -3.5);
  group.add(westWall);

  // East exterior wall (X = +19.5)
  const eastWall = createBox(wallT, wallH, 20.2, mats.concreteWall);
  eastWall.position.set(19.5, wallH / 2, -3.5);
  group.add(eastWall);

  const buildGlassBay = (xStart: number, xEnd: number, z: number, mullions = 3) => {
    const w = xEnd - xStart;
    const cx = (xStart + xEnd) / 2;
    const lowKnee = createBox(w, 0.42, wallT, mats.concreteWall);
    lowKnee.position.set(cx, 0.21, z);
    group.add(lowKnee);

    const header = createBox(w, 0.35, wallT, mats.darkArchitecturalMetal);
    header.position.set(cx, wallH - 0.175, z);
    group.add(header);

    const glass = createBox(w - 0.1, wallH - 0.77, 0.04, mats.glassPartition, false, false);
    glass.position.set(cx, 0.42 + (wallH - 0.77) / 2, z);
    group.add(glass);

    for (let i = 0; i <= mullions; i++) {
      const mx = xStart + (w * i) / mullions;
      const mullion = createBox(0.08, wallH - 0.77, 0.14, mats.darkArchitecturalMetal);
      mullion.position.set(mx, 0.42 + (wallH - 0.77) / 2, z);
      group.add(mullion);
    }
  };

  const buildFullHeightGlass = (xStart: number, xEnd: number, z: number, mullions = 2) => {
    const w = xEnd - xStart;
    const cx = (xStart + xEnd) / 2;
    const header = createBox(w, 0.3, wallT, mats.darkArchitecturalMetal);
    header.position.set(cx, wallH - 0.15, z);
    group.add(header);

    const glass = createBox(w - 0.08, wallH - 0.3, 0.04, mats.glassPartition, false, false);
    glass.position.set(cx, (wallH - 0.3) / 2, z);
    group.add(glass);

    for (let i = 0; i <= mullions; i++) {
      const mx = xStart + (w * i) / mullions;
      const m = createBox(0.09, wallH, 0.16, mats.darkArchitecturalMetal);
      m.position.set(mx, wallH / 2, z);
      group.add(m);
    }
  };

  // Front facade (Z = +6.5):
  // Far West Talent Room front wall (solid privacy for wardrobe/makeup) + window
  const frontWestSolid = createBox(6.0, wallH, wallT, mats.concreteWall);
  frontWestSolid.position.set(-16.5, wallH / 2, 6.5);
  group.add(frontWestSolid);

  // Meeting room front glass bay (X: -13.5 to -5.5)
  buildGlassBay(-13.4, -5.5, 6.5, 3);

  // Lobby side curtain glass flanking main doors
  buildFullHeightGlass(-5.5, -1.75, 6.5, 2);
  buildFullHeightGlass(1.75, 5.5, 6.5, 2);

  // Coffee Shop front glass bay (X: 5.5 to 13.5)
  buildGlassBay(5.5, 13.4, 6.5, 3);

  // Mushola front facade (X: 13.5 to 19.5) — solid architectural privacy wall with high clerestory accent
  const musholaFrontLow = createBox(6.0, 2.55, wallT, mats.concreteWall);
  musholaFrontLow.position.set(16.5, 1.275, 6.5);
  group.add(musholaFrontLow);

  const musholaClerestory = createBox(5.6, 0.65, 0.05, mats.glassPartition, false, false);
  musholaClerestory.position.set(16.5, 2.9, 6.5);
  group.add(musholaClerestory);

  const musholaTop = createBox(6.0, 0.25, wallT, mats.darkArchitecturalMetal);
  musholaTop.position.set(16.5, wallH - 0.125, 6.5);
  group.add(musholaTop);

  // MAIN ENTRANCE GLASS DOUBLE DOORS (X = -1.75 to +1.75, Z = +6.5)
  const doorHeader = createBox(3.5, 0.65, 0.36, mats.darkArchitecturalMetal);
  doorHeader.position.set(0, wallH - 0.325, 6.5);
  group.add(doorHeader);

  const doorBrassTrim = createBox(3.54, 0.06, 0.38, mats.brushedBrass);
  doorBrassTrim.position.set(0, wallH - 0.66, 6.5);
  group.add(doorBrassTrim);

  [-0.86, 0.86].forEach((_dx, idx) => {
    const doorLeaf = new THREE.Group();
    const hingeX = idx === 0 ? -1.68 : 1.68;
    doorLeaf.position.set(hingeX, 0, 6.5);
    doorLeaf.rotation.y = idx === 0 ? 0.32 : -0.32;

    const leafOffset = idx === 0 ? 0.82 : -0.82;
    const glassPane = createBox(1.62, 2.7, 0.04, mats.glassPartition, false, false);
    glassPane.position.set(leafOffset, 1.35, 0);
    doorLeaf.add(glassPane);

    const topRail = createBox(1.64, 0.1, 0.06, mats.darkArchitecturalMetal);
    topRail.position.set(leafOffset, 2.68, 0);
    doorLeaf.add(topRail);

    const botRail = createBox(1.64, 0.12, 0.06, mats.darkArchitecturalMetal);
    botRail.position.set(leafOffset, 0.06, 0);
    doorLeaf.add(botRail);

    const handleX = idx === 0 ? 1.46 : -1.46;
    const handleBar = new THREE.Mesh(
      new THREE.CylinderGeometry(0.022, 0.022, 0.9, 10),
      mats.brushedBrass,
    );
    handleBar.position.set(handleX, 1.18, 0.06);
    doorLeaf.add(handleBar);

    const handleBarIn = handleBar.clone();
    handleBarIn.position.z = -0.06;
    doorLeaf.add(handleBarIn);

    const decalFront = new THREE.Mesh(
      new THREE.PlaneGeometry(1.15, 0.56),
      mats.glassDoorDecal,
    );
    decalFront.position.set(leafOffset, 1.48, 0.026);
    doorLeaf.add(decalFront);

    const decalBack = decalFront.clone();
    decalBack.position.z = -0.026;
    decalBack.rotation.y = Math.PI;
    doorLeaf.add(decalBack);

    group.add(doorLeaf);
  });

  // =========================================================
  // 5. INTERIOR PARTITION WALLS & DOORWAYS
  // =========================================================
  const buildPartitionZ = (
    x: number,
    zStart: number,
    zEnd: number,
    doorCenterZ: number,
    doorW: number,
    isGlass = true,
  ) => {
    const dMin = doorCenterZ - doorW / 2;
    const dMax = doorCenterZ + doorW / 2;
    const segMat = isGlass ? mats.glassPartition : mats.concreteWall;
    const segThick = isGlass ? 0.04 : 0.16;

    const addSeg = (z0: number, z1: number) => {
      const len = z1 - z0;
      if (len <= 0.1) return;
      const cz = (z0 + z1) / 2;
      const wall = createBox(segThick, isGlass ? wallH - 0.16 : wallH, len, segMat, !isGlass, true);
      wall.position.set(x, (isGlass ? wallH - 0.16 : wallH) / 2, cz);
      group.add(wall);

      if (isGlass) {
        const frameTop = createBox(0.1, 0.14, len, mats.darkArchitecturalMetal);
        frameTop.position.set(x, wallH - 0.07, cz);
        group.add(frameTop);
      }
    };

    addSeg(zStart, dMin);
    addSeg(dMax, zEnd);

    const dHeader = createBox(0.16, 0.65, doorW + 0.16, mats.darkArchitecturalMetal);
    dHeader.position.set(x, wallH - 0.325, doorCenterZ);
    group.add(dHeader);

    [zStart, dMin, dMax, zEnd].forEach((mz) => {
      const post = createBox(0.12, wallH, 0.12, mats.darkArchitecturalMetal);
      post.position.set(x, wallH / 2, mz);
      group.add(post);
    });
  };

  const buildPartitionX = (
    z: number,
    xStart: number,
    xEnd: number,
    doorCenterX: number,
    doorW: number,
    isGlass = true,
  ) => {
    const dMin = doorCenterX - doorW / 2;
    const dMax = doorCenterX + doorW / 2;
    const segMat = isGlass ? mats.glassPartition : mats.concreteWall;
    const segThick = isGlass ? 0.04 : 0.16;

    const addSeg = (x0: number, x1: number) => {
      const len = x1 - x0;
      if (len <= 0.1) return;
      const cx = (x0 + x1) / 2;
      const wall = createBox(len, isGlass ? wallH - 0.16 : wallH, segThick, segMat, !isGlass, true);
      wall.position.set(cx, (isGlass ? wallH - 0.16 : wallH) / 2, z);
      group.add(wall);

      if (isGlass) {
        const frameTop = createBox(len, 0.14, 0.1, mats.darkArchitecturalMetal);
        frameTop.position.set(cx, wallH - 0.07, z);
        group.add(frameTop);
      }
    };

    addSeg(xStart, dMin);
    addSeg(dMax, xEnd);

    const dHeader = createBox(doorW + 0.16, 0.65, 0.16, mats.darkArchitecturalMetal);
    dHeader.position.set(doorCenterX, wallH - 0.325, z);
    group.add(dHeader);

    [xStart, dMin, dMax, xEnd].forEach((mx) => {
      const post = createBox(0.12, wallH, 0.12, mats.darkArchitecturalMetal);
      post.position.set(mx, wallH / 2, z);
      group.add(post);
    });
  };

  // Z-axis partitions:
  // Lobby <-> Meeting Room (X = -5.5)
  buildPartitionZ(-5.5, 0.5, 6.5, 3.5, 1.6, true);
  // Meeting Room <-> Talent Wardrobe (X = -13.5)
  buildPartitionZ(-13.5, 0.5, 6.5, 3.5, 1.4, false);
  // Lobby <-> Coffee Shop (X = +5.5, wide café archway)
  buildPartitionZ(5.5, 0.5, 6.5, 3.5, 2.8, true);
  // Coffee Shop <-> Area Mushola (X = +13.5, solid warm partition with doorway)
  buildPartitionZ(13.5, 0.5, 6.5, 3.5, 1.5, false);

  // Open Workspace <-> Studio Shooting (X = -5.5, Z = -13.5..0.5, wide double door at Z = -3.8)
  buildPartitionZ(-5.5, -13.5, 0.5, -3.8, 2.0, true);
  // Studio Shooting internal Control Room glass partition (X = -10.5, Z = -13.5..-9.0)
  buildPartitionZ(-10.5, -13.5, -9.0, -10.4, 1.4, true);

  // Open Workspace <-> Director's Suite (X = +6.5, Z = -13.5..0.5, door at Z = -2.2)
  buildPartitionZ(6.5, -13.5, 0.5, -2.2, 1.5, true);
  // Director's Suite <-> East Wellness & Training Wing (X = +13.5, Z = -13.5..0.5, doors to wellness & training)
  buildPartitionZ(13.5, -6.5, 0.5, -3.0, 1.4, false);
  buildPartitionZ(13.5, -13.5, -6.5, -10.0, 1.6, true);

  // Rear Podcast <-> Ruang Santai divider (X = +0.5, Z = -13.5..-9.5)
  const podLoungeWall = createBox(0.16, wallH, 4.0, mats.concreteWall);
  podLoungeWall.position.set(0.5, wallH / 2, -11.5);
  group.add(podLoungeWall);

  // X-axis spine walls (Z = +0.4):
  // West spine: Talent Room <-> Studio Shooting (doorway at X = -16.5) & Meeting <-> Studio (solid acoustic)
  buildPartitionX(0.4, -19.5, -13.5, -16.5, 1.6, false);
  const westMeetingSpine = createBox(8.0, wallH, 0.18, mats.concreteWall);
  westMeetingSpine.position.set(-9.5, wallH / 2, 0.4);
  group.add(westMeetingSpine);

  // East spine: Coffee Shop <-> Director's Suite (solid) & Mushola <-> Wellness (solid privacy wall!)
  const eastSpine = createBox(14.0, wallH, 0.18, mats.concreteWall);
  eastSpine.position.set(12.5, wallH / 2, 0.4);
  group.add(eastSpine);

  // Rear cross partitions at Z = -9.5:
  // Podcast Booth front glass wall (X = -5.5 to +0.5, door at X = -2.5)
  buildPartitionX(-9.5, -5.5, 0.5, -2.5, 1.4, true);
  // Game Lounge wide open portal (X = +0.5 to +6.5, wide archway at X = +3.5)
  buildPartitionX(-9.5, 0.5, 6.5, 3.5, 3.4, true);
  // Studio Control Room front glass wall (X = -10.5 to -5.5, Z = -9.0)
  buildPartitionX(-9.0, -10.5, -5.5, -8.0, 1.3, true);
  // Wellness <-> Training divider (X = +13.5 to +19.5, Z = -6.5)
  const eastMidWall = createBox(6.0, wallH, 0.16, mats.concreteWall);
  eastMidWall.position.set(16.5, wallH / 2, -6.5);
  group.add(eastMidWall);

  // Exposed overhead architectural ceiling beams
  [-11.5, -6.5, -2.5, 2.5, 6.0].forEach((bz) => {
    const beam = createBox(39.0, 0.12, 0.16, mats.darkArchitecturalMetal, false, false);
    beam.position.set(0, wallH + 0.04, bz);
    group.add(beam);
  });

  return group;
}
