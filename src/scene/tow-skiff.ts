import * as T from 'three';
import type { Level } from '../levels/level';
import type { State } from '../game/rules';
import { animal, box, cylinder, mesh } from './models';
import { passengerScale } from './ferry-profile';
import { angularChange, sampleJourney, type JourneyPlan } from './motion';
import { samplePath } from './paths';

const up = new T.Vector3(0, 1, 0);
const easing = (t: number) => T.MathUtils.smoothstep(t, 0, 1);
const direction = (angle: number) => new T.Vector3(Math.sin(angle), 0, Math.cos(angle));
export type SkiffPose = { position: T.Vector3; angle: number };

export function createWorkingSkiff() {
  const root = new T.Group();
  root.name = 'nells-empty-working-skiff';
  // Broad transom aft; narrowing clinker sides and a lifted, pointed stem forward (+Z).
  const stations = [
    [-0.56, 0.17, 0.13],
    [-0.44, 0.245, 0.12],
    [-0.18, 0.29, 0.108],
    [0.09, 0.28, 0.112],
    [0.32, 0.206, 0.139],
    [0.49, 0.104, 0.177],
    [0.588, 0.012, 0.213],
  ];
  function strake(
    bottom: number,
    top: number,
    lowerWidth: number,
    upperWidth: number,
    color: string,
  ) {
    const verts: number[] = [];
    function row(q: number[], h: number, width: number, side: number) {
      return [side * q[1] * width, -0.105 + q[2] * h + 0.105 * h, q[0] * (0.89 + 0.11 * h)];
    }
    function quad(a: number[], b: number[], c: number[], d: number[]) {
      verts.push(...a, ...b, ...c, ...a, ...c, ...d, ...a, ...c, ...b, ...a, ...d, ...c);
    }
    for (const side of [-1, 1])
      for (let i = 1; i < stations.length; i++) {
        const a = stations[i - 1],
          b = stations[i];
        quad(
          row(a, bottom, lowerWidth, side),
          row(b, bottom, lowerWidth, side),
          row(b, top, upperWidth, side),
          row(a, top, upperWidth, side),
        );
      }
    for (const a of [stations[0], stations.at(-1)!])
      quad(
        row(a, bottom, lowerWidth, -1),
        row(a, bottom, lowerWidth, 1),
        row(a, top, upperWidth, 1),
        row(a, top, upperWidth, -1),
      );
    const g = new T.BufferGeometry();
    g.setAttribute('position', new T.Float32BufferAttribute(verts, 3));
    g.computeVertexNormals();
    mesh(g, color, root);
  }
  strake(0, 0.37, 0.45, 0.76, '#925d42');
  strake(0.37, 0.7, 0.76, 0.95, '#57958a');
  strake(0.7, 0.9, 0.96, 1, '#acc4a6');
  strake(0.9, 1, 1, 1.035, '#f3d390');
  for (const x of [-0.12, -0.06, 0, 0.06, 0.12])
    box(root, '#b17f4b', [0.059, 0.028, 0.76 - Math.abs(x) * 0.9], [x, 0.005, -0.05], 0.008);
  for (const [z, w] of [
    [-0.31, 0.46],
    [0.14, 0.47],
  ])
    box(root, '#dbaf71', [w, 0.044, 0.1], [0, 0.105, z], 0.014);
  for (const side of [-1, 1]) {
    const oar = cylinder(root, '#8e5e3a', 0.014, 0.017, 0.57, [side * 0.139, 0.129, -0.05], 8);
    oar.rotation.x = Math.PI / 2;
    oar.rotation.z = side * 0.09;
  }
  cylinder(root, '#765440', 0.033, 0.026, 0.07, [0, 0.212, 0.485], 9);
  return root;
}

function stop(level: Level, id: string) {
  const [x, z] = level.nodes.find((n) => n.id === id)!.positionXZ;
  return new T.Vector3(x, 0, z);
}
export function cleat(level: Level, id: string) {
  const p = level.piers.find((p) => p.nodeId === id)!;
  return new T.Vector3(
    p.positionXZ[0] - p.width / 2 + 0.065,
    p.elevation * 0.18 - 0.028,
    p.positionXZ[1] - 0.27,
  );
}
export function mooredPose(level: Level, id: string): SkiffPose {
  const position = stop(level, id).add(new T.Vector3(-1.3, 0, -1.34));
  return { position, angle: Math.PI / 2 };
}
// At a dock the short painter lies off the stern quarter, on open water.
export function attachedPose(level: Level, id: string, heading: number): SkiffPose {
  const offset = direction(heading).multiplyScalar(-1.22);
  offset.z += 1.0;
  return { position: stop(level, id).add(offset), angle: Math.atan2(Math.sin(heading) * 0.43, -1) };
}
function sweep(a: T.Vector3, b: T.Vector3, t: number) {
  // All three turning basins open toward +Z. Unwrapped angles swing through
  // open water even on a reversed departure, never through the dock's piles.
  const phi = T.MathUtils.lerp(Math.atan2(a.x, a.z), Math.atan2(b.x, b.z), t);
  return direction(phi).multiplyScalar(T.MathUtils.lerp(a.length(), b.length(), t));
}
export function travelingSkiff(
  level: Level,
  from: string,
  to: string,
  plan: JourneyPlan,
  t: number,
): SkiffPose {
  const ferry = sampleJourney(plan, t),
    d = ferry.distance,
    length = plan.path.length;
  const start = attachedPose(level, from, plan.fromAngle),
    end = attachedPose(level, to, plan.toAngle);
  if (t <= 0) return start;
  if (t >= 1) return end;
  const lag = 1.69;
  const older = samplePath(plan.path, Math.max(0, d - lag), plan.reverse);
  const trail = older.position
    .addScaledVector(older.tangent, Math.min(0, d - lag))
    .sub(ferry.position);
  trail.setLength(Math.max(1.56, trail.length()));
  const offset =
    d < lag ? sweep(start.position.clone().sub(stop(level, from)), trail, easing(d / lag)) : trail;
  const eased =
    length - d < 1.6
      ? sweep(offset, end.position.clone().sub(stop(level, to)), 1 - easing((length - d) / 1.6))
      : offset;
  const position = ferry.position.clone().add(eased);
  const eye = ferry.position.clone().addScaledVector(direction(ferry.angle), -0.79);
  return { position, angle: Math.atan2(eye.x - position.x, eye.z - position.z) };
}
export function changingLine(
  level: Level,
  id: string,
  heading: number,
  attaching: boolean,
  t: number,
): SkiffPose {
  const berth = mooredPose(level, id),
    tail = attachedPose(level, id, heading),
    center = stop(level, id);
  const p = easing(attaching ? t : 1 - t);
  const position = center
    .clone()
    .add(sweep(berth.position.clone().sub(center), tail.position.clone().sub(center), p));
  return { position, angle: berth.angle + angularChange(berth.angle, tail.angle) * p };
}

