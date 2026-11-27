import * as THREE from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';
import { buildOfficeArchitecture } from './builders/architecture';
import {
  buildAgencyCharacters,
  BuiltCharactersBundle,
  CharacterInstance,
} from './builders/characters';
import { buildReceptionArea } from './builders/reception';
import { buildOfficeRooms } from './builders/rooms';
import { AGENCY_CHARACTERS } from './characters';
import { resolveCharacterObstacles } from './collision';
import { createOfficeMaterials, OfficeMaterialLibrary } from './materials';
import {
  ActivityFeedItem,
  DispatchableAction,
  EmployeeStatusSnapshot,
  OfficeLifeSimulation,
  QuickActionType,
  SpeechBubbleState,
} from './OfficeLifeSimulation';
import { findNearestAvailableSeat, OfficeSeat } from './seats';
import { LightingMood, NavigationMode, OFFICE_ZONES, ZoneId } from './types';

// Pre-allocated math helpers outside render loop (zero GC churn)
const _targetPos = new THREE.Vector3();
const _targetLook = new THREE.Vector3();
const _forward = new THREE.Vector3();
const _right = new THREE.Vector3();
const _camForwardXZ = new THREE.Vector3();
const _camRightXZ = new THREE.Vector3();
const _up = new THREE.Vector3(0, 1, 0);

function detectSoftwareGl(): boolean {
  try {
    const canvas = document.createElement('canvas');
    const gl = canvas.getContext('webgl2');
    if (!gl) return true;
    const ext = gl.getExtension('WEBGL_debug_renderer_info');
    const param = ext ? ext.UNMASKED_RENDERER_WEBGL : gl.RENDERER;
    const gpu = String(gl.getParameter(param));
    gl.getExtension('WEBGL_lose_context')?.loseContext();
    return /SwiftShader|llvmpipe|softpipe|Software|Basic Render/i.test(gpu);
  } catch {
    return true;
  }
}

export interface OfficeLiveSnapshot {
  bubbles: SpeechBubbleState[];
  statuses: Record<string, EmployeeStatusSnapshot>;
  feed: ActivityFeedItem[];
  nearbyEmployeeId: string | null;
  ownerZoneId: ZoneId;
  ownerSeatedLabel: string | null;
  ownerSeatedActivityLabel: string | null;
  nearbySeatLabel: string | null;
  ownerAutoSit: boolean;
}

export interface SceneCallbacks {
  onZoneSelected?: (zoneId: ZoneId) => void;
  onCharacterSelected?: (characterId: string) => void;
  onCharacterContextMenu?: (
    characterId: string,
    screenX: number,
    screenY: number,
  ) => void;
  onDismissContextMenu?: () => void;
  onWebglContextLost?: (lost: boolean) => void;
  onLiveUpdate?: (snapshot: OfficeLiveSnapshot) => void;
}

export class OfficeSceneManager {
  private container: HTMLElement;
  private callbacks: SceneCallbacks;
  private isSoftwareGl: boolean;
  private renderer: THREE.WebGLRenderer;
  private scene: THREE.Scene;
  private camera: THREE.PerspectiveCamera;
  private controls: OrbitControls;
  private mats: OfficeMaterialLibrary;
  private pmremEnv: THREE.Texture | null = null;

  private keyLight: THREE.DirectionalLight;
  private hemiLight: THREE.HemisphereLight;
  private receptionAccentLight: THREE.PointLight;
  private gateAccentLight: THREE.PointLight;

  private raycaster = new THREE.Raycaster();
  private pointer = new THREE.Vector2();
  private hitboxes: THREE.Mesh[] = [];
  private charactersBundle: BuiltCharactersBundle;
  private lifeSim: OfficeLifeSimulation;
  private ownerInst: CharacterInstance | null = null;
  private pointerDownPos = { x: 0, y: 0 };

  private navMode: NavigationMode = 'orbit';
  private walkYaw = 0;
  private walkPitch = -0.05;
  private walkDragging = false;
  private lastDragPos = { x: 0, y: 0 };
  private keysPressed: Record<string, boolean> = {};

  // Owner (Siddik) Joystick, Auto-Sit & Third-Person Follow State
  private joystickVec = { x: 0, y: 0 };
  private ownerVelX = 0;
  private ownerVelZ = 0;
  private ownerWalkCycle = 0;
  private ownerIdleTime = 0;
  private followOwner = false;
  private ownerSeatedSeat: OfficeSeat | null = null;
  private ownerAutoSit = true;
  private ownerStopTimer = 0;
  private ownerStandCooldown = 0;
  private ownerLastLeftSeatId: string | null = null;
  private nearbySeat: OfficeSeat | null = null;
  private lastNearbyId: string | null = null;
  private lastOwnerZone: ZoneId = 'director';

  private flightActive = false;
  private lastTime = performance.now();
  private frameId = 0;
  private renderBusy = false;
  private renderDirty = false;
  private disposed = false;
  private uiPushAccum = 0;

