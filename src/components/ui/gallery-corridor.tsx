import {
  forwardRef,
  useEffect,
  useImperativeHandle,
  useRef,
  useState,
  type ComponentProps,
} from "react";
import { AnimatePresence, MotionConfig, motion } from "motion/react";
import { ArrowRight, X } from "lucide-react";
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
  Raycaster,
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
import { ORGANISER_PARTNERS, type OrganiserPartner } from "../../data/portalData";
import {
  createOrganiserPanelTexture,
  createPanelLabelTexture,
  refreshPanelLabelTexture,
} from "../../utils/panelTexture";

export type CorridorItem = {
  id: string;
  title: string;
  color: string;
  bgPrimary?: string;
  bgSecondary?: string;
  textColor?: string;
  imageSrc?: string;
};

export type GalleryCorridorHandle = {
  goHome: () => void;
  enterWithWarp: () => void;
  goToSection: (sectionIdx: number) => void;
};

export type GalleryCorridorProps = Omit<ComponentProps<"div">, "children"> & {
  items: CorridorItem[];
  entered: boolean;
  heroVisible: boolean;
  onExploreSection: (index: number) => void;
  isExploring: boolean;
  onActiveIndexChange?: (index: number) => void;
  onAtEntryChange?: (atEntry: boolean) => void;
  onShowReplayChange?: (show: boolean) => void;
  disableKeyboard?: boolean;
};

type WallSide = "right" | "left" | "top" | "bottom";

