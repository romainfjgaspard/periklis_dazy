/*
 * National flags for the language switch, drawn as inline SVG in a 3:2 box (30 x 20 units).
 *
 * Simplified for a 24-pixel button: Spain is drawn without its coat of arms, as on its civil
 * flag, and the Union Jack, whose own ratio is 2:1, is cropped at both ends to fill the box.
 */
(function () {
  "use strict";

  const SVG_NS = "http://www.w3.org/2000/svg";
  const WIDTH = 30;
  const HEIGHT = 20;
  const OUTLINE = "#141414";

  // Each drawing is a tree of [tag, attributes, children]. A function receives a prefix that
  // keeps the ids of clip paths unique when the same flag is drawn more than once.
  const rect = (x, y, width, height, fill) => ["rect", { x, y, width, height, fill }];

  const horizontalStripes = (colors) =>
    colors.map((fill, index) => rect(0, (HEIGHT / colors.length) * index, WIDTH, HEIGHT / colors.length, fill));
  const verticalStripes = (colors) =>
    colors.map((fill, index) => rect((WIDTH / colors.length) * index, 0, WIDTH / colors.length, HEIGHT, fill));

  function greece() {
    const blue = "#0d5eaf";
    const stripe = HEIGHT / 9;
    const canton = stripe * 5;
    return [
      ...horizontalStripes([blue, "#ffffff", blue, "#ffffff", blue, "#ffffff", blue, "#ffffff", blue]),
      rect(0, 0, canton, canton, blue),
      rect((canton - stripe) / 2, 0, stripe, canton, "#ffffff"),
      rect(0, (canton - stripe) / 2, canton, stripe, "#ffffff"),
    ];
  }

  // The Union Jack in its own 60 x 30 grid, with the red saltire counterchanged.
  function unitedKingdom(prefix) {
    const field = `${prefix}-field`;
    const quarters = `${prefix}-quarters`;
    const diagonals = "M0,0 L60,30 M60,0 L0,30";
    const cross = "M30,0 v30 M0,15 h60";
    return [
      [
        "svg",
        { x: 0, y: 0, width: WIDTH, height: HEIGHT, viewBox: "0 0 60 30", preserveAspectRatio: "xMidYMid slice" },
        [
          [
            "defs",
            {},
            [
              ["clipPath", { id: field }, [["path", { d: "M0,0 v30 h60 v-30 z" }]]],
              ["clipPath", { id: quarters }, [["path", { d: "M30,15 h30 v15 z v15 h-30 z h-30 v-15 z v-15 h30 z" }]]],
            ],
          ],
          [
            "g",
            { "clip-path": `url(#${field})` },
            [
              ["path", { d: "M0,0 v30 h60 v-30 z", fill: "#012169" }],
              ["path", { d: diagonals, stroke: "#ffffff", "stroke-width": 6 }],
              ["path", { d: diagonals, "clip-path": `url(#${quarters})`, stroke: "#c8102e", "stroke-width": 4 }],
              ["path", { d: cross, stroke: "#ffffff", "stroke-width": 10 }],
              ["path", { d: cross, stroke: "#c8102e", "stroke-width": 6 }],
            ],
          ],
        ],
      ],
    ];
  }

  const FLAGS = {
    de: () => horizontalStripes(["#000000", "#dd0000", "#ffce00"]),
    es: () => [rect(0, 0, WIDTH, HEIGHT, "#aa151b"), rect(0, HEIGHT / 4, WIDTH, HEIGHT / 2, "#f1bf00")],
    fr: () => verticalStripes(["#0055a4", "#ffffff", "#ef4135"]),
    gb: unitedKingdom,
    gr: greece,
  };

  let drawn = 0;

  function build([tag, attributes, children]) {
    const element = document.createElementNS(SVG_NS, tag);
    for (const [name, value] of Object.entries(attributes)) element.setAttribute(name, String(value));
    for (const child of children || []) element.append(build(child));
    return element;
  }

  /** The flag of a country (ISO 3166 alpha-2 code, lower case), as a decorative SVG element. */
  function create(code, options = {}) {
    const draw = FLAGS[code];
    if (!draw) throw new Error(`No flag drawn for "${code}"`);
    drawn += 1;
    const svg = build([
      "svg",
      { viewBox: `0 0 ${WIDTH} ${HEIGHT}`, width: WIDTH, height: HEIGHT, "aria-hidden": "true", focusable: "false", "data-country": code },
      draw(`country-flag-${drawn}`),
    ]);
    if (options.className) svg.setAttribute("class", options.className);
    svg.append(
      build([
        "rect",
        { x: 0.25, y: 0.25, width: WIDTH - 0.5, height: HEIGHT - 0.5, fill: "none", stroke: OUTLINE, "stroke-opacity": 0.35, "stroke-width": 1, "vector-effect": "non-scaling-stroke" },
      ])
    );
    return svg;
  }

  window.CountryFlags = Object.freeze({ create });
})();