  constructor(container: HTMLElement, callbacks: SceneCallbacks = {}) {
    this.container = container;
    this.callbacks = callbacks;
    this.isSoftwareGl = detectSoftwareGl();

    // 1. Renderer setup
    this.renderer = new THREE.WebGLRenderer({
      antialias: !this.isSoftwareGl,
      powerPreference: 'high-performance',
    });
    this.renderer.outputColorSpace = THREE.SRGBColorSpace;
    this.renderer.toneMapping = THREE.ACESFilmicToneMapping;
    this.renderer.toneMappingExposure = 1.08;
    this.renderer.setPixelRatio(
      this.isSoftwareGl ? 1 : Math.min(window.devicePixelRatio, 2),
    );
    this.renderer.shadowMap.enabled = !this.isSoftwareGl;
    this.renderer.shadowMap.type = THREE.PCFSoftShadowMap;

    const width = container.clientWidth || window.innerWidth;
    const height = container.clientHeight || window.innerHeight;
    this.renderer.setSize(width, height);
    this.renderer.domElement.style.display = 'block';
    this.renderer.domElement.style.width = '100%';
    this.renderer.domElement.style.height = '100%';
    container.appendChild(this.renderer.domElement);

    // 2. Scene & Studio Environment Reflection
    this.scene = new THREE.Scene();
    this.scene.background = new THREE.Color(0xdde6f0);
    this.scene.fog = new THREE.FogExp2(0xdde6f0, 0.0085);

    const pmrem = new THREE.PMREMGenerator(this.renderer);
    this.pmremEnv = pmrem.fromScene(new RoomEnvironment(), 0.04).texture;
    this.scene.environment = this.pmremEnv;
    pmrem.dispose();

    // 3. Camera & Controls
    this.camera = new THREE.PerspectiveCamera(46, width / height, 0.15, 220);
    const initialZone = OFFICE_ZONES[0];
    this.camera.position.set(...initialZone.cameraPos);

    this.controls = new OrbitControls(this.camera, this.renderer.domElement);
    this.controls.target.set(...initialZone.cameraTarget);
    this.controls.enableDamping = !this.isSoftwareGl;
    this.controls.dampingFactor = 0.07;
    this.controls.maxPolarAngle = Math.PI / 2 - 0.03;
    this.controls.minDistance = 2.2;
    this.controls.maxDistance = 58;
    this.controls.update();

    this.controls.addEventListener('start', () => {
      this.flightActive = false;
      this.callbacks.onDismissContextMenu?.();
    });
    this.controls.addEventListener('change', () => {
      this.requestRender();
    });

    // 4. Lighting Rig (<= 3 shadow casters: strictly 1 key directional shadow caster)
    this.hemiLight = new THREE.HemisphereLight(0xdbeafe, 0x7c6f64, 0.72);
    this.scene.add(this.hemiLight);

    this.keyLight = new THREE.DirectionalLight(0xfff4e0, 1.85);
    this.keyLight.position.set(18, 26, 20);
    this.keyLight.castShadow = !this.isSoftwareGl;
    this.keyLight.shadow.mapSize.set(2048, 2048);
    this.keyLight.shadow.camera.near = 2;
    this.keyLight.shadow.camera.far = 95;
    const d = 34;
    this.keyLight.shadow.camera.left = -d;
    this.keyLight.shadow.camera.right = d;
    this.keyLight.shadow.camera.top = d;
    this.keyLight.shadow.camera.bottom = -d;
    this.keyLight.shadow.bias = -0.0005;
    this.keyLight.shadow.normalBias = 0.02;
    this.scene.add(this.keyLight);

    this.receptionAccentLight = new THREE.PointLight(0xffb74d, 2.2, 10, 1.6);
    this.receptionAccentLight.position.set(0, 2.85, 1.55);
    this.scene.add(this.receptionAccentLight);

    this.gateAccentLight = new THREE.PointLight(0xffca7a, 2.4, 12, 1.5);
    this.gateAccentLight.position.set(0, 3.65, 13.95);
    this.scene.add(this.gateAccentLight);

    // 5. Build Materials, Architecture & Living Characters
    const maxAniso = this.renderer.capabilities.getMaxAnisotropy();
    this.mats = createOfficeMaterials(maxAniso, this.isSoftwareGl);

    this.scene.add(buildOfficeArchitecture(this.mats));
    this.scene.add(buildReceptionArea(this.mats));
    this.scene.add(buildOfficeRooms(this.mats));

    this.charactersBundle = buildAgencyCharacters(this.mats);
    this.scene.add(this.charactersBundle.root);
    this.ownerInst =
      this.charactersBundle.instances.find((c) => c.profile.id === 'owner') ||
      null;

    this.lifeSim = new OfficeLifeSimulation(
      this.charactersBundle.instances,
      () => {
        this.emitLiveSnapshot();
      },
      () => this.ownerSeatedSeat?.id ?? null,
    );

    this.buildInteractiveHitboxes();

    if (!this.isSoftwareGl) {
      this.renderer.compile(this.scene, this.camera);
    }

    this.bindEvents();
    this.emitLiveSnapshot();
    this.requestRender();
  }

