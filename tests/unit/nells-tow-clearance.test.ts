import { expect, test } from 'vitest';
import { Vector3, Mesh, Scene } from 'three';
import { initial } from '../../src/game/rules';
import { nellsTow as level } from '../../src/levels/level';
import {
  createWorkingSkiff,
  mooredPose,
  attachedPose,
  changingLine,
  travelingSkiff,
  TowSkiff,
  cleat,
  type SkiffPose,
} from '../../src/scene/tow-skiff';
import { ferry } from '../../src/scene/models';
import { berthHeading, planJourney, sampleJourney } from '../../src/scene/motion';
import { getLevelPaths, samplePath } from '../../src/scene/paths';
type P = [number, number];
const cross = (a: P, b: P, c: P) => (b[0] - a[0]) * (c[1] - a[1]) - (b[1] - a[1]) * (c[0] - a[0]);
function outline(group: ReturnType<typeof ferry>) {
  const all: P[] = [];
  group.updateMatrixWorld(true);
  group.traverse((o) => {
    if (o instanceof Mesh) {
      const attr = o.geometry.getAttribute('position');
      for (let i = 0; i < attr.count; i++) {
        const v = new Vector3().fromBufferAttribute(attr, i).applyMatrix4(o.matrixWorld);
        all.push([v.x, v.z]);
      }
    }
  });
  all.sort((a, b) => a[0] - b[0] || a[1] - b[1]);
  function half(points: P[]) {
    const hull: P[] = [];
    for (const p of points) {
      while (hull.length >= 2 && cross(hull.at(-2)!, hull.at(-1)!, p) <= 0) hull.pop();
      hull.push(p);
    }
    return hull.slice(0, -1);
  }
  return [...half(all), ...half(all.reverse())];
}
const ship = outline(ferry()),
  tender = outline(createWorkingSkiff());
