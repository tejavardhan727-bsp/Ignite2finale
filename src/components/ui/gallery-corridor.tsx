import { useEffect, useRef, useState, type ComponentProps } from "react";
import { AnimatePresence, MotionConfig, motion } from "motion/react";
import { ArrowRight, ChevronDown, RotateCcw } from "lucide-react";
import {
  BufferAttribute,
  BufferGeometry,
  CanvasTexture,
  Color,
  DoubleSide,
  LinearFilter,
  LinearSRGBColorSpace,
  Mesh,
  MeshBasicMaterial,
  PerspectiveCamera,
  PlaneGeometry,
  Scene,
  ShaderMaterial,
  SRGBColorSpace,
  Texture,
  TextureLoader,
  Vector2,
  Vector3,
  WebGLRenderer,
} from "three";
import { cn } from "../../lib/utils";
import { createPanelLabelTexture, drawPanelLabelCanvas } from "../../utils/panelTexture";

export type CorridorItem = {
  id: string;
  title: string;
  color: string;
  bgPrimary?: string;
  bgSecondary?: string;
  textColor?: string;
};

export type GalleryCorridorProps = Omit<ComponentProps<"div">, "children"> & {
  items: CorridorItem[];
  entered: boolean;
  onExploreSection: (index: number) => void;
  isExploring: boolean;
  onReplayIntro?: () => void;
  onActiveIndexChange?: (index: number) => void;
  disableKeyboard?: boolean;
};

type Side = "right" | "left";

type PanelPlacement = {
  side: Side;
  slot: number;
  tc: number;
  t0: number;
  t1: number;
  theta0: number;
  theta1: number;
  iw: number;
  ih: number;
};

type Piece = {
  index: number;
  cycle: number;
  place: PanelPlacement;
  mesh: Mesh<BufferGeometry, ShaderMaterial>;
  posAttr: BufferAttribute;
  nrmAttr: BufferAttribute;
  color: Color;
  k: number; // 0 = inlaid on curved tunnel wall, 1 = auto-presented dead-center on screen
  labelTexture: CanvasTexture;
  labelCanvas: HTMLCanvasElement;
};

type StickerSpec = {
  src: string;
  aspect: number;
  height: number;
  slotOffset: number;
  theta: number;
  radiusScale: number;
  mode: "hang" | "peek-left" | "float";
  phase: number;
};

type TunnelSticker = {
  spec: StickerSpec;
  mesh: Mesh<PlaneGeometry, MeshBasicMaterial>;
};

type PathSample = {
  center: Vector3;
  tangent: Vector3;
  right: Vector3;
  up: Vector3;
  yawRate: number;
};

// Sleek looping architectural metallic tunnel dimensions
const RADIUS = 4.65;
const CIRC_CELLS = 16;
const RING_CELL = (2 * Math.PI * RADIUS) / CIRC_CELLS; // ~1.826
const VISIBLE_RINGS = 60; // ~110 units of rolling tunnel visible ahead
const TUBE_RADIAL_SEGS = 72;

// Sculpted 3D metallic circular architectural rings wrapping around the tunnel interior
const RIB_COUNT = 34;
const RIB_SPACING = 2.6;
const RIB_ARC_SEGS = 48;

const PANEL_RADIUS = RADIUS - 0.22;
const PANEL_W = 2 * RING_CELL;
const PANEL_H = 2 * RING_CELL;
const PANEL_COLS = 18;
const PANEL_ROWS = 16;

// Generous distance from entry to Participant Details, and sweeping endless travel gaps between squares
const START = 22 * RING_CELL; // ~40.2 units away from tunnel entry
const SPACING = 22 * RING_CELL; // ~40.2 units curving gap between consecutive squares
const BACK = 6.2;
const PROXIMITY_RANGE = 9.4;
const SETTLE_WINDOW = 7.4;
const PATH_STEP = 0.25;

// Minimal 3 cute cutout stickers spaced far apart inside the 7-section endless loop
const MINIMAL_TUNNEL_STICKERS: StickerSpec[] = [
  {
    src: "/assets/cutouts/spiderman_hanging.png",
    aspect: 121 / 306,
    height: 2.3,
    slotOffset: 0.48,
    theta: Math.PI * 0.5,
    radiusScale: 0.74,
    mode: "hang",
    phase: 0.5,
  },
  {
    src: "/assets/cutouts/doom_glow.png",
    aspect: 351 / 455,
    height: 2.15,
    slotOffset: 2.52,
    theta: 0.08 * Math.PI,
    radiusScale: 0.78,
    mode: "float",
    phase: 2.1,
  },
  {
    src: "/assets/cutouts/loki_peeking.png",
    aspect: 212 / 334,
    height: 2.1,
    slotOffset: 4.5,
    theta: 0.92 * Math.PI,
    radiusScale: 0.8,
    mode: "peek-left",
    phase: 4.0,
  },
];

const RAW = LinearSRGBColorSpace;
const clamp = (v: number, a: number, b: number) => Math.min(b, Math.max(a, v));
const smooth = (x: number) => x * x * (3 - 2 * x);

// Smooth endless looping curves sweeping gracefully in all directions
function yawAt(t: number): number {
  if (t <= 0) return 0;
  const r = smooth(clamp(t / 12, 0, 1));
  return (
    r *
    (0.78 * Math.sin(t * 0.028) +
      0.46 * Math.sin(t * 0.061 + 0.45) -
      0.28 * Math.sin(t * 0.017 + 1.1))
  );
}

function pitchAt(t: number): number {
  if (t <= 0) return 0;
  const r = smooth(clamp(t / 16, 0, 1));
  return (
    r *
    (-0.22 * Math.sin(t * 0.032) +
      0.16 * Math.sin(t * 0.064 + 1.0) -
      0.1 * Math.cos(t * 0.021 + 0.4))
  );
}

function tangentAt(t: number, out = new Vector3()): Vector3 {
  const y = yawAt(t);
  const pt = pitchAt(t);
  const cp = Math.cos(pt);
  return out.set(Math.sin(y) * cp, Math.sin(pt), -Math.cos(y) * cp).normalize();
}

class EndlessTunnelPath {
  private samples: PathSample[] = [];
  private readonly worldUp = new Vector3(0, 1, 0);
  private readonly tmpTan = new Vector3();

  constructor(initialMaxT: number) {
    const tan0 = tangentAt(0);
    const right0 = new Vector3().crossVectors(tan0, this.worldUp).normalize();
    const up0 = new Vector3().crossVectors(right0, tan0).normalize();
    const yawRate0 = (yawAt(0.25) - yawAt(0)) / 0.25;
    this.samples.push({
      center: new Vector3(0, 0, 0),
      tangent: tan0,
      right: right0,
      up: up0,
      yawRate: yawRate0,
    });
    this.ensureLength(initialMaxT);
  }

  ensureLength(targetT: number): void {
    const needed = Math.ceil(Math.max(0, targetT) / PATH_STEP) + 8;
    while (this.samples.length <= needed) {
      const idx = this.samples.length;
      const tPrev = (idx - 1) * PATH_STEP;
      const tCur = idx * PATH_STEP;
      const prev = this.samples[idx - 1];
      tangentAt(tPrev + PATH_STEP * 0.5, this.tmpTan);
      const center = prev.center.clone().addScaledVector(this.tmpTan, PATH_STEP);
      const tangent = tangentAt(tCur);
      const right = new Vector3().crossVectors(tangent, this.worldUp).normalize();
      const up = new Vector3().crossVectors(right, tangent).normalize();
      const yawRate = (yawAt(tCur + 0.25) - yawAt(Math.max(0, tCur - 0.25))) / 0.5;
      this.samples.push({ center, tangent, right, up, yawRate });
    }
  }

