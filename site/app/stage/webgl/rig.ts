// The WebGL sculpture, built imperatively in plain Three.js so it can be disposed precisely.
// No model files and no HDR downloads: geometry comes from the monogram outlines, and the studio
// lighting is a small procedural scene baked once into an environment map.

import {
  BackSide,
  BoxGeometry,
  CanvasTexture,
  Color,
  DirectionalLight,
  DoubleSide,
  EdgesGeometry,
  ExtrudeGeometry,
  Group,
  LineBasicMaterial,
  LineSegments,
  Mesh,
  MeshBasicMaterial,
  MeshPhysicalMaterial,
  NoColorSpace,
  PlaneGeometry,
  PMREMGenerator,
  RepeatWrapping,
  Scene,
  Shape,
  SRGBColorSpace,
  Vector2,
  Vector3,
  type BufferGeometry,
  type Camera,
  type Material,
  type Texture,
  type WebGLRenderer,
  type WebGLRenderTarget,
} from "three";
import { toCreasedNormals } from "three/examples/jsm/utils/BufferGeometryUtils.js";
import type { Theme } from "~/lib/theme";
import { makeParts, PLATE, type Part } from "../parts";
import { engravingSvg } from "../engravings";
import type { Pose } from "../pose";
import type { Quality } from "../tier";

export const DEPTH = 9;
const PLATE_OFFSET = DEPTH / 2 + 3.2;

/**
 * Finishes per theme. On the light ground the metals darken to graphite, as the brand's on-light
 * mark does, the enamel bar keeps its yellow, and the glass plates turn to frosted white with ink
 * edges (the CSS tier's look). Brushed parts give [face, wall].
 */
const PALETTE = {
  dark: {
    bright: ["#E2E5E9", "#EEF0F3"],
    dark: ["#A8AEB8", "#C3C8D0"],
    polished: "#E4E6EA",
    edge: "#E9EAED",
    art: "#E9EAED",
    plate: { colour: "#8F98A3", glow: 0, env: 1.7, opacity: 0.2, edge: 0.5 },
  },
  light: {
    bright: ["#4A5058", "#61676F"],
    dark: ["#8A909A", "#A3A9B2"],
    polished: "#5A6068",
    edge: "#0E1013",
    art: "#0E1013",
    plate: { colour: "#FFFFFF", glow: 0.75, env: 0.35, opacity: 0.5, edge: 0.35 },
  },
} as const;
const ENAMEL = "#F5E133";

function paintPlate(m: MeshPhysicalMaterial, theme: Theme) {
  const p = PALETTE[theme].plate;
  m.color.set(p.colour);
  m.emissive.set(p.colour).multiplyScalar(p.glow);
  m.envMapIntensity = p.env;
}

function finishColours(part: Part, theme: Theme): readonly string[] {
  const p = PALETTE[theme];
  if (part.finish === "enamel") return [ENAMEL];
  if (part.finish === "polished") return [p.polished];
  return part.finish === "bright" ? p.bright : p.dark;
}

interface PartRig {
  part: Part;
  holder: Group;
  mesh: Mesh;
  /** Face material first; brushed parts add a separate machined finish for their walls and bevels. */
  materials: MeshPhysicalMaterial[];
  base: Color[];
  baseEnv: number[];
  plate: Group;
  plateMat: MeshPhysicalMaterial;
  edgeMat: LineBasicMaterial;
  artMat: MeshBasicMaterial;
}

export interface LabelPoint {
  x: number;
  y: number;
  visible: boolean;
}

