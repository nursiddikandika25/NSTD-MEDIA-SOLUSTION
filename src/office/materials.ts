import * as THREE from 'three';
import {
  createCarpetTexture,
  createCoffeeMenuTexture,
  createGlassDecalTexture,
  createGreenScreenTexture,
  createMarbleTexture,
  createMusholaCarpetTexture,
  createNstdSignTextures,
  createOnAirSignTexture,
  createPlazaPaverTexture,
  createScreenTexture,
  createTerrazzoFloorTexture,
  createTimberFloorTexture,
  createTotemSignTexture,
  createWoodSlatTexture,
} from './textures';

export interface OfficeMaterialLibrary {
  concreteWall: THREE.MeshStandardMaterial;
  darkArchitecturalMetal: THREE.MeshStandardMaterial;
  brushedBrass: THREE.MeshPhysicalMaterial;
  chromeMetal: THREE.MeshStandardMaterial;
  glassPartition: THREE.MeshPhysicalMaterial;
  glassDoorDecal: THREE.MeshStandardMaterial;
  terrazzoFloor: THREE.MeshStandardMaterial;
  carpetFloor: THREE.MeshStandardMaterial;
  timberFloor: THREE.MeshStandardMaterial;
  plazaPaver: THREE.MeshStandardMaterial;
  lawnGround: THREE.MeshStandardMaterial;
  asphaltRoad: THREE.MeshStandardMaterial;
  walnutWood: THREE.MeshStandardMaterial;
  oakWood: THREE.MeshStandardMaterial;
  woodSlatWall: THREE.MeshStandardMaterial;
  marbleSurface: THREE.MeshStandardMaterial;
  charcoalFabric: THREE.MeshStandardMaterial;
  caramelLeather: THREE.MeshStandardMaterial;
  meshChairFabric: THREE.MeshStandardMaterial;
  acousticPanel: THREE.MeshStandardMaterial;
  cycloramaWhite: THREE.MeshStandardMaterial;
  foliageLight: THREE.MeshStandardMaterial;
  foliageDark: THREE.MeshStandardMaterial;
  ceramicPlanter: THREE.MeshStandardMaterial;
  ledWarmStrip: THREE.MeshStandardMaterial;
  softboxGlow: THREE.MeshStandardMaterial;
  receptionSignMat: THREE.MeshStandardMaterial;
  gateSignMat: THREE.MeshStandardMaterial;
  totemSignMat: THREE.MeshStandardMaterial;
  screenPresentationMat: THREE.MeshStandardMaterial;
  screenTimelineMat: THREE.MeshStandardMaterial;
  screenReceptionMat: THREE.MeshStandardMaterial;
  coffeeMenuMat: THREE.MeshStandardMaterial;
  musholaCarpet: THREE.MeshStandardMaterial;
  greenScreenMat: THREE.MeshStandardMaterial;
  onAirMat: THREE.MeshStandardMaterial;
  billiardFelt: THREE.MeshStandardMaterial;
  wudhuTile: THREE.MeshStandardMaterial;
  dispose: () => void;
}