  sampleInto(
    t: number,
    outCenter: Vector3,
    outTan: Vector3,
    outRight: Vector3,
    outUp: Vector3
  ): number {
    const clampedT = Math.max(0, t);
    this.ensureLength(clampedT + 2);
    const f = clampedT / PATH_STEP;
    const i0 = Math.floor(f);
    const i1 = Math.min(this.samples.length - 1, i0 + 1);
    const frac = f - i0;
    const a = this.samples[i0];
    const b = this.samples[i1];

    outCenter.copy(a.center).lerp(b.center, frac);
    outTan.copy(a.tangent).lerp(b.tangent, frac).normalize();
    outRight.crossVectors(outTan, this.worldUp).normalize();
    outUp.crossVectors(outRight, outTan).normalize();
    return a.yawRate + (b.yawRate - a.yawRate) * frac;
  }

  onTubeInto(
    t: number,
    theta: number,
    radius: number,
    outPos: Vector3,
    outNrm: Vector3,
    sCenter: Vector3,
    sTan: Vector3,
    sRight: Vector3,
    sUp: Vector3
  ): void {
    this.sampleInto(t, sCenter, sTan, sRight, sUp);
    const c = Math.cos(theta);
    const s = Math.sin(theta);
    outPos
      .copy(sCenter)
      .addScaledVector(sRight, c * radius)
      .addScaledVector(sUp, s * radius);
    outNrm
      .copy(sRight)
      .multiplyScalar(-c)
      .addScaledVector(sUp, -s)
      .normalize();
  }
}

function placementForSlot(slot: number): PanelPlacement {
  const side: Side = slot % 2 === 0 ? "right" : "left";
  const tc = START + slot * SPACING;
  const cellAng = (Math.PI * 2) / CIRC_CELLS;
  const halfAng = cellAng;
  const centerTheta = side === "right" ? 0 : Math.PI;
  return {
    side,
    slot,
    tc,
    t0: tc - PANEL_W * 0.5,
    t1: tc + PANEL_W * 0.5,
    theta0: centerTheta - halfAng,
    theta1: centerTheta + halfAng,
    iw: PANEL_W,
    ih: PANEL_H,
  };
}

function writePanelGeometryInPlace(
  path: EndlessTunnelPath,
  pl: PanelPlacement,
  posAttr: BufferAttribute,
  nrmAttr: BufferAttribute
): void {
  const posArr = posAttr.array as Float32Array;
  const nrmArr = nrmAttr.array as Float32Array;

  const p = new Vector3();
  const n = new Vector3();
  const sCenter = new Vector3();
  const sTan = new Vector3();
  const sRight = new Vector3();
  const sUp = new Vector3();

  let ptr = 0;
  for (let r = 0; r <= PANEL_ROWS; r++) {
    const v = r / PANEL_ROWS;
    for (let c = 0; c <= PANEL_COLS; c++) {
      const u = c / PANEL_COLS;
      const t =
        pl.side === "right"
          ? pl.t1 - u * (pl.t1 - pl.t0)
          : pl.t0 + u * (pl.t1 - pl.t0);
      const theta =
        pl.side === "right"
          ? pl.theta0 + v * (pl.theta1 - pl.theta0)
          : pl.theta1 - v * (pl.theta1 - pl.theta0);

      path.onTubeInto(t, theta, PANEL_RADIUS, p, n, sCenter, sTan, sRight, sUp);
      posArr[ptr] = p.x;
      posArr[ptr + 1] = p.y;
      posArr[ptr + 2] = p.z;
      nrmArr[ptr] = n.x;
      nrmArr[ptr + 1] = n.y;
      nrmArr[ptr + 2] = n.z;
      ptr += 3;
    }
  }
  posAttr.needsUpdate = true;
  nrmAttr.needsUpdate = true;
}

function createPanelGeometry(path: EndlessTunnelPath, pl: PanelPlacement) {
  const vertCount = (PANEL_ROWS + 1) * (PANEL_COLS + 1);
  const posArr = new Float32Array(vertCount * 3);
  const nrmArr = new Float32Array(vertCount * 3);
  const uvArr = new Float32Array(vertCount * 2);
  const idx: number[] = [];

  let uvPtr = 0;
  for (let r = 0; r <= PANEL_ROWS; r++) {
    const v = r / PANEL_ROWS;
    for (let c = 0; c <= PANEL_COLS; c++) {
      const u = c / PANEL_COLS;
      uvArr[uvPtr++] = u;
      uvArr[uvPtr++] = v;
    }
  }

  for (let r = 0; r < PANEL_ROWS; r++) {
    for (let c = 0; c < PANEL_COLS; c++) {
      const a = r * (PANEL_COLS + 1) + c;
      const b = a + PANEL_COLS + 1;
      idx.push(a, b, a + 1, a + 1, b, b + 1);
    }
  }

  const geo = new BufferGeometry();
  const posAttr = new BufferAttribute(posArr, 3);
  const nrmAttr = new BufferAttribute(nrmArr, 3);
  geo.setAttribute("position", posAttr);
  geo.setAttribute("aNormal", nrmAttr);
  geo.setAttribute("uv", new BufferAttribute(uvArr, 2));
  geo.setIndex(idx);

  writePanelGeometryInPlace(path, pl, posAttr, nrmAttr);
  return { geo, posAttr, nrmAttr };
}