  private buildInteractiveHitboxes() {
    const zones: {
      id: ZoneId;
      pos: [number, number, number];
      size: [number, number, number];
    }[] = [
      { id: 'gate', pos: [0, 2.5, 12.6], size: [8.8, 4.4, 2.6] },
      { id: 'reception', pos: [0, 1.6, 2.1], size: [5.4, 3.2, 3.4] },
      { id: 'meeting', pos: [-9.5, 1.5, 3.5], size: [7.6, 3.0, 5.6] },
      { id: 'coffeeshop', pos: [9.5, 1.5, 3.5], size: [7.6, 3.0, 5.6] },
      { id: 'mushola', pos: [16.5, 1.5, 3.5], size: [5.6, 3.0, 5.6] },
      { id: 'studio', pos: [-12.5, 1.5, -6.5], size: [13.2, 3.0, 13.0] },
      { id: 'podcast', pos: [-2.5, 1.5, -11.5], size: [5.6, 3.0, 3.6] },
      { id: 'lounge', pos: [3.5, 1.5, -11.5], size: [5.6, 3.0, 3.6] },
      { id: 'lounge', pos: [16.5, 1.5, -6.5], size: [5.6, 3.0, 13.0] },
      { id: 'director', pos: [10.0, 1.5, -6.5], size: [6.6, 3.0, 13.0] },
      { id: 'workspace', pos: [0.5, 1.3, -4.5], size: [11.0, 2.6, 9.0] },
    ];

    const invisibleMat = new THREE.MeshBasicMaterial({ visible: false });
    this.raycaster.layers.set(1);

    zones.forEach((z) => {
      const mesh = new THREE.Mesh(
        new THREE.BoxGeometry(...z.size),
        invisibleMat,
      );
      mesh.position.set(...z.pos);
      mesh.layers.set(1);
      mesh.userData.zoneId = z.id;
      this.scene.add(mesh);
      this.hitboxes.push(mesh);
    });
  }

  private bindEvents() {
    window.addEventListener('resize', this.handleResize);
    window.addEventListener('keydown', this.handleKeyDown);
    window.addEventListener('keyup', this.handleKeyUp);

    const canvas = this.renderer.domElement;
    canvas.addEventListener('pointerdown', this.handlePointerDown);
    canvas.addEventListener('pointermove', this.handlePointerMove);
    canvas.addEventListener('pointerup', this.handlePointerUp);
    canvas.addEventListener('contextmenu', this.handleContextMenu);
    canvas.addEventListener('webglcontextlost', this.handleContextLost);
    canvas.addEventListener('webglcontextrestored', this.handleContextRestored);
  }

  private handleContextLost = (e: Event) => {
    e.preventDefault();
    this.callbacks.onWebglContextLost?.(true);
  };

  private handleContextRestored = () => {
    this.callbacks.onWebglContextLost?.(false);
    this.requestRender();
  };

  private handleResize = () => {
    if (this.disposed) return;
    const width = this.container.clientWidth || window.innerWidth;
    const height = this.container.clientHeight || window.innerHeight;
    this.camera.aspect = width / height;
    this.camera.updateProjectionMatrix();
    this.renderer.setSize(width, height);
    this.requestRender();
  };

  private handleKeyDown = (e: KeyboardEvent) => {
    if (
      ['INPUT', 'TEXTAREA'].includes(
        (document.activeElement?.tagName || '').toUpperCase(),
      )
    ) {
      return;
    }
    const wasEmpty = Object.values(this.keysPressed).every((v) => !v);
    this.keysPressed[e.code] = true;
    if (this.navMode === 'walk' && wasEmpty) {
      this.lastTime = performance.now();
      this.requestRender();
    }
  };

  private handleKeyUp = (e: KeyboardEvent) => {
    this.keysPressed[e.code] = false;
  };

  private handlePointerDown = (e: PointerEvent) => {
    this.pointerDownPos = { x: e.clientX, y: e.clientY };
    if (this.navMode === 'walk') {
      this.walkDragging = true;
      this.lastDragPos = { x: e.clientX, y: e.clientY };
    }
  };

  private handlePointerMove = (e: PointerEvent) => {
    if (this.navMode === 'walk' && this.walkDragging) {
      const dx = e.clientX - this.lastDragPos.x;
      const dy = e.clientY - this.lastDragPos.y;
      this.lastDragPos = { x: e.clientX, y: e.clientY };

      this.walkYaw -= dx * 0.0045;
      this.walkPitch = THREE.MathUtils.clamp(
        this.walkPitch - dy * 0.0035,
        -0.55,
        0.55,
      );
      this.applyWalkCameraOrientation();
      this.requestRender();
    }
  };

  private handlePointerUp = (e: PointerEvent) => {
    this.walkDragging = false;
    if (e.button !== 0) return;

    const dist = Math.hypot(
      e.clientX - this.pointerDownPos.x,
      e.clientY - this.pointerDownPos.y,
    );
    if (dist < 6 && this.navMode === 'orbit') {
      this.callbacks.onDismissContextMenu?.();
      const rect = this.renderer.domElement.getBoundingClientRect();
      this.pointer.x = ((e.clientX - rect.left) / rect.width) * 2 - 1;
      this.pointer.y = -((e.clientY - rect.top) / rect.height) * 2 + 1;

      this.raycaster.setFromCamera(this.pointer, this.camera);
      // 1. Check 3D Characters first
      const charHits = this.raycaster.intersectObjects(
        this.charactersBundle.hitboxes,
        false,
      );
      if (charHits.length > 0) {
        const charId = charHits[0].object.userData.characterId as
          | string
          | undefined;
        if (charId) {
          this.focusCharacter(charId);
          this.callbacks.onCharacterSelected?.(charId);
          return;
        }
      }

      // 2. Otherwise check Office Zone hitboxes
      const hits = this.raycaster.intersectObjects(this.hitboxes, false);
      if (hits.length > 0) {
        const zoneId = hits[0].object.userData.zoneId as ZoneId | undefined;
        if (zoneId) {
          this.highlightCharacterRing(null);
          this.focusZone(zoneId);
          this.callbacks.onZoneSelected?.(zoneId);
        }
      }
    }
  };