/** Brushed-metal roughness texture: long horizontal streaks, generated on a canvas. */
function brushedTexture(size: number): CanvasTexture {
  const c = document.createElement("canvas");
  c.width = size;
  c.height = size;
  const ctx = c.getContext("2d")!;
  const img = ctx.createImageData(size, size);
  let seed = 7;
  const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
  for (let y = 0; y < size; y++) {
    // Fine, low-contrast streaks: at a glance the bars should read as satin metal, not as noise.
    const row = 0.85 + (rnd() - 0.5) * 0.18;
    let seg = row;
    let segLeft = 0;
    for (let x = 0; x < size; x++) {
      if (segLeft-- <= 0) {
        seg = row + (rnd() - 0.5) * 0.08;
        segLeft = 40 + rnd() * 200;
      }
      const v = Math.max(0, Math.min(1, seg + (rnd() - 0.5) * 0.02));
      const o = (y * size + x) * 4;
      img.data[o] = img.data[o + 1] = img.data[o + 2] = v * 255;
      img.data[o + 3] = 255;
    }
  }
  ctx.putImageData(img, 0, 0);
  const t = new CanvasTexture(c);
  t.wrapS = t.wrapT = RepeatWrapping;
  t.colorSpace = NoColorSpace;
  t.anisotropy = 4;
  return t;
}

/** A dark photographic studio: softboxes and strip lights, baked into a prefiltered env map. */
function bakeStudio(renderer: WebGLRenderer, lite: boolean): WebGLRenderTarget {
  const scene = new Scene();
  const disposables: { dispose(): void }[] = [];
  const room = new BoxGeometry(1, 1, 1);
  const roomMat = new MeshBasicMaterial({ color: new Color(0x050608), side: BackSide });
  const roomMesh = new Mesh(room, roomMat);
  roomMesh.scale.set(40, 22, 40);
  scene.add(roomMesh);
  disposables.push(room, roomMat);

  const panel = (
    w: number,
    h: number,
    intensity: number,
    hex: number,
    pos: [number, number, number],
  ) => {
    const g = new PlaneGeometry(w, h);
    const m = new MeshBasicMaterial({
      color: new Color(hex).multiplyScalar(intensity),
      side: DoubleSide,
    });
    const mesh = new Mesh(g, m);
    mesh.position.set(...pos);
    mesh.lookAt(0, 0, 0);
    scene.add(mesh);
    disposables.push(g, m);
  };
  // Overhead softbox, wide and soft.
  panel(18, 7, 2.4, 0xffffff, [0, 9.5, 3]);
  // Key strip, tall, front left: the long highlight that sweeps across the brushed bars.
  panel(2.2, 14, 8.5, 0xfff7ee, [-11, 1.5, 6]);
  // Rim strip, back right, slightly cool: separates the layers' edges.
  panel(1.6, 12, 6.5, 0xe4ecff, [12, 2, -7]);
  // Low front fill so faces never go fully black.
  panel(16, 1.6, 1.6, 0xffffff, [0, -7, 11]);
  // Small kicker high right for a second, narrower glint on the polished arc.
  panel(3.5, 3.5, 5, 0xffffff, [9, 7, 8]);
  // Broad card behind the camera: polished faces mirror it as a soft silver instead of a black hole.
  panel(22, 9, 0.9, 0xf2f3f5, [2, 2.5, 14]);

  const pmrem = new PMREMGenerator(renderer);
  const target = pmrem.fromScene(scene, lite ? 0.06 : 0.035, 0.1, 100, { size: lite ? 128 : 256 });
  pmrem.dispose();
  for (const d of disposables) d.dispose();
  return target;
}

function planarUVs(geo: BufferGeometry, scale: number) {
  const pos = geo.getAttribute("position");
  const uv = geo.getAttribute("uv");
  for (let i = 0; i < pos.count; i++) uv.setXY(i, pos.getX(i) / scale, pos.getY(i) / scale);
  uv.needsUpdate = true;
}

function rasterise(svg: string, w: number, h: number): Promise<CanvasTexture> {
  return new Promise((resolve) => {
    const img = new Image();
    const c = document.createElement("canvas");
    c.width = w;
    c.height = h;
    const t = new CanvasTexture(c);
    t.colorSpace = SRGBColorSpace;
    img.onload = () => {
      c.getContext("2d")!.drawImage(img, 0, 0, w, h);
      t.needsUpdate = true;
      resolve(t);
    };
    img.onerror = () => resolve(t);
    img.src = "data:image/svg+xml;charset=utf-8," + encodeURIComponent(svg);
  });
}

