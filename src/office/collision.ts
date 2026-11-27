import * as THREE from 'three';

export interface ObstacleBox {
  id: string;
  minX: number;
  maxX: number;
  minZ: number;
  maxZ: number;
}

/**
 * Exact architectural walls (with doorway openings preserved) and major furniture footprints
 * across the 39m x 20m NSTD MEDIA SOLUSTION campus so neither Siddik nor AI employees clip
 * through walls, desks, counters, tables, or studio equipment.
 */
export const OFFICE_OBSTACLES: ObstacleBox[] = [
  // =========================================================
  // 1. EXTERIOR PERIMETER WALLS (Z = +6.5 has Main Glass Doors open X: -1.55..+1.55)
  // =========================================================
  { id: 'wall_front_west', minX: -19.65, maxX: -1.6, minZ: 6.32, maxZ: 6.68 },
  { id: 'wall_front_east', minX: 1.6, maxX: 19.65, minZ: 6.32, maxZ: 6.68 },

  // Main Gate Pillars & flanking low walls (Z = 12.6, gate opening X: -3.55..+3.55)
  { id: 'gate_west', minX: -19.6, maxX: -3.55, minZ: 11.9, maxZ: 13.3 },
  { id: 'gate_east', minX: 3.55, maxX: 19.6, minZ: 11.9, maxZ: 13.3 },
  { id: 'gate_totem', minX: -6.4, maxX: -5.2, minZ: 13.5, maxZ: 14.2 },

  // =========================================================
  // 2. INTERIOR PARTITION WALLS (Exact doorway gaps left open)
  // =========================================================
  // Lobby <-> Meeting Room (X = -5.5, doorway Z: 2.7..4.3)
  { id: 'part_lobby_meet_n', minX: -5.62, maxX: -5.38, minZ: 0.45, maxZ: 2.68 },
  { id: 'part_lobby_meet_s', minX: -5.62, maxX: -5.38, minZ: 4.32, maxZ: 6.45 },

  // Meeting <-> Talent Wardrobe (X = -13.5, doorway Z: 2.8..4.2)
  { id: 'part_meet_talent_n', minX: -13.62, maxX: -13.38, minZ: 0.45, maxZ: 2.78 },
  { id: 'part_meet_talent_s', minX: -13.62, maxX: -13.38, minZ: 4.22, maxZ: 6.45 },

  // Lobby <-> Coffee Shop (X = +5.5, wide archway Z: 2.1..4.9)
  { id: 'part_lobby_coffee_n', minX: 5.38, maxX: 5.62, minZ: 0.45, maxZ: 2.08 },
  { id: 'part_lobby_coffee_s', minX: 5.38, maxX: 5.62, minZ: 4.92, maxZ: 6.45 },

  // Coffee Shop <-> Mushola (X = +13.5, doorway Z: 2.75..4.25)
  { id: 'part_coffee_mushola_n', minX: 13.38, maxX: 13.62, minZ: 0.45, maxZ: 2.72 },
  { id: 'part_coffee_mushola_s', minX: 13.38, maxX: 13.62, minZ: 4.28, maxZ: 6.45 },

  // Workspace <-> Studio Shooting (X = -5.5, double doorway Z: -4.8..-2.8)
  { id: 'part_work_studio_n', minX: -5.62, maxX: -5.38, minZ: -13.5, maxZ: -4.82 },
  { id: 'part_work_studio_s', minX: -5.62, maxX: -5.38, minZ: -2.78, maxZ: 0.45 },

  // Workspace <-> Director Suite (X = +6.5, doorway Z: -2.95..-1.45)
  { id: 'part_work_dir_n', minX: 6.38, maxX: 6.62, minZ: -13.5, maxZ: -2.98 },
  { id: 'part_work_dir_s', minX: 6.38, maxX: 6.62, minZ: -1.42, maxZ: 0.45 },

  // Director Suite <-> Wellness (X = +13.5, doorway Z: -3.7..-2.3) & Training (doorway Z: -10.8..-9.2)
  { id: 'part_dir_east_s', minX: 13.38, maxX: 13.62, minZ: -2.28, maxZ: 0.45 },
  { id: 'part_dir_east_mid', minX: 13.38, maxX: 13.62, minZ: -9.18, maxZ: -3.72 },
  { id: 'part_dir_east_n', minX: 13.38, maxX: 13.62, minZ: -13.5, maxZ: -10.82 },

  // Spine walls at Z = +0.4
  { id: 'spine_west_talent_l', minX: -19.5, maxX: -17.3, minZ: 0.28, maxZ: 0.52 },
  { id: 'spine_west_talent_r', minX: -15.7, maxX: -5.45, minZ: 0.28, maxZ: 0.52 },
  { id: 'spine_east', minX: 5.45, maxX: 19.5, minZ: 0.28, maxZ: 0.52 },

  // Rear walls (Podcast / Game Lounge / Wellness-Training divider)
  { id: 'wall_pod_lounge', minX: 0.38, maxX: 0.62, minZ: -13.5, maxZ: -9.45 },
  { id: 'wall_pod_front_l', minX: -5.5, maxX: -3.22, minZ: -9.6, maxZ: -9.4 },
  { id: 'wall_pod_front_r', minX: -1.78, maxX: 0.5, minZ: -9.6, maxZ: -9.4 },
  { id: 'wall_lounge_front_l', minX: 0.5, maxX: 1.78, minZ: -9.6, maxZ: -9.4 },
  { id: 'wall_lounge_front_r', minX: 5.22, maxX: 6.5, minZ: -9.6, maxZ: -9.4 },
  { id: 'wall_wellness_training', minX: 13.5, maxX: 19.5, minZ: -6.6, maxZ: -6.4 },

  // =========================================================
  // 3. RECEPTION & LOBBY FURNITURE
  // =========================================================
  { id: 'reception_logo_wall', minX: -2.72, maxX: 2.72, minZ: 0.42, maxZ: 0.78 },
  { id: 'reception_desk', minX: -2.02, maxX: 2.02, minZ: 1.94, maxZ: 2.88 },
  { id: 'lobby_sofa', minX: -4.68, maxX: -2.42, minZ: 4.58, maxZ: 5.52 },
  { id: 'lobby_coffee_table', minX: -4.1, maxX: -2.8, minZ: 3.38, maxZ: 4.12 },
  { id: 'lobby_accent_chair', minX: -2.52, maxX: -1.68, minZ: 3.25, maxZ: 4.05 },
  { id: 'lobby_kiosk', minX: 3.52, maxX: 4.28, minZ: 4.05, maxZ: 4.75 },

  // =========================================================
  // 4. OPEN WORKSPACE CLUSTERS & COLLAB ISLAND
  // =========================================================
  { id: 'work_cluster_west', minX: -3.76, maxX: -0.44, minZ: -4.38, maxZ: -2.62 },
  { id: 'work_cluster_east', minX: 1.44, maxX: 4.76, minZ: -4.38, maxZ: -2.62 },
  { id: 'work_scrum_island', minX: -0.94, maxX: 1.94, minZ: -7.78, maxZ: -6.32 },

  // =========================================================
  // 5. MEETING ROOM (BOARDROOM)
  // =========================================================
  { id: 'meeting_table', minX: -11.45, maxX: -7.55, minZ: 2.62, maxZ: 4.18 },
  { id: 'meeting_credenza', minX: -11.05, maxX: -8.75, minZ: 0.46, maxZ: 0.96 },

  // =========================================================
  // 6. COFFEE SHOP & MUSHOLA
  // =========================================================
  { id: 'coffee_bar', minX: 6.85, maxX: 11.35, minZ: 1.15, maxZ: 2.15 },
  { id: 'coffee_bistro_w', minX: 7.55, maxX: 8.65, minZ: 4.25, maxZ: 5.25 },
  { id: 'coffee_bistro_e', minX: 10.75, maxX: 11.85, minZ: 4.25, maxZ: 5.25 },

  { id: 'mushola_wudhu', minX: 13.7, maxX: 14.58, minZ: 0.66, maxZ: 2.54 },
  { id: 'mushola_wudhu_screen', minX: 15.34, maxX: 15.46, minZ: 0.62, maxZ: 2.58 },
  { id: 'mushola_shoe_rack', minX: 13.68, maxX: 14.15, minZ: 4.55, maxZ: 5.95 },
  { id: 'mushola_cab', minX: 18.88, maxX: 19.42, minZ: 4.65, maxZ: 6.05 },

  // =========================================================
  // 7. DIRECTOR SUITE, WELLNESS & TRAINING
  // =========================================================
  { id: 'director_desk', minX: 9.12, maxX: 11.48, minZ: -6.32, maxZ: -5.28 },
  { id: 'director_return', minX: 10.64, maxX: 11.46, minZ: -7.55, maxZ: -6.15 },
  { id: 'director_bookshelf', minX: 8.45, maxX: 11.95, minZ: -13.25, maxZ: -12.65 },

  { id: 'wellness_daybed', minX: 15.28, maxX: 17.32, minZ: -5.92, maxZ: -4.88 },
  { id: 'wellness_lockers', minX: 18.72, maxX: 19.38, minZ: -5.35, maxZ: -2.45 },
  { id: 'wellness_med_cab', minX: 15.18, maxX: 16.22, minZ: -0.45, maxZ: 0.05 },

  { id: 'training_table_n', minX: 14.75, maxX: 18.25, minZ: -10.9, maxZ: -10.05 },
  { id: 'training_table_s', minX: 14.75, maxX: 18.25, minZ: -9.05, maxZ: -8.2 },

  // =========================================================
  // 8. STUDIO SHOOTING, PODCAST & LOUNGE
  // =========================================================
  { id: 'studio_dolly', minX: -15.65, maxX: -11.95, minZ: -4.75, maxZ: -3.85 },
  { id: 'studio_host_table', minX: -17.6, maxX: -16.6, minZ: -4.8, maxZ: -3.8 },
  { id: 'studio_village_cart', minX: -12.55, maxX: -11.45, minZ: -2.65, maxZ: -1.95 },
  { id: 'studio_edit_desk', minX: -9.15, maxX: -7.45, minZ: -12.8, maxZ: -11.8 },

  { id: 'podcast_table', minX: -3.48, maxX: -1.52, minZ: -12.48, maxZ: -10.52 },
  { id: 'lounge_billiard', minX: 1.62, maxX: 3.98, minZ: -12.28, maxZ: -10.92 },
  { id: 'lounge_sofa', minX: 4.18, maxX: 6.12, minZ: -11.3, maxZ: -10.35 },
];