  private handleContextMenu = (e: MouseEvent) => {
    e.preventDefault();
    if (this.navMode !== 'orbit') return;

    const dist = Math.hypot(
      e.clientX - this.pointerDownPos.x,
      e.clientY - this.pointerDownPos.y,
    );
    if (dist > 8) return;

    const rect = this.renderer.domElement.getBoundingClientRect();
    this.pointer.x = ((e.clientX - rect.left) / rect.width) * 2 - 1;
    this.pointer.y = -((e.clientY - rect.top) / rect.height) * 2 + 1;

    this.raycaster.setFromCamera(this.pointer, this.camera);
    const charHits = this.raycaster.intersectObjects(
      this.charactersBundle.hitboxes,
      false,
    );
    if (charHits.length > 0) {
      const charId = charHits[0].object.userData.characterId as
        | string
        | undefined;
      if (charId && charId !== 'owner') {
        this.highlightCharacterRing(charId);
        this.requestRender();
        this.callbacks.onCharacterContextMenu?.(charId, e.clientX, e.clientY);
        return;
      }
    }

    this.callbacks.onDismissContextMenu?.();
  };

  private applyWalkCameraOrientation() {
    const lookX =
      this.camera.position.x - Math.sin(this.walkYaw) * Math.cos(this.walkPitch);
    const lookY = this.camera.position.y + Math.sin(this.walkPitch);
    const lookZ =
      this.camera.position.z - Math.cos(this.walkYaw) * Math.cos(this.walkPitch);
    this.camera.lookAt(lookX, lookY, lookZ);
  }

  public setOwnerJoystickVector(vx: number, vy: number) {
    this.joystickVec.x = THREE.MathUtils.clamp(vx, -1, 1);
    this.joystickVec.y = THREE.MathUtils.clamp(vy, -1, 1);
    if (Math.hypot(vx, vy) > 0.05) {
      this.flightActive = false;
      if (this.navMode === 'walk') {
        this.setNavigationMode('orbit', this.lastOwnerZone);
      }
      if (!this.followOwner && this.ownerInst) {
        // Bring camera gently to third-person view of Siddik when starting joystick walk
        this.followOwner = true;
        const ox = this.ownerInst.group.position.x;
        const oz = this.ownerInst.group.position.z;
        const distToOwner = this.camera.position.distanceTo(
          this.ownerInst.group.position,
        );
        if (distToOwner > 14) {
          _targetPos.set(ox + 2.2, 4.4, oz + 5.2);
          _targetLook.set(ox, 1.15, oz);
          this.flightActive = true;
        }
      }
      this.requestRender();
    }
  }

  public setFollowOwner(follow: boolean) {
    this.followOwner = follow;
    if (follow && this.ownerInst) {
      if (this.navMode === 'walk') {
        this.setNavigationMode('orbit', this.lastOwnerZone);
      }
      const ox = this.ownerInst.group.position.x;
      const oz = this.ownerInst.group.position.z;
      _targetPos.set(ox + 2.2, 4.2, oz + 5.2);
      _targetLook.set(ox, 1.15, oz);
      this.flightActive = true;
      this.requestRender();
    }
  }

  public setOwnerAutoSit(enabled: boolean) {
    this.ownerAutoSit = enabled;
    this.emitLiveSnapshot();
    this.requestRender();
  }

  public toggleOwnerSit() {
    if (!this.ownerInst) return;
    if (this.ownerSeatedSeat) {
      this.standOwnerUp(true);
    } else {
      const occupied = this.lifeSim.getOccupiedSeatIds();
      const seat =
        this.nearbySeat ||
        findNearestAvailableSeat(
          this.ownerInst.group.position.x,
          this.ownerInst.group.position.z,
          occupied,
          1.35,
        );
      if (seat) {
        this.sitOwnerOnSeat(seat);
      }
    }
    this.emitLiveSnapshot();
    this.requestRender();
  }

  private sitOwnerOnSeat(seat: OfficeSeat) {
    if (!this.ownerInst) return;
    this.ownerSeatedSeat = seat;
    this.ownerVelX = 0;
    this.ownerVelZ = 0;
    this.ownerStopTimer = 0;
    this.ownerLastLeftSeatId = null;
    this.ownerStandCooldown = 0;
    this.nearbySeat = null;
    this.lastOwnerZone = seat.zoneId;
  }

  private standOwnerUp(manualCooldown = true) {
    if (!this.ownerInst || !this.ownerSeatedSeat) return;
    const prevSeat = this.ownerSeatedSeat;
    const [sx, sz] = resolveCharacterObstacles(
      prevSeat.approach[0],
      prevSeat.approach[1],
      0.3,
    );
    this.ownerInst.group.position.set(sx, 0.02, sz);
    this.ownerSeatedSeat = null;
    this.ownerStopTimer = 0;
    if (manualCooldown) {
      this.ownerLastLeftSeatId = prevSeat.id;
      this.ownerStandCooldown = 4.0;
    }
  }

  public dispatchEmployeeAction(
    characterId: string,
    action: DispatchableAction,
    spokenBubble?: string,
  ) {
    this.lifeSim.dispatchAction(characterId, action, spokenBubble);
    this.requestRender();
  }

  public executeQuickAction(characterId: string, action: QuickActionType) {
    const result = this.lifeSim.triggerQuickAction(characterId, action);
    this.requestRender();
    return result;
  }