/** Gives the main thread back between build steps, so input is never blocked for long. */
function yieldToMain(): Promise<void> {
  const s = (globalThis as { scheduler?: { yield?: () => Promise<void> } }).scheduler;
  return s?.yield ? s.yield() : new Promise((r) => setTimeout(r, 0));
}

export class SculptureRig {
  readonly root = new Group();
  readonly scene: Scene;
  private parts: PartRig[] = [];
  private env: WebGLRenderTarget | null = null;
  private textures: Texture[] = [];
  private geometries: BufferGeometry[] = [];
  private materials: Material[] = [];
  private key: DirectionalLight;
  private tmp = new Vector3();
  private disposed = false;
  private renderer: WebGLRenderer;
  private lite: boolean;
  private theme: Theme;

  constructor(renderer: WebGLRenderer, scene: Scene, quality: Quality, theme: Theme = "dark") {
    this.scene = scene;
    this.renderer = renderer;
    this.lite = quality === "lite";
    this.theme = theme;
    this.key = new DirectionalLight(0xffffff, 1.1);
    this.key.position.set(-0.6, 0.9, 0.8);
    scene.add(this.key);
  }

  /**
   * Builds the studio and the six parts in short steps (one task each) instead of one long task.
   * Resolves false if the rig was disposed before it finished.
   */
  async build(): Promise<boolean> {
    const lite = this.lite;
    const env = bakeStudio(this.renderer, lite);
    if (this.disposed) {
      env.dispose();
      return false;
    }
    this.env = env;
    this.scene.environment = env.texture;
    this.scene.environmentIntensity = 1;

    await yieldToMain();
    if (this.disposed) return false;
    const brushed = brushedTexture(lite ? 256 : 512);
    this.textures.push(brushed);

    const plateGeo = new BoxGeometry(PLATE.width, PLATE.height, 0.8);
    const plateEdges = new EdgesGeometry(plateGeo);
    const artGeo = new PlaneGeometry(PLATE.width, PLATE.height);
    this.geometries.push(plateGeo, plateEdges, artGeo);

    const parts = makeParts(lite ? 48 : 96);
    for (let i = 0; i < parts.length; i++) {
      await yieldToMain();
      if (this.disposed) return false;
      const part = parts[i]!;
      const [cx, cy] = part.centroid;
      const shape = new Shape(part.outline.map(([x, y]) => new Vector2(x, y)));
      const bevel = part.finish === "enamel" ? 1.6 : 1.25;
      let geo: BufferGeometry = new ExtrudeGeometry(shape, {
        depth: DEPTH,
        steps: 1,
        curveSegments: 1,
        bevelEnabled: true,
        bevelThickness: 1.5,
        bevelSize: bevel,
        bevelOffset: -bevel,
        bevelSegments: lite ? 2 : 5,
      });
      geo.translate(-cx, -cy, -DEPTH / 2);
      const creased = toCreasedNormals(geo, (32 * Math.PI) / 180);
      if (creased !== geo) geo.dispose();
      geo = creased;
      planarUVs(geo, 56);
      this.geometries.push(geo);

      // ExtrudeGeometry groups: 0 = front and back faces, 1 = walls and bevels.
      const materials = this.materialsFor(part, brushed, lite);
      const mesh = new Mesh(geo, materials.length > 1 ? materials : materials[0]);
      mesh.renderOrder = 2;
      const holder = new Group();
      holder.add(mesh);
      this.root.add(holder);

      // Glass layer plate with a machined edge line and an engraved schematic.
      const plateMat = new MeshPhysicalMaterial({
        metalness: 0,
        roughness: 0.12,
        clearcoat: lite ? 0 : 1,
        clearcoatRoughness: 0.06,
        transparent: true,
        opacity: 0,
        depthWrite: false,
      });
      paintPlate(plateMat, this.theme);
      const edgeMat = new LineBasicMaterial({
        color: PALETTE[this.theme].edge,
        transparent: true,
        opacity: 0,
        depthWrite: false,
      });
      const artMat = new MeshBasicMaterial({
        transparent: true,
        opacity: 0,
        depthWrite: false,
        toneMapped: false,
      });
      this.materials.push(plateMat, edgeMat, artMat);
      const plate = new Group();
      const glass = new Mesh(plateGeo, plateMat);
      glass.renderOrder = 1;
      const edge = new LineSegments(plateEdges, edgeMat);
      edge.renderOrder = 1;
      const art = new Mesh(artGeo, artMat);
      art.position.z = 0.5;
      art.renderOrder = 1;
      plate.add(glass, edge, art);
      plate.visible = false;
      this.root.add(plate);

      const theme = this.theme;
      rasterise(engravingSvg(i, PALETTE[theme].art), lite ? 618 : 1236, lite ? 288 : 576).then(
        (tex) => {
          // After a theme switch, setTheme() has drawn this engraving again in the new colour.
          if (this.disposed || this.theme !== theme) {
            tex.dispose();
            return;
          }
          this.textures.push(tex);
          artMat.map = tex;
          artMat.needsUpdate = true;
        },
      );

      this.parts.push({
        part,
        holder,
        mesh,
        materials,
        base: finishColours(part, theme).map((c) => new Color(c)),
        baseEnv: materials.map((m) => m.envMapIntensity),
        plate,
        plateMat,
        edgeMat,
        artMat,
      });
    }
    return true;
  }