// ─── LAYER 1: FULL 360° DOOMSDAY GREEN DISPLAY-LIGHT ARCHITECTURAL METALLIC TUNNEL ───
// Uses the exact 11-color Doomsday palette:
// #050606, #152416, #1D761C, #585855, #DBD8CC, #78461B, #B07D37, #71826A, #38A88E, #07C894, #41D54B
function createArchitecturalTunnelMesh() {
  const rings = VISIBLE_RINGS + 1;
  const cols = TUBE_RADIAL_SEGS + 1;
  const vertCount = rings * cols;

  const posArr = new Float32Array(vertCount * 3);
  const tArr = new Float32Array(vertCount);
  const thetaArr = new Float32Array(vertCount);
  const idx: number[] = [];

  for (let r = 0; r < rings; r++) {
    for (let s = 0; s < cols; s++) {
      const i = r * cols + s;
      thetaArr[i] = (s / TUBE_RADIAL_SEGS) * Math.PI * 2;
    }
  }

  for (let r = 0; r < VISIBLE_RINGS; r++) {
    for (let s = 0; s < TUBE_RADIAL_SEGS; s++) {
      const a = r * cols + s;
      const b = a + cols;
      idx.push(a, b, a + 1, a + 1, b, b + 1);
    }
  }

  const geo = new BufferGeometry();
  const posAttr = new BufferAttribute(posArr, 3);
  const tAttr = new BufferAttribute(tArr, 1);

  geo.setAttribute("position", posAttr);
  geo.setAttribute("aT", tAttr);
  geo.setAttribute("aTheta", new BufferAttribute(thetaArr, 1));
  geo.setIndex(idx);

  const mat = new ShaderMaterial({
    vertexShader: /* glsl */ `
      attribute float aT;
      attribute float aTheta;
      varying float vT;
      varying float vTheta;
      varying float vDepth;
      void main() {
        vT = aT;
        vTheta = aTheta;
        vec4 mv = modelViewMatrix * vec4(position, 1.0);
        vDepth = -mv.z;
        gl_Position = projectionMatrix * mv;
      }
    `,
    fragmentShader: /* glsl */ `
      uniform float uTime;
      uniform float uDim;
      uniform float uWarp;
      varying float vT;
      varying float vTheta;
      varying float vDepth;

      const float PI = 3.14159265359;
      const float TWO_PI = 6.28318530718;

      // Exact 11-color Doomsday palette
      const vec3 C_VOID   = vec3(0.020, 0.024, 0.024); // #050606
      const vec3 C_FOREST = vec3(0.082, 0.141, 0.086); // #152416
      const vec3 C_CLOAK  = vec3(0.114, 0.463, 0.110); // #1D761C
      const vec3 C_STEEL  = vec3(0.345, 0.345, 0.333); // #585855
      const vec3 C_IVORY  = vec3(0.859, 0.847, 0.800); // #DBD8CC
      const vec3 C_BRONZE = vec3(0.471, 0.275, 0.106); // #78461B
      const vec3 C_GOLD   = vec3(0.690, 0.490, 0.216); // #B07D37
      const vec3 C_SAGE   = vec3(0.443, 0.510, 0.416); // #71826A
      const vec3 C_TEAL   = vec3(0.220, 0.659, 0.557); // #38A88E
      const vec3 C_CYAN   = vec3(0.027, 0.784, 0.580); // #07C894
      const vec3 C_PLASMA = vec3(0.255, 0.835, 0.294); // #41D54B

      void main() {
        // Glossy dark Latverian steel tunnel shell (#050606 -> #152416 -> subtle #585855 sheen)
        float sheen = 0.5 + 0.5 * cos(vTheta * 2.0 - 0.6);
        vec3 col = mix(C_VOID, C_FOREST, 0.62 + sheen * 0.38);
        col += C_STEEL * pow(sheen, 4.0) * 0.08;

        // Rhythmic circular steel panel ribs & glowing recessed Doomsday cove lights ALL AROUND 360°
        float ribPhase = fract(vT * 0.384);
        float ribBody = smoothstep(0.18, 0.30, ribPhase) * (1.0 - smoothstep(0.70, 0.82, ribPhase));
        float ribBevel = exp(-pow((ribPhase - 0.24) * 18.0, 2.0)) + exp(-pow((ribPhase - 0.76) * 18.0, 2.0));
        float ringPulse = 0.78 + 0.22 * sin(vT * 0.22 - uTime * 2.1);

        // Recessed Doomsday emerald & arcane teal light coves tucked between every structural ring
        vec3 coveCol = mix(C_CLOAK, C_TEAL, 0.45 + 0.45 * sin(vTheta * 3.0 + vT * 0.08));
        col = mix(col + coveCol * 0.36 * ringPulse, C_VOID * 1.15, ribBody * 0.72);
        // Subtle metallic gold & sage bevel highlights catching light on the curved steel rings
        col += mix(C_TEAL, C_GOLD, 0.28) * ribBevel * 0.38;

        // ── 8 LONGITUDINAL SEGMENTED DOOMSDAY GREEN DISPLAY LIGHT TRACKS ALL AROUND 360° ──
        // Straight segmented display bars running symmetrically around top, bottom, left, right & diagonals!
        float trackIdx = floor((vTheta / TWO_PI) * 8.0 + 0.5);
        float trackCoord = abs(fract((vTheta / TWO_PI) * 8.0 + 0.5) - 0.5); // 0 right on each of the 8 light lines

        // Crisp dark modular fixture joints dividing each glowing green LED bar
        float segOffset = fract(trackIdx * 0.37);
        float segJoint = smoothstep(0.014, 0.032, abs(fract(vT * 0.20 + segOffset) - 0.5));

        // Alternate vivid #41D54B (Doom Plasma Green) & #07C894 (Doomsday Cyan-Emerald) tracks around the tunnel
        float alt = mod(trackIdx, 2.0);
        vec3 trackGreen = mix(C_PLASMA, C_CYAN, alt * 0.75);
        vec3 trackCoreCol = mix(trackGreen, C_IVORY, 0.36);

        // Sharp glowing display light bar core + wide atmospheric green wall bloom
        float barCore = (1.0 - smoothstep(0.022, 0.050, trackCoord)) * segJoint;
        float barMidHalo = exp(-trackCoord * 13.5) * (0.55 + 0.45 * segJoint);
        float barWideBloom = exp(-trackCoord * 5.8);

        // Traveling high-energy Doomsday pulse racing along the display light strips
        float stripWave = 0.85 + 0.25 * sin(vT * 0.26 - uTime * 2.6 + trackIdx * 0.9);

        col += C_CLOAK * barWideBloom * 0.34;
        col += trackGreen * barMidHalo * 0.72 * stripWave;
        col = mix(col, trackCoreCol * (1.28 + uWarp * 0.24) * stripWave, barCore);

        // Secondary delicate hairline bronze-gold (#B07D37) accent rails midway between green display tracks
        float railCoord = abs(fract((vTheta / TWO_PI) * 8.0) - 0.5);
        float goldRail = (1.0 - smoothstep(0.008, 0.020, railCoord)) * (1.0 - ribBody * 0.65);
        col += mix(C_BRONZE, C_GOLD, 0.72) * goldRail * 0.55;

        // ── VOLUMETRIC DOOMSDAY EMERALD-TEAL ATMOSPHERIC HAZE IN THE CURVING DISTANCE ──
        float midHaze = smoothstep(14.0, 56.0, vDepth) * (1.0 - smoothstep(66.0, 108.0, vDepth));
        vec3 doomsdayHaze = mix(C_CLOAK, C_TEAL, 0.52);
        col = mix(col, doomsdayHaze * 0.68, midHaze * 0.48);

        // Smooth far fade into obsidian void #050606 at rolling horizon
        float farFade = 1.0 - smoothstep(74.0, 108.0, vDepth);
        col *= farFade;

        // Softly dim tunnel walls when a colored section square auto-presents in the center
        col *= (1.0 - uDim * 0.65);

        gl_FragColor = vec4(col, 1.0);
      }
    `,
    side: DoubleSide,
    uniforms: {
      uTime: { value: 0 },
      uDim: { value: 0 },
      uWarp: { value: 0 },
    },
  });

  const mesh = new Mesh(geo, mat);
  mesh.frustumCulled = false;
  mesh.renderOrder = 0;

  return { mesh, posAttr, tAttr, mat };
}

function updateRollingTunnelMesh(
  path: EndlessTunnelPath,
  baseRing: number,
  tubePosAttr: BufferAttribute,
  tubeTAttr: BufferAttribute
): void {
  const tubePos = tubePosAttr.array as Float32Array;
  const tubeT = tubeTAttr.array as Float32Array;

  const rings = VISIBLE_RINGS + 1;
  const cols = TUBE_RADIAL_SEGS + 1;

  const sCenter = new Vector3();
  const sTan = new Vector3();
  const sRight = new Vector3();
  const sUp = new Vector3();

  const cosTable = new Float32Array(cols);
  const sinTable = new Float32Array(cols);
  for (let s = 0; s < cols; s++) {
    const theta = (s / TUBE_RADIAL_SEGS) * Math.PI * 2;
    cosTable[s] = Math.cos(theta);
    sinTable[s] = Math.sin(theta);
  }

  for (let r = 0; r < rings; r++) {
    const t = (baseRing + r) * RING_CELL;
    path.sampleInto(t, sCenter, sTan, sRight, sUp);

    for (let s = 0; s < cols; s++) {
      const i = r * cols + s;
      const c = cosTable[s];
      const sn = sinTable[s];
      tubePos[i * 3] = sCenter.x + (sRight.x * c + sUp.x * sn) * RADIUS;
      tubePos[i * 3 + 1] = sCenter.y + (sRight.y * c + sUp.y * sn) * RADIUS;
      tubePos[i * 3 + 2] = sCenter.z + (sRight.z * c + sUp.z * sn) * RADIUS;
      tubeT[i] = t;
    }
  }

  tubePosAttr.needsUpdate = true;
  tubeTAttr.needsUpdate = true;
}