  public setNavigationMode(mode: NavigationMode, currentZoneId: ZoneId) {
    this.navMode = mode;
    if (mode === 'walk') {
      this.flightActive = false;
      this.followOwner = false;
      this.controls.enabled = false;
      const zone =
        OFFICE_ZONES.find((z) => z.id === currentZoneId) || OFFICE_ZONES[1];
      const spawn = zone.walkSpawn || [0, 1.65, 16.5];
      this.camera.position.set(spawn[0], spawn[1], spawn[2]);
      this.walkYaw = zone.walkYaw ?? 0;
      this.walkPitch = -0.02;
      this.applyWalkCameraOrientation();
    } else {
      this.controls.enabled = true;
      this.camera.getWorldDirection(_forward);
      this.controls.target
        .copy(this.camera.position)
        .addScaledVector(_forward, 5);
      this.controls.target.y = Math.max(0.8, this.controls.target.y);
      this.controls.update();
    }
    this.requestRender();
  }

  private highlightCharacterRing(selectedId: string | null) {
    this.charactersBundle.instances.forEach((inst) => {
      const mat = inst.ring.material as THREE.MeshBasicMaterial;
      if (inst.profile.id === selectedId) {
        mat.opacity = 0.95;
      } else if (inst.profile.id === 'owner') {
        mat.opacity = 0.65;
      } else {
        mat.opacity = 0.0;
      }
    });
  }

  public focusCharacter(characterId: string) {
    const inst = this.charactersBundle.instances.find(
      (c) => c.profile.id === characterId,
    );
    const profile = AGENCY_CHARACTERS.find((c) => c.id === characterId);
    if (!profile || !inst) return;
    this.highlightCharacterRing(characterId);
    this.followOwner = characterId === 'owner';

    const curPos = inst.group.position;

    if (this.navMode === 'walk') {
      this.camera.lookAt(
        curPos.x,
        profile.pose === 'seated' ? 1.15 : 1.45,
        curPos.z,
      );
      this.requestRender();
      return;
    }

    // Offset portrait camera relative to character's current live position
    const dx = curPos.x - profile.position[0];
    const dz = curPos.z - profile.position[2];
    _targetPos.set(
      profile.cameraPos[0] + dx,
      profile.cameraPos[1],
      profile.cameraPos[2] + dz,
    );
    _targetLook.set(curPos.x, 1.25, curPos.z);
    this.flightActive = true;
    this.lastTime = performance.now();
    this.requestRender();
  }

  public focusZone(zoneId: ZoneId) {
    const zone = OFFICE_ZONES.find((z) => z.id === zoneId);
    if (!zone) return;
    this.highlightCharacterRing(null);
    this.followOwner = false;

    if (this.navMode === 'walk') {
      const spawn = zone.walkSpawn || [0, 1.65, 16.5];
      this.camera.position.set(spawn[0], spawn[1], spawn[2]);
      this.walkYaw = zone.walkYaw ?? 0;
      this.walkPitch = -0.02;
      this.applyWalkCameraOrientation();
      this.requestRender();
      return;
    }

    _targetPos.set(...zone.cameraPos);
    _targetLook.set(...zone.cameraTarget);
    this.flightActive = true;
    this.lastTime = performance.now();
    this.requestRender();
  }

  public setLightingMood(mood: LightingMood) {
    if (mood === 'day') {
      this.scene.background = new THREE.Color(0xdbe5f0);
      this.scene.fog = new THREE.FogExp2(0xdbe5f0, 0.0085);
      this.keyLight.color.setHex(0xfff5e4);
      this.keyLight.intensity = 1.9;
      this.keyLight.position.set(18, 26, 20);
      this.hemiLight.color.setHex(0xdbeafe);
      this.hemiLight.groundColor.setHex(0x7c6f64);
      this.hemiLight.intensity = 0.72;
      this.receptionAccentLight.intensity = 1.8;
      this.gateAccentLight.intensity = 1.6;
      this.mats.receptionSignMat.emissiveIntensity = 0.85;
      this.mats.gateSignMat.emissiveIntensity = 0.85;
      this.mats.ledWarmStrip.emissiveIntensity = 1.2;
      this.renderer.toneMappingExposure = 1.08;
    } else if (mood === 'sunset') {
      this.scene.background = new THREE.Color(0x2b2538);
      this.scene.fog = new THREE.FogExp2(0x2b2538, 0.011);
      this.keyLight.color.setHex(0xffa963);
      this.keyLight.intensity = 1.65;
      this.keyLight.position.set(-22, 11, 18);
      this.hemiLight.color.setHex(0xfdbba0);
      this.hemiLight.groundColor.setHex(0x26202e);
      this.hemiLight.intensity = 0.52;
      this.receptionAccentLight.intensity = 3.2;
      this.gateAccentLight.intensity = 3.4;
      this.mats.receptionSignMat.emissiveIntensity = 1.25;
      this.mats.gateSignMat.emissiveIntensity = 1.3;
      this.mats.ledWarmStrip.emissiveIntensity = 1.8;
      this.renderer.toneMappingExposure = 1.05;
    } else {
      this.scene.background = new THREE.Color(0x0b111c);
      this.scene.fog = new THREE.FogExp2(0x0b111c, 0.013);
      this.keyLight.color.setHex(0x93c5fd);
      this.keyLight.intensity = 0.68;
      this.keyLight.position.set(12, 24, 16);
      this.hemiLight.color.setHex(0x3b4d6b);
      this.hemiLight.groundColor.setHex(0x111827);
      this.hemiLight.intensity = 0.48;
      this.receptionAccentLight.intensity = 4.6;
      this.gateAccentLight.intensity = 5.0;
      this.mats.receptionSignMat.emissiveIntensity = 1.65;
      this.mats.gateSignMat.emissiveIntensity = 1.75;
      this.mats.ledWarmStrip.emissiveIntensity = 2.4;
      this.renderer.toneMappingExposure = 1.12;
    }
    this.requestRender();
  }