  private materialsFor(part: Part, brushed: CanvasTexture, lite: boolean): MeshPhysicalMaterial[] {
    const out: MeshPhysicalMaterial[] = [];
    // apply() sets each colour from the part's base on every frame; these are the first values.
    const [face, wall] = finishColours(part, this.theme);
    if (part.finish === "enamel") {
      // Lacquered enamel in Marker yellow. Clear coat gives the lacquer its crisp highlight; a trace of
      // self-colour keeps it reading as yellow rather than olive in the dark studio.
      out.push(
        new MeshPhysicalMaterial({
          color: new Color(ENAMEL),
          emissive: new Color(ENAMEL),
          emissiveIntensity: 0.2,
          metalness: 0,
          roughness: 0.38,
          clearcoat: 1,
          clearcoatRoughness: 0.12,
          envMapIntensity: 1.5,
        }),
      );
    } else if (part.finish === "polished") {
      // The G's arc. A mirror in a dark studio reads as black, so the finish is a touch softer
      // (highlights spread across the curve), brighter in the environment, and carries a thin clear
      // coat for a second, crisp glint.
      out.push(
        new MeshPhysicalMaterial({
          color: new Color(face),
          metalness: 1,
          roughness: 0.28,
          envMapIntensity: 1.8,
          clearcoat: lite ? 0 : 0.5,
          clearcoatRoughness: 0.1,
        }),
      );
    } else {
      const tex = brushed.clone();
      tex.center.set(0.5, 0.5);
      tex.rotation = part.grain;
      tex.repeat.set(0.6, 0.6);
      tex.needsUpdate = true;
      this.textures.push(tex);
      const bright = part.finish === "bright";
      const faceMat = new MeshPhysicalMaterial({
        color: new Color(face),
        metalness: 1,
        roughness: bright ? 0.4 : 0.42,
        roughnessMap: tex,
        anisotropy: lite ? 0 : 0.45,
        anisotropyRotation: part.grain,
        envMapIntensity: bright ? 1.05 : 1.15,
      });
      // Walls and bevels: machined, finer and brighter than the brushed faces. No grain map and no
      // anisotropy here: the face projection has no usable tangent direction on the walls.
      const wallMat = new MeshPhysicalMaterial({
        color: new Color(wall),
        metalness: 1,
        roughness: 0.24,
        envMapIntensity: 1.2,
      });
      out.push(faceMat, wallMat);
    }
    for (const m of out) {
      m.transparent = true; // parts fade in during the entrance; opaque in practice afterwards
      this.materials.push(m);
    }
    return out;
  }

