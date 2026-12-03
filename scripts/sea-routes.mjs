/*
 * Sea routes of the logbook, for scripts/update-logbook.mjs: the track a yacht keeps from one point to
 * the next without touching the land of js/basemap.js, and how long it is.
 *
 * Leaflet draws a route as straight lines on the Web Mercator projection, so every computation here
 * works on that projection too: a leg that clears the land here clears it on the map.
 *
 * seaRoute() lays a grid over the leg and finds the shortest way through its water cells (A*):
 *   - a cell is water only if no coastline passes through it and its centre is off the land, so
 *     every cell the route uses is entirely at sea;
 *   - a step costs its true length, scaled by the cosine of the latitude, and more when the cell is
 *     close to the coast, so the route keeps an offing off capes where the water allows it;
 *   - the chain of cells is then straightened: a straight line replaces it wherever that line keeps
 *     the same offing, or follows the cells the route already used.
 * Ports lie in harbours, often closer to the coast than a cell: each is joined by a straight line to
 * the nearest open-water cell it can see without crossing land.
 */
import { readFileSync } from "node:fs";

const EARTH_RADIUS_NM = 3440.065;
const DEGREE = Math.PI / 180;

// Offing kept from the coast where the water is wide enough: so many nautical miles, and never less
// than so many cells, so that an ocean leg, on coarse cells, still stands clear of the capes.
const CLEARANCE_NM = 2;
const CLEARANCE_CELLS = 3;
// Extra cost of a step taken right against the coast, fading to nothing at CLEARANCE_NM.
const COAST_PENALTY = 3;
// Cells along the longer side of a leg's grid, and the finest cell: about 300 m, so that straits of a
// few hundred metres stay open.
const MAX_CELLS = 1400;
const MIN_CELL = 0.003 * DEGREE;
// How far, in cells, a port may lie from the first cell of open water.
const PORT_REACH = 16;
// Water around a leg, as a share of its span, doubled at each attempt while no way is found.
const MARGIN = 0.25;
const MIN_MARGIN = 0.25 * DEGREE;
const ATTEMPTS = 4;

const STEPS = [
  [1, 0, 1],
  [-1, 0, 1],
  [0, 1, 1],
  [0, -1, 1],
  [1, 1, Math.SQRT2],
  [1, -1, Math.SQRT2],
  [-1, 1, Math.SQRT2],
  [-1, -1, Math.SQRT2],
];

/** Web Mercator, in radians: x is the longitude, y grows northwards. */
function project([lat, lon]) {
  return [lon * DEGREE, Math.log(Math.tan(Math.PI / 4 + (lat * DEGREE) / 2))];
}

function unproject([x, y]) {
  return [(2 * Math.atan(Math.exp(y)) - Math.PI / 2) / DEGREE, x / DEGREE];
}

/** The land rings of js/basemap.js, projected, each with its bounding box. */
export function loadLand(file) {
  const text = readFileSync(file, "utf-8");
  const basemap = JSON.parse(text.slice(text.indexOf("{"), text.lastIndexOf("}") + 1));
  const rings = [];
  for (const feature of basemap.land.features) {
    const { type, coordinates } = feature.geometry;
    const polygons = type === "Polygon" ? [coordinates] : coordinates;
    for (const polygon of polygons) {
      for (const ring of polygon) {
        const points = ring.map(([lon, lat]) => project([lat, lon]));
        const xs = points.map((point) => point[0]);
        const ys = points.map((point) => point[1]);
        rings.push({ points, box: [Math.min(...xs), Math.min(...ys), Math.max(...xs), Math.max(...ys)] });
      }
    }
  }
  return rings;
}

function cross(o, a, b) {
  return (a[0] - o[0]) * (b[1] - o[1]) - (a[1] - o[1]) * (b[0] - o[0]);
}

function segmentsCross(a, b, c, d) {
  return cross(c, d, a) * cross(c, d, b) < 0 && cross(a, b, c) * cross(a, b, d) < 0;
}