// ─── LAYER 2: PHYSICAL 3D SCULPTED FULL-SURROUND STEEL RINGS WITH DOOMSDAY GREEN GLOWING RIMS ───
function createTunnelRibs() {
  const vertsPerRib = (RIB_ARC_SEGS + 1) * 2;
  const totalVerts = RIB_COUNT * vertsPerRib;
  const posArr = new Float32Array(totalVerts * 3);
  const edgeArr = new Float32Array(totalVerts);
  const idx: number[] = [];

  for (let r = 0; r < RIB_COUNT; r++) {
    const baseV = r * vertsPerRib;
    for (let s = 0; s <= RIB_ARC_SEGS; s++) {
      edgeArr[baseV + s * 2] = 0;
      edgeArr[baseV + s * 2 + 1] = 1;
    }
    for (let s = 0; s < RIB_ARC_SEGS; s++) {
      const a = baseV + s * 2;
      const b = a + 2;
      idx.push(a, a + 1, b, a + 1, b + 1, b);
    }
  }

  const geo = new BufferGeometry();
  const posAttr = new BufferAttribute(posArr, 3);
  geo.setAttribute("position", posAttr);
  geo.setAttribute("aEdge", new BufferAttribute(edgeArr, 1));
  geo.setIndex(idx);

  const mat = new ShaderMaterial({
    vertexShader: /* glsl */ `
      attribute float aEdge;
      varying float vEdge;
      varying float vDepth;
      void main() {
        vEdge = aEdge;
        vec4 mv = modelViewMatrix * vec4(position, 1.0);
        vDepth = -mv.z;
        gl_Position = projectionMatrix * mv;
      }
    `,
    fragmentShader: /* glsl */ `
      uniform float uDim;
      varying float vEdge;
      varying float vDepth;
      void main() {
        // Dark sculpted Latverian steel rings (#050606 / #152416) with glowing #41D54B / #07C894 inner edge!
        vec3 steelDark = vec3(0.020, 0.036, 0.026);
        vec3 rimGreen = vec3(0.18, 0.84, 0.44);
        float rim = pow(vEdge, 4.5);
        vec3 col = mix(steelDark, rimGreen, rim * 0.92);

        float farFade = 1.0 - smoothstep(56.0, 94.0, vDepth);
        float nearFade = smoothstep(0.25, 0.95, vDepth);
        col *= farFade * (1.0 - uDim * 0.65);

        gl_FragColor = vec4(col, farFade * nearFade);
      }
    `,
    side: DoubleSide,
    transparent: true,
    uniforms: {
      uDim: { value: 0 },
    },
  });

  const mesh = new Mesh(geo, mat);
  mesh.frustumCulled = false;
  mesh.renderOrder = 1;

  return { mesh, posAttr, mat };
}

function updateTunnelRibs(
  path: EndlessTunnelPath,
  baseRibIndex: number,
  posAttr: BufferAttribute
): void {
  const arr = posAttr.array as Float32Array;
  const sCenter = new Vector3();
  const sTan = new Vector3();
  const sRight = new Vector3();
  const sUp = new Vector3();

  const cosT = new Float32Array(RIB_ARC_SEGS + 1);
  const sinT = new Float32Array(RIB_ARC_SEGS + 1);
  for (let s = 0; s <= RIB_ARC_SEGS; s++) {
    const theta = (s / RIB_ARC_SEGS) * Math.PI * 2;
    cosT[s] = Math.cos(theta);
    sinT[s] = Math.sin(theta);
  }

  let ptr = 0;
  for (let r = 0; r < RIB_COUNT; r++) {
    const t = (baseRibIndex + r) * RIB_SPACING;
    path.sampleInto(t, sCenter, sTan, sRight, sUp);
    for (let s = 0; s <= RIB_ARC_SEGS; s++) {
      const c = cosT[s];
      const sn = sinT[s];
      const rx = sRight.x * c + sUp.x * sn;
      const ry = sRight.y * c + sUp.y * sn;
      const rz = sRight.z * c + sUp.z * sn;

      // Outer edge flush to tunnel cylinder
      arr[ptr++] = sCenter.x + rx * RADIUS;
      arr[ptr++] = sCenter.y + ry * RADIUS;
      arr[ptr++] = sCenter.z + rz * RADIUS;

      // Inner sculpted flange edge
      const rIn = RADIUS - 0.28;
      arr[ptr++] = sCenter.x + rx * rIn;
      arr[ptr++] = sCenter.y + ry * rIn;
      arr[ptr++] = sCenter.z + rz * rIn;
    }
  }
  posAttr.needsUpdate = true;
}

// ─── 100% SOLID OPAQUE COLORED SECTION SQUARE SHADERS (Peels smoothly to center on scroll) ───
const PANEL_VERTEX = /* glsl */ `
attribute vec3 aNormal;
uniform vec3 uFlatO;
uniform vec3 uFlatX;
uniform vec3 uFlatY;
uniform vec2 uSize;
uniform float uK;
varying vec2 vUv;
varying float vDepth;
varying float vK;

void main() {
  vUv = uv;
  vec3 p = position + aNormal * 0.04;
  float k = clamp(uK * 1.38 - uv.x * 0.38, 0.0, 1.0);
  k = k * k * (3.0 - 2.0 * k);
  vec3 f = uFlatO + uFlatX * (uv.x - 0.5) * uSize.x + uFlatY * (uv.y - 0.5) * uSize.y;
  p = mix(p, f, k) + aNormal * sin(k * 3.14159) * 0.55;
  vK = k;
  vec4 mv = modelViewMatrix * vec4(p, 1.0);
  vDepth = -mv.z;
  gl_Position = projectionMatrix * mv;
}
`;

const PANEL_FRAGMENT = /* glsl */ `
uniform float uDim;
uniform sampler2D uLabelTex;
uniform vec2 uSize;
uniform vec3 uTint;
varying vec2 vUv;
varying float vDepth;
varying float vK;

void main() {
  // Pure 100% solid opaque Doomsday-colored card directly from CanvasTexture (zero transparency!)
  vec3 c = texture2D(uLabelTex, vUv).rgb;

  // Crisp luminous outer bevel rim in the square's accent / Doomsday green
  vec2 e = min(vUv, 1.0 - vUv) * uSize;
  float edge = min(e.x, e.y);
  float borderRim = 1.0 - smoothstep(0.0, 0.052, edge);
  c = mix(c, mix(uTint, vec3(0.859, 0.847, 0.800), 0.35), borderRim * (0.72 + vK * 0.28));

  // Gentle distance atmospheric blend when far down the tunnel; crystal-vivid when presented
  float farFade = smoothstep(28.0, 92.0, vDepth) * (1.0 - vK);
  c = mix(c, vec3(0.04, 0.12, 0.07), farFade * 0.82);
  c = mix(c, vec3(0.020, 0.024, 0.024), uDim * (1.0 - vK) * 0.72);

  gl_FragColor = vec4(c, 1.0);
}
`;

const detectSoftwareWebGL = () => {
  try {
    const probe = document.createElement("canvas").getContext("webgl2");
    if (!probe) return true;
    const ext = probe.getExtension("WEBGL_debug_renderer_info");
    const param = ext ? ext.UNMASKED_RENDERER_WEBGL : probe.RENDERER;
    const gpu = String(probe.getParameter(param));
    probe.getExtension("WEBGL_lose_context")?.loseContext();
    return /SwiftShader|llvmpipe|softpipe|Software|Basic Render/i.test(gpu);
  } catch {
    return false;
  }
};

type Api = {
  goToSection: (sectionIdx: number) => void;
  stepSection: (dir: 1 | -1) => void;
  launchFromEntry: () => void;
  updateLabels: (nextItems: CorridorItem[]) => void;
};