  private resolveZoneForCoords(x: number, z: number): ZoneId {
    if (z > 6.5) return 'gate';
    if (z >= 0.4) {
      if (x < -5.5) return 'meeting';
      if (x <= 5.5) return 'reception';
      if (x <= 13.5) return 'coffeeshop';
      return 'mushola';
    }
    if (x < -5.5) return 'studio';
    if (z < -9.5) {
      if (x < 0.5) return 'podcast';
      if (x <= 6.5) return 'lounge';
    }
    if (x > 13.5) return 'lounge';
    if (x > 6.5) return 'director';
    return 'workspace';
  }

  private emitLiveSnapshot() {
    if (!this.lifeSim || !this.callbacks.onLiveUpdate) return;
    const width = this.container.clientWidth || window.innerWidth;
    const height = this.container.clientHeight || window.innerHeight;

    let nearbyEmployeeId: string | null = null;
    if (this.ownerInst) {
      const ox = this.ownerInst.group.position.x;
      const oz = this.ownerInst.group.position.z;
      let bestDist = 2.85;
      this.charactersBundle.instances.forEach((inst) => {
        if (inst.profile.id === 'owner') return;
        const d = Math.hypot(
          inst.group.position.x - ox,
          inst.group.position.z - oz,
        );
        if (d < bestDist) {
          bestDist = d;
          nearbyEmployeeId = inst.profile.id;
        }
      });
      this.lastOwnerZone = this.resolveZoneForCoords(ox, oz);
    }

    this.lastNearbyId = nearbyEmployeeId;
    const statuses = this.lifeSim.getStatusSnapshots();
    statuses['owner'] = {
      characterId: 'owner',
      kind: this.ownerSeatedSeat
        ? this.ownerSeatedSeat.activity === 'coffee'
          ? 'coffee'
          : this.ownerSeatedSeat.activity === 'meeting'
            ? 'chatting'
            : 'working'
        : 'working',
      statusText: this.ownerSeatedSeat
        ? this.ownerSeatedSeat.activityLabel
        : 'Berkeliling memantau kantor',
    };

    this.callbacks.onLiveUpdate({
      bubbles: this.lifeSim.getActiveSpeechBubbles(this.camera, width, height),
      statuses,
      feed: this.lifeSim.getFeed(),
      nearbyEmployeeId,
      ownerZoneId: this.lastOwnerZone,
      ownerSeatedLabel: this.ownerSeatedSeat?.label ?? null,
      ownerSeatedActivityLabel: this.ownerSeatedSeat?.activityLabel ?? null,
      nearbySeatLabel: this.ownerSeatedSeat ? null : this.nearbySeat?.label ?? null,
      ownerAutoSit: this.ownerAutoSit,
    });
  }

  private afterDraw(cb: () => void) {
    const gl = this.renderer.getContext() as WebGL2RenderingContext;
    const sync = gl.fenceSync?.(gl.SYNC_GPU_COMMANDS_COMPLETE, 0);
    if (!sync) {
      this.frameId = window.setTimeout(cb, 80);
      return;
    }
    gl.flush();
    const poll = () => {
      if (this.disposed) {
        gl.deleteSync(sync);
        return;
      }
      const state = gl.getSyncParameter(sync, gl.SYNC_STATUS);
      if (state === gl.UNSIGNALED) {
        this.frameId = window.setTimeout(poll, 5);
      } else {
        gl.deleteSync(sync);
        this.frameId = window.setTimeout(cb, 80);
      }
    };
    this.frameId = window.setTimeout(poll, 5);
  }