function boxesMeet(a, b) {
  return a[0] <= b[2] && a[2] >= b[0] && a[1] <= b[3] && a[3] >= b[1];
}

/** Even-odd rule over every ring, so that lakes cut out of the land count as water. */
function onLand(point, rings) {
  let inside = false;
  for (const { points, box } of rings) {
    if (point[0] < box[0] || point[0] > box[2] || point[1] < box[1] || point[1] > box[3]) continue;
    for (let i = 0, j = points.length - 1; i < points.length; j = i++) {
      const [xi, yi] = points[i];
      const [xj, yj] = points[j];
      if (yi > point[1] !== yj > point[1] && point[0] < ((xj - xi) * (point[1] - yi)) / (yj - yi) + xi) inside = !inside;
    }
  }
  return inside;
}

/** Whether the straight line from a to b, projected, crosses a coastline. */
function crossesLand(a, b, rings) {
  const box = [Math.min(a[0], b[0]), Math.min(a[1], b[1]), Math.max(a[0], b[0]), Math.max(a[1], b[1])];
  return rings.some(({ points, box: ringBox }) => boxesMeet(ringBox, box) && points.some((point, i) => i > 0 && segmentsCross(a, b, points[i - 1], point)));
}

/** Problems of a route: a point on land, or a leg crossing a coastline. Empty when it stays at sea. */
export function landProblems(route, names, rings) {
  const problems = [];
  const points = route.map(project);
  points.forEach((point, index) => {
    if (onLand(point, rings)) problems.push(`"${names[index]}" is on land`);
  });
  for (let index = 1; index < points.length; index += 1) {
    if (crossesLand(points[index - 1], points[index], rings)) problems.push(`the leg "${names[index - 1]}" to "${names[index]}" crosses land`);
  }
  return problems;
}

/** Great-circle length of a route, in nautical miles. */
export function routeLength(route) {
  let total = 0;
  for (let index = 1; index < route.length; index += 1) {
    const [lat1, lon1] = route[index - 1].map((value) => value * DEGREE);
    const [lat2, lon2] = route[index].map((value) => value * DEGREE);
    const h = Math.sin((lat2 - lat1) / 2) ** 2 + Math.cos(lat1) * Math.cos(lat2) * Math.sin((lon2 - lon1) / 2) ** 2;
    total += 2 * EARTH_RADIUS_NM * Math.asin(Math.sqrt(h));
  }
  return total;
}

/**
 * Calls visit(cell) for every cell the segment a-b passes through, corners included; stops and
 * returns false as soon as visit returns false.
 */
function cellsOnSegment(grid, a, b, visit) {
  const { x0, y0, cell, width, height } = grid;
  const u0 = (a[0] - x0) / cell;
  const v0 = (a[1] - y0) / cell;
  const u1 = (b[0] - x0) / cell;
  const v1 = (b[1] - y0) / cell;
  const uLow = Math.min(u0, u1);
  const uHigh = Math.max(u0, u1);
  const lastColumn = Math.min(width - 1, Math.floor(uHigh));
  for (let column = Math.max(0, Math.floor(uLow)); column <= lastColumn; column += 1) {
    let va = v0;
    let vb = v1;
    if (u1 !== u0) {
      const ua = Math.max(column, uLow);
      const ub = Math.min(column + 1, uHigh);
      va = v0 + ((ua - u0) * (v1 - v0)) / (u1 - u0);
      vb = v0 + ((ub - u0) * (v1 - v0)) / (u1 - u0);
    }
    const lastRow = Math.min(height - 1, Math.floor(Math.max(va, vb)));
    for (let row = Math.max(0, Math.floor(Math.min(va, vb))); row <= lastRow; row += 1) {
      if (visit(row * width + column) === false) return false;
    }
  }
  return true;
}