export function createOfficeMaterials(
  maxAnisotropy: number,
  isSoftwareGl: boolean,
): OfficeMaterialLibrary {
  const textures: THREE.Texture[] = [];
  const materials: THREE.Material[] = [];

  const trackTex = <T extends THREE.Texture>(tex: T): T => {
    textures.push(tex);
    return tex;
  };

  const trackMat = <T extends THREE.Material>(mat: T): T => {
    materials.push(mat);
    return mat;
  };

  const receptionSignPair = createNstdSignTextures('reception', maxAnisotropy);
  trackTex(receptionSignPair.map);
  trackTex(receptionSignPair.emissiveMap);

  const gateSignPair = createNstdSignTextures('gate', maxAnisotropy);
  trackTex(gateSignPair.map);
  trackTex(gateSignPair.emissiveMap);

  const glassDecalTex = trackTex(createGlassDecalTexture(maxAnisotropy));
  const totemSignTex = trackTex(createTotemSignTexture(maxAnisotropy));
  const woodSlatTex = trackTex(createWoodSlatTexture(maxAnisotropy));
  const terrazzoTex = trackTex(createTerrazzoFloorTexture(maxAnisotropy));
  const timberTex = trackTex(createTimberFloorTexture(maxAnisotropy));
  const carpetTex = trackTex(createCarpetTexture(maxAnisotropy));
  const plazaTex = trackTex(createPlazaPaverTexture(maxAnisotropy));
  const marbleTex = trackTex(createMarbleTexture(maxAnisotropy));

  const screenPresTex = trackTex(createScreenTexture('presentation', maxAnisotropy));
  const screenTimeTex = trackTex(createScreenTexture('timeline', maxAnisotropy));
  const screenRecTex = trackTex(createScreenTexture('reception', maxAnisotropy));
  const coffeeMenuTex = trackTex(createCoffeeMenuTexture(maxAnisotropy));
  const musholaCarpetTex = trackTex(createMusholaCarpetTexture(maxAnisotropy));
  const greenScreenTex = trackTex(createGreenScreenTexture(maxAnisotropy));
  const onAirTex = trackTex(createOnAirSignTexture(maxAnisotropy));

  return {
    concreteWall: trackMat(
      new THREE.MeshStandardMaterial({
        color: 0xe8e6e1,
        roughness: 0.86,
        metalness: 0.04,
      }),
    ),
    darkArchitecturalMetal: trackMat(
      new THREE.MeshStandardMaterial({
        color: 0x1e242d,
        roughness: 0.38,
        metalness: 0.78,
      }),
    ),
    brushedBrass: trackMat(
      new THREE.MeshPhysicalMaterial({
        color: 0xd9a441,
        roughness: 0.24,
        metalness: 0.92,
        anisotropy: 0.7,
        clearcoat: 0.2,
      }),
    ),
    chromeMetal: trackMat(
      new THREE.MeshStandardMaterial({
        color: 0xd4dae2,
        roughness: 0.18,
        metalness: 0.94,
      }),
    ),
    glassPartition: trackMat(
      new THREE.MeshPhysicalMaterial({
        color: 0xdbeafe,
        roughness: 0.08,
        metalness: 0.05,
        transparent: true,
        opacity: isSoftwareGl ? 0.24 : 0.28,
        transmission: isSoftwareGl ? 0 : 0.45,
        ior: 1.5,
        clearcoat: 1.0,
        clearcoatRoughness: 0.08,
        depthWrite: false,
      }),
    ),
    glassDoorDecal: trackMat(
      new THREE.MeshStandardMaterial({
        map: glassDecalTex,
        transparent: true,
        opacity: 0.92,
        roughness: 0.3,
        metalness: 0.1,
        depthWrite: false,
        polygonOffset: true,
        polygonOffsetFactor: -1,
        polygonOffsetUnits: -1,
      }),
    ),
    terrazzoFloor: trackMat(
      new THREE.MeshStandardMaterial({
        map: terrazzoTex,
        roughness: 0.34,
        metalness: 0.05,
      }),
    ),
    carpetFloor: trackMat(
      new THREE.MeshStandardMaterial({
        map: carpetTex,
        roughness: 0.92,
        metalness: 0.02,
      }),
    ),
    timberFloor: trackMat(
      new THREE.MeshStandardMaterial({
        map: timberTex,
        roughness: 0.48,
        metalness: 0.04,
      }),
    ),
    plazaPaver: trackMat(
      new THREE.MeshStandardMaterial({
        map: plazaTex,
        roughness: 0.85,
        metalness: 0.04,
      }),
    ),
    lawnGround: trackMat(
      new THREE.MeshStandardMaterial({
        color: 0x4b6844,
        roughness: 0.94,
        metalness: 0.0,
      }),
    ),
    asphaltRoad: trackMat(
      new THREE.MeshStandardMaterial({
        color: 0x2a2f37,
        roughness: 0.88,
        metalness: 0.05,
      }),
    ),
    walnutWood: trackMat(
      new THREE.MeshStandardMaterial({
        color: 0x5d3d28,
        roughness: 0.56,
        metalness: 0.05,
      }),
    ),
    oakWood: trackMat(
      new THREE.MeshStandardMaterial({
        color: 0xc29563,
        roughness: 0.52,
        metalness: 0.04,
      }),
    ),
    woodSlatWall: trackMat(
      new THREE.MeshStandardMaterial({
        map: woodSlatTex,
        roughness: 0.68,
        metalness: 0.04,
      }),
    ),
    marbleSurface: trackMat(
      new THREE.MeshStandardMaterial({
        map: marbleTex,
        roughness: 0.22,
        metalness: 0.06,
      }),
    ),
    charcoalFabric: trackMat(
      new THREE.MeshStandardMaterial({
        color: 0x2d333d,
        roughness: 0.9,
        metalness: 0.02,
      }),
    ),
    caramelLeather: trackMat(
      new THREE.MeshStandardMaterial({
        color: 0x9c5a2d,
        roughness: 0.55,
        metalness: 0.06,
      }),
    ),
    meshChairFabric: trackMat(
      new THREE.MeshStandardMaterial({
        color: 0x1d232b,
        roughness: 0.84,
        metalness: 0.05,
      }),
    ),
    acousticPanel: trackMat(
      new THREE.MeshStandardMaterial({
        color: 0x3b4454,
        roughness: 0.94,
        metalness: 0.02,
      }),
    ),
    cycloramaWhite: trackMat(
      new THREE.MeshStandardMaterial({
        color: 0xf1f5f9,
        roughness: 0.72,
        metalness: 0.02,
      }),
    ),
    foliageLight: trackMat(
      new THREE.MeshStandardMaterial({
        color: 0x4b7f48,
        roughness: 0.78,
        metalness: 0.02,
      }),
    ),
    foliageDark: trackMat(
      new THREE.MeshStandardMaterial({
        color: 0x2e5830,
        roughness: 0.82,
        metalness: 0.02,
      }),
    ),
    ceramicPlanter: trackMat(
      new THREE.MeshStandardMaterial({
        color: 0xd6d2ca,
        roughness: 0.65,
        metalness: 0.05,
      }),
    ),
    ledWarmStrip: trackMat(
      new THREE.MeshStandardMaterial({
        color: 0xffd180,
        emissive: 0xf59e0b,
        emissiveIntensity: 1.35,
        roughness: 0.3,
        metalness: 0.1,
      }),
    ),
    softboxGlow: trackMat(
      new THREE.MeshStandardMaterial({
        color: 0xffffff,
        emissive: 0xf8fafc,
        emissiveIntensity: 1.4,
        roughness: 0.25,
      }),
    ),
    receptionSignMat: trackMat(
      new THREE.MeshStandardMaterial({
        map: receptionSignPair.map,
        emissiveMap: receptionSignPair.emissiveMap,
        emissive: new THREE.Color(0xffffff),
        emissiveIntensity: 0.85,
        roughness: 0.32,
        metalness: 0.38,
      }),
    ),
    gateSignMat: trackMat(
      new THREE.MeshStandardMaterial({
        map: gateSignPair.map,
        emissiveMap: gateSignPair.emissiveMap,
        emissive: new THREE.Color(0xffffff),
        emissiveIntensity: 0.95,
        roughness: 0.3,
        metalness: 0.42,
      }),
    ),
    totemSignMat: trackMat(
      new THREE.MeshStandardMaterial({
        map: totemSignTex,
        emissiveMap: totemSignTex,
        emissive: new THREE.Color(0xffffff),
        emissiveIntensity: 0.45,
        roughness: 0.36,
        metalness: 0.35,
      }),
    ),
    screenPresentationMat: trackMat(
      new THREE.MeshStandardMaterial({
        map: screenPresTex,
        emissiveMap: screenPresTex,
        emissive: new THREE.Color(0xffffff),
        emissiveIntensity: 0.6,
        roughness: 0.25,
        metalness: 0.1,
      }),
    ),
    screenTimelineMat: trackMat(
      new THREE.MeshStandardMaterial({
        map: screenTimeTex,
        emissiveMap: screenTimeTex,
        emissive: new THREE.Color(0xffffff),
        emissiveIntensity: 0.55,
        roughness: 0.25,
        metalness: 0.1,
      }),
    ),
    screenReceptionMat: trackMat(
      new THREE.MeshStandardMaterial({
        map: screenRecTex,
        emissiveMap: screenRecTex,
        emissive: new THREE.Color(0xffffff),
        emissiveIntensity: 0.55,
        roughness: 0.25,
        metalness: 0.1,
      }),
    ),
    coffeeMenuMat: trackMat(
      new THREE.MeshStandardMaterial({
        map: coffeeMenuTex,
        emissiveMap: coffeeMenuTex,
        emissive: new THREE.Color(0xffffff),
        emissiveIntensity: 0.38,
        roughness: 0.45,
        metalness: 0.08,
      }),
    ),
    musholaCarpet: trackMat(
      new THREE.MeshStandardMaterial({
        map: musholaCarpetTex,
        roughness: 0.94,
        metalness: 0.02,
      }),
    ),
    greenScreenMat: trackMat(
      new THREE.MeshStandardMaterial({
        map: greenScreenTex,
        roughness: 0.85,
        metalness: 0.0,
      }),
    ),
    onAirMat: trackMat(
      new THREE.MeshStandardMaterial({
        map: onAirTex,
        emissiveMap: onAirTex,
        emissive: new THREE.Color(0xffffff),
        emissiveIntensity: 0.95,
        roughness: 0.35,
      }),
    ),
    billiardFelt: trackMat(
      new THREE.MeshStandardMaterial({
        color: 0x155e75,
        roughness: 0.9,
        metalness: 0.02,
      }),
    ),
    wudhuTile: trackMat(
      new THREE.MeshStandardMaterial({
        color: 0xcbd5e1,
        roughness: 0.28,
        metalness: 0.08,
      }),
    ),
    dispose() {
      textures.forEach((t) => t.dispose());
      materials.forEach((m) => m.dispose());
    },
  };
}