type PanelPlacement = {
  side: WallSide;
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

type OrganiserPiece = {
  index: number;
  partner: OrganiserPartner;
  cycle: number;
  place: PanelPlacement;
  mesh: Mesh<BufferGeometry, ShaderMaterial>;
  posAttr: BufferAttribute;
  nrmAttr: BufferAttribute;
  color: Color;
  k: number; // 0 = mounted on left/right/top/bottom tunnel wall, 1 = clicked into center screen
  texture: CanvasTexture;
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
const VISIBLE_RINGS = 60;
const TUBE_RADIAL_SEGS = 72;

// Sculpted 3D metallic circular architectural rings wrapping around the tunnel interior
const RIB_COUNT = 34;
const RIB_SPACING = 2.6;
const RIB_ARC_SEGS = 48;

// Positioned cleanly inside RADIUS - 0.72 so tunnel waves & glowing strips NEVER poke through squares or organiser plaques!
const PANEL_RADIUS = RADIUS - 0.72;
const ORGANISER_RADIUS = RADIUS - 0.66;
const PANEL_W = 2 * RING_CELL;
const PANEL_H = 2 * RING_CELL;
const PANEL_COLS = 18;
const PANEL_ROWS = 16;

const START = 22 * RING_CELL; // ~40.2 units away from tunnel entry
const SPACING = 22 * RING_CELL; // ~40.2 units curving gap between consecutive squares
const BACK = 6.2;
const PROXIMITY_RANGE = 9.4;
const SETTLE_WINDOW = 7.4;
const PATH_STEP = 0.25;

// Balanced 5 cute Avengers cutouts spaced cleanly across the 7-section endless loop
const MINIMAL_TUNNEL_STICKERS: StickerSpec[] = [
  {
    src: "/assets/cutouts/spiderman_hanging.png",
    aspect: 121 / 306,
    height: 2.15,
    slotOffset: 0.45,
    theta: Math.PI * 0.5,
    radiusScale: 0.72,
    mode: "hang",
    phase: 0.5,
  },
  {
    src: "/assets/cutouts/doom_glow.png",
    aspect: 351 / 455,
    height: 1.95,
    slotOffset: 1.85,
    theta: 0.12 * Math.PI,
    radiusScale: 0.74,
    mode: "float",
    phase: 1.8,
  },
  {
    src: "/assets/cutouts/thor_peeking.png",
    aspect: 210 / 280,
    height: 1.9,
    slotOffset: 3.35,
    theta: 0.88 * Math.PI,
    radiusScale: 0.75,
    mode: "peek-left",
    phase: 3.1,
  },
  {
    src: "/assets/cutouts/ironman_peeking.png",
    aspect: 215 / 260,
    height: 1.9,
    slotOffset: 4.82,
    theta: 0.16 * Math.PI,
    radiusScale: 0.74,
    mode: "float",
    phase: 4.4,
  },
  {
    src: "/assets/cutouts/cap_peeking.png",
    aspect: 230 / 270,
    height: 1.9,
    slotOffset: 6.28,
    theta: 0.86 * Math.PI,
    radiusScale: 0.75,
    mode: "peek-left",
    phase: 5.6,
  },
];

const RAW = LinearSRGBColorSpace;
const clamp = (v: number, a: number, b: number) => Math.min(b, Math.max(a, v));
const smooth = (x: number) => x * x * (3 - 2 * x);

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
  const side: WallSide = slot % 2 === 0 ? "right" : "left";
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

// Custom non-square wall placement for individual organisers across left, right, top & bottom of the tunnel
function placementForOrganiser(
  partner: OrganiserPartner,
  cycle: number,
  sectionCount: number
): PanelPlacement {
  const cycleLenT = sectionCount * SPACING;
  const baseT = Math.max(19.5, START + partner.slotOffset * SPACING);
  const tc = baseT + cycle * cycleLenT;

  // Proportionate dimensions tailored to each organiser's natural aspect ratio (not forced 1:1 square)
  const ih = partner.wall === "top" || partner.wall === "bottom" ? 1.55 : 1.78;
  const iw = clamp(ih * partner.panelAspect, 2.25, 3.85);

  if (partner.wall === "left" || partner.wall === "right") {
    const halfAng = (ih * 0.5) / ORGANISER_RADIUS;
    const centerTheta = partner.wall === "right" ? 0.06 * Math.PI : 0.94 * Math.PI;
    return {
      side: partner.wall,
      slot: cycle,
      tc,
      t0: tc - iw * 0.5,
      t1: tc + iw * 0.5,
      theta0: centerTheta - halfAng,
      theta1: centerTheta + halfAng,
      iw,
      ih,
    };
  }

  // Top & Bottom arch plaques: horizontal width wraps cleanly across the arch, depth along t
  const halfAng = clamp((iw * 0.5) / ORGANISER_RADIUS, 0.28, 0.52);
  const centerTheta = partner.wall === "top" ? Math.PI * 0.5 : Math.PI * 1.5;
  return {
    side: partner.wall,
    slot: cycle,
    tc,
    t0: tc - ih * 0.5,
    t1: tc + ih * 0.5,
    theta0: centerTheta - halfAng,
    theta1: centerTheta + halfAng,
    iw,
    ih,
  };
}

function writePanelGeometryInPlace(
  path: EndlessTunnelPath,
  pl: PanelPlacement,
  radius: number,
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
      let t = pl.tc;
      let theta = 0;

      if (pl.side === "right") {
        t = pl.t1 - u * (pl.t1 - pl.t0);
        theta = pl.theta0 + v * (pl.theta1 - pl.theta0);
      } else if (pl.side === "left") {
        t = pl.t0 + u * (pl.t1 - pl.t0);
        theta = pl.theta1 - v * (pl.theta1 - pl.theta0);
      } else if (pl.side === "top") {
        // Approaching camera looks forward along +t: left-to-right on ceiling is theta1 -> theta0, bottom-to-top is t0 -> t1
        theta = pl.theta1 - u * (pl.theta1 - pl.theta0);
        t = pl.t0 + v * (pl.t1 - pl.t0);
      } else {
        // Floor plaque: left-to-right on floor is theta0 -> theta1, bottom-to-top is t0 -> t1
        theta = pl.theta0 + u * (pl.theta1 - pl.theta0);
        t = pl.t0 + v * (pl.t1 - pl.t0);
      }

      path.onTubeInto(t, theta, radius, p, n, sCenter, sTan, sRight, sUp);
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

function createPanelGeometry(path: EndlessTunnelPath, pl: PanelPlacement, radius: number) {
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

  writePanelGeometryInPlace(path, pl, radius, posAttr, nrmAttr);
  return { geo, posAttr, nrmAttr };
}

// ─── LAYER 1: RADIANT 360° DOOMSDAY GREEN GLOWING TUNNEL WITH SAFE SCROLL WAVE MOTION ───
function createArchitecturalTunnelMesh() {
  const rings = VISIBLE_RINGS + 1;
  const cols = TUBE_RADIAL_SEGS + 1;
  const vertCount = rings * cols;

  const posArr = new Float32Array(vertCount * 3);
  const radArr = new Float32Array(vertCount * 3);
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
  const radAttr = new BufferAttribute(radArr, 3);
  const tAttr = new BufferAttribute(tArr, 1);

  geo.setAttribute("position", posAttr);
  geo.setAttribute("aRadial", radAttr);
  geo.setAttribute("aT", tAttr);
  geo.setAttribute("aTheta", new BufferAttribute(thetaArr, 1));
  geo.setIndex(idx);

  const mat = new ShaderMaterial({
    vertexShader: /* glsl */ `
      attribute float aT;
      attribute float aTheta;
      attribute vec3 aRadial;
      uniform float uTime;
      uniform float uWave;
      uniform float uScrollPhase;
      varying float vT;
      varying float vTheta;
      varying float vDepth;
      varying float vWaveCrest;

      void main() {
        vT = aT;
        vTheta = aTheta;

        // Smooth wave motion clamped safely inward so tunnel strips NEVER intersect squares or organiser plaques!
        float w1 = sin(aT * 0.42 - uScrollPhase * 0.92 + aTheta * 2.0);
        float w2 = cos(aT * 0.22 + uTime * 1.4 - aTheta * 3.0);
        float amp = 0.05 + uWave * 0.30;
        float rawDisp = (w1 * 0.68 + w2 * 0.32) * amp;
        float disp = clamp(rawDisp, -0.18, 0.34);
        vWaveCrest = clamp(0.5 + 0.5 * w1, 0.0, 1.0);

        vec3 displaced = position + aRadial * disp;
        vec4 mv = modelViewMatrix * vec4(displaced, 1.0);
        vDepth = -mv.z;
        gl_Position = projectionMatrix * mv;
      }
    `,
    fragmentShader: /* glsl */ `
      uniform float uTime;
      uniform float uDim;
      uniform float uWarp;
      uniform float uWave;
      uniform float uScrollPhase;
      varying float vT;
      varying float vTheta;
      varying float vDepth;
      varying float vWaveCrest;

      const float TWO_PI = 6.28318530718;

      const vec3 C_VOID   = vec3(0.020, 0.024, 0.024); // #050606
      const vec3 C_FOREST = vec3(0.082, 0.141, 0.086); // #152416
      const vec3 C_CLOAK  = vec3(0.114, 0.463, 0.110); // #1D761C
      const vec3 C_STEEL  = vec3(0.345, 0.345, 0.333); // #585855
      const vec3 C_IVORY  = vec3(0.859, 0.847, 0.800); // #DBD8CC
      const vec3 C_BRONZE = vec3(0.471, 0.275, 0.106); // #78461B
      const vec3 C_GOLD   = vec3(0.690, 0.490, 0.216); // #B07D37
      const vec3 C_TEAL   = vec3(0.220, 0.659, 0.557); // #38A88E
      const vec3 C_CYAN   = vec3(0.027, 0.784, 0.580); // #07C894
      const vec3 C_PLASMA = vec3(0.255, 0.835, 0.294); // #41D54B

      void main() {
        float sheen = 0.5 + 0.5 * cos(vTheta * 2.0 - 0.6 + uScrollPhase * 0.15);
        vec3 col = mix(C_VOID, C_FOREST, 0.68 + sheen * 0.32);
        col += C_STEEL * pow(sheen, 4.0) * 0.10;

        float ribPhase = fract(vT * 0.384);
        float ribBody = smoothstep(0.18, 0.30, ribPhase) * (1.0 - smoothstep(0.70, 0.82, ribPhase));
        float ribBevel = exp(-pow((ribPhase - 0.24) * 16.0, 2.0)) + exp(-pow((ribPhase - 0.76) * 16.0, 2.0));
        float ringPulse = 0.82 + 0.28 * sin(vT * 0.26 - uTime * 2.5 - uScrollPhase * 0.5);

        vec3 coveCol = mix(C_CLOAK, C_CYAN, 0.42 + 0.42 * sin(vTheta * 3.0 + vT * 0.10 - uTime * 0.9));
        col = mix(col + coveCol * 0.58 * ringPulse, C_VOID * 1.15, ribBody * 0.66);
        col += mix(C_PLASMA, C_GOLD, 0.26) * ribBevel * 0.62;

        float surgeWave = pow(0.5 + 0.5 * sin(vT * 0.19 - uTime * 3.1 - uScrollPhase * 0.9), 7.0);
        col += mix(C_PLASMA, C_CYAN, 0.45) * surgeWave * (0.42 + uWave * 0.50);

        float trackIdx = floor((vTheta / TWO_PI) * 8.0 + 0.5);
        float trackCoord = abs(fract((vTheta / TWO_PI) * 8.0 + 0.5) - 0.5);

        float segOffset = fract(trackIdx * 0.37);
        float segJoint = smoothstep(0.014, 0.030, abs(fract(vT * 0.20 + segOffset) - 0.5));

        float alt = mod(trackIdx, 2.0);
        vec3 trackGreen = mix(C_PLASMA, C_CYAN, alt * 0.72);
        vec3 trackCoreCol = mix(trackGreen, C_IVORY, 0.46);

        float barCore = (1.0 - smoothstep(0.022, 0.052, trackCoord)) * segJoint;
        float barMidHalo = exp(-trackCoord * 11.0) * (0.62 + 0.38 * segJoint);
        float barWideBloom = exp(-trackCoord * 4.4);

        float stripWave = 0.92 + 0.30 * sin(vT * 0.28 - uTime * 2.9 + trackIdx * 0.9);

        col += C_CLOAK * barWideBloom * (0.50 + vWaveCrest * 0.22);
        col += trackGreen * barMidHalo * (0.98 + uWave * 0.34) * stripWave;
        col = mix(col, trackCoreCol * (1.52 + uWarp * 0.45) * stripWave, barCore);

        float railCoord = abs(fract((vTheta / TWO_PI) * 8.0) - 0.5);
        float goldRail = (1.0 - smoothstep(0.008, 0.022, railCoord)) * (1.0 - ribBody * 0.62);
        col += mix(C_BRONZE, C_GOLD, 0.80) * goldRail * (0.72 + uWave * 0.32);

        col += C_TEAL * pow(vWaveCrest, 3.0) * (0.10 + uWave * 0.26);

        float midHaze = smoothstep(14.0, 56.0, vDepth) * (1.0 - smoothstep(68.0, 110.0, vDepth));
        vec3 doomsdayHaze = mix(C_CLOAK, C_CYAN, 0.56);
        col = mix(col, doomsdayHaze * 0.92, midHaze * 0.56);

        float farFade = 1.0 - smoothstep(76.0, 110.0, vDepth);
        col *= farFade;

        col *= (1.0 - uDim * 0.72);

        gl_FragColor = vec4(col, 1.0);
      }
    `,
    side: DoubleSide,
    uniforms: {
      uTime: { value: 0 },
      uDim: { value: 0 },
      uWarp: { value: 0 },
      uWave: { value: 0 },
      uScrollPhase: { value: 0 },
    },
  });

  const mesh = new Mesh(geo, mat);
  mesh.frustumCulled = false;
  mesh.renderOrder = 0;

  return { mesh, posAttr, radAttr, tAttr, mat };
}

function updateRollingTunnelMesh(
  path: EndlessTunnelPath,
  baseRing: number,
  tubePosAttr: BufferAttribute,
  tubeRadAttr: BufferAttribute,
  tubeTAttr: BufferAttribute
): void {
  const tubePos = tubePosAttr.array as Float32Array;
  const tubeRad = tubeRadAttr.array as Float32Array;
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
      const rx = sRight.x * c + sUp.x * sn;
      const ry = sRight.y * c + sUp.y * sn;
      const rz = sRight.z * c + sUp.z * sn;

      tubePos[i * 3] = sCenter.x + rx * RADIUS;
      tubePos[i * 3 + 1] = sCenter.y + ry * RADIUS;
      tubePos[i * 3 + 2] = sCenter.z + rz * RADIUS;

      tubeRad[i * 3] = rx;
      tubeRad[i * 3 + 1] = ry;
      tubeRad[i * 3 + 2] = rz;

      tubeT[i] = t;
    }
  }

  tubePosAttr.needsUpdate = true;
  tubeRadAttr.needsUpdate = true;
  tubeTAttr.needsUpdate = true;
}

// ─── LAYER 2: PHYSICAL 3D SCULPTED FULL-SURROUND STEEL RINGS WITH RADIANT GREEN GLOWING RIMS ───
function createTunnelRibs() {
  const vertsPerRib = (RIB_ARC_SEGS + 1) * 2;
  const totalVerts = RIB_COUNT * vertsPerRib;
  const posArr = new Float32Array(totalVerts * 3);
  const radArr = new Float32Array(totalVerts * 3);
  const tArr = new Float32Array(totalVerts);
  const thetaArr = new Float32Array(totalVerts);
  const edgeArr = new Float32Array(totalVerts);
  const idx: number[] = [];

  for (let r = 0; r < RIB_COUNT; r++) {
    const baseV = r * vertsPerRib;
    for (let s = 0; s <= RIB_ARC_SEGS; s++) {
      const theta = (s / RIB_ARC_SEGS) * Math.PI * 2;
      edgeArr[baseV + s * 2] = 0;
      edgeArr[baseV + s * 2 + 1] = 1;
      thetaArr[baseV + s * 2] = theta;
      thetaArr[baseV + s * 2 + 1] = theta;
    }
    for (let s = 0; s < RIB_ARC_SEGS; s++) {
      const a = baseV + s * 2;
      const b = a + 2;
      idx.push(a, a + 1, b, a + 1, b + 1, b);
    }
  }

  const geo = new BufferGeometry();
  const posAttr = new BufferAttribute(posArr, 3);
  const radAttr = new BufferAttribute(radArr, 3);
  const tAttr = new BufferAttribute(tArr, 1);

  geo.setAttribute("position", posAttr);
  geo.setAttribute("aRadial", radAttr);
  geo.setAttribute("aT", tAttr);
  geo.setAttribute("aTheta", new BufferAttribute(thetaArr, 1));
  geo.setAttribute("aEdge", new BufferAttribute(edgeArr, 1));
  geo.setIndex(idx);

  const mat = new ShaderMaterial({
    vertexShader: /* glsl */ `
      attribute float aEdge;
      attribute float aT;
      attribute float aTheta;
      attribute vec3 aRadial;
      uniform float uTime;
      uniform float uWave;
      uniform float uScrollPhase;
      varying float vEdge;
      varying float vDepth;
      varying float vPulse;

      void main() {
        vEdge = aEdge;
        float w1 = sin(aT * 0.42 - uScrollPhase * 0.92 + aTheta * 2.0);
        float w2 = cos(aT * 0.22 + uTime * 1.4 - aTheta * 3.0);
        float amp = 0.05 + uWave * 0.30;
        float rawDisp = (w1 * 0.68 + w2 * 0.32) * amp;
        float disp = clamp(rawDisp, -0.18, 0.34);

        vPulse = 0.78 + 0.32 * sin(aT * 0.28 - uTime * 2.6 - uScrollPhase * 0.65);

        vec3 displaced = position + aRadial * disp;
        vec4 mv = modelViewMatrix * vec4(displaced, 1.0);
        vDepth = -mv.z;
        gl_Position = projectionMatrix * mv;
      }
    `,
    fragmentShader: /* glsl */ `
      uniform float uDim;
      varying float vEdge;
      varying float vDepth;
      varying float vPulse;
      void main() {
        vec3 steelDark = vec3(0.024, 0.046, 0.032);
        vec3 rimGreen = vec3(0.24, 0.94, 0.56);
        float rim = pow(vEdge, 3.6);
        vec3 col = mix(steelDark, rimGreen * (1.15 * vPulse), rim * 0.96);

        float farFade = 1.0 - smoothstep(58.0, 96.0, vDepth);
        float nearFade = smoothstep(0.25, 0.95, vDepth);
        col *= farFade * (1.0 - uDim * 0.72);

        gl_FragColor = vec4(col, farFade * nearFade);
      }
    `,
    side: DoubleSide,
    transparent: true,
    uniforms: {
      uDim: { value: 0 },
      uTime: { value: 0 },
      uWave: { value: 0 },
      uScrollPhase: { value: 0 },
    },
  });

  const mesh = new Mesh(geo, mat);
  mesh.frustumCulled = false;
  mesh.renderOrder = 1;

  return { mesh, posAttr, radAttr, tAttr, mat };
}

function updateTunnelRibs(
  path: EndlessTunnelPath,
  baseRibIndex: number,
  posAttr: BufferAttribute,
  radAttr: BufferAttribute,
  tAttr: BufferAttribute
): void {
  const arr = posAttr.array as Float32Array;
  const radArr = radAttr.array as Float32Array;
  const tArr = tAttr.array as Float32Array;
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
  let tPtr = 0;
  for (let r = 0; r < RIB_COUNT; r++) {
    const t = (baseRibIndex + r) * RIB_SPACING;
    path.sampleInto(t, sCenter, sTan, sRight, sUp);
    for (let s = 0; s <= RIB_ARC_SEGS; s++) {
      const c = cosT[s];
      const sn = sinT[s];
      const rx = sRight.x * c + sUp.x * sn;
      const ry = sRight.y * c + sUp.y * sn;
      const rz = sRight.z * c + sUp.z * sn;

      arr[ptr] = sCenter.x + rx * RADIUS;
      arr[ptr + 1] = sCenter.y + ry * RADIUS;
      arr[ptr + 2] = sCenter.z + rz * RADIUS;
      radArr[ptr] = rx;
      radArr[ptr + 1] = ry;
      radArr[ptr + 2] = rz;
      tArr[tPtr++] = t;
      ptr += 3;

      // Inner sculpted flange stays strictly behind PANEL_RADIUS (RADIUS - 0.24 vs RADIUS - 0.72)
      const rIn = RADIUS - 0.24;
      arr[ptr] = sCenter.x + rx * rIn;
      arr[ptr + 1] = sCenter.y + ry * rIn;
      arr[ptr + 2] = sCenter.z + rz * rIn;
      radArr[ptr] = rx;
      radArr[ptr + 1] = ry;
      radArr[ptr + 2] = rz;
      tArr[tPtr++] = t;
      ptr += 3;
    }
  }
  posAttr.needsUpdate = true;
  radAttr.needsUpdate = true;
  tAttr.needsUpdate = true;
}

// ─── 100% SOLID DARK OPAQUE PANEL SHADERS (Shared by Section Squares & Clickable Organiser Plaques) ───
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
  vec3 p = position + aNormal * 0.06;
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
uniform float uHover;
uniform sampler2D uLabelTex;
uniform vec2 uSize;
uniform vec3 uTint;
varying vec2 vUv;
varying float vDepth;
varying float vK;

void main() {
  // 100% SOLID DARK OPAQUE CARD (zero transparency, zero tunnel strips bleeding through!)
  vec3 c = texture2D(uLabelTex, vUv).rgb;

  // Crisp perimeter bezel rim that subtly brightens on hover or when centered
  vec2 e = min(vUv, 1.0 - vUv) * uSize;
  float edge = min(e.x, e.y);
  float borderRim = 1.0 - smoothstep(0.0, 0.042, edge);
  vec3 rimCol = mix(uTint, vec3(0.95, 0.94, 0.90), 0.32 + uHover * 0.35);
  c = mix(c, rimCol, borderRim * (0.76 + vK * 0.24 + uHover * 0.20));

  // Subtle dark depth blend when far down the tunnel; deep, vivid, 100% solid when near/centered
  float farFade = smoothstep(32.0, 96.0, vDepth) * (1.0 - vK);
  c = mix(c, vec3(0.020, 0.036, 0.026), farFade * 0.80);
  c = mix(c, vec3(0.016, 0.020, 0.020), uDim * (1.0 - vK) * 0.78);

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
  goHome: () => void;
  enterWithWarp: () => void;
  goToSection: (sectionIdx: number) => void;
  stepSection: (dir: 1 | -1) => void;
  dismissOrganiser: () => void;
  updateLabels: (nextItems: CorridorItem[]) => void;
};

export const GalleryCorridor = forwardRef<GalleryCorridorHandle, GalleryCorridorProps>(
  function GalleryCorridor(
    {
      items,
      entered,
      heroVisible,
      onExploreSection,
      isExploring,
      onActiveIndexChange,
      onAtEntryChange,
      onShowReplayChange,
      disableKeyboard = false,
      className,
      ...props
    },
    ref
  ) {
    const rootRef = useRef<HTMLDivElement>(null);
    const canvasRef = useRef<HTMLCanvasElement>(null);
    const api = useRef<Api | null>(null);

    const [active, setActive] = useState(0);
    const [presentedIndex, setPresentedIndex] = useState<number | null>(null);
    const [focusedOrganiser, setFocusedOrganiser] = useState<OrganiserPartner | null>(null);
    const [hoveringOrganiser, setHoveringOrganiser] = useState(false);
    const [squareExploreTopPct, setSquareExploreTopPct] = useState<number>(68);
    const [atEntry, setAtEntry] = useState(true);

    const itemsRef = useRef(items);
    itemsRef.current = items;
    const enteredRef = useRef(entered);
    enteredRef.current = entered;
    const heroVisibleRef = useRef(heroVisible);
    heroVisibleRef.current = heroVisible;
    const isExploringRef = useRef(isExploring);
    isExploringRef.current = isExploring;
    const onActiveChangeRef = useRef(onActiveIndexChange);
    onActiveChangeRef.current = onActiveIndexChange;
    const onAtEntryChangeRef = useRef(onAtEntryChange);
    onAtEntryChangeRef.current = onAtEntryChange;
    const onShowReplayChangeRef = useRef(onShowReplayChange);
    onShowReplayChangeRef.current = onShowReplayChange;
    const disableKeyboardRef = useRef(disableKeyboard);
    disableKeyboardRef.current = disableKeyboard;

    const n = items.length;

    useImperativeHandle(
      ref,
      () => ({
        goHome: () => api.current?.goHome(),
        enterWithWarp: () => api.current?.enterWithWarp(),
        goToSection: (sectionIdx: number) => api.current?.goToSection(sectionIdx),
      }),
      []
    );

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

      renderer.setClearColor("#050606", 1);

      const path = new EndlessTunnelPath(START + n * SPACING + 160);

      // Layer 1: Radiant 360° Doomsday green tunnel with wave motion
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
          updateRollingTunnelMesh(
            path,
            baseRing,
            tunnel.posAttr,
            tunnel.radAttr,
            tunnel.tAttr
          );
        }

        const baseRib = Math.max(0, Math.floor(curT / RIB_SPACING));
        if (baseRib !== builtBaseRib) {
          builtBaseRib = baseRib;
          updateTunnelRibs(path, baseRib, ribs.posAttr, ribs.radAttr, ribs.tAttr);
        }
      };
      syncRollingGeometry(0);

      // Layer 3: Cute Avengers cutouts spaced cleanly along the 7-section endless loop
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

      // Layer 4: 5 Clickable, Proportionate, Dark Opaque Organiser Panels across Left, Right, Top & Bottom Walls
      const organiserPieces: OrganiserPiece[] = ORGANISER_PARTNERS.map((partner, index) => {
        const place = placementForOrganiser(partner, 0, n);
        const color = new Color().setStyle(partner.accentHex, RAW);
        const built = createOrganiserPanelTexture(
          {
            logoSrc: partner.logoSrc,
            name: partner.name,
            subtitle: partner.subtitle,
            accentHex: partner.accentHex,
            aspect: partner.panelAspect,
          },
          maxAnisotropy
        );
        const { geo, posAttr, nrmAttr } = createPanelGeometry(path, place, ORGANISER_RADIUS);
        const mesh = new Mesh(
          geo,
          new ShaderMaterial({
            vertexShader: PANEL_VERTEX,
            fragmentShader: PANEL_FRAGMENT,
            side: DoubleSide,
            transparent: false,
            depthWrite: true,
            depthTest: true,
            uniforms: {
              uDim: { value: 0 },
              uHover: { value: 0 },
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
        mesh.renderOrder = 4;
        mesh.userData.organiserIndex = index;
        scene.add(mesh);

        return {
          index,
          partner,
          cycle: 0,
          place,
          mesh,
          posAttr,
          nrmAttr,
          color,
          k: 0,
          texture: built.texture,
        };
      });
      const organiserMeshes = organiserPieces.map((op) => op.mesh);

      // Layer 5: 7 endless-cycling 100% SOLID DARK OPAQUE full-bleed Avengers section squares
      const initialItems = itemsRef.current;
      const pieces: Piece[] = initialItems.map((itemData, index) => {
        const place = placementForSlot(index);
        const color = new Color().setStyle(itemData.color, RAW);
        const built = createPanelLabelTexture(
          {
            id: itemData.id,
            title: itemData.title,
            accentHex: itemData.color,
            bgPrimaryHex: itemData.bgPrimary,
            bgSecondaryHex: itemData.bgSecondary,
            textHex: itemData.textColor,
            imageSrc: itemData.imageSrc,
            aspect: place.iw / place.ih,
          },
          maxAnisotropy
        );
        const { geo, posAttr, nrmAttr } = createPanelGeometry(path, place, PANEL_RADIUS);
        const mesh = new Mesh(
          geo,
          new ShaderMaterial({
            vertexShader: PANEL_VERTEX,
            fragmentShader: PANEL_FRAGMENT,
            side: DoubleSide,
            transparent: false,
            depthWrite: true,
            depthTest: true,
            uniforms: {
              uDim: { value: 0 },
              uHover: { value: 0 },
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
        mesh.renderOrder = 4;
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
      let scrollPhase = 0;
      let waveEnergy = 0;
      let warpBoost = 0; // High-speed zoom-in burst on entering tunnel

      let camT = 0;
      let targetCamT = 0;
      let vel = 0;
      let roll = 0;
      let settleTimer = 0;

      let activeIdxLocal = 0;
      let presentedIdxLocal: number | null = null;
      let focusedOrgIdxLocal: number | null = null;
      let hoveredOrgIdxLocal: number | null = null;
      let exploreTopLocal = 68;
      let atEntryLocal = true;
      let showReplayLocal = true;

      onAtEntryChangeRef.current?.(true);
      onShowReplayChangeRef.current?.(true);

      const raycaster = new Raycaster();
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

      const setFocusedOrganiserIndex = (nextIdx: number | null) => {
        if (focusedOrgIdxLocal !== nextIdx) {
          focusedOrgIdxLocal = nextIdx;
          setFocusedOrganiser(nextIdx !== null ? ORGANISER_PARTNERS[nextIdx] ?? null : null);
        }
      };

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

      const goHome = () => {
        clearTimeout(settleTimer);
        setFocusedOrganiserIndex(null);
        targetCamT = 0;
      };

      const enterWithWarp = () => {
        clearTimeout(settleTimer);
        setFocusedOrganiserIndex(null);
        warpBoost = 1.0;
        // High-speed launch smoothly into the glowing corridor opening (with PESNEXT organiser plaque ahead!)
        targetCamT = 15.5;
      };

      const goToSection = (sectionIdx: number) => {
        clearTimeout(settleTimer);
        setFocusedOrganiserIndex(null);
        const currentRawSlot = Math.max(0, (camT + BACK - START) / SPACING);
        const k = Math.max(0, Math.round((currentRawSlot - sectionIdx) / n));
        const targetSlot = sectionIdx + k * n;
        targetCamT = stopTForSlot(targetSlot);
      };

      const stepSection = (dir: 1 | -1) => {
        clearTimeout(settleTimer);
        setFocusedOrganiserIndex(null);
        if (targetCamT < START - BACK - 4 && dir === 1) {
          targetCamT = stopTForSlot(0);
          return;
        }
        const currentSlot = Math.max(0, Math.round((targetCamT + BACK - START) / SPACING));
        const nextSlot = Math.max(0, currentSlot + dir);
        targetCamT = stopTForSlot(nextSlot);
      };

      const updateLabels = (nextItems: CorridorItem[]) => {
        pieces.forEach((pc, idx) => {
          const itemData = nextItems[idx];
          if (!itemData) return;
          refreshPanelLabelTexture(pc.labelCanvas, pc.labelTexture, {
            id: itemData.id,
            title: itemData.title,
            accentHex: itemData.color,
            bgPrimaryHex: itemData.bgPrimary,
            bgSecondaryHex: itemData.bgSecondary,
            textHex: itemData.textColor,
            imageSrc: itemData.imageSrc,
            aspect: pc.place.iw / pc.place.ih,
          });
        });
      };

      api.current = {
        goHome,
        enterWithWarp,
        goToSection,
        stepSection,
        dismissOrganiser: () => setFocusedOrganiserIndex(null),
        updateLabels,
      };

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

        // Decay hyperspace zoom-in speed-light burst smoothly
        if (warpBoost > 0.002) {
          warpBoost *= Math.exp(-dt * 2.4);
        } else {
          warpBoost = 0;
        }

        const prevCamT = camT;
        const followRate = warpBoost > 0.15 ? 8.2 : 5.2;
        if (still) {
          camT = targetCamT;
        } else {
          camT += (targetCamT - camT) * (1 - Math.exp(-dt * followRate));
        }
        const instVel = (camT - prevCamT) / Math.max(dt, 1e-4);
        vel += (instVel - vel) * (1 - Math.exp(-dt * 6.5));
        const warpEnergy = clamp(Math.abs(vel) / 36 + warpBoost * 0.95, 0, 1.35);

        const targetWave = still ? 0 : clamp(Math.abs(vel) / 24 + warpBoost * 0.65, 0, 1);
        waveEnergy += (targetWave - waveEnergy) * (1 - Math.exp(-dt * 7.2));
        if (!still) {
          scrollPhase += vel * dt * 0.45 + dt * 0.65;
        }

        const nextAtEntry = camT < 3.6;
        if (nextAtEntry !== atEntryLocal) {
          atEntryLocal = nextAtEntry;
          setAtEntry(nextAtEntry);
          onAtEntryChangeRef.current?.(nextAtEntry);
        }
        const nextShowReplay = camT < 11.0;
        if (nextShowReplay !== showReplayLocal) {
          showReplayLocal = nextShowReplay;
          onShowReplayChangeRef.current?.(nextShowReplay);
        }

        syncRollingGeometry(camT);

        const yawRate = path.sampleInto(camT, camCenter, camTan, camRight, camUp);
        camera.position.copy(camCenter);

        if (!still && waveEnergy > 0.005) {
          camera.position
            .addScaledVector(camUp, Math.sin(scrollPhase * 1.15) * waveEnergy * 0.12)
            .addScaledVector(camRight, Math.cos(scrollPhase * 0.85) * waveEnergy * 0.08);
        }

        const portrait = w / h < 0.85;
        look.lerp(still ? ZERO : pointer, 1 - Math.exp(-dt * 3.4));
        path.sampleInto(camT + 11.5, aheadCenter, aheadTan, aheadRight, aheadUp);
        lookTarget
          .copy(aheadCenter)
          .addScaledVector(camRight, look.x * 0.9)
          .addScaledVector(camUp, look.y * 0.6);

        camera.up.copy(camUp);
        camera.lookAt(lookTarget);

        const waveRoll = still ? 0 : Math.sin(scrollPhase * 0.9) * waveEnergy * 0.028;
        const targetRoll = still ? 0 : clamp(-yawRate * 0.78 + waveRoll, -0.2, 0.2);
        roll += (targetRoll - roll) * (1 - Math.exp(-dt * 4.0));
        camera.rotateZ(roll);

        const baseFov = portrait ? 74 : 64;
        const targetFov = baseFov + (still ? 0 : clamp(warpEnergy * 13 + warpBoost * 22, 0, 32));
        if (Math.abs(camera.fov - targetFov) > 0.02) {
          camera.fov = targetFov;
          camera.updateProjectionMatrix();
        }
        camera.updateMatrixWorld();

        bx.setFromMatrixColumn(camera.matrixWorld, 0);
        by.setFromMatrixColumn(camera.matrixWorld, 1);
        bz.setFromMatrixColumn(camera.matrixWorld, 2);
        const tanHalfFov = Math.tan((camera.fov * Math.PI) / 360);

        const rawSlot = (camT + BACK - START) / SPACING;
        const nearestSlot = Math.max(0, Math.round(rawSlot));
        const nextActiveIdx = ((nearestSlot % n) + n) % n;
        if (nextActiveIdx !== activeIdxLocal) {
          activeIdxLocal = nextActiveIdx;
          setActive(nextActiveIdx);
          onActiveChangeRef.current?.(nextActiveIdx);
        }

        // Update 7 section squares
        let maxSectionK = 0;
        let bestPresentedIdx: number | null = null;
        let bestPresentedK = 0;

        pieces.forEach((pc) => {
          const desiredCycle = Math.max(0, Math.round((rawSlot - pc.index) / n));
          if (desiredCycle !== pc.cycle) {
            pc.cycle = desiredCycle;
            pc.place = placementForSlot(pc.index + desiredCycle * n);
            writePanelGeometryInPlace(path, pc.place, PANEL_RADIUS, pc.posAttr, pc.nrmAttr);
          }

          const stopT = pc.place.tc - BACK;
          const dist = Math.abs(camT - stopT);
          const rawProx = 1 - clamp(dist / PROXIMITY_RANGE, 0, 1);
          // If an organiser plaque is explicitly clicked into center, temporarily keep section squares tucked on wall
          const targetK =
            focusedOrgIdxLocal === null && camT > START - PROXIMITY_RANGE * 1.4
              ? smooth(clamp((rawProx - 0.04) / 0.7, 0, 1))
              : 0;

          if (still) {
            pc.k = targetK;
          } else {
            pc.k += (targetK - pc.k) * (1 - Math.exp(-dt * 9.5));
          }
          if (pc.k < 0.002) pc.k = 0;

          if (pc.k > maxSectionK) maxSectionK = pc.k;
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

        // Update 5 Clickable Organiser Panels across Left, Right, Top & Bottom Walls
        const cycleLenT = n * SPACING;
        let maxOrgK = 0;

        organiserPieces.forEach((op) => {
          const baseT = Math.max(19.5, START + op.partner.slotOffset * SPACING);
          const desiredCycle = Math.max(0, Math.round((camT + 22 - baseT) / cycleLenT));
          if (desiredCycle !== op.cycle && focusedOrgIdxLocal !== op.index) {
            op.cycle = desiredCycle;
            op.place = placementForOrganiser(op.partner, desiredCycle, n);
            writePanelGeometryInPlace(path, op.place, ORGANISER_RADIUS, op.posAttr, op.nrmAttr);
          }

          const targetOrgK = focusedOrgIdxLocal === op.index ? 1 : 0;
          if (still) {
            op.k = targetOrgK;
          } else {
            op.k += (targetOrgK - op.k) * (1 - Math.exp(-dt * 9.0));
          }
          if (op.k < 0.002) op.k = 0;
          if (op.k > maxOrgK) maxOrgK = op.k;
        });

        const totalFocusK = Math.max(maxSectionK, maxOrgK);

        // Update cute Avengers cutouts along the endless loop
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

          const bob = still ? 0 : Math.sin(artTime * 2.0 + spec.phase) * 0.16;
          const sway = still ? 0 : Math.sin(artTime * 1.6 + spec.phase) * 0.11;

          st.mesh.position
            .copy(stCenter)
            .addScaledVector(stRight, c * rad)
            .addScaledVector(stUp, sn * rad + (spec.mode === "hang" ? 0.55 : bob));

          st.mesh.quaternion.copy(camera.quaternion);
          st.mesh.rotateZ(spec.mode === "hang" ? sway * 1.1 : sway * 0.25);

          const nearFade = smooth(clamp((dz - 2.4) / 5.5, 0, 1));
          const farFade = 1 - smooth(clamp((dz - 34) / 34, 0, 1));
          st.mesh.material.opacity = nearFade * farFade * (1 - totalFocusK * 0.94);
        });

        // Update radiant wave-motion tunnel & sculpted ring uniforms
        tunnel.mat.uniforms.uTime.value = artTime;
        tunnel.mat.uniforms.uDim.value = totalFocusK * 0.72;
        tunnel.mat.uniforms.uWarp.value = warpEnergy;
        tunnel.mat.uniforms.uWave.value = waveEnergy;
        tunnel.mat.uniforms.uScrollPhase.value = scrollPhase;

        ribs.mat.uniforms.uDim.value = totalFocusK * 0.72;
        ribs.mat.uniforms.uTime.value = artTime;
        ribs.mat.uniforms.uWave.value = waveEnergy;
        ribs.mat.uniforms.uScrollPhase.value = scrollPhase;

        // Position peeling Section Squares in camera space (strictly on top with zero bleed-through!)
        pieces.forEach((pc) => {
          const u = pc.mesh.material.uniforms;
          const isPeeling = pc.k > 0.004;
          if (isPeeling) {
            const [sx, sy, fw, fh] = portrait ? [0, -0.02, 0.84, 0.48] : [0, -0.02, 0.48, 0.56];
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
              const targetTopPct = clamp(centerTopPct + halfHeightPct * 0.72, 60, 86);
              if (Math.abs(targetTopPct - exploreTopLocal) > 0.25) {
                exploreTopLocal = targetTopPct;
                setSquareExploreTopPct(targetTopPct);
              }
            }
          }
          u.uK.value = pc.k;
          u.uDim.value = isPeeling ? 0 : totalFocusK * 0.78;
          pc.mesh.renderOrder = isPeeling ? 10 : 4;
          pc.mesh.material.depthTest = !isPeeling;
        });

        // Position Clickable Organiser Plaques (peeling smoothly to center on click, preserving their natural non-square aspect!)
        organiserPieces.forEach((op) => {
          const u = op.mesh.material.uniforms;
          const isPeeling = op.k > 0.004;
          if (isPeeling) {
            const [sx, sy, fw, fh] = portrait ? [0, 0.0, 0.86, 0.44] : [0, 0.0, 0.56, 0.48];
            const { iw, ih } = op.place;
            const dist = Math.max(
              ih / (2 * tanHalfFov * fh),
              iw / (2 * tanHalfFov * camera.aspect * fw)
            );
            u.uFlatO.value
              .copy(camera.position)
              .addScaledVector(bz, -dist)
              .addScaledVector(bx, sx * dist * tanHalfFov * camera.aspect)
              .addScaledVector(by, sy * dist * tanHalfFov);
            u.uFlatX.value.copy(bx).addScaledVector(bz, look.x * 0.06).normalize();
            u.uFlatY.value.copy(by).addScaledVector(bz, look.y * 0.05).normalize();
          }
          u.uK.value = op.k;
          u.uHover.value = hoveredOrgIdxLocal === op.index ? 1 : 0;
          u.uDim.value = isPeeling ? 0 : totalFocusK * 0.78;
          op.mesh.renderOrder = isPeeling ? 12 : 4;
          op.mesh.material.depthTest = !isPeeling;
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

      const pickOrganiserUnderPointer = (): number | null => {
        raycaster.setFromCamera(pointer, camera);
        const hits = raycaster.intersectObjects(organiserMeshes, false);
        for (const hit of hits) {
          if (hit.distance > 1.2 && hit.distance < 65) {
            const idx = hit.object.userData.organiserIndex;
            if (typeof idx === "number") return idx;
          }
        }
        return null;
      };

      const onWheel = (e: WheelEvent) => {
        if (
          !enteredRef.current ||
          heroVisibleRef.current ||
          isExploringRef.current ||
          disableKeyboardRef.current
        ) {
          return;
        }
        if (focusedOrgIdxLocal !== null) {
          setFocusedOrganiserIndex(null);
        }
        const delta =
          (Math.abs(e.deltaY) > Math.abs(e.deltaX) ? e.deltaY : e.deltaX) *
          (e.deltaMode === 1 ? 16 : 1);
        e.preventDefault();
        targetCamT = Math.max(0, targetCamT + delta * 0.034);
        scheduleGentleSettle();
      };

      const drag = { id: -1, y: 0, moved: false, dragged: false };
      let lastHoverRaycast = 0;

      const onDown = (e: PointerEvent) => {
        if (
          !enteredRef.current ||
          heroVisibleRef.current ||
          isExploringRef.current ||
          disableKeyboardRef.current
        ) {
          return;
        }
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
        if (
          !enteredRef.current ||
          heroVisibleRef.current ||
          isExploringRef.current ||
          disableKeyboardRef.current
        ) {
          return;
        }

        if (drag.id === e.pointerId && e.buttons) {
          const dy = e.clientY - drag.y;
          if (!drag.moved && Math.abs(dy) > 5) {
            drag.moved = true;
            setFocusedOrganiserIndex(null);
            canvas.setPointerCapture(e.pointerId);
          }
          if (!drag.moved) return;
          targetCamT = Math.max(0, targetCamT - (dy * 42) / Math.max(h, 300));
          drag.y = e.clientY;
          return;
        }

        // Throttled hover raycast on organiser panels (20Hz max for smooth performance)
        const now = performance.now();
        if (now - lastHoverRaycast > 50) {
          lastHoverRaycast = now;
          const hitIdx = presentedIdxLocal === null ? pickOrganiserUnderPointer() : null;
          if (hitIdx !== hoveredOrgIdxLocal) {
            hoveredOrgIdxLocal = hitIdx;
            setHoveringOrganiser(hitIdx !== null);
          }
        }
      };

      const onUp = (e: PointerEvent) => {
        if (drag.id !== e.pointerId) return;
        drag.id = -1;
        drag.dragged = drag.moved;
        if (drag.moved) scheduleGentleSettle();
      };

      const onCanvasClick = () => {
        if (
          !enteredRef.current ||
          heroVisibleRef.current ||
          isExploringRef.current ||
          disableKeyboardRef.current ||
          drag.dragged
        ) {
          return;
        }

        // If an organiser plaque is currently presented in the middle, clicking anywhere dismisses it back to its wall
        if (focusedOrgIdxLocal !== null) {
          setFocusedOrganiserIndex(null);
          return;
        }

        // Only allow clicking organiser plaques (never opens section squares — those strictly require clicking EXPLORE!)
        if (presentedIdxLocal === null) {
          const hitOrg = pickOrganiserUnderPointer();
          if (hitOrg !== null) {
            setFocusedOrganiserIndex(hitOrg);
          }
        }
      };

      const onLeave = () => {
        pointer.set(0, 0);
        if (hoveredOrgIdxLocal !== null) {
          hoveredOrgIdxLocal = null;
          setHoveringOrganiser(false);
        }
      };

      const onKey = (e: KeyboardEvent) => {
        if (
          !enteredRef.current ||
          heroVisibleRef.current ||
          isExploringRef.current ||
          disableKeyboardRef.current
        ) {
          return;
        }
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
        if (k === "Escape" && focusedOrgIdxLocal !== null) {
          setFocusedOrganiserIndex(null);
          e.preventDefault();
        } else if (["ArrowDown", "ArrowRight", "PageDown"].includes(k)) {
          stepSection(1);
          e.preventDefault();
        } else if (["ArrowUp", "ArrowLeft", "PageUp"].includes(k)) {
          stepSection(-1);
          e.preventDefault();
        } else if (k === "Home") {
          goHome();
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
      canvas.addEventListener("click", onCanvasClick);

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
        canvas.removeEventListener("click", onCanvasClick);
        tunnel.mesh.geometry.dispose();
        tunnel.mat.dispose();
        ribs.mesh.geometry.dispose();
        ribs.mat.dispose();
        for (const st of stickers) {
          st.mesh.geometry.dispose();
          st.mesh.material.dispose();
        }
        for (const op of organiserPieces) {
          op.texture.dispose();
          op.mesh.geometry.dispose();
          op.mesh.material.dispose();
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
          aria-label={`Endless glowing Doomsday green 3D wave tunnel with ${n} dark opaque Avengers section squares and clickable official organiser plaques.`}
          className={cn(
            "@container relative isolate overflow-hidden bg-[#050606] text-[#DBD8CC] outline-none select-none touch-none",
            (hoveringOrganiser || focusedOrganiser !== null) && "cursor-pointer",
            className
          )}
          {...props}
        >
          <canvas ref={canvasRef} aria-hidden="true" className="absolute inset-0 block size-full" />

          {/* CENTERED ORGANISER DISMISS BAR (No Explore More button per requirement!) */}
          <AnimatePresence>
            {entered && !heroVisible && focusedOrganiser && !isExploring && (
              <motion.div
                key={`focused-organiser-${focusedOrganiser.id}`}
                initial={{ opacity: 0, y: 12 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: 8 }}
                transition={{ duration: 0.24 }}
                className="fixed bottom-8 left-1/2 z-20 flex -translate-x-1/2 flex-col items-center gap-2.5 text-center"
              >
                <p className="font-mono text-[11px] font-semibold tracking-[0.24em] text-[#B07D37] uppercase">
                  OFFICIAL ORGANISER &nbsp;·&nbsp; {focusedOrganiser.name}
                </p>
                <button
                  type="button"
                  onClick={() => api.current?.dismissOrganiser()}
                  className="inline-flex cursor-pointer items-center gap-2 border border-[#DBD8CC]/35 bg-[#050606]/92 px-5 py-2 font-sans text-[11px] font-semibold tracking-[0.22em] text-[#DBD8CC] uppercase transition-colors hover:border-[#41D54B] hover:text-[#41D54B]"
                >
                  <X className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>Return to Tunnel</span>
                </button>
              </motion.div>
            )}
          </AnimatePresence>

          {/* ON-SQUARE EXPLORE BUTTON: Strictly the ONLY way to enter inside a centered section square */}
          <AnimatePresence>
            {entered && !heroVisible && presentedIndex !== null && !focusedOrganiser && !isExploring && (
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
                  className="pointer-events-auto group inline-flex cursor-pointer items-center gap-2.5 border-2 border-[#41D54B] bg-[#050606]/95 px-7 py-2.5 font-sans text-xs font-semibold tracking-[0.28em] text-[#DBD8CC] uppercase shadow-[0_8px_28px_rgba(5,6,6,0.82),0_0_24px_rgba(65,213,75,0.42)] transition-all duration-250 hover:bg-[#41D54B] hover:text-[#050606] hover:shadow-[0_10px_32px_rgba(65,213,75,0.72)] sm:px-9 sm:py-3 sm:text-[13px]"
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

          {/* MINIMAL RIGHT-EDGE DOOMSDAY HAIRLINE TICKS FOR DIRECT SECTION JUMP */}
          {entered && !heroVisible && !isExploring && (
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
);