function placed(poly: P[], pose: SkiffPose): P[] {
  const s = Math.sin(pose.angle),
    c = Math.cos(pose.angle);
  return poly.map(([x, z]) => [x * c + z * s + pose.position.x, -x * s + z * c + pose.position.z]);
}
function hit(a: P[], b: P[]) {
  // separating axis for the convex cove outlines and both actual hulls
  for (const poly of [a, b])
    for (let i = 0; i < poly.length; i++) {
      const p = poly[i],
        q = poly[(i + 1) % poly.length],
        x = q[1] - p[1],
        z = p[0] - q[0];
      let A = Infinity,
        B = -Infinity,
        C = Infinity,
        D = -Infinity;
      for (const v of a) {
        const d = v[0] * x + v[1] * z;
        A = Math.min(A, d);
        B = Math.max(B, d);
      }
      for (const v of b) {
        const d = v[0] * x + v[1] * z;
        C = Math.min(C, d);
        D = Math.max(D, d);
      }
      if (B < C || D < A) return false;
    }
  return true;
}
const obstacles = [
  ...level.world.islands.map((i) => ({ id: i.id, poly: i.footprintXZ as P[] })),
  ...level.piers.map((p) => {
    const [x, z] = p.positionXZ,
      w = p.width / 2 + 0.075,
      end = p.landAnchorXZ[1] - 0.075;
    return {
      id: p.id,
      poly: [
        [x - w, z + 0.095],
        [x + w, z + 0.095],
        [x + w, end],
        [x - w, end],
      ] as P[],
    };
  }),
];
function check(boat: SkiffPose, skiff: SkiffPose) {
  const a = placed(ship, boat),
    b = placed(tender, skiff);
  return [
    ...(hit(a, b) ? ['hulls'] : []),
    ...obstacles.filter((o) => hit(o.poly, b)).map((o) => o.id),
  ];
}
const paths = getLevelPaths(level);
test('the painter stays fast at both ends while turning and its span clears the banks and piles', () => {
  const hull = ferry(),
    rig = new TowSkiff(level, new Scene(), hull);
  const water = 0.36,
    draftOffset = -0.04,
    base = initial(level),
    failures = new Set<string>();
  const endpoint = (mesh: Mesh, sign: number) => mesh.localToWorld(new Vector3(0, sign * 0.5, 0));
  for (const edge of level.edges.filter((e) => !e.towBlocked))
    for (const reverse of [false, true])
      for (const sign of [-1, 1]) {
        const from = edge.nodes[+reverse],
          to = edge.nodes[+!reverse],
          path = paths.get(edge.id)!;
        const route = planJourney(path, (sign * Math.PI) / 2, reverse, {
          fromBerth: (sign * Math.PI) / 2,
          toBerth: berthHeading(level, to, samplePath(path, path.length, reverse).angle)!,
        });
        const before = {
          ...base,
          boatNodeId: from,
          skiff: { status: 'attached' as const, nodeId: from, arrivalFrom: null },
        };
        const after = {
          ...base,
          boatNodeId: to,
          skiff: { status: 'attached' as const, nodeId: to, arrivalFrom: from },
        };
        for (let i = 0; i <= 100; i++) {
          const t = i / 100,
            boat = sampleJourney(route, t);
          rig.paint(before, after, boat.angle, water, draftOffset, t, route, true);
          const meshes = rig.rope.children as Mesh[];
          const stern = new Vector3(0, draftOffset + 0.34, -0.79)
            .applyAxisAngle(new Vector3(0, 1, 0), boat.angle)
            .add(boat.position);
          stern.y += water;
          const bow = rig.root.localToWorld(new Vector3(0, 0.237, 0.485));
          if (
            stern.distanceTo(endpoint(meshes[0], -1)) > 1e-6 ||
            bow.distanceTo(endpoint(meshes.at(-1)!, 1)) > 1e-6
          )
            failures.add(edge.id + ' loose line');
          for (const mesh of meshes) {
            const [x, z] = [mesh.position.x, mesh.position.z],
              r = 0.025;
            const footprint: P[] = [
              [x - r, z - r],
              [x + r, z - r],
              [x + r, z + r],
              [x - r, z + r],
            ];
            for (const ob of obstacles)
              if (hit(footprint, ob.poly)) failures.add(edge.id + ' rope on ' + ob.id);
          }
        }
      }
  expect([...failures]).toEqual([]);
  expect(cleat(level, 'yard').y).toBeLessThan(water);
  expect(cleat(level, 'mooring').y).toBeGreaterThan(water);
});
test('both working hulls stay apart and clear of banks and dock piles on every permitted approach, including a reverse departure', () => {
  const failures = new Map<string, string>();
  for (const edge of level.edges.filter((e) => !e.towBlocked))
    for (const reverse of [false, true])
      for (const direction of [-1, 1]) {
        const from = edge.nodes[+reverse],
          to = edge.nodes[+!reverse],
          path = paths.get(edge.id)!;
        const plan = planJourney(path, (direction * Math.PI) / 2, reverse, {
          fromBerth: (direction * Math.PI) / 2,
          toBerth: berthHeading(level, to, samplePath(path, path.length, reverse).angle)!,
        });
        for (let i = 0; i <= 300; i++) {
          const t = i / 300,
            boat = sampleJourney(plan, t),
            skiff = travelingSkiff(level, from, to, plan, t);
          for (const h of check(boat, skiff)) {
            const k = [edge.id, reverse, direction, h].join('/');
            if (!failures.has(k)) failures.set(k, 't=' + t.toFixed(3));
          }
        }
        expect(travelingSkiff(level, from, to, plan, 1)).toEqual(
          attachedPose(level, to, plan.toAngle),
        );
      }
  expect([...failures]).toEqual([]);
});
test('taking and securing the line, including the final Harbor delivery, clears hulls and piers on either berth heading', () => {
  const failures = new Map<string, string>();
  for (const id of ['yard', 'mooring', 'harbor'])
    for (const sign of [-1, 1]) {
      const node = level.nodes.find((n) => n.id === id)!,
        heading = (sign * Math.PI) / 2;
      const boat = {
        position: new Vector3(node.positionXZ[0], 0, node.positionXZ[1]),
        angle: heading,
      };
      for (let i = 0; i <= 240; i++) {
        const t = i / 240,
          skiff = changingLine(level, id, heading, true, t);
        for (const h of check(boat, skiff)) {
          const k = [id, sign, h].join('/');
          if (!failures.has(k)) failures.set(k, 't=' + t.toFixed(3));
        }
      }
      expect(
        changingLine(level, id, heading, true, 0).position.distanceTo(
          mooredPose(level, id).position,
        ),
      ).toBeLessThan(1e-8);
    }
  expect([...failures]).toEqual([]);
});
test('a moored or delivered skiff stays clear when the ferry passes alone, and no sailing frame jumps across the basin', () => {
  const failures = new Set<string>();
  for (const edge of level.edges)
    for (const reverse of [false, true])
      for (const direction of [-1, 1]) {
        const from = edge.nodes[+reverse],
          to = edge.nodes[+!reverse],
          path = paths.get(edge.id)!;
        const plan = planJourney(path, (direction * Math.PI) / 2, reverse, {
          fromBerth: berthHeading(level, from, (direction * Math.PI) / 2) ?? undefined,
          toBerth:
            berthHeading(level, to, samplePath(path, path.length, reverse).angle) ?? undefined,
        });
        let previous: SkiffPose | undefined;
        for (let i = 0; i <= 300; i++) {
          const boat = sampleJourney(plan, i / 300);
          for (const id of ['yard', 'mooring', 'harbor'])
            if (hit(placed(ship, boat), placed(tender, mooredPose(level, id))))
              failures.add(edge.id + ' crosses moored ' + id);
          if (!edge.towBlocked) {
            const now = travelingSkiff(level, from, to, plan, i / 300);
            if (previous && now.position.distanceTo(previous.position) > 0.23)
              failures.add(edge.id + ' position discontinuity');
            if (
              previous &&
              Math.abs(
                Math.atan2(
                  Math.sin(now.angle - previous.angle),
                  Math.cos(now.angle - previous.angle),
                ),
              ) > 0.32
            )
              failures.add(edge.id + ' heading discontinuity');
            previous = now;
          }
        }
      }
  expect([...failures]).toEqual([]);
});