/**
 * Push a character circle (radius ~0.28m) smoothly out of any overlapping wall/furniture AABB.
 */
export function resolveCharacterObstacles(
  x: number,
  z: number,
  radius = 0.28,
): [number, number] {
  let rx = THREE.MathUtils.clamp(x, -18.8, 18.8);
  let rz = THREE.MathUtils.clamp(z, -12.85, 15.0);

  for (let pass = 0; pass < 3; pass++) {
    for (let i = 0; i < OFFICE_OBSTACLES.length; i++) {
      const box = OFFICE_OBSTACLES[i];
      const closestX = THREE.MathUtils.clamp(rx, box.minX, box.maxX);
      const closestZ = THREE.MathUtils.clamp(rz, box.minZ, box.maxZ);
      const dx = rx - closestX;
      const dz = rz - closestZ;
      const distSq = dx * dx + dz * dz;

      if (distSq < radius * radius) {
        if (distSq > 1e-6) {
          const dist = Math.sqrt(distSq);
          const overlap = radius - dist;
          rx += (dx / dist) * overlap;
          rz += (dz / dist) * overlap;
        } else {
          // Inside box center fallback: push out along nearest edge
          const penLeft = Math.abs(rx - box.minX);
          const penRight = Math.abs(box.maxX - rx);
          const penTop = Math.abs(rz - box.minZ);
          const penBot = Math.abs(box.maxZ - rz);
          const minPen = Math.min(penLeft, penRight, penTop, penBot);
          if (minPen === penLeft) rx = box.minX - radius;
          else if (minPen === penRight) rx = box.maxX + radius;
          else if (minPen === penTop) rz = box.minZ - radius;
          else rz = box.maxZ + radius;
        }
      }
    }
  }

  return [
    THREE.MathUtils.clamp(rx, -18.8, 18.8),
    THREE.MathUtils.clamp(rz, -12.85, 15.0),
  ];
}