/** The grid of a box: land where a coastline passes through a cell or covers its centre. */
function buildGrid(box, rings) {
  const [x0, y0, x1, y1] = box;
  const cell = Math.max(Math.max(x1 - x0, y1 - y0) / MAX_CELLS, MIN_CELL);
  const width = Math.ceil((x1 - x0) / cell);
  const height = Math.ceil((y1 - y0) / cell);
  const grid = { x0, y0, cell, width, height, land: new Uint8Array(width * height) };
  const crossings = Array.from({ length: height }, () => []);
  for (const ring of rings) {
    if (!boxesMeet(ring.box, box)) continue;
    const { points } = ring;
    for (let index = 1; index < points.length; index += 1) {
      const p = points[index - 1];
      const q = points[index];
      cellsOnSegment(grid, p, q, (at) => {
        grid.land[at] = 1;
      });
      const firstRow = Math.max(0, Math.ceil((Math.min(p[1], q[1]) - y0) / cell - 0.5));
      const lastRow = Math.min(height - 1, Math.floor((Math.max(p[1], q[1]) - y0) / cell - 0.5));
      for (let row = firstRow; row <= lastRow; row += 1) {
        const y = y0 + (row + 0.5) * cell;
        if (p[1] > y !== q[1] > y) crossings[row].push(p[0] + ((y - p[1]) * (q[0] - p[0])) / (q[1] - p[1]));
      }
    }
  }
  crossings.forEach((xs, row) => {
    xs.sort((a, b) => a - b);
    for (let index = 0; index + 1 < xs.length; index += 2) {
      const first = Math.max(0, Math.ceil((xs[index] - x0) / cell - 0.5));
      const last = Math.min(width - 1, Math.floor((xs[index + 1] - x0) / cell - 0.5));
      for (let column = first; column <= last; column += 1) grid.land[row * width + column] = 1;
    }
  });
  return grid;
}

const centre = (grid, at) => [grid.x0 + ((at % grid.width) + 0.5) * grid.cell, grid.y0 + (Math.floor(at / grid.width) + 0.5) * grid.cell];

/** Neighbours of a water cell a vessel can move to: water, and no corner of land cut on a diagonal. */
function forEachMove(grid, at, visit) {
  const { width, height, land } = grid;
  const column = at % width;
  const row = Math.floor(at / width);
  for (const [dx, dy, length] of STEPS) {
    const x = column + dx;
    const y = row + dy;
    if (x < 0 || y < 0 || x >= width || y >= height) continue;
    const next = y * width + x;
    if (land[next]) continue;
    if (dx && dy && (land[row * width + x] || land[y * width + column])) continue;
    visit(next, length);
  }
}

/** Distance of every cell to the nearest land cell, in cells (Chebyshev). */
function distanceToLand(grid) {
  const { width, height, land } = grid;
  const distance = new Uint16Array(width * height).fill(65535);
  const queue = new Int32Array(width * height);
  let tail = 0;
  for (let at = 0; at < land.length; at += 1) {
    if (land[at]) {
      distance[at] = 0;
      queue[tail++] = at;
    }
  }
  for (let head = 0; head < tail; head += 1) {
    const at = queue[head];
    const column = at % width;
    const row = Math.floor(at / width);
    for (const [dx, dy] of STEPS) {
      const x = column + dx;
      const y = row + dy;
      if (x < 0 || y < 0 || x >= width || y >= height) continue;
      const next = y * width + x;
      if (distance[next] > distance[at] + 1) {
        distance[next] = distance[at] + 1;
        queue[tail++] = next;
      }
    }
  }
  return distance;
}

/** A label per connected body of water, so that both ends of a leg are picked in the same one. */
function waterBodies(grid) {
  const body = new Int32Array(grid.land.length).fill(-1);
  const queue = new Int32Array(grid.land.length);
  let count = 0;
  for (let start = 0; start < body.length; start += 1) {
    if (grid.land[start] || body[start] >= 0) continue;
    body[start] = count;
    let tail = 0;
    queue[tail++] = start;
    for (let head = 0; head < tail; head += 1) {
      forEachMove(grid, queue[head], (next) => {
        if (body[next] < 0) {
          body[next] = count;
          queue[tail++] = next;
        }
      });
    }
    count += 1;
  }
  return body;
}