  apply(pose: Pose): void {
    const g = pose.group;
    this.root.position.set(g.x, g.y, 0);
    this.root.scale.setScalar(g.scale);
    this.root.rotation.set(g.pitch, g.yaw, 0, "XYZ");
    if (this.scene.environmentRotation) this.scene.environmentRotation.set(0, pose.light, 0);

    this.parts.forEach((r, i) => {
      const p = pose.parts[i]!;
      const [cx, cy] = r.part.centroid;
      r.holder.position.set(cx + p.x, cy + p.y, p.z);
      r.holder.rotation.set(p.rx, p.ry, p.rz, "XYZ");
      r.holder.visible = p.opacity > 0.001;
      // Out of focus, a part recedes into the ground: on the dark theme it darkens; on the light
      // theme it fades, as the CSS tier's parts do.
      const light = this.theme === "light";
      const shade = 1 - p.dim * 0.78;
      const opacity = light ? p.opacity * (1 - p.dim * 0.62) : p.opacity;
      r.materials.forEach((m, k) => {
        m.opacity = opacity;
        m.depthWrite = opacity > 0.98;
        if (light) {
          m.color.copy(r.base[k]!);
          m.envMapIntensity = r.baseEnv[k]!;
        } else {
          m.color.copy(r.base[k]!).multiplyScalar(shade);
          m.envMapIntensity = r.baseEnv[k]! * (1 - p.dim * 0.7);
        }
      });

      const plate = pose.plates * (1 - p.dim * 0.55);
      const glass = PALETTE[this.theme].plate;
      r.plate.visible = pose.plates > 0.002;
      r.plate.position.set(p.x, 0, p.z - PLATE_OFFSET);
      r.plateMat.opacity = glass.opacity * plate;
      r.edgeMat.opacity = glass.edge * plate;
      r.artMat.opacity = 0.62 * pose.engrave * (1 - p.dim * 0.7);
    });
  }

  /**
   * Recolours the parts, plate edges and engravings for the page's theme, without a rebuild.
   * Resolves once the engravings are drawn again; the caller then renders a frame.
   */
  setTheme(theme: Theme): Promise<void> {
    if (theme === this.theme) return Promise.resolve();
    this.theme = theme;
    const pal = PALETTE[theme];
    const lite = this.lite;
    const jobs = this.parts.map((r, i) => {
      r.base = finishColours(r.part, theme).map((c) => new Color(c));
      r.edgeMat.color.set(pal.edge);
      paintPlate(r.plateMat, theme);
      return rasterise(engravingSvg(i, pal.art), lite ? 618 : 1236, lite ? 288 : 576).then(
        (tex) => {
          // A later switch, or disposal, wins over this one.
          if (this.disposed || this.theme !== theme) {
            tex.dispose();
            return;
          }
          const old = r.artMat.map;
          r.artMat.map = tex;
          r.artMat.needsUpdate = true;
          this.textures.push(tex);
          if (old) {
            old.dispose();
            this.textures.splice(this.textures.indexOf(old), 1);
          }
        },
      );
    });
    return Promise.all(jobs).then(() => {});
  }

  /** Screen positions (stage pixels, top-left origin) for the layer labels. */
  labelPoints(camera: Camera, width: number, height: number, out: LabelPoint[]): LabelPoint[] {
    this.root.updateMatrixWorld();
    this.parts.forEach((r, i) => {
      this.tmp.set(-PLATE.width / 2, PLATE.height / 2 + 5, 0).applyMatrix4(r.plate.matrixWorld);
      this.tmp.project(camera);
      out[i] = {
        x: (this.tmp.x * 0.5 + 0.5) * width,
        y: (-this.tmp.y * 0.5 + 0.5) * height,
        visible: r.plate.visible,
      };
    });
    return out;
  }

  dispose(): void {
    this.disposed = true;
    if (this.env) {
      this.scene.environment = null;
      this.env.dispose();
    }
    for (const t of this.textures) t.dispose();
    for (const g of this.geometries) g.dispose();
    for (const m of this.materials) m.dispose();
    this.scene.remove(this.key);
    this.key.dispose();
    this.parts = [];
  }
}