const segmentCount = 8;
export class TowSkiff {
  root = createWorkingSkiff();
  rope = new T.Group();
  private segments: T.Mesh[] = [];
  private wake = new T.Group();
  constructor(
    private level: Level,
    scene: T.Scene,
    hull: T.Group,
  ) {
    scene.add(this.root, this.rope, this.wake);
    this.rope.name = 'skiff-painter';
    for (let i = 0; i < segmentCount; i++)
      this.segments.push(cylinder(this.rope, '#e9cc90', 0.024, 0.024, 1, [0, 0, 0], 7));
    const hitch = cylinder(hull, '#725444', 0.045, 0.038, 0.13, [0, 0.275, -0.79], 10);
    hitch.name = 'stern-tow-bitt';
    for (const p of level.piers) {
      const c = cleat(level, p.nodeId);
      cylinder(scene, '#6d5641', 0.047, 0.042, 0.093, [c.x, c.y - 0.034, c.z], 8);
      box(scene, '#c89e62', [0.145, 0.044, 0.046], [c.x, c.y + 0.014, c.z]);
    }
    const home = level.piers.find((p) => p.isDeliveryPier)!;
    const nell = animal('beaver', 0);
    nell.name = 'nell-awaiting-skiff';
    nell.scale.set(...passengerScale('beaver'));
    nell.position.set(
      home.landAnchorXZ[0] - 1.06,
      home.elevation * 0.18 + 0.022,
      home.landAnchorXZ[1] - 0.16,
    );
    nell.rotation.y = -0.32;
    scene.add(nell);
    for (const side of [-1, 1]) {
      const arc = new T.QuadraticBezierCurve3(
        new T.Vector3(side * 0.22, 0, -0.1),
        new T.Vector3(side * 0.31, 0, -0.61),
        new T.Vector3(side * 0.41, 0, -0.76),
      );
      const w = mesh(new T.TubeGeometry(arc, 9, 0.016, 5, false), '#acd1bc', this.wake);
      w.receiveShadow = w.castShadow = false;
    }
  }
  paint(
    before: State,
    after: State,
    heading: number,
    water: number,
    hullY: number,
    progress = 1,
    journey: JourneyPlan | null = null,
    moving = false,
  ) {
    const s = after.skiff!,
      previous = before.skiff!;
    const changed = (previous.status === 'attached') !== (s.status === 'attached');
    const pose = changed
      ? changingLine(this.level, after.boatNodeId, heading, s.status === 'attached', progress)
      : s.status !== 'attached'
        ? mooredPose(this.level, s.nodeId)
        : journey
          ? travelingSkiff(this.level, before.boatNodeId, after.boatNodeId, journey, progress)
          : attachedPose(this.level, after.boatNodeId, heading);
    this.root.position.copy(pose.position).y = water;
    this.root.rotation.y = pose.angle;
    this.wake.position.copy(this.root.position).y += 0.035;
    this.wake.rotation.y = pose.angle;
    this.wake.visible = moving && progress > 0.13 && progress < 0.9 && s.status === 'attached';
    const ferry = journey
      ? sampleJourney(journey, progress)
      : { position: stop(this.level, after.boatNodeId), angle: heading };
    const stern = ferry.position.clone().addScaledVector(direction(ferry.angle), -0.79);
    stern.y = water + hullY + 0.34;
    const berth = cleat(this.level, s.nodeId);
    const onBitt = changed
      ? s.status === 'attached'
        ? progress > 0
        : progress < 1
      : s.status === 'attached';
    const anchor = onBitt ? stern : berth;
    const bow = pose.position.clone().addScaledVector(direction(pose.angle), 0.485);
    bow.y = water + 0.237;
    const points = Array.from({ length: segmentCount + 1 }, (_, i) => {
      const u = i / segmentCount,
        p = anchor.clone().lerp(bow, u);
      if (i > 0 && i < segmentCount)
        p.y = Math.max(Math.min(anchor.y, water + 0.026), p.y - 0.1 * 4 * u * (1 - u));
      return p;
    });
    this.segments.forEach((g, i) => {
      const a = points[i],
        b = points[i + 1],
        dir = b.clone().sub(a);
      g.position.copy(a).lerp(b, 0.5);
      g.scale.y = dir.length();
      g.quaternion.setFromUnitVectors(up, dir.normalize());
    });
  }
}