/** Water cells a port can reach in a straight line without crossing land, nearest first. */
function portExits(grid, port, rings) {
  const column = Math.floor((port[0] - grid.x0) / grid.cell);
  const row = Math.floor((port[1] - grid.y0) / grid.cell);
  const exits = [];
  for (let y = Math.max(0, row - PORT_REACH); y <= Math.min(grid.height - 1, row + PORT_REACH); y += 1) {
    for (let x = Math.max(0, column - PORT_REACH); x <= Math.min(grid.width - 1, column + PORT_REACH); x += 1) {
      const at = y * grid.width + x;
      if (grid.land[at]) continue;
      const [cx, cy] = centre(grid, at);
      exits.push({ at, distance: Math.hypot(cx - port[0], cy - port[1]) });
    }
  }
  exits.sort((a, b) => a.distance - b.distance);
  return exits.filter(({ at }, index) => index < 64 && !crossesLand(port, centre(grid, at), rings));
}

/** Cheapest chain of water cells from one cell to another, or null when there is none. */
function cheapestPath(grid, from, to, distance, clearance) {
  const { width, height, cell } = grid;
  const secant = new Float64Array(height);
  let largestY = 0;
  for (let row = 0; row < height; row += 1) {
    const y = grid.y0 + (row + 0.5) * cell;
    secant[row] = 1 / Math.cosh(y);
    largestY = Math.max(largestY, Math.abs(y));
  }
  const cheapestScale = 1 / Math.cosh(largestY);
  const target = centre(grid, to);
  const estimate = (at) => {
    const [x, y] = centre(grid, at);
    return (Math.hypot(x - target[0], y - target[1]) / cell) * cheapestScale;
  };

  const cost = new Float64Array(width * height).fill(Infinity);
  const previous = new Int32Array(width * height).fill(-1);
  const done = new Uint8Array(width * height);
  const heap = new MinHeap();
  cost[from] = 0;
  heap.push(estimate(from), from);
  while (heap.size) {
    const at = heap.pop();
    if (done[at]) continue;
    if (at === to) break;
    done[at] = 1;
    forEachMove(grid, at, (next, length) => {
      if (done[next]) return;
      const nearness = Math.max(0, (clearance - distance[next] + 1) / clearance);
      const step = length * secant[Math.floor(next / width)] * (1 + COAST_PENALTY * nearness);
      if (cost[at] + step < cost[next]) {
        cost[next] = cost[at] + step;
        previous[next] = at;
        heap.push(cost[next] + estimate(next), next);
      }
    });
  }
  if (cost[to] === Infinity) return null;
  const path = [];
  for (let at = to; at >= 0; at = previous[at]) path.push(at);
  return path.reverse();
}

class MinHeap {
  constructor() {
    this.keys = [];
    this.values = [];
  }

  get size() {
    return this.keys.length;
  }

  push(key, value) {
    const { keys, values } = this;
    let index = keys.length;
    keys.push(key);
    values.push(value);
    while (index > 0) {
      const parent = (index - 1) >> 1;
      if (keys[parent] <= key) break;
      keys[index] = keys[parent];
      values[index] = values[parent];
      index = parent;
    }
    keys[index] = key;
    values[index] = value;
  }

  pop() {
    const { keys, values } = this;
    const top = values[0];
    const lastKey = keys.pop();
    const lastValue = values.pop();
    if (keys.length) {
      let index = 0;
      for (;;) {
        let child = 2 * index + 1;
        if (child >= keys.length) break;
        if (child + 1 < keys.length && keys[child + 1] < keys[child]) child += 1;
        if (keys[child] >= lastKey) break;
        keys[index] = keys[child];
        values[index] = values[child];
        index = child;
      }
      keys[index] = lastKey;
      values[index] = lastValue;
    }
    return top;
  }
}

/**
 * Straightens the chain port, cells..., port: a straight line replaces part of it when every cell it
 * crosses keeps the full offing, or lies along the cells the route already used.
 */