  private stepSimulation(dt: number): boolean {
    let needsMoreFrames = true; // Living office animates AI employees continuously

    // 1. Update autonomous AI employees
    this.lifeSim.step(dt);

    // 2. Update Owner (Siddik) via Joystick with smooth inertia, auto-sit & full collision
    if (this.ownerInst) {
      this.ownerIdleTime += dt;
      if (this.ownerStandCooldown > 0) {
        this.ownerStandCooldown -= dt;
        if (this.ownerStandCooldown <= 0) {
          this.ownerLastLeftSeatId = null;
        }
      }

      const jx = this.joystickVec.x;
      const jy = this.joystickVec.y;
      const joyMag = Math.hypot(jx, jy);

      // Stand up automatically the moment Siddik pushes the joystick
      if (this.ownerSeatedSeat && joyMag > 0.08) {
        this.standOwnerUp(true);
      }

      if (this.ownerSeatedSeat) {
        const seat = this.ownerSeatedSeat;
        const prevX = this.ownerInst.group.position.x;
        const prevZ = this.ownerInst.group.position.z;
        const nx = THREE.MathUtils.damp(prevX, seat.position[0], 11, dt);
        const nz = THREE.MathUtils.damp(prevZ, seat.position[1], 11, dt);
        this.ownerInst.group.position.set(nx, 0.02, nz);

        let diff = seat.rotationY - this.ownerInst.group.rotation.y;
        while (diff > Math.PI) diff -= Math.PI * 2;
        while (diff < -Math.PI) diff += Math.PI * 2;
        this.ownerInst.group.rotation.y += diff * Math.min(1, dt * 9.5);

        if (this.followOwner && this.navMode === 'orbit' && !this.flightActive) {
          this.camera.position.x += nx - prevX;
          this.camera.position.z += nz - prevZ;
          this.controls.target.x += nx - prevX;
          this.controls.target.z += nz - prevZ;
        }

        this.ownerInst.applyPose({
          seated: true,
          seatedActivity: seat.activity,
          seatOffsetY: seat.seatOffsetY,
          walkPhase: 0,
          walkSpeedWeight: 0,
          carryingDoc: false,
          idleTime: this.ownerIdleTime,
          dt,
        });
      } else {
        let targetVelX = 0;
        let targetVelZ = 0;
        if (joyMag > 0.05) {
          this.camera.getWorldDirection(_camForwardXZ);
          _camForwardXZ.y = 0;
          if (_camForwardXZ.lengthSq() < 1e-4) {
            _camForwardXZ.set(0, 0, -1);
          } else {
            _camForwardXZ.normalize();
          }
          _camRightXZ.crossVectors(_camForwardXZ, _up).normalize();

          const moveSpeed = 3.0 * Math.min(1, joyMag);
          targetVelX = (_camRightXZ.x * jx + _camForwardXZ.x * jy) * moveSpeed;
          targetVelZ = (_camRightXZ.z * jx + _camForwardXZ.z * jy) * moveSpeed;
        }

        this.ownerVelX = THREE.MathUtils.damp(this.ownerVelX, targetVelX, 9.5, dt);
        this.ownerVelZ = THREE.MathUtils.damp(this.ownerVelZ, targetVelZ, 9.5, dt);

        const speedMag = Math.hypot(this.ownerVelX, this.ownerVelZ);
        if (speedMag > 0.03) {
          this.ownerStopTimer = 0;
          const prevX = this.ownerInst.group.position.x;
          const prevZ = this.ownerInst.group.position.z;
          let nextX = prevX + this.ownerVelX * dt;
          let nextZ = prevZ + this.ownerVelZ * dt;

          // Soft personal-space separation around AI employees
          this.charactersBundle.instances.forEach((inst) => {
            if (inst.profile.id === 'owner') return;
            const odx = nextX - inst.group.position.x;
            const odz = nextZ - inst.group.position.z;
            const od = Math.hypot(odx, odz);
            if (od > 0.001 && od < 0.72) {
              const push = (0.72 - od) * 0.45;
              nextX += (odx / od) * push;
              nextZ += (odz / od) * push;
            }
          });

          const [clampedX, clampedZ] = resolveCharacterObstacles(
            nextX,
            nextZ,
            0.3,
          );

          const actualDX = clampedX - prevX;
          const actualDZ = clampedZ - prevZ;
          this.ownerInst.group.position.set(clampedX, 0.02, clampedZ);

          if (Math.hypot(actualDX, actualDZ) > 0.0005) {
            const desiredYaw = Math.atan2(actualDX, actualDZ);
            let diff = desiredYaw - this.ownerInst.group.rotation.y;
            while (diff > Math.PI) diff -= Math.PI * 2;
            while (diff < -Math.PI) diff += Math.PI * 2;
            this.ownerInst.group.rotation.y += diff * Math.min(1, dt * 8.5);
          }

          if (this.followOwner && this.navMode === 'orbit' && !this.flightActive) {
            this.camera.position.x += actualDX;
            this.camera.position.z += actualDZ;
            this.controls.target.x += actualDX;
            this.controls.target.z += actualDZ;
          }

          const strideWeight = THREE.MathUtils.clamp(speedMag / 3.0, 0, 1);
          this.ownerWalkCycle += dt * (4.4 * speedMag);
          this.ownerInst.applyPose({
            seated: false,
            walkPhase: this.ownerWalkCycle,
            walkSpeedWeight: strideWeight,
            carryingDoc: false,
            idleTime: this.ownerIdleTime,
            dt,
          });
        } else {
          this.ownerInst.applyPose({
            seated: false,
            walkPhase: this.ownerWalkCycle,
            walkSpeedWeight: 0,
            carryingDoc: false,
            idleTime: this.ownerIdleTime,
            dt,
          });
        }

        // Check nearby seat & automatically sit down when Siddik stops next to a free chair
        const occupied = this.lifeSim.getOccupiedSeatIds();
        const ox = this.ownerInst.group.position.x;
        const oz = this.ownerInst.group.position.z;
        this.nearbySeat = findNearestAvailableSeat(ox, oz, occupied, 1.15);

        if (this.ownerLastLeftSeatId) {
          const leftSeat = this.nearbySeat;
          if (!leftSeat || leftSeat.id !== this.ownerLastLeftSeatId) {
            // Cleared once Siddik walks away from the chair he just exited
            this.ownerLastLeftSeatId = null;
            this.ownerStandCooldown = 0;
          }
        }

        if (joyMag <= 0.05 && speedMag < 0.09) {
          this.ownerStopTimer += dt;
          if (
            this.ownerAutoSit &&
            this.ownerStopTimer >= 0.45 &&
            this.nearbySeat &&
            !(
              this.ownerStandCooldown > 0 &&
              this.nearbySeat.id === this.ownerLastLeftSeatId
            )
          ) {
            this.sitOwnerOnSeat(this.nearbySeat);
          }
        } else {
          this.ownerStopTimer = 0;
        }
      }
    }

    // 3. Camera preset flight
    if (this.navMode === 'orbit' && this.flightActive) {
      const k = 5.5;
      this.camera.position.x = THREE.MathUtils.damp(
        this.camera.position.x,
        _targetPos.x,
        k,
        dt,
      );
      this.camera.position.y = THREE.MathUtils.damp(
        this.camera.position.y,
        _targetPos.y,
        k,
        dt,
      );
      this.camera.position.z = THREE.MathUtils.damp(
        this.camera.position.z,
        _targetPos.z,
        k,
        dt,
      );

      this.controls.target.x = THREE.MathUtils.damp(
        this.controls.target.x,
        _targetLook.x,
        k,
        dt,
      );
      this.controls.target.y = THREE.MathUtils.damp(
        this.controls.target.y,
        _targetLook.y,
        k,
        dt,
      );
      this.controls.target.z = THREE.MathUtils.damp(
        this.controls.target.z,
        _targetLook.z,
        k,
        dt,
      );

      const posDist = this.camera.position.distanceTo(_targetPos);
      const lookDist = this.controls.target.distanceTo(_targetLook);
      if (posDist < 0.04 && lookDist < 0.04) {
        this.camera.position.copy(_targetPos);
        this.controls.target.copy(_targetLook);
        this.flightActive = false;
      }
    }

    // 4. First-person WASD walk mode
    if (this.navMode === 'walk') {
      const moveF =
        (this.keysPressed['KeyW'] || this.keysPressed['ArrowUp'] ? 1 : 0) -
        (this.keysPressed['KeyS'] || this.keysPressed['ArrowDown'] ? 1 : 0);
      const moveR =
        (this.keysPressed['KeyD'] || this.keysPressed['ArrowRight'] ? 1 : 0) -
        (this.keysPressed['KeyA'] || this.keysPressed['ArrowLeft'] ? 1 : 0);

      if (moveF !== 0 || moveR !== 0) {
        const speed = 4.6 * dt;
        _forward.set(-Math.sin(this.walkYaw), 0, -Math.cos(this.walkYaw));
        _right.crossVectors(_forward, _up).normalize();

        this.camera.position.addScaledVector(_forward, moveF * speed);
        this.camera.position.addScaledVector(_right, moveR * speed);

        this.camera.position.x = THREE.MathUtils.clamp(
          this.camera.position.x,
          -18.5,
          18.5,
        );
        this.camera.position.z = THREE.MathUtils.clamp(
          this.camera.position.z,
          -12.6,
          20.5,
        );
        this.camera.position.y = 1.65;
        this.applyWalkCameraOrientation();
      }
    }

    // 5. Push live projected bubbles & proximity status to React UI (~15Hz)
    this.uiPushAccum += dt;
    if (this.uiPushAccum >= 0.066) {
      this.uiPushAccum = 0;
      this.emitLiveSnapshot();
    }

    return needsMoreFrames;
  }

