/*
 * Letter flags of the International Code of Signals, drawn as inline SVG on a 30 x 22 grid.
 *
 * Colours are those of the code: yellow, blue, red, black and white. Every letter is drawn
 * except Y; a letter without a drawing renders as a plain tile carrying the letter, so that a
 * word never loses a flag. Each flag gets a faint outline, without which the white flags
 * would vanish on the cream page.
 */
(function () {
  "use strict";

  const SVG_NS = "http://www.w3.org/2000/svg";
  const WIDTH = 30;
  const HEIGHT = 22;
  const MID_X = WIDTH / 2;
  const MID_Y = HEIGHT / 2;

  const YELLOW = "#f5c518";
  const BLUE = "#1f4e9c";
  const RED = "#d62f2f";
  const BLACK = "#141414";
  const WHITE = "#ffffff";

  // Inset by a fraction of a unit so that the outline is not clipped by the edge of the drawing.
  const RECTANGLE_OUTLINE = "0.3,0.3 29.7,0.3 29.7,21.7 0.3,21.7";
  const SWALLOWTAIL = "0,0 30,0 22,11 30,22 0,22";

  const rect = (x, y, width, height, fill) => ["rect", { x, y, width, height, fill }];
  const polygon = (points, fill) => ["polygon", { points, fill }];
  const circle = (cx, cy, r, fill) => ["circle", { cx, cy, r, fill }];
  const line = (x1, y1, x2, y2, stroke) => ["line", { x1, y1, x2, y2, stroke, "stroke-width": 4 }];
  const field = (fill) => rect(0, 0, WIDTH, HEIGHT, fill);

  const horizontalStripes = (colors) =>
    colors.map((fill, index) => rect(0, (HEIGHT / colors.length) * index, WIDTH, HEIGHT / colors.length, fill));
  const verticalStripes = (colors) =>
    colors.map((fill, index) => rect((WIDTH / colors.length) * index, 0, WIDTH / colors.length, HEIGHT, fill));
  // Quartered: the first colour at the top left and bottom right.
  const quarters = (first, second) => [field(first), rect(MID_X, 0, MID_X, MID_Y, second), rect(0, MID_Y, MID_X, MID_Y, second)];
  const centreSquare = (fieldColor, squareColor) => [field(fieldColor), rect(10, 7, 10, 8, squareColor)];
  const centreCross = (fieldColor, crossColor) => [field(fieldColor), rect(13, 0, 4, HEIGHT, crossColor), rect(0, 9, WIDTH, 4, crossColor)];
  const saltire = (fieldColor, crossColor) => [field(fieldColor), line(0, 0, WIDTH, HEIGHT, crossColor), line(WIDTH, 0, 0, HEIGHT, crossColor)];
  // Four by four, blue at the top left.
  const checkerboard = (first, second) => {
    const cells = [];
    for (let row = 0; row < 4; row += 1) {
      for (let column = 0; column < 4; column += 1) {
        cells.push(rect((WIDTH / 4) * column, (HEIGHT / 4) * row, WIDTH / 4, HEIGHT / 4, (row + column) % 2 === 0 ? first : second));
      }
    }
    return cells;
  };

  const FLAGS = {
    A: { outline: SWALLOWTAIL, shapes: [polygon(SWALLOWTAIL, BLUE), rect(0, 0, MID_X, HEIGHT, WHITE)] },
    B: { outline: SWALLOWTAIL, shapes: [polygon(SWALLOWTAIL, RED)] },
    C: horizontalStripes([BLUE, WHITE, RED, WHITE, BLUE]),
    D: [field(YELLOW), rect(0, 5.5, WIDTH, 11, BLUE)],
    E: horizontalStripes([BLUE, RED]),
    F: [field(WHITE), polygon("15,0 30,11 15,22 0,11", RED)],
    G: verticalStripes([YELLOW, BLUE, YELLOW, BLUE, YELLOW, BLUE]),
    H: verticalStripes([WHITE, RED]),
    I: [field(YELLOW), circle(MID_X, MID_Y, 6, BLACK)],
    J: horizontalStripes([BLUE, WHITE, BLUE]),
    K: verticalStripes([YELLOW, BLUE]),
    L: quarters(YELLOW, BLACK),
    M: saltire(BLUE, WHITE),
    N: checkerboard(BLUE, WHITE),
    O: [polygon("0,0 0,22 30,22", YELLOW), polygon("0,0 30,0 30,22", RED)],
    P: centreSquare(BLUE, WHITE),
    Q: [field(YELLOW)],
    R: centreCross(RED, YELLOW),
    S: centreSquare(WHITE, BLUE),
    T: verticalStripes([RED, WHITE, BLUE]),
    U: quarters(RED, WHITE),
    V: saltire(WHITE, RED),
    W: [field(BLUE), rect(4, 4, 22, 14, WHITE), rect(9, 8, 12, 6, RED)],
    X: centreCross(WHITE, BLUE),
    Z: [
      polygon("0,0 30,0 15,11", YELLOW),
      polygon("30,0 30,22 15,11", BLUE),
      polygon("0,22 30,22 15,11", RED),
      polygon("0,0 0,22 15,11", BLACK),
    ],
  };

  function svgElement(tag, attributes) {
    const element = document.createElementNS(SVG_NS, tag);
    for (const [name, value] of Object.entries(attributes)) {
      if (value !== undefined && value !== null) element.setAttribute(name, String(value));
    }
    return element;
  }

  function drawingOf(letter) {
    const flag = FLAGS[letter];
    if (!flag) return null;
    return Array.isArray(flag) ? { outline: RECTANGLE_OUTLINE, shapes: flag } : flag;
  }

  /** The flag of one letter, as a decorative SVG element. */
  function create(letter, options = {}) {
    const key = String(letter).toUpperCase();
    const svg = svgElement("svg", {
      viewBox: `0 0 ${WIDTH} ${HEIGHT}`,
      width: WIDTH,
      height: HEIGHT,
      class: options.className,
      "aria-hidden": "true",
      focusable: "false",
      "data-letter": key,
    });
    const drawing = drawingOf(key);
    if (drawing) {
      for (const [tag, attributes] of drawing.shapes) svg.append(svgElement(tag, attributes));
    } else {
      svg.append(svgElement("rect", { x: 0, y: 0, width: WIDTH, height: HEIGHT, fill: WHITE }));
      const text = svgElement("text", { x: MID_X, y: 15.5, "text-anchor": "middle", "font-size": 11, "font-family": "sans-serif", fill: BLACK });
      text.textContent = key;
      svg.append(text);
    }
    svg.append(
      svgElement("polygon", {
        points: drawing ? drawing.outline : RECTANGLE_OUTLINE,
        fill: "none",
        stroke: BLACK,
        "stroke-opacity": 0.35,
        "stroke-width": 1,
        "vector-effect": "non-scaling-stroke",
      })
    );
    return svg;
  }

  window.SignalFlags = Object.freeze({ create, letters: Object.freeze(Object.keys(FLAGS)) });
})();