function straighten(grid, nodes, allowed, rings) {
  const fits = (a, b) => {
    let touchesLand = false;
    const clear = cellsOnSegment(grid, a, b, (at) => {
      if (!allowed[at]) return false;
      if (grid.land[at]) touchesLand = true;
      return true;
    });
    return clear && !(touchesLand && crossesLand(a, b, rings));
  };
  const kept = [nodes[0]];
  for (let anchor = 0; anchor < nodes.length - 1; ) {
    let next = anchor + 1;
    while (next + 1 < nodes.length && fits(nodes[anchor], nodes[next + 1])) next += 1;
    kept.push(nodes[next]);
    anchor = next;
  }
  return kept;
}

/** One attempt at a leg inside a box; null when the box holds no way through. */
function routeInBox(box, from, to, rings) {
  const grid = buildGrid(box, rings);
  const distance = distanceToLand(grid);
  const body = waterBodies(grid);
  const middle = unproject([(from[0] + to[0]) / 2, (from[1] + to[1]) / 2]);
  const cellNm = (grid.cell / DEGREE) * 60 * Math.cos(middle[0] * DEGREE);
  const clearance = Math.max(CLEARANCE_CELLS, Math.round(CLEARANCE_NM / cellNm));

  const starts = portExits(grid, from, rings);
  const ends = portExits(grid, to, rings);
  let best = null;
  for (const start of starts) {
    for (const end of ends) {
      if (body[start.at] !== body[end.at]) continue;
      if (!best || start.distance + end.distance < best.start.distance + best.end.distance) best = { start, end };
    }
  }
  if (!best) return null;
  const path = cheapestPath(grid, best.start.at, best.end.at, distance, clearance);
  if (!path) return null;

  // Cells a straight line may cross: open water at the full offing, the route's own cells and their
  // neighbours, and the way out of each port.
  const allowed = new Uint8Array(grid.land.length);
  for (let at = 0; at < allowed.length; at += 1) if (!grid.land[at] && distance[at] >= clearance) allowed[at] = 1;
  for (const at of path) {
    const column = at % grid.width;
    const row = Math.floor(at / grid.width);
    for (let y = Math.max(0, row - 1); y <= Math.min(grid.height - 1, row + 1); y += 1) {
      for (let x = Math.max(0, column - 1); x <= Math.min(grid.width - 1, column + 1); x += 1) {
        if (!grid.land[y * grid.width + x]) allowed[y * grid.width + x] = 1;
      }
    }
  }
  const openUp = (at) => {
    allowed[at] = 1;
  };
  cellsOnSegment(grid, from, centre(grid, path[0]), openUp);
  cellsOnSegment(grid, centre(grid, path.at(-1)), to, openUp);

  const nodes = [from, ...path.map((at) => centre(grid, at)), to];
  return straighten(grid, nodes, allowed, rings);
}

/**
 * The track of a yacht from one point to another, as [[lat, lon], ...] from `from` to `to`.
 * Throws when the land leaves no way through, or a port is too far from open water.
 */
export function seaRoute(from, to, rings) {
  const a = project(from);
  const b = project(to);
  for (const [point, projected] of [
    [from, a],
    [to, b],
  ]) {
    if (onLand(projected, rings)) throw new Error(`[${point}] is on land`);
  }
  const span = Math.max(Math.abs(a[0] - b[0]), Math.abs(a[1] - b[1]));
  let margin = Math.max(span * MARGIN, MIN_MARGIN);
  for (let attempt = 0; attempt < ATTEMPTS; attempt += 1, margin *= 2) {
    const box = [Math.min(a[0], b[0]) - margin, Math.min(a[1], b[1]) - margin, Math.max(a[0], b[0]) + margin, Math.max(a[1], b[1]) + margin];
    const route = routeInBox(box, a, b, rings);
    if (route) return route.map(unproject);
  }
  throw new Error(`no way by sea from [${from}] to [${to}]`);
}
