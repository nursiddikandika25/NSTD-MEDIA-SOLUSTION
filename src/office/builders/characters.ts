import * as THREE from 'three';
import { AGENCY_CHARACTERS, CharacterProfile, OutfitVariant } from '../characters';
import { OfficeMaterialLibrary } from '../materials';
import { SeatedActivity } from '../seats';
import { createBox } from './props';

interface OutfitPalette {
  jacket: number;
  shirt: number;
  trousers: number;
  tie: number | null;
  shoes: number;
}

const OUTFIT_PALETTES: Record<OutfitVariant, OutfitPalette> = {
  'owner-suit': {
    jacket: 0x1b2029,
    shirt: 0xf8fafc,
    trousers: 0x181d25,
    tie: 0xf59e0b,
    shoes: 0x111111,
  },
  'ceo-blazer': {
    jacket: 0x1e3a5f,
    shirt: 0x262b35,
    trousers: 0x1e242d,
    tie: null,
    shoes: 0x151515,
  },
  'creative-director': {
    jacket: 0x18181b,
    shirt: 0xe2e8f0,
    trousers: 0x27272a,
    tie: null,
    shoes: 0x18181b,
  },
  'social-strategist': {
    jacket: 0xb48a62,
    shirt: 0xfafaf9,
    trousers: 0x2c3545,
    tie: null,
    shoes: 0x292524,
  },
  'video-producer': {
    jacket: 0x334155,
    shirt: 0x1e293b,
    trousers: 0x1f2937,
    tie: null,
    shoes: 0x111827,
  },
  photographer: {
    jacket: 0x3f4e4f,
    shirt: 0xe2e8f0,
    trousers: 0x292524,
    tie: null,
    shoes: 0x1c1917,
  },
  'graphic-designer': {
    jacket: 0x4d6b53,
    shirt: 0xf1f5f9,
    trousers: 0x27272a,
    tie: null,
    shoes: 0x1f2937,
  },
  'account-lead': {
    jacket: 0x2d4356,
    shirt: 0xf8fafc,
    trousers: 0x1e293b,
    tie: 0x38bdf8,
    shoes: 0x141414,
  },
  'ops-qc': {
    jacket: 0x475569,
    shirt: 0xf8fafc,
    trousers: 0x1f2937,
    tie: null,
    shoes: 0x18181b,
  },
  'growth-analyst': {
    jacket: 0x374151,
    shirt: 0xe0f2fe,
    trousers: 0x1e293b,
    tie: null,
    shoes: 0x111827,
  },
};

export type CharacterActionMode = 'default' | 'wudhu' | 'sholat';

export interface CharacterPoseInput {
  seated: boolean;
  seatedActivity?: SeatedActivity;
  seatOffsetY?: number;
  actionMode?: CharacterActionMode;
  actionPhaseTime?: number;
  walkPhase: number;
  walkSpeedWeight: number;
  carryingDoc: boolean;
  idleTime: number;
  headLookYaw?: number;
  greetNod?: number;
  dt?: number;
}

export interface CharacterInstance {
  profile: CharacterProfile;
  group: THREE.Group;
  hitbox: THREE.Mesh;
  ring: THREE.Mesh;
  upperBodyGroup: THREE.Group;
  standingLegsGroup: THREE.Group;
  seatedLegsGroup: THREE.Group;
  leftLegPivot: THREE.Group;
  rightLegPivot: THREE.Group;
  leftKneePivot: THREE.Group;
  rightKneePivot: THREE.Group;
  leftArmPivot: THREE.Group;
  rightArmPivot: THREE.Group;
  leftElbowPivot: THREE.Group;
  rightElbowPivot: THREE.Group;
  headGroup: THREE.Group;
  deliveryFolder: THREE.Group;
  applyPose: (opts: CharacterPoseInput) => void;
}

export interface BuiltCharactersBundle {
  root: THREE.Group;
  instances: CharacterInstance[];
  hitboxes: THREE.Mesh[];
  dispose: () => void;
}