export function GalleryCorridor({
  items,
  entered,
  onExploreSection,
  isExploring,
  onReplayIntro,
  onActiveIndexChange,
  disableKeyboard = false,
  className,
  ...props
}: GalleryCorridorProps) {
  const rootRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const api = useRef<Api | null>(null);

  const [active, setActive] = useState(0);
  const [presentedIndex, setPresentedIndex] = useState<number | null>(null);
  const [squareExploreTopPct, setSquareExploreTopPct] = useState<number>(62);
  const [atEntry, setAtEntry] = useState(true);
  const [showReplay, setShowReplay] = useState(true);

  const itemsRef = useRef(items);
  itemsRef.current = items;
  const enteredRef = useRef(entered);
  enteredRef.current = entered;
  const isExploringRef = useRef(isExploring);
  isExploringRef.current = isExploring;
  const onExploreRef = useRef(onExploreSection);
  onExploreRef.current = onExploreSection;
  const onActiveChangeRef = useRef(onActiveIndexChange);
  onActiveChangeRef.current = onActiveIndexChange;
  const disableKeyboardRef = useRef(disableKeyboard);
  disableKeyboardRef.current = disableKeyboard;

  const n = items.length;

  useEffect(() => {
    api.current?.updateLabels(items);
  }, [items]);

  useEffect(() => {
    const root = rootRef.current;
    const canvas = canvasRef.current;
    if (!root || !canvas || !n) return;

    const isSoftwareGl = detectSoftwareWebGL();
    let renderer: WebGLRenderer;
    try {
      renderer = new WebGLRenderer({
        canvas,
        antialias: !isSoftwareGl,
        powerPreference: "high-performance",
      });
    } catch {
      return;
    }

    const motionQuery = window.matchMedia("(prefers-reduced-motion: reduce)");
    const scene = new Scene();
    const camera = new PerspectiveCamera(64, 1, 0.08, 200);
    const maxAnisotropy = renderer.capabilities.getMaxAnisotropy();

    // Exact Doomsday obsidian void (#050606)
    renderer.setClearColor("#050606", 1);

    const path = new EndlessTunnelPath(START + n * SPACING + 160);

    // Layer 1: Full 360° Doomsday green display-light metallic tunnel
    const tunnel = createArchitecturalTunnelMesh();
    scene.add(tunnel.mesh);

    // Layer 2: Physical 3D sculpted circular steel rings with glowing Doomsday green rims
    const ribs = createTunnelRibs();
    scene.add(ribs.mesh);

    let builtBaseRing = -1;
    let builtBaseRib = -1;

    const syncRollingGeometry = (curT: number) => {
      const baseRing = Math.max(0, Math.floor(curT / RING_CELL));
      if (baseRing !== builtBaseRing) {
        builtBaseRing = baseRing;
        updateRollingTunnelMesh(path, baseRing, tunnel.posAttr, tunnel.tAttr);
      }

      const baseRib = Math.max(0, Math.floor(curT / RIB_SPACING));
      if (baseRib !== builtBaseRib) {
        builtBaseRib = baseRib;
        updateTunnelRibs(path, baseRib, ribs.posAttr);
      }
    };
    syncRollingGeometry(0);

    // Layer 3: Minimal 3 rare cute cutout stickers spaced far apart along the 7-section endless loop
    const textureLoader = new TextureLoader();
    const loadedTextures = new Map<string, Texture>();
    const getStickerTexture = (src: string) => {
      let tex = loadedTextures.get(src);
      if (!tex) {
        tex = textureLoader.load(src);
        tex.colorSpace = SRGBColorSpace;
        tex.minFilter = LinearFilter;
        tex.magFilter = LinearFilter;
        loadedTextures.set(src, tex);
      }
      return tex;
    };

    const stickers: TunnelSticker[] = MINIMAL_TUNNEL_STICKERS.map((spec) => {
      const wPlane = spec.height * spec.aspect;
      const geo = new PlaneGeometry(wPlane, spec.height);
      if (spec.mode === "hang") {
        geo.translate(0, -spec.height * 0.5, 0);
      }
      const mat = new MeshBasicMaterial({
        map: getStickerTexture(spec.src),
        transparent: true,
        alphaTest: 0.08,
        side: DoubleSide,
        depthWrite: false,
      });
      const mesh = new Mesh(geo, mat);
      mesh.frustumCulled = false;
      mesh.renderOrder = 3;
      scene.add(mesh);
      return { spec, mesh };
    });

    // Build the 7 endless-cycling 100% SOLID OPAQUE colored square panels inlaid into the side walls
    const initialItems = itemsRef.current;
    const pieces: Piece[] = initialItems.map((itemData, index) => {
      const place = placementForSlot(index);
      const color = new Color().setStyle(itemData.color, RAW);
      const built = createPanelLabelTexture(
        {
          title: itemData.title,
          accentHex: itemData.color,
          bgPrimaryHex: itemData.bgPrimary,
          bgSecondaryHex: itemData.bgSecondary,
          textHex: itemData.textColor,
          aspect: place.iw / place.ih,
        },
        maxAnisotropy
      );
      const { geo, posAttr, nrmAttr } = createPanelGeometry(path, place);
      const mesh = new Mesh(
        geo,
        new ShaderMaterial({
          vertexShader: PANEL_VERTEX,
          fragmentShader: PANEL_FRAGMENT,
          side: DoubleSide,
          transparent: false,
          depthWrite: true,
          uniforms: {
            uDim: { value: 0 },
            uLabelTex: { value: built.texture },
            uSize: { value: new Vector2(place.iw, place.ih) },
            uTint: { value: color },
            uFlatO: { value: new Vector3() },
            uFlatX: { value: new Vector3(1, 0, 0) },
            uFlatY: { value: new Vector3(0, 1, 0) },
            uK: { value: 0 },
          },
        })
      );
      mesh.frustumCulled = false;
      mesh.renderOrder = 2;
      scene.add(mesh);

      return {
        index,
        cycle: 0,
        place,
        mesh,
        posAttr,
        nrmAttr,
        color,
        k: 0,
        labelTexture: built.texture,
        labelCanvas: built.canvas,
      };
    });

    let w = 1;
    let h = 1;
    let frameId = 0;
    let disposed = false;
    let last = 0;
    let visible = true;
    let artTime = 0;

    let camT = 0;
    let targetCamT = 0;
    let vel = 0;
    let roll = 0;
    let settleTimer = 0;

    let activeIdxLocal = 0;
    let presentedIdxLocal: number | null = null;
    let exploreTopLocal = 62;
    let atEntryLocal = true;
    let showReplayLocal = true;

    const pointer = new Vector2();
    const look = new Vector2();
    const ZERO = new Vector2();
    const bx = new Vector3();
    const by = new Vector3();
    const bz = new Vector3();
    const camCenter = new Vector3();
    const camTan = new Vector3();
    const camRight = new Vector3();
    const camUp = new Vector3();
    const aheadCenter = new Vector3();
    const aheadTan = new Vector3();
    const aheadRight = new Vector3();
    const aheadUp = new Vector3();
    const lookTarget = new Vector3();
    const stCenter = new Vector3();
    const stTan = new Vector3();
    const stRight = new Vector3();
    const stUp = new Vector3();

    const stopTForSlot = (slot: number) => START + slot * SPACING - BACK;

    const scheduleGentleSettle = () => {
      clearTimeout(settleTimer);
      settleTimer = window.setTimeout(() => {
        if (disposed || targetCamT < START - PROXIMITY_RANGE * 1.2) return;
        const nearestSlot = Math.max(0, Math.round((targetCamT + BACK - START) / SPACING));
        const nearestStop = stopTForSlot(nearestSlot);
        if (Math.abs(targetCamT - nearestStop) <= SETTLE_WINDOW) {
          targetCamT = nearestStop;
        }
      }, 240);
    };

    const goToSection = (sectionIdx: number) => {
      clearTimeout(settleTimer);
      const currentRawSlot = Math.max(0, (camT + BACK - START) / SPACING);
      const k = Math.max(0, Math.round((currentRawSlot - sectionIdx) / n));
      const targetSlot = sectionIdx + k * n;
      targetCamT = stopTForSlot(targetSlot);
    };

    const stepSection = (dir: 1 | -1) => {
      clearTimeout(settleTimer);
      if (targetCamT < START - BACK - 4 && dir === 1) {
        targetCamT = stopTForSlot(0);
        return;
      }
      const currentSlot = Math.max(0, Math.round((targetCamT + BACK - START) / SPACING));
      const nextSlot = Math.max(0, currentSlot + dir);
      targetCamT = stopTForSlot(nextSlot);
    };

    const launchFromEntry = () => {
      clearTimeout(settleTimer);
      targetCamT = stopTForSlot(0);
    };

    const updateLabels = (nextItems: CorridorItem[]) => {
      pieces.forEach((pc, idx) => {
        const itemData = nextItems[idx];
        if (!itemData) return;
        drawPanelLabelCanvas(pc.labelCanvas, {
          title: itemData.title,
          accentHex: itemData.color,
          bgPrimaryHex: itemData.bgPrimary,
          bgSecondaryHex: itemData.bgSecondary,
          textHex: itemData.textColor,
          aspect: pc.place.iw / pc.place.ih,
        });
        pc.labelTexture.needsUpdate = true;
      });
    };

    api.current = { goToSection, stepSection, launchFromEntry, updateLabels };

    if (typeof document !== "undefined" && "fonts" in document) {
      document.fonts.ready.then(() => {
        if (!disposed) updateLabels(itemsRef.current);
      });
    }

    const afterDraw = (cb: () => void) => {
      const gl = renderer.getContext() as WebGL2RenderingContext;
      const sync = gl.fenceSync?.(gl.SYNC_GPU_COMMANDS_COMPLETE, 0);
      gl.flush();
      const poll = () => {
        if (disposed || !visible) {
          if (sync) gl.deleteSync(sync);
          return;
        }
        const state = sync && gl.getSyncParameter(sync, gl.SYNC_STATUS);
        if (state === gl.UNSIGNALED) {
          frameId = window.setTimeout(poll, 5);
        } else {
          if (sync) gl.deleteSync(sync);
          frameId = window.setTimeout(cb, 80);
        }
      };
      frameId = window.setTimeout(poll, 5);
    };

    const tick = (now: number) => {
      if (disposed || !visible) return;
      const dt = clamp((now - last) / 1000, 0, 0.05);
      last = now;

      const still = motionQuery.matches;
      if (!still) artTime += dt;

      const prevCamT = camT;
      if (still) {
        camT = targetCamT;
      } else {
        camT += (targetCamT - camT) * (1 - Math.exp(-dt * 5.2));
      }
      const instVel = (camT - prevCamT) / Math.max(dt, 1e-4);
      vel += (instVel - vel) * (1 - Math.exp(-dt * 6.5));
      const warpEnergy = clamp(Math.abs(vel) / 42, 0, 1);

      const nextAtEntry = camT < 3.2;
      if (nextAtEntry !== atEntryLocal) {
        atEntryLocal = nextAtEntry;
        setAtEntry(nextAtEntry);
      }
      const nextShowReplay = camT < 10.5;
      if (nextShowReplay !== showReplayLocal) {
        showReplayLocal = nextShowReplay;
        setShowReplay(nextShowReplay);
      }

      // Sync rolling endless metallic tunnel & sculpted rings strictly forward (zero back wall!)
      syncRollingGeometry(camT);

      const yawRate = path.sampleInto(camT, camCenter, camTan, camRight, camUp);
      camera.position.copy(camCenter);

      const portrait = w / h < 0.85;
      look.lerp(still ? ZERO : pointer, 1 - Math.exp(-dt * 3.4));
      path.sampleInto(camT + 11.5, aheadCenter, aheadTan, aheadRight, aheadUp);
      lookTarget
        .copy(aheadCenter)
        .addScaledVector(camRight, look.x * 0.9)
        .addScaledVector(camUp, look.y * 0.6);

      camera.up.copy(camUp);
      camera.lookAt(lookTarget);

      const targetRoll = still ? 0 : clamp(-yawRate * 0.78, -0.18, 0.18);
      roll += (targetRoll - roll) * (1 - Math.exp(-dt * 4.0));
      camera.rotateZ(roll);

      const baseFov = portrait ? 74 : 64;
      const targetFov = baseFov + (still ? 0 : warpEnergy * 11);
      if (Math.abs(camera.fov - targetFov) > 0.02) {
        camera.fov = targetFov;
        camera.updateProjectionMatrix();
      }
      camera.updateMatrixWorld();

      bx.setFromMatrixColumn(camera.matrixWorld, 0);
      by.setFromMatrixColumn(camera.matrixWorld, 1);
      bz.setFromMatrixColumn(camera.matrixWorld, 2);
      const tanHalfFov = Math.tan((camera.fov * Math.PI) / 360);

      // Endless square slot tracking & direct scroll-proximity auto-presentation
      const rawSlot = (camT + BACK - START) / SPACING;
      const nearestSlot = Math.max(0, Math.round(rawSlot));
      const nextActiveIdx = ((nearestSlot % n) + n) % n;
      if (nextActiveIdx !== activeIdxLocal) {
        activeIdxLocal = nextActiveIdx;
        setActive(nextActiveIdx);
        onActiveChangeRef.current?.(nextActiveIdx);
      }

      let maxK = 0;
      let bestPresentedIdx: number | null = null;
      let bestPresentedK = 0;

      pieces.forEach((pc) => {
        const desiredCycle = Math.max(0, Math.round((rawSlot - pc.index) / n));
        if (desiredCycle !== pc.cycle) {
          pc.cycle = desiredCycle;
          pc.place = placementForSlot(pc.index + desiredCycle * n);
          writePanelGeometryInPlace(path, pc.place, pc.posAttr, pc.nrmAttr);
        }

        const stopT = pc.place.tc - BACK;
        const dist = Math.abs(camT - stopT);
        const rawProx = 1 - clamp(dist / PROXIMITY_RANGE, 0, 1);
        const targetK =
          camT > START - PROXIMITY_RANGE * 1.4
            ? smooth(clamp((rawProx - 0.04) / 0.7, 0, 1))
            : 0;

        if (still) {
          pc.k = targetK;
        } else {
          pc.k += (targetK - pc.k) * (1 - Math.exp(-dt * 9.5));
        }
        if (pc.k < 0.002) pc.k = 0;

        if (pc.k > maxK) maxK = pc.k;
        // Only mark square as arrived in the middle once it has settled cleanly at center screen
        const arriveThreshold = presentedIdxLocal === pc.index ? 0.84 : 0.91;
        if (pc.k >= arriveThreshold && pc.k > bestPresentedK) {
          bestPresentedK = pc.k;
          bestPresentedIdx = pc.index;
        }
      });

      if (bestPresentedIdx !== presentedIdxLocal) {
        presentedIdxLocal = bestPresentedIdx;
        setPresentedIndex(bestPresentedIdx);
      }

      // Update minimal 3 Easter-egg 3D cutouts inside the endless loop
      const cycleLenT = n * SPACING;
      stickers.forEach((st) => {
        const spec = st.spec;
        const basePos0 = Math.max(14, START + spec.slotOffset * SPACING);
        const desiredCycle = Math.max(0, Math.round((camT + 22 - basePos0) / cycleLenT));
        const tWorld = basePos0 + desiredCycle * cycleLenT;

        const dz = tWorld - camT;
        const inView = dz > 2.4 && dz < 68;
        st.mesh.visible = inView;
        if (!inView) return;

        path.sampleInto(tWorld, stCenter, stTan, stRight, stUp);
        const rad = RADIUS * spec.radiusScale;
        const c = Math.cos(spec.theta);
        const sn = Math.sin(spec.theta);

        const bob = still ? 0 : Math.sin(artTime * 2.0 + spec.phase) * 0.18;
        const sway = still ? 0 : Math.sin(artTime * 1.6 + spec.phase) * 0.12;

        st.mesh.position
          .copy(stCenter)
          .addScaledVector(stRight, c * rad)
          .addScaledVector(stUp, sn * rad + (spec.mode === "hang" ? 0.55 : bob));

        st.mesh.quaternion.copy(camera.quaternion);
        if (spec.mode === "hang") {
          st.mesh.rotateZ(sway * 1.1);
        } else {
          st.mesh.rotateZ(sway * 0.25);
        }

        const nearFade = smooth(clamp((dz - 2.4) / 5.5, 0, 1));
        const farFade = 1 - smooth(clamp((dz - 34) / 34, 0, 1));
        st.mesh.material.opacity = nearFade * farFade * (1 - maxK * 0.88);
      });

      // Update tunnel & sculpted ring uniforms
      tunnel.mat.uniforms.uTime.value = artTime;
      tunnel.mat.uniforms.uDim.value = maxK * 0.65;
      tunnel.mat.uniforms.uWarp.value = warpEnergy;

      ribs.mat.uniforms.uDim.value = maxK * 0.65;

      // Update solid opaque colored panel presentation coordinates in camera space
      pieces.forEach((pc) => {
        const u = pc.mesh.material.uniforms;
        const isPeeling = pc.k > 0.004;
        if (isPeeling) {
          const [sx, sy, fw, fh] = portrait ? [0, 0.0, 0.84, 0.48] : [0, 0.0, 0.48, 0.56];
          const { iw, ih } = pc.place;
          const dist = Math.max(
            ih / (2 * tanHalfFov * fh),
            iw / (2 * tanHalfFov * camera.aspect * fw)
          );
          u.uFlatO.value
            .copy(camera.position)
            .addScaledVector(bz, -dist)
            .addScaledVector(bx, sx * dist * tanHalfFov * camera.aspect)
            .addScaledVector(by, sy * dist * tanHalfFov);
          u.uFlatX.value.copy(bx).addScaledVector(bz, look.x * 0.08).normalize();
          u.uFlatY.value.copy(by).addScaledVector(bz, look.y * 0.06).normalize();

          if (pc.index === bestPresentedIdx) {
            const halfHeightPct = (ih / (2 * dist * tanHalfFov)) * 50;
            const centerTopPct = (0.5 - sy * 0.5) * 100;
            const targetTopPct = clamp(centerTopPct + halfHeightPct * 0.48, 52, 82);
            if (Math.abs(targetTopPct - exploreTopLocal) > 0.25) {
              exploreTopLocal = targetTopPct;
              setSquareExploreTopPct(targetTopPct);
            }
          }
        }
        u.uK.value = pc.k;
        u.uDim.value = isPeeling ? 0 : maxK * 0.72;
        pc.mesh.renderOrder = isPeeling ? 5 : 2;
        pc.mesh.material.depthTest = !isPeeling;
      });

      renderer.render(scene, camera);

      if (isSoftwareGl) {
        afterDraw(() => tick(performance.now()));
      } else {
        frameId = requestAnimationFrame(tick);
      }
    };

    const run = () => {
      cancelAnimationFrame(frameId);
      clearTimeout(frameId);
      if (!visible || disposed) return;
      last = performance.now();
      frameId = requestAnimationFrame(tick);
    };

    const resize = () => {
      w = Math.max(1, root.clientWidth);
      h = Math.max(1, root.clientHeight);
      const pr = isSoftwareGl ? 1 : Math.min(window.devicePixelRatio || 1, w < 760 ? 1.75 : 2);
      renderer.setPixelRatio(pr);
      renderer.setSize(w, h, false);
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
    };

    const onWheel = (e: WheelEvent) => {
      if (!enteredRef.current || isExploringRef.current || disableKeyboardRef.current) return;
      const delta =
        (Math.abs(e.deltaY) > Math.abs(e.deltaX) ? e.deltaY : e.deltaX) *
        (e.deltaMode === 1 ? 16 : 1);
      e.preventDefault();
      targetCamT = Math.max(0, targetCamT + delta * 0.034);
      scheduleGentleSettle();
    };

    const drag = { id: -1, y: 0, moved: false, dragged: false };
    const onDown = (e: PointerEvent) => {
      if (!enteredRef.current || isExploringRef.current || disableKeyboardRef.current) return;
      drag.id = e.pointerId;
      drag.y = e.clientY;
      drag.moved = drag.dragged = false;
    };

    const onMove = (e: PointerEvent) => {
      const rect = canvas.getBoundingClientRect();
      pointer.set(
        ((e.clientX - rect.left) / rect.width) * 2 - 1,
        -(((e.clientY - rect.top) / rect.height) * 2 - 1)
      );
      if (!enteredRef.current || isExploringRef.current || disableKeyboardRef.current) return;
      if (drag.id === e.pointerId && e.buttons) {
        const dy = e.clientY - drag.y;
        if (!drag.moved && Math.abs(dy) > 5) {
          drag.moved = true;
          canvas.setPointerCapture(e.pointerId);
        }
        if (!drag.moved) return;
        targetCamT = Math.max(0, targetCamT - (dy * 42) / Math.max(h, 300));
        drag.y = e.clientY;
      }
    };

    const onUp = (e: PointerEvent) => {
      if (drag.id !== e.pointerId) return;
      drag.id = -1;
      drag.dragged = drag.moved;
      if (drag.moved) scheduleGentleSettle();
    };

    const onClick = (e: MouseEvent) => {
      if (!enteredRef.current || isExploringRef.current || disableKeyboardRef.current || drag.dragged) {
        return;
      }
      if (presentedIdxLocal !== null) {
        const rect = canvas.getBoundingClientRect();
        const nx = (e.clientX - rect.left) / rect.width;
        const ny = (e.clientY - rect.top) / rect.height;
        const inCenterBox = nx > 0.24 && nx < 0.76 && ny > 0.14 && ny < 0.76;
        if (inCenterBox) {
          onExploreRef.current(presentedIdxLocal);
        }
      }
    };

    const onLeave = () => {
      pointer.set(0, 0);
    };

    const onKey = (e: KeyboardEvent) => {
      if (!enteredRef.current || isExploringRef.current || disableKeyboardRef.current) return;
      const targetEl = e.target as HTMLElement | null;
      if (
        targetEl &&
        (targetEl.tagName === "INPUT" ||
          targetEl.tagName === "TEXTAREA" ||
          targetEl.tagName === "SELECT" ||
          targetEl.isContentEditable)
      ) {
        return;
      }
      const k = e.key;
      if (["ArrowDown", "ArrowRight", "PageDown"].includes(k)) {
        stepSection(1);
        e.preventDefault();
      } else if (["ArrowUp", "ArrowLeft", "PageUp"].includes(k)) {
        stepSection(-1);
        e.preventDefault();
      } else if (k === "Home") {
        clearTimeout(settleTimer);
        targetCamT = 0;
        e.preventDefault();
      } else if (k === "Enter" && presentedIdxLocal !== null) {
        onExploreRef.current(presentedIdxLocal);
        e.preventDefault();
      }
    };

    const resizeObserver = new ResizeObserver(resize);
    resizeObserver.observe(root);
    const intersection = new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting;
      run();
    });
    intersection.observe(root);
    root.addEventListener("wheel", onWheel, { passive: false });
    window.addEventListener("keydown", onKey);
    canvas.addEventListener("pointerdown", onDown);
    canvas.addEventListener("pointermove", onMove);
    canvas.addEventListener("pointerup", onUp);
    canvas.addEventListener("pointercancel", onUp);
    canvas.addEventListener("pointerleave", onLeave);
    canvas.addEventListener("click", onClick);

    resize();
    if (!isSoftwareGl) {
      renderer.compile(scene, camera);
    }
    run();

    return () => {
      disposed = true;
      cancelAnimationFrame(frameId);
      clearTimeout(frameId);
      clearTimeout(settleTimer);
      api.current = null;
      resizeObserver.disconnect();
      intersection.disconnect();
      root.removeEventListener("wheel", onWheel);
      window.removeEventListener("keydown", onKey);
      canvas.removeEventListener("pointerdown", onDown);
      canvas.removeEventListener("pointermove", onMove);
      canvas.removeEventListener("pointerup", onUp);
      canvas.removeEventListener("pointercancel", onUp);
      canvas.removeEventListener("pointerleave", onLeave);
      canvas.removeEventListener("click", onClick);
      tunnel.mesh.geometry.dispose();
      tunnel.mat.dispose();
      ribs.mesh.geometry.dispose();
      ribs.mat.dispose();
      for (const st of stickers) {
        st.mesh.geometry.dispose();
        st.mesh.material.dispose();
      }
      loadedTextures.forEach((tex) => tex.dispose());
      for (const pc of pieces) {
        pc.labelTexture.dispose();
        pc.mesh.geometry.dispose();
        pc.mesh.material.dispose();
      }
      renderer.dispose();
    };
  }, [n]);

  const currentIdx = presentedIndex ?? active;
  const item = items[currentIdx];
  if (!item) return null;

  return (
    <MotionConfig reducedMotion="user">
      <div
        ref={rootRef}
        data-slot="gallery-corridor"
        tabIndex={0}
        role="group"
        aria-roledescription="carousel"
        aria-label={`Endless looping metallic 3D tunnel illuminated by 360-degree Doomsday green display lights with ${n} solid colored side sections. Scroll to travel through the loop; each square appears automatically on screen with an Explore button.`}
        className={cn(
          "@container relative isolate overflow-hidden bg-[#050606] text-[#DBD8CC] outline-none select-none touch-none",
          entered && presentedIndex !== null && "cursor-pointer",
          className
        )}
        {...props}
      >
        <canvas ref={canvasRef} aria-hidden="true" className="absolute inset-0 block size-full" />

        {/* TOP-RIGHT REPLAY INTRO OPTION AT THE STARTING OF THE TUNNEL */}
        <AnimatePresence>
          {entered && showReplay && !isExploring && onReplayIntro && (
            <motion.button
              key="tunnel-replay-intro"
              type="button"
              onClick={onReplayIntro}
              initial={{ opacity: 0, y: -8 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -8 }}
              transition={{ duration: 0.35 }}
              className="fixed top-6 right-6 z-20 inline-flex cursor-pointer items-center gap-2 border border-[#38A88E]/55 bg-[#050606]/85 px-4 py-2 font-sans text-[11px] font-medium tracking-[0.22em] text-[#DBD8CC] uppercase transition-colors hover:border-[#41D54B] hover:bg-[#41D54B] hover:text-[#050606] sm:top-9 sm:right-9"
            >
              <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
              <span>REPLAY INTRO</span>
            </motion.button>
          )}
        </AnimatePresence>

        {/* SCROLL TO ENTER CUE AT THE ENTRY OF THE TUNNEL */}
        <AnimatePresence>
          {entered && atEntry && !isExploring && (
            <motion.button
              key="scroll-to-enter"
              type="button"
              onClick={() => api.current?.launchFromEntry()}
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: 10 }}
              transition={{ duration: 0.45, ease: [0.22, 1, 0.36, 1] }}
              className="fixed bottom-10 left-1/2 z-20 flex -translate-x-1/2 cursor-pointer flex-col items-center gap-2.5 text-[#DBD8CC] transition-colors hover:text-[#41D54B] sm:bottom-12"
            >
              <span className="font-sans text-[11px] font-semibold tracking-[0.3em] uppercase [text-shadow:0_0_20px_rgba(65,213,75,0.85)]">
                SCROLL TO ENTER
              </span>
              <motion.span
                aria-hidden="true"
                animate={{ y: [0, 5, 0] }}
                transition={{ duration: 1.8, repeat: Infinity, ease: "easeInOut" }}
                className="text-[#41D54B]"
              >
                <ChevronDown className="h-4 w-4" />
              </motion.span>
            </motion.button>
          )}
        </AnimatePresence>

        {/* LARGE FORMAL SECTION HEADING ONLY (Shown cleanly while cruising between squares) */}
        {entered && !atEntry && (
          <div
            aria-live="polite"
            className={cn(
              "pointer-events-none absolute inset-x-0 bottom-0 z-10 p-6 transition-opacity duration-300 sm:p-10 lg:p-12",
              (presentedIndex !== null || isExploring) && "opacity-0"
            )}
          >
            <AnimatePresence mode="popLayout" initial={false}>
              <motion.div
                key={active}
                initial={{ opacity: 0, y: 20, filter: "blur(6px)" }}
                animate={{ opacity: 1, y: 0, filter: "blur(0px)" }}
                exit={{ opacity: 0, y: -12, filter: "blur(4px)" }}
                transition={{ duration: 0.45, ease: [0.22, 1, 0.36, 1] }}
                className="max-w-2xl"
              >
                <h2 className="font-display text-[clamp(2.2rem,5.8cqi,4.65rem)] leading-[1.02] font-semibold tracking-tight text-[#DBD8CC] [text-shadow:0_4px_32px_rgba(5,6,6,0.95),0_0_28px_rgba(65,213,75,0.42)]">
                  {item.title}
                </h2>
              </motion.div>
            </AnimatePresence>
          </div>
        )}

        {/* ON-SQUARE EXPLORE BUTTON: Appears strictly ON the centered square after it arrives in the middle */}
        <AnimatePresence>
          {entered && presentedIndex !== null && !isExploring && (
            <motion.div
              key={`explore-on-square-${presentedIndex}`}
              initial={{ opacity: 0, scale: 0.9, y: 6 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.92, y: 4 }}
              transition={{ duration: 0.28, ease: [0.22, 1, 0.36, 1] }}
              style={{ top: `${squareExploreTopPct.toFixed(2)}%` }}
              className="pointer-events-none fixed left-1/2 z-20 -translate-x-1/2 -translate-y-1/2"
            >
              <button
                type="button"
                onClick={() => onExploreSection(presentedIndex)}
                className="pointer-events-auto group inline-flex cursor-pointer items-center gap-3 border-2 border-[#41D54B] bg-[#050606]/92 px-8 py-3 font-sans text-xs font-semibold tracking-[0.28em] text-[#DBD8CC] uppercase shadow-[0_8px_28px_rgba(5,6,6,0.72),0_0_24px_rgba(65,213,75,0.35)] transition-all duration-250 hover:bg-[#41D54B] hover:text-[#050606] hover:shadow-[0_10px_32px_rgba(65,213,75,0.65)] sm:px-10 sm:py-3.5 sm:text-[13px]"
              >
                <span>EXPLORE</span>
                <ArrowRight
                  className="h-4 w-4 transition-transform duration-250 group-hover:translate-x-1"
                  aria-hidden="true"
                />
              </button>
            </motion.div>
          )}
        </AnimatePresence>

        {/* MINIMAL RIGHT-EDGE DOOMSDAY PALETTE HAIRLINE TICKS FOR DIRECT SECTION JUMP */}
        {entered && !isExploring && (
          <nav
            aria-label="Tunnel sections"
            className="fixed top-1/2 right-4 z-20 hidden -translate-y-1/2 flex-col items-end gap-3 sm:right-6 md:flex"
          >
            {items.map((sec, idx) => {
              const isCurrent = idx === currentIdx && !atEntry;
              return (
                <button
                  key={sec.id}
                  type="button"
                  onClick={() => api.current?.goToSection(idx)}
                  aria-label={`Travel to ${sec.title}`}
                  title={sec.title}
                  className="group flex cursor-pointer items-center py-1 pl-3"
                >
                  <span
                    className={cn(
                      "block h-px transition-all duration-300",
                      isCurrent
                        ? "w-7 bg-[#41D54B] shadow-[0_0_12px_rgba(65,213,75,0.9)]"
                        : "w-3 bg-[#71826A]/55 group-hover:w-5 group-hover:bg-[#B07D37]"
                    )}
                  />
                </button>
              );
            })}
          </nav>
        )}
      </div>
    </MotionConfig>
  );
}