  public requestRender = () => {
    if (this.disposed) return;
    if (this.renderBusy) {
      this.renderDirty = true;
      return;
    }
    this.renderBusy = true;

    this.frameId = requestAnimationFrame(() => {
      if (this.disposed) return;
      this.renderDirty = false;
      const now = performance.now();
      const dt = Math.min((now - this.lastTime) / 1000, 0.1);
      this.lastTime = now;

      const keepAnimating = this.stepSimulation(dt);
      if (this.navMode === 'orbit') {
        const dampingActive = this.controls.update();
        if (dampingActive && !this.isSoftwareGl) {
          this.renderDirty = true;
        }
      }

      this.renderer.render(this.scene, this.camera);

      const done = () => {
        this.renderBusy = false;
        if (this.disposed) return;
        if (keepAnimating || this.renderDirty) {
          this.requestRender();
        }
      };

      if (this.isSoftwareGl) {
        this.afterDraw(done);
      } else {
        done();
      }
    });
  };

  public dispose() {
    this.disposed = true;
    cancelAnimationFrame(this.frameId);
    clearTimeout(this.frameId);

    window.removeEventListener('resize', this.handleResize);
    window.removeEventListener('keydown', this.handleKeyDown);
    window.removeEventListener('keyup', this.handleKeyUp);

    const canvas = this.renderer.domElement;
    canvas.removeEventListener('pointerdown', this.handlePointerDown);
    canvas.removeEventListener('pointermove', this.handlePointerMove);
    canvas.removeEventListener('pointerup', this.handlePointerUp);
    canvas.removeEventListener('contextmenu', this.handleContextMenu);
    canvas.removeEventListener('webglcontextlost', this.handleContextLost);
    canvas.removeEventListener('webglcontextrestored', this.handleContextRestored);

    this.controls.dispose();
    this.scene.traverse((obj) => {
      if ((obj as THREE.Mesh).isMesh) {
        (obj as THREE.Mesh).geometry.dispose();
      }
    });
    this.charactersBundle.dispose();
    this.mats.dispose();
    this.pmremEnv?.dispose();
    this.renderer.dispose();
    if (canvas.parentElement === this.container) {
      this.container.removeChild(canvas);
    }
  }
}