function buildSingleCharacter(
  profile: CharacterProfile,
  mats: OfficeMaterialLibrary,
  localMaterials: THREE.Material[],
): CharacterInstance {
  const track = <T extends THREE.Material>(m: T): T => {
    localMaterials.push(m);
    return m;
  };

  const palette = OUTFIT_PALETTES[profile.outfit];
  const jacketMat = track(
    new THREE.MeshStandardMaterial({
      color: palette.jacket,
      roughness: profile.outfit === 'owner-suit' ? 0.52 : 0.72,
      metalness: 0.05,
    }),
  );
  const shirtMat = track(
    new THREE.MeshStandardMaterial({
      color: palette.shirt,
      roughness: 0.78,
      metalness: 0.02,
    }),
  );
  const trouserMat = track(
    new THREE.MeshStandardMaterial({
      color: palette.trousers,
      roughness: 0.68,
      metalness: 0.04,
    }),
  );
  const shoeMat = track(
    new THREE.MeshStandardMaterial({
      color: palette.shoes,
      roughness: 0.28,
      metalness: 0.12,
    }),
  );
  const skinMat = track(
    new THREE.MeshStandardMaterial({
      color: profile.skinTone,
      roughness: 0.68,
      metalness: 0.01,
    }),
  );
  const hairMat = track(
    new THREE.MeshStandardMaterial({
      color: profile.hairColor,
      roughness: 0.82,
      metalness: 0.04,
    }),
  );
  const eyeMat = track(
    new THREE.MeshStandardMaterial({
      color: 0x111827,
      roughness: 0.3,
    }),
  );
  const folderMat = track(
    new THREE.MeshStandardMaterial({
      color: 0xd97706,
      roughness: 0.55,
      metalness: 0.06,
    }),
  );

  const root = new THREE.Group();
  root.position.set(...profile.position);
  root.rotation.y = profile.rotationY;

  // =========================================================
  // 1A. ARTICULATED STANDING LEGS (Hip -> Thigh -> Knee -> Shin + Shoe)
  // =========================================================
  const standingLegsGroup = new THREE.Group();
  const makeStandingLeg = (
    lx: number,
  ): { hipPivot: THREE.Group; kneePivot: THREE.Group } => {
    const hipPivot = new THREE.Group();
    hipPivot.position.set(lx, 0.86, 0);

    const thigh = new THREE.Mesh(
      new THREE.CylinderGeometry(0.068, 0.06, 0.42, 12),
      trouserMat,
    );
    thigh.position.set(0, -0.2, 0);
    thigh.castShadow = true;
    thigh.receiveShadow = true;
    hipPivot.add(thigh);

    const kneePivot = new THREE.Group();
    kneePivot.position.set(0, -0.41, 0);

    const shin = new THREE.Mesh(
      new THREE.CylinderGeometry(0.058, 0.048, 0.41, 12),
      trouserMat,
    );
    shin.position.set(0, -0.2, 0);
    shin.castShadow = true;
    shin.receiveShadow = true;
    kneePivot.add(shin);

    const shoe = createBox(0.1, 0.07, 0.22, shoeMat);
    shoe.position.set(0, -0.415, 0.035);
    kneePivot.add(shoe);

    hipPivot.add(kneePivot);
    return { hipPivot, kneePivot };
  };

  const leftLeg = makeStandingLeg(-0.1);
  const rightLeg = makeStandingLeg(0.1);
  standingLegsGroup.add(leftLeg.hipPivot, rightLeg.hipPivot);
  root.add(standingLegsGroup);

  // =========================================================
  // 1B. SEATED LEGS (Shown when seated at office workstation)
  // =========================================================
  const seatedLegsGroup = new THREE.Group();
  [-0.1, 0.1].forEach((lx) => {
    const thigh = createBox(0.12, 0.11, 0.38, trouserMat);
    thigh.position.set(lx, 0.51, 0.16);
    seatedLegsGroup.add(thigh);

    const shin = createBox(0.1, 0.42, 0.11, trouserMat);
    shin.position.set(lx, 0.26, 0.31);
    seatedLegsGroup.add(shin);

    const shoe = createBox(0.1, 0.065, 0.2, shoeMat);
    shoe.position.set(lx, 0.032, 0.35);
    seatedLegsGroup.add(shoe);
  });
  root.add(seatedLegsGroup);

  // =========================================================
  // 1C. KNEELING LEGS (Shown during Sujud & Duduk Tasyahhud in Sholat)
  // =========================================================
  const kneelingLegsGroup = new THREE.Group();
  [-0.1, 0.1].forEach((lx) => {
    // Thigh angled from hip (y=0.42, z=-0.14) down to knee on mat (y=0.07, z=+0.08)
    const thigh = createBox(0.12, 0.11, 0.34, trouserMat);
    thigh.position.set(lx, 0.26, -0.02);
    thigh.rotation.x = 0.88;
    kneelingLegsGroup.add(thigh);

    // Shin resting along sajadah carpet from knee back to ankles
    const shin = createBox(0.1, 0.095, 0.38, trouserMat);
    shin.position.set(lx, 0.055, -0.1);
    kneelingLegsGroup.add(shin);

    // Feet tucked cleanly behind on the mat
    const foot = createBox(0.1, 0.12, 0.08, shoeMat);
    foot.position.set(lx, 0.065, -0.32);
    kneelingLegsGroup.add(foot);
  });
  kneelingLegsGroup.visible = false;
  root.add(kneelingLegsGroup);

  // =========================================================
  // 2. UPPER BODY GROUP (shifts smoothly when seated)
  // =========================================================
  const upperBodyGroup = new THREE.Group();
  root.add(upperBodyGroup);

  const hipY = 0.88;
  const pelvis = createBox(0.32, 0.12, 0.2, trouserMat);
  pelvis.position.set(0, hipY, 0);
  upperBodyGroup.add(pelvis);

  const belt = createBox(0.33, 0.035, 0.21, mats.darkArchitecturalMetal);
  belt.position.set(0, hipY + 0.05, 0);
  upperBodyGroup.add(belt);

  if (profile.outfit === 'owner-suit') {
    const buckle = createBox(0.045, 0.038, 0.02, mats.brushedBrass);
    buckle.position.set(0, hipY + 0.05, 0.108);
    upperBodyGroup.add(buckle);
  }

  const torsoBaseY = hipY + 0.31;
  const torso = createBox(0.36, 0.48, 0.21, jacketMat);
  torso.position.set(0, torsoBaseY, 0);
  upperBodyGroup.add(torso);

  const shirtFront = createBox(0.13, 0.38, 0.025, shirtMat);
  shirtFront.position.set(0, torsoBaseY + 0.05, 0.102);
  upperBodyGroup.add(shirtFront);

  if (
    profile.outfit === 'owner-suit' ||
    profile.outfit === 'ceo-blazer' ||
    profile.outfit === 'creative-director' ||
    profile.outfit === 'account-lead'
  ) {
    [-0.085, 0.085].forEach((rx) => {
      const lapel = createBox(0.065, 0.28, 0.028, jacketMat);
      lapel.position.set(rx, torsoBaseY + 0.09, 0.108);
      lapel.rotation.z = rx > 0 ? -0.18 : 0.18;
      upperBodyGroup.add(lapel);
    });
  }

  if (palette.tie !== null) {
    const tieMat = track(
      new THREE.MeshStandardMaterial({
        color: palette.tie,
        roughness: 0.35,
        metalness: 0.15,
      }),
    );
    const tieKnot = createBox(0.045, 0.045, 0.025, tieMat);
    tieKnot.position.set(0, torsoBaseY + 0.2, 0.114);
    upperBodyGroup.add(tieKnot);

    const tieBlade = createBox(0.048, 0.25, 0.018, tieMat);
    tieBlade.position.set(0, torsoBaseY + 0.06, 0.115);
    upperBodyGroup.add(tieBlade);
  }

  if (profile.outfit === 'owner-suit') {
    const pocketSquare = createBox(0.055, 0.026, 0.02, mats.brushedBrass);
    pocketSquare.position.set(0.115, torsoBaseY + 0.1, 0.114);
    pocketSquare.rotation.z = 0.15;
    upperBodyGroup.add(pocketSquare);

    const lapelPin = new THREE.Mesh(
      new THREE.CylinderGeometry(0.014, 0.014, 0.015, 10),
      mats.brushedBrass,
    );
    lapelPin.rotation.x = Math.PI / 2;
    lapelPin.position.set(-0.085, torsoBaseY + 0.15, 0.125);
    upperBodyGroup.add(lapelPin);
  }

  // =========================================================
  // 3. ARTICULATED ARMS (Shoulder -> UpperArm -> Elbow -> Forearm + Hand)
  // =========================================================
  const shoulderY = torsoBaseY + 0.19;
  let briefcaseProp: THREE.Group | null = null;

  const makeArmPivot = (
    ax: number,
    isRight: boolean,
  ): { shoulderPivot: THREE.Group; elbowPivot: THREE.Group } => {
    const shoulderPivot = new THREE.Group();
    shoulderPivot.position.set(ax, shoulderY, 0);

    const upperArm = createBox(0.095, 0.25, 0.095, jacketMat);
    upperArm.position.y = -0.115;
    shoulderPivot.add(upperArm);

    const elbowPivot = new THREE.Group();
    elbowPivot.position.set(0, -0.23, 0);

    const forearm = createBox(0.082, 0.23, 0.082, jacketMat);
    forearm.position.y = -0.11;
    elbowPivot.add(forearm);

    if (profile.outfit === 'owner-suit') {
      const cuff = createBox(0.086, 0.025, 0.086, shirtMat);
      cuff.position.y = -0.21;
      elbowPivot.add(cuff);
    }

    const hand = createBox(0.065, 0.08, 0.065, skinMat);
    hand.position.y = -0.255;
    elbowPivot.add(hand);

    if (isRight && profile.prop === 'briefcase') {
      const bcGroup = new THREE.Group();
      const caseBox = createBox(0.08, 0.26, 0.36, mats.walnutWood);
      caseBox.position.set(0.04, -0.39, 0.02);
      bcGroup.add(caseBox);

      const caseTrim = createBox(0.084, 0.03, 0.12, mats.brushedBrass);
      caseTrim.position.set(0.04, -0.25, 0.02);
      bcGroup.add(caseTrim);
      elbowPivot.add(bcGroup);
      briefcaseProp = bcGroup;
    }

    shoulderPivot.add(elbowPivot);
    return { shoulderPivot, elbowPivot };
  };

  const leftArm = makeArmPivot(-0.23, false);
  const rightArm = makeArmPivot(0.23, true);
  upperBodyGroup.add(leftArm.shoulderPivot, rightArm.shoulderPivot);

  // Ceramic Coffee Mug held in right hand during coffee-shop sitting
  const coffeeCup = new THREE.Group();
  const mugMat = track(
    new THREE.MeshStandardMaterial({
      color: 0xf8fafc,
      roughness: 0.25,
      metalness: 0.04,
    }),
  );
  const brewMat = track(
    new THREE.MeshStandardMaterial({
      color: 0x3b2314,
      roughness: 0.2,
    }),
  );
  const mugBody = new THREE.Mesh(
    new THREE.CylinderGeometry(0.036, 0.031, 0.082, 12),
    mugMat,
  );
  const brewTop = new THREE.Mesh(
    new THREE.CylinderGeometry(0.031, 0.031, 0.008, 12),
    brewMat,
  );
  brewTop.position.y = 0.038;
  coffeeCup.add(mugBody, brewTop);
  coffeeCup.position.set(-0.02, -0.26, 0.055);
  coffeeCup.rotation.x = 0.95;
  coffeeCup.visible = false;
  rightArm.elbowPivot.add(coffeeCup);

  // Delivery Document Folder held naturally in right hand
  const deliveryFolder = new THREE.Group();
  const folderCover = createBox(0.04, 0.26, 0.2, folderMat);
  const folderPages = createBox(0.045, 0.24, 0.18, shirtMat);
  folderPages.position.x = -0.005;
  deliveryFolder.add(folderCover, folderPages);
  deliveryFolder.position.set(-0.04, -0.24, 0.12);
  deliveryFolder.rotation.x = -0.2;
  deliveryFolder.visible = false;
  rightArm.elbowPivot.add(deliveryFolder);

  // Role-specific hand props
  if (profile.prop === 'tablet') {
    const tab = createBox(0.2, 0.27, 0.018, mats.darkArchitecturalMetal);
    tab.position.set(0.06, -0.19, 0.18);
    tab.rotation.x = -0.45;
    leftArm.elbowPivot.add(tab);

    const tabScreen = new THREE.Mesh(
      new THREE.PlaneGeometry(0.17, 0.23),
      mats.screenPresentationMat,
    );
    tabScreen.position.set(0.06, -0.185, 0.192);
    tabScreen.rotation.x = -0.45;
    leftArm.elbowPivot.add(tabScreen);
  } else if (profile.prop === 'camera') {
    const camBody = createBox(0.16, 0.11, 0.1, mats.darkArchitecturalMetal);
    camBody.position.set(-0.08, -0.15, 0.2);
    rightArm.elbowPivot.add(camBody);

    const lens = new THREE.Mesh(
      new THREE.CylinderGeometry(0.038, 0.042, 0.1, 12),
      mats.chromeMetal,
    );
    lens.rotation.x = Math.PI / 2;
    lens.position.set(-0.08, -0.15, 0.28);
    rightArm.elbowPivot.add(lens);
  } else if (profile.prop === 'clipboard') {
    const board = createBox(0.19, 0.25, 0.015, mats.oakWood);
    board.position.set(0.06, -0.19, 0.17);
    board.rotation.x = -0.4;
    leftArm.elbowPivot.add(board);
  }

  // =========================================================
  // 4. NECK, HEAD, HAIR, FACE & GLASSES
  // =========================================================
  const neckY = torsoBaseY + 0.27;
  const neck = new THREE.Mesh(
    new THREE.CylinderGeometry(0.055, 0.062, 0.08, 12),
    skinMat,
  );
  neck.position.set(0, neckY, 0);
  upperBodyGroup.add(neck);

  const headGroup = new THREE.Group();
  headGroup.position.set(0, neckY + 0.145, 0);

  const head = new THREE.Mesh(new THREE.SphereGeometry(0.118, 18, 16), skinMat);
  head.scale.set(0.92, 1.08, 0.96);
  head.castShadow = true;
  headGroup.add(head);

  const hairTop = new THREE.Mesh(
    new THREE.SphereGeometry(0.123, 16, 12, 0, Math.PI * 2, 0, Math.PI * 0.58),
    hairMat,
  );
  hairTop.scale.set(0.95, 1.08, 1.0);
  hairTop.position.set(0, 0.012, -0.01);
  headGroup.add(hairTop);

  const hairBack = createBox(0.19, 0.11, 0.08, hairMat);
  hairBack.position.set(0, 0.0, -0.085);
  headGroup.add(hairBack);

  [-0.038, 0.038].forEach((ex) => {
    const eye = new THREE.Mesh(new THREE.SphereGeometry(0.013, 8, 8), eyeMat);
    eye.position.set(ex, 0.01, 0.105);
    headGroup.add(eye);
  });

  if (profile.hasGlasses) {
    [-0.042, 0.042].forEach((gx) => {
      const frame = createBox(
        0.058,
        0.036,
        0.012,
        mats.darkArchitecturalMetal,
        false,
        false,
      );
      frame.position.set(gx, 0.012, 0.118);
      headGroup.add(frame);
    });
    const bridge = createBox(
      0.025,
      0.008,
      0.01,
      mats.darkArchitecturalMetal,
      false,
      false,
    );
    bridge.position.set(0, 0.016, 0.118);
    headGroup.add(bridge);
  }

  if (profile.prop === 'headphones') {
    const band = new THREE.Mesh(
      new THREE.TorusGeometry(0.125, 0.016, 8, 18, Math.PI),
      mats.darkArchitecturalMetal,
    );
    band.position.set(0, 0.025, 0);
    headGroup.add(band);

    [-0.125, 0.125].forEach((hx) => {
      const cup = new THREE.Mesh(
        new THREE.CylinderGeometry(0.045, 0.045, 0.035, 12),
        mats.brushedBrass,
      );
      cup.rotation.z = Math.PI / 2;
      cup.position.set(hx, 0.005, 0);
      headGroup.add(cup);
    });
  }

  upperBodyGroup.add(headGroup);

  // =========================================================
  // 5. FLOOR SELECTION / OWNER HALO RING
  // =========================================================
  const ringMat = track(
    new THREE.MeshBasicMaterial({
      color: new THREE.Color(profile.accentHex),
      transparent: true,
      opacity: profile.id === 'owner' ? 0.85 : 0.0,
      side: THREE.DoubleSide,
      depthWrite: false,
    }),
  );
  const ring = new THREE.Mesh(new THREE.RingGeometry(0.36, 0.44, 28), ringMat);
  ring.rotation.x = -Math.PI / 2;
  ring.position.set(0, 0.018, profile.pose === 'seated' ? 0.12 : 0);
  root.add(ring);

  // =========================================================
  // 6. CLICKABLE RAYCAST HITBOX (Layer 1)
  // =========================================================
  const hitMat = track(new THREE.MeshBasicMaterial({ visible: false }));
  const hitbox = new THREE.Mesh(new THREE.BoxGeometry(0.7, 1.85, 0.7), hitMat);
  hitbox.position.set(0, 0.92, profile.pose === 'seated' ? 0.1 : 0);
  hitbox.layers.set(1);
  hitbox.userData.characterId = profile.id;
  root.add(hitbox);

  // Internal smoothed pose state so motion never snaps abruptly
  let smoothWalkWeight = 0;
  let smoothHeadYaw = 0;
  let smoothHeadPitch = 0;

  const applyPose: CharacterInstance['applyPose'] = ({
    seated,
    seatedActivity = 'typing',
    seatOffsetY = 0,
    actionMode = 'default',
    actionPhaseTime = 0,
    walkPhase,
    walkSpeedWeight,
    carryingDoc,
    idleTime,
    headLookYaw = 0,
    greetNod = 0,
    dt = 0.016,
  }) => {
    smoothWalkWeight = THREE.MathUtils.damp(
      smoothWalkWeight,
      seated || actionMode !== 'default' ? 0 : walkSpeedWeight,
      10,
      dt,
    );

    const placeUpperBodyAtHip = (
      targetHipY: number,
      targetHipZ: number,
      pitchX: number,
    ) => {
      upperBodyGroup.rotation.x = pitchX;
      upperBodyGroup.position.y = targetHipY - 0.88 * Math.cos(pitchX);
      upperBodyGroup.position.z = targetHipZ - 0.88 * Math.sin(pitchX);
    };

    if (actionMode === 'wudhu') {
      standingLegsGroup.visible = true;
      seatedLegsGroup.visible = false;
      kneelingLegsGroup.visible = false;
      deliveryFolder.visible = false;
      coffeeCup.visible = false;
      if (briefcaseProp) briefcaseProp.visible = false;

      // Grounded slight knee bend leaning slightly over Wudhu basin
      leftLeg.hipPivot.rotation.x = -0.14;
      rightLeg.hipPivot.rotation.x = -0.14;
      leftLeg.kneePivot.rotation.x = 0.28;
      rightLeg.kneePivot.rotation.x = 0.28;

      const w = ((actionPhaseTime % 6.0) + 6.0) % 6.0 / 6.0;
      const rub = Math.sin(actionPhaseTime * 6.5);

      let pitchX = 0.14;
      let targetHipY = 0.85;
      let lSh = -0.52;
      let lEl = -0.82;
      let rSh = -0.52;
      let rEl = -0.82;
      let headPitch = 0.22;

      if (w < 0.26) {
        // 1. Wash hands under tap
        lSh = -0.56 + rub * 0.04;
        rSh = -0.56 - rub * 0.04;
        lEl = -0.86;
        rEl = -0.86;
      } else if (w < 0.52) {
        // 2. Cup water and wash face
        const lift = Math.sin(((w - 0.26) / 0.26) * Math.PI);
        lSh = THREE.MathUtils.lerp(-0.56, -0.96, lift);
        rSh = THREE.MathUtils.lerp(-0.56, -0.96, lift);
        lEl = THREE.MathUtils.lerp(-0.86, -1.42, lift);
        rEl = THREE.MathUtils.lerp(-0.86, -1.42, lift);
        headPitch = 0.14 + lift * 0.12;
      } else if (w < 0.78) {
        // 3. Wash forearms alternating
        const alt = w < 0.65;
        lSh = alt ? -0.58 : -0.68 + rub * 0.08;
        lEl = alt ? -0.92 : -1.15;
        rSh = alt ? -0.68 + rub * 0.08 : -0.58;
        rEl = alt ? -1.15 : -0.92;
      } else {
        // 4. Wipe head then slight lean for feet
        const headPhase = w < 0.9;
        if (headPhase) {
          lSh = -1.12;
          rSh = -1.12;
          lEl = -1.45;
          rEl = -1.45;
          headPitch = 0.18;
        } else {
          pitchX = 0.28;
          targetHipY = 0.83;
          lSh = -0.46;
          rSh = -0.46;
          lEl = -0.65;
          rEl = -0.65;
        }
      }

      placeUpperBodyAtHip(targetHipY, 0.02, pitchX);
      upperBodyGroup.rotation.y = 0;
      leftArm.shoulderPivot.rotation.x = lSh;
      leftArm.elbowPivot.rotation.x = lEl;
      rightArm.shoulderPivot.rotation.x = rSh;
      rightArm.elbowPivot.rotation.x = rEl;

      smoothHeadYaw = THREE.MathUtils.damp(smoothHeadYaw, 0, 8, dt);
      smoothHeadPitch = THREE.MathUtils.damp(smoothHeadPitch, headPitch, 8, dt);
      headGroup.rotation.y = smoothHeadYaw;
      headGroup.rotation.x = smoothHeadPitch;

      ring.position.z = 0;
      hitbox.position.z = 0;
      return;
    }

    if (actionMode === 'sholat') {
      deliveryFolder.visible = false;
      coffeeCup.visible = false;
      if (briefcaseProp) briefcaseProp.visible = false;
      seatedLegsGroup.visible = false;

      // Full 16-second Sholat prayer cycle:
      // Takbir -> Qiyam/Sedekap -> Rukuk -> I'tidal -> Sujud 1 -> Duduk -> Sujud 2 -> Tasyahhud & Salam
      const cycle = ((actionPhaseTime % 16.0) + 16.0) % 16.0 / 16.0;
      const smooth01 = (a: number, b: number, t: number) => {
        const u = THREE.MathUtils.clamp((t - a) / (b - a), 0, 1);
        return u * u * (3 - 2 * u);
      };

      let useKneeling = false;
      let targetHipY = 0.88;
      let targetHipZ = 0;
      let pitchX = 0.02;
      let lSh = -0.52;
      let lEl = -1.26;
      let rSh = -0.55;
      let rEl = -1.32;
      let headPitch = 0.22;
      let headYaw = 0;

      if (cycle < 0.08) {
        // Takbiratul Ihram: raise hands near ears, then fold into Sedekap
        const up = Math.sin((cycle / 0.08) * Math.PI);
        lSh = THREE.MathUtils.lerp(-0.52, -1.32, up);
        rSh = THREE.MathUtils.lerp(-0.55, -1.32, up);
        lEl = THREE.MathUtils.lerp(-1.26, -1.45, up);
        rEl = THREE.MathUtils.lerp(-1.32, -1.45, up);
      } else if (cycle < 0.28) {
        // Qiyam / Sedekap
        pitchX = 0.02;
      } else if (cycle < 0.45) {
        // Rukuk (smooth bow at hips & return)
        const bowIn = smooth01(0.28, 0.33, cycle);
        const bowOut = smooth01(0.4, 0.45, cycle);
        const w = bowIn * (1 - bowOut);
        targetHipY = THREE.MathUtils.lerp(0.88, 0.85, w);
        targetHipZ = THREE.MathUtils.lerp(0, -0.05, w);
        pitchX = THREE.MathUtils.lerp(0.02, 1.42, w);
        lSh = THREE.MathUtils.lerp(-0.52, -0.08, w);
        rSh = THREE.MathUtils.lerp(-0.55, -0.08, w);
        lEl = THREE.MathUtils.lerp(-1.26, -0.1, w);
        rEl = THREE.MathUtils.lerp(-1.32, -0.1, w);
        headPitch = THREE.MathUtils.lerp(0.22, 0.05, w);
      } else if (cycle < 0.52) {
        // I'tidal (standing upright briefly, arms at sides)
        const settle = smooth01(0.45, 0.48, cycle);
        lSh = THREE.MathUtils.lerp(-0.08, -0.05, settle);
        rSh = THREE.MathUtils.lerp(-0.08, -0.05, settle);
        lEl = -0.1;
        rEl = -0.1;
      } else if (cycle < 0.68) {
        // Sujud Pertama
        useKneeling = true;
        const down = smooth01(0.52, 0.57, cycle);
        targetHipY = THREE.MathUtils.lerp(0.44, 0.36, down);
        targetHipZ = THREE.MathUtils.lerp(-0.14, -0.08, down);
        pitchX = THREE.MathUtils.lerp(0.06, 1.8, down);
        lSh = THREE.MathUtils.lerp(-0.42, -0.35, down);
        rSh = THREE.MathUtils.lerp(-0.42, -0.35, down);
        lEl = THREE.MathUtils.lerp(-0.38, -0.85, down);
        rEl = THREE.MathUtils.lerp(-0.38, -0.85, down);
        headPitch = 0.04;
      } else if (cycle < 0.78) {
        // Duduk di antara dua sujud
        useKneeling = true;
        const up = smooth01(0.68, 0.72, cycle);
        targetHipY = THREE.MathUtils.lerp(0.36, 0.44, up);
        targetHipZ = THREE.MathUtils.lerp(-0.08, -0.14, up);
        pitchX = THREE.MathUtils.lerp(1.8, 0.06, up);
        lSh = THREE.MathUtils.lerp(-0.35, -0.42, up);
        rSh = THREE.MathUtils.lerp(-0.35, -0.42, up);
        lEl = THREE.MathUtils.lerp(-0.85, -0.38, up);
        rEl = THREE.MathUtils.lerp(-0.85, -0.38, up);
        headPitch = THREE.MathUtils.lerp(0.04, 0.24, up);
      } else if (cycle < 0.9) {
        // Sujud Kedua
        useKneeling = true;
        const down = smooth01(0.78, 0.82, cycle);
        targetHipY = THREE.MathUtils.lerp(0.44, 0.36, down);
        targetHipZ = THREE.MathUtils.lerp(-0.14, -0.08, down);
        pitchX = THREE.MathUtils.lerp(0.06, 1.8, down);
        lSh = THREE.MathUtils.lerp(-0.42, -0.35, down);
        rSh = THREE.MathUtils.lerp(-0.42, -0.35, down);
        lEl = THREE.MathUtils.lerp(-0.38, -0.85, down);
        rEl = THREE.MathUtils.lerp(-0.38, -0.85, down);
        headPitch = 0.04;
      } else {
        // Duduk Tasyahhud & Salam (turn head gently right then left)
        useKneeling = true;
        const up = smooth01(0.9, 0.94, cycle);
        targetHipY = THREE.MathUtils.lerp(0.36, 0.44, up);
        targetHipZ = THREE.MathUtils.lerp(-0.08, -0.14, up);
        pitchX = THREE.MathUtils.lerp(1.8, 0.06, up);
        lSh = THREE.MathUtils.lerp(-0.35, -0.42, up);
        rSh = THREE.MathUtils.lerp(-0.35, -0.42, up);
        lEl = THREE.MathUtils.lerp(-0.85, -0.38, up);
        rEl = THREE.MathUtils.lerp(-0.85, -0.38, up);
        headPitch = 0.22;
        if (cycle >= 0.95) {
          const salamPhase = (cycle - 0.95) / 0.05;
          headYaw =
            salamPhase < 0.5
              ? -Math.sin(salamPhase * 2 * Math.PI) * 0.55
              : Math.sin((salamPhase - 0.5) * 2 * Math.PI) * 0.55;
        }
      }

      standingLegsGroup.visible = !useKneeling;
      kneelingLegsGroup.visible = useKneeling;
      leftLeg.hipPivot.rotation.x = 0;
      rightLeg.hipPivot.rotation.x = 0;
      leftLeg.kneePivot.rotation.x = 0;
      rightLeg.kneePivot.rotation.x = 0;

      placeUpperBodyAtHip(targetHipY, targetHipZ, pitchX);
      upperBodyGroup.rotation.y = 0;
      leftArm.shoulderPivot.rotation.x = lSh;
      leftArm.elbowPivot.rotation.x = lEl;
      rightArm.shoulderPivot.rotation.x = rSh;
      rightArm.elbowPivot.rotation.x = rEl;

      smoothHeadYaw = THREE.MathUtils.damp(smoothHeadYaw, headYaw, 7, dt);
      smoothHeadPitch = THREE.MathUtils.damp(smoothHeadPitch, headPitch, 7, dt);
      headGroup.rotation.y = smoothHeadYaw;
      headGroup.rotation.x = smoothHeadPitch;

      ring.position.z = 0;
      hitbox.position.z = 0;
      return;
    }

    // Default sitting or standing/walking pose
    kneelingLegsGroup.visible = false;
    upperBodyGroup.position.z = 0;

    standingLegsGroup.visible = !seated;
    seatedLegsGroup.visible = seated;
    deliveryFolder.visible = carryingDoc && !seated;
    coffeeCup.visible = seated && seatedActivity === 'coffee';
    if (briefcaseProp) {
      briefcaseProp.visible = !seated;
    }

    if (seated) {
      seatedLegsGroup.position.y = seatOffsetY;
      upperBodyGroup.position.y = -0.38 + seatOffsetY;
      upperBodyGroup.rotation.y = 0;
      leftLeg.hipPivot.rotation.x = 0;
      rightLeg.hipPivot.rotation.x = 0;
      leftLeg.kneePivot.rotation.x = 0;
      rightLeg.kneePivot.rotation.x = 0;

      if (seatedActivity === 'coffee') {
        // Relaxed coffee posture + periodic cup-to-mouth sip cycle
        upperBodyGroup.rotation.x = -0.02 + Math.sin(idleTime * 1.4) * 0.01;
        const sipCycle = (idleTime * 0.22) % 1;
        const sipLift =
          sipCycle > 0.62
            ? Math.sin(((sipCycle - 0.62) / 0.38) * Math.PI)
            : 0;

        leftArm.shoulderPivot.rotation.x = -0.18;
        leftArm.elbowPivot.rotation.x = -0.45;
        rightArm.shoulderPivot.rotation.x = -0.32 - sipLift * 0.42;
        rightArm.elbowPivot.rotation.x = -0.72 - sipLift * 0.78;
      } else if (seatedActivity === 'meeting') {
        // Upright executive meeting posture with subtle conversational hand gestures
        upperBodyGroup.rotation.x = 0.02;
        const talkGesture = Math.max(0, Math.sin(idleTime * 2.1)) * 0.16;
        leftArm.shoulderPivot.rotation.x =
          profile.prop === 'tablet' ? -0.34 : -0.22;
        leftArm.elbowPivot.rotation.x =
          profile.prop === 'tablet' ? -0.68 : -0.58;
        rightArm.shoulderPivot.rotation.x = -0.34 - talkGesture * 0.55;
        rightArm.elbowPivot.rotation.x = -0.72 - talkGesture * 0.65;
      } else if (seatedActivity === 'podcast') {
        // Engaged broadcast posture leaning toward boom mic with expressive gestures
        upperBodyGroup.rotation.x = 0.06;
        const hostWave = Math.sin(idleTime * 3.1) * 0.14;
        leftArm.shoulderPivot.rotation.x = -0.35 + hostWave * 0.4;
        leftArm.elbowPivot.rotation.x = -0.75;
        rightArm.shoulderPivot.rotation.x = -0.38 - hostWave * 0.5;
        rightArm.elbowPivot.rotation.x = -0.82 - Math.abs(hostWave) * 0.35;
      } else if (seatedActivity === 'relax') {
        // Comfortable sofa recline with gentle breathing
        upperBodyGroup.rotation.x = -0.08 + Math.sin(idleTime * 1.3) * 0.012;
        leftArm.shoulderPivot.rotation.x = -0.14;
        leftArm.elbowPivot.rotation.x = -0.42;
        rightArm.shoulderPivot.rotation.x = -0.14;
        rightArm.elbowPivot.rotation.x = -0.42;
      } else {
        // 'typing': Realistic desk work with typing bursts + brief screen-reading pauses
        upperBodyGroup.rotation.x = 0.055;
        const isTyping = Math.sin(idleTime * 0.65) > -0.55;
        const typingBob = isTyping ? Math.sin(idleTime * 8.2) * 0.036 : 0;
        const mouseShift = !isTyping ? Math.sin(idleTime * 1.8) * 0.025 : 0;
        leftArm.shoulderPivot.rotation.x = -0.41 + typingBob;
        rightArm.shoulderPivot.rotation.x = -0.41 - typingBob + mouseShift;
        leftArm.elbowPivot.rotation.x = -0.82;
        rightArm.elbowPivot.rotation.x = -0.82;
      }

      const idleYawAmp =
        seatedActivity === 'meeting' || seatedActivity === 'podcast'
          ? 0.22
          : seatedActivity === 'coffee' || seatedActivity === 'relax'
            ? 0.16
            : 0.08;
      const targetYaw =
        Math.abs(headLookYaw) > 0.01
          ? headLookYaw
          : Math.sin(idleTime * 0.78) * idleYawAmp;
      smoothHeadYaw = THREE.MathUtils.damp(smoothHeadYaw, targetYaw, 6, dt);
      const basePitch =
        seatedActivity === 'typing'
          ? 0.06
          : seatedActivity === 'relax'
            ? -0.04
            : 0.01;
      smoothHeadPitch = THREE.MathUtils.damp(
        smoothHeadPitch,
        greetNod > 0 ? Math.sin(greetNod * Math.PI) * 0.16 : basePitch,
        8,
        dt,
      );
      headGroup.rotation.y = smoothHeadYaw;
      headGroup.rotation.x = smoothHeadPitch;

      ring.position.z = 0.12;
      hitbox.position.z = 0.1;
    } else {
      seatedLegsGroup.position.y = 0;
      const w = smoothWalkWeight;
      const hipSwing = Math.sin(walkPhase) * 0.48 * w;

      // Realistic two-segment leg stride with natural knee flexion on swing-back
      leftLeg.hipPivot.rotation.x = hipSwing;
      rightLeg.hipPivot.rotation.x = -hipSwing;
      leftLeg.kneePivot.rotation.x =
        Math.max(0, -Math.sin(walkPhase + 0.35)) * 0.58 * w;
      rightLeg.kneePivot.rotation.x =
        Math.max(0, Math.sin(walkPhase + 0.35)) * 0.58 * w;

      // Natural stride bounce + gentle chest breathing when standing idle
      const strideBob = Math.abs(Math.sin(walkPhase)) * 0.028 * w;
      const idleBreath = Math.sin(idleTime * 2.0) * 0.008 * (1 - w);
      upperBodyGroup.position.y = strideBob + idleBreath;

      // Subtle torso counter-twist & forward lean when walking
      upperBodyGroup.rotation.y = -Math.sin(walkPhase) * 0.055 * w;
      upperBodyGroup.rotation.x = 0.04 * w;

      // Left arm swings opposite left leg with soft elbow bend
      if (profile.prop === 'tablet' || profile.prop === 'clipboard') {
        leftArm.shoulderPivot.rotation.x = -0.32 + hipSwing * 0.12;
        leftArm.elbowPivot.rotation.x = -0.62;
      } else {
        leftArm.shoulderPivot.rotation.x = -hipSwing * 0.65;
        leftArm.elbowPivot.rotation.x = -0.22 - Math.max(0, -hipSwing) * 0.25;
      }

      // Right arm holds folder/camera or swings opposite right leg
      if (carryingDoc) {
        rightArm.shoulderPivot.rotation.x = -0.36 + hipSwing * 0.12;
        rightArm.elbowPivot.rotation.x = -0.68;
      } else if (profile.prop === 'camera') {
        rightArm.shoulderPivot.rotation.x = -0.28 + hipSwing * 0.1;
        rightArm.elbowPivot.rotation.x = -0.58;
      } else {
        rightArm.shoulderPivot.rotation.x = hipSwing * 0.65;
        rightArm.elbowPivot.rotation.x = -0.22 - Math.max(0, hipSwing) * 0.25;
      }

      const targetYaw =
        Math.abs(headLookYaw) > 0.01
          ? headLookYaw
          : w < 0.15
            ? Math.sin(idleTime * 0.9) * 0.1
            : 0;
      smoothHeadYaw = THREE.MathUtils.damp(smoothHeadYaw, targetYaw, 6, dt);
      smoothHeadPitch = THREE.MathUtils.damp(
        smoothHeadPitch,
        greetNod > 0 ? Math.sin(greetNod * Math.PI) * 0.18 : 0,
        8,
        dt,
      );
      headGroup.rotation.y = smoothHeadYaw;
      headGroup.rotation.x = smoothHeadPitch;

      ring.position.z = 0;
      hitbox.position.z = 0;
    }
  };

  applyPose({
    seated: profile.pose === 'seated',
    walkPhase: 0,
    walkSpeedWeight: 0,
    carryingDoc: false,
    idleTime: 0,
    dt: 0.016,
  });

  return {
    profile,
    group: root,
    hitbox,
    ring,
    upperBodyGroup,
    standingLegsGroup,
    seatedLegsGroup,
    leftLegPivot: leftLeg.hipPivot,
    rightLegPivot: rightLeg.hipPivot,
    leftKneePivot: leftLeg.kneePivot,
    rightKneePivot: rightLeg.kneePivot,
    leftArmPivot: leftArm.shoulderPivot,
    rightArmPivot: rightArm.shoulderPivot,
    leftElbowPivot: leftArm.elbowPivot,
    rightElbowPivot: rightArm.elbowPivot,
    headGroup,
    deliveryFolder,
    applyPose,
  };
}

export function buildAgencyCharacters(
  mats: OfficeMaterialLibrary,
): BuiltCharactersBundle {
  const root = new THREE.Group();
  const localMaterials: THREE.Material[] = [];
  const instances: CharacterInstance[] = [];
  const hitboxes: THREE.Mesh[] = [];

  AGENCY_CHARACTERS.forEach((profile) => {
    const inst = buildSingleCharacter(profile, mats, localMaterials);
    root.add(inst.group);
    instances.push(inst);
    hitboxes.push(inst.hitbox);
  });

  return {
    root,
    instances,
    hitboxes,
    dispose() {
      localMaterials.forEach((m) => m.dispose());
    },
  };
}
