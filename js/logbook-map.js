/*
 * The map of the logbook: every passage of js/logbook.js on a chart of the seas he sailed.
 *
 * A cruise, out of a home port and back, is a disc on that port whose area grows with its miles; a
 * passage is its route by sea, from port to port, as scripts/update-logbook.mjs worked it out. A
 * passage leaves an open dot and arrives on a filled one, as web route maps mark a route's ends, so
 * that a port where one passage arrives and the next leaves shows a dot in a ring. Arrowheads along
 * its line show its way, as on the one-way tracks of nautical charts (INT 1, M5); they are larger
 * than the line is thick, so that a thin line's way still reads (Jenny et al., 2016, Design
 * principles for origin-destination flow maps), and spaced in pixels, so they are placed again at
 * each zoom.
 *
 * app.js renders everything around the map in the reader's language, and colours the marks by
 * setting the map's data-axis attribute: each mark carries one class per axis, and the stylesheet
 * gives each class its colour, so that switching axis repaints nothing.
 *
 * The map is one element, created once and moved into the logbook block each time app.js renders
 * the profiles again, so that its view survives a change of language. Leaflet (js/vendor/leaflet,
 * BSD-2-Clause) and the land of js/basemap.js (Natural Earth, public domain) are loaded only when
 * the map comes near the screen. The land is filled without outline, on a canvas; the marks are SVG
 * paths that the stylesheet colours.
 *
 * The wheel zooms the map only once the reader has clicked it, so that it never traps the page's
 * scrolling; on a touch screen one finger scrolls the page and two fingers zoom the map.
 */
(function () {
  "use strict";

  const LEAFLET_SCRIPT = "js/vendor/leaflet/leaflet.js";
  const LEAFLET_STYLE = "js/vendor/leaflet/leaflet.css";
  const BASEMAP_SCRIPT = "js/basemap.js";
  // How close to the screen the map starts loading, so that it is drawn by the time it shows.
  const LOAD_MARGIN = "800px 0px";

  // Area of a cruise disc in proportion to its miles: radius = DISC_SCALE × √miles, in pixels.
  const DISC_SCALE = 0.53;
  const DISC_MIN_RADIUS = 4;
  // The ends of a passage, in pixels: the arrival dot fits inside the departure ring with a gap.
  const DEPARTURE_RADIUS = 6;
  const ARRIVAL_RADIUS = 3;
  // Arrowheads, in pixels: a dart pointing along +x, centred on the line. A line carries one every
  // ARROW_SPACING, and none when it is too short to show one between its ends.
  const ARROW_LENGTH = 11;
  const ARROW_WIDTH = 10;
  const ARROW_NOTCH = 3.5;
  const ARROW = [
    [ARROW_LENGTH / 2, 0],
    [-ARROW_LENGTH / 2, ARROW_WIDTH / 2],
    [-ARROW_LENGTH / 2 + ARROW_NOTCH, 0],
    [-ARROW_LENGTH / 2, -ARROW_WIDTH / 2],
  ];
  const ARROW_SPACING = 150;
  const ARROW_MIN_LINE = 40;
  // The panes of the marks, bottom up: lines, their arrowheads, cruise discs, then the ends of the
  // passages, so that every port stays in sight, arrivals over departures.
  const MARK_PANES = ["lines", "arrows", "discs", "departures", "arrivals"];
  // Pointer targets of at least 24 px across, wider than the marks they stand for.
  const HIT_LINE_WEIGHT = 24;
  const HIT_DISC_MIN_RADIUS = 12;
  // Room around a view for the widest disc and the zoom buttons.
  const VIEW_PADDING = [40, 40];

  // [[south, west], [north, east]]
  const VIEWS = {
    greece: [
      [34.9, 19.4],
      [40.1, 26.3],
    ],
  };

  function discRadius(miles) {
    return Math.max(DISC_MIN_RADIUS, DISC_SCALE * Math.sqrt(miles || 0));
  }

  /**
   * The arrowheads along a line of pixel points ({ x, y }), evenly spaced, each a list of corners
   * pointing the line's way where it stands.
   */
  function arrowheads(points) {
    const along = [0];
    for (let index = 1; index < points.length; index += 1) {
      along.push(along[index - 1] + Math.hypot(points[index].x - points[index - 1].x, points[index].y - points[index - 1].y));
    }
    const length = along.at(-1);
    if (length < ARROW_MIN_LINE) return [];
    const pointAt = (distance) => {
      const at = Math.min(Math.max(distance, 0), length);
      let index = 1;
      while (index < points.length - 1 && along[index] < at) index += 1;
      const span = along[index] - along[index - 1];
      const share = span ? (at - along[index - 1]) / span : 0;
      const [from, to] = [points[index - 1], points[index]];
      return { x: from.x + (to.x - from.x) * share, y: from.y + (to.y - from.y) * share };
    };
    const count = Math.max(1, Math.floor(length / ARROW_SPACING));
    const heads = [];
    for (let index = 0; index < count; index += 1) {
      const distance = ((index + 0.5) * length) / count;
      const centre = pointAt(distance);
      const behind = pointAt(distance - ARROW_LENGTH / 2);
      const ahead = pointAt(distance + ARROW_LENGTH / 2);
      const size = Math.hypot(ahead.x - behind.x, ahead.y - behind.y);
      if (size === 0) continue;
      const [cos, sin] = [(ahead.x - behind.x) / size, (ahead.y - behind.y) / size];
      heads.push(ARROW.map(([x, y]) => ({ x: centre.x + x * cos - y * sin, y: centre.y + x * sin + y * cos })));
    }
    return heads;
  }

  function loadScript(src) {
    return new Promise((resolve, reject) => {
      const script = document.createElement("script");
      script.src = src;
      script.onload = resolve;
      script.onerror = () => reject(new Error(`${src} did not load`));
      document.head.append(script);
    });
  }

  function loadStyle(href) {
    return new Promise((resolve, reject) => {
      const link = document.createElement("link");
      link.rel = "stylesheet";
      link.href = href;
      link.onload = resolve;
      link.onerror = () => reject(new Error(`${href} did not load`));
      document.head.append(link);
    });
  }

  /**
   * The map of `marks`, an array of { passage, className }: className holds the passage's class for
   * each colour axis. describe(passage) returns the element its tooltip shows, in the current
   * language; it is called each time the tooltip opens.
   */
  function create({ marks, describe }) {
    const element = document.createElement("div");
    element.className = "logbook-map__canvas";
    element.setAttribute("role", "region");
    element.dataset.state = "waiting";
    let map = null;
    let marksBounds = null;
    let pendingView = "all";

    function fit(view) {
      if (!map) {
        pendingView = view;
        return;
      }
      const bounds = view === "all" ? marksBounds : window.L.latLngBounds(VIEWS[view]);
      map.fitBounds(bounds, { padding: VIEW_PADDING, animate: false });
    }

    function build() {
      const L = window.L;
      const basemap = window.CV_BASEMAP;
      const [west, south, east, north] = basemap.bounds;
      const landBounds = L.latLngBounds([south, west], [north, east]);
      const land = getComputedStyle(element).getPropertyValue("--map-land").trim();

      map = L.map(element, {
        attributionControl: true,
        zoomControl: true,
        zoomSnap: 0.25,
        zoomDelta: 0.5,
        maxZoom: 11,
        maxBounds: landBounds,
        maxBoundsViscosity: 1,
        scrollWheelZoom: false,
        dragging: !L.Browser.mobile,
        tap: false,
        worldCopyJump: false,
      });
      map.attributionControl.setPrefix(false);
      map.attributionControl.addAttribution('<a href="https://leafletjs.com">Leaflet</a>, <a href="https://www.naturalearthdata.com">Natural Earth</a>');
      map.on("focus", () => map.scrollWheelZoom.enable());
      map.on("blur", () => map.scrollWheelZoom.disable());

      map.createPane("land").style.zIndex = 200;
      MARK_PANES.forEach((pane, index) => (map.createPane(pane).style.zIndex = 400 + index * 5));
      map.createPane("hits").style.zIndex = 450;
      L.geoJSON(basemap.land, {
        pane: "land",
        renderer: L.canvas({ pane: "land", padding: 0.5 }),
        interactive: false,
        // An outline in the land's own colour closes the hairline that antialiasing leaves where two
        // levels of detail meet.
        style: { stroke: true, color: land, weight: 1, opacity: 1, fill: true, fillColor: land, fillOpacity: 1 },
      }).addTo(map);

      const renderers = Object.fromEntries([...MARK_PANES, "hits"].map((pane) => [pane, L.svg({ pane })]));
      const shape = (pane, className, options = {}) => ({ pane, renderer: renderers[pane], interactive: false, className, ...options });
      const points = [];
      // Each passage's drawn layers, and its arrowheads of the current zoom; all of them stand out
      // while its tooltip shows.
      const drawings = [];
      const setActive = (drawing, active) => {
        drawing.active = active;
        for (const layer of [...drawing.layers, ...drawing.arrows]) layer.getElement()?.classList.toggle("is-active", active);
      };
      // Pointer targets of passages first and discs over them, the larger discs first: a cruise stays
      // within reach on its port, where passages start and end, and a smaller disc on the same port
      // stays on top. The marks themselves are stacked by MARK_PANES.
      const order = ({ passage }) => (passage.track.cruise ? passage.miles : Number.MAX_VALUE);
      const ordered = [...marks].sort((a, b) => order(b) - order(a));
      for (const { passage, className } of ordered) {
        const drawing = { route: passage.track.route, className, layers: [], arrows: [], active: false };
        let hit;
        if (passage.track.cruise) {
          const radius = discRadius(passage.miles);
          points.push(passage.track.cruise);
          drawing.layers.push(L.circleMarker(passage.track.cruise, shape("discs", `logbook-map__mark logbook-map__disc ${className}`, { radius })));
          hit = L.circleMarker(passage.track.cruise, {
            pane: "hits",
            renderer: renderers.hits,
            radius: Math.max(radius, HIT_DISC_MIN_RADIUS),
            opacity: 0,
            fillOpacity: 0,
            className: "logbook-map__hit",
          });
        } else {
          const route = passage.track.route;
          points.push(...route);
          drawing.layers.push(
            L.polyline(route, shape("lines", `logbook-map__mark logbook-map__line ${className}`)),
            L.circleMarker(route[0], shape("departures", `logbook-map__mark logbook-map__departure ${className}`, { radius: DEPARTURE_RADIUS })),
            L.circleMarker(route.at(-1), shape("arrivals", `logbook-map__mark logbook-map__arrival ${className}`, { radius: ARRIVAL_RADIUS }))
          );
          drawings.push(drawing);
          hit = L.polyline(route, { pane: "hits", renderer: renderers.hits, weight: HIT_LINE_WEIGHT, opacity: 0, className: "logbook-map__hit" });
        }
        for (const layer of drawing.layers) layer.addTo(map);
        hit.addTo(map);
        hit.bindTooltip(() => describe(passage), { sticky: true, direction: "top", offset: [0, -10], opacity: 1, className: `logbook-map__tooltip ${className}` });
        hit.on("tooltipopen", () => setActive(drawing, true));
        hit.on("tooltipclose", () => setActive(drawing, false));
      }
      marksBounds = L.latLngBounds(points);

      const arrows = L.layerGroup().addTo(map);
      const placeArrows = () => {
        arrows.clearLayers();
        const zoom = map.getZoom();
        for (const drawing of drawings) {
          const heads = arrowheads(drawing.route.map((point) => map.project(point, zoom)));
          const className = `logbook-map__arrow ${drawing.className}${drawing.active ? " is-active" : ""}`;
          drawing.arrows = heads.map((corners) => L.polygon(corners.map((corner) => map.unproject(L.point(corner.x, corner.y), zoom)), shape("arrows", className)).addTo(arrows));
        }
      };
      map.on("zoomend", placeArrows);

      // The widest zoom never shows more than the land of the basemap.
      const keepInsideLand = () => map.setMinZoom(map.getBoundsZoom(landBounds, true));
      keepInsideLand();
      fit(pendingView);
      new ResizeObserver(([entry]) => {
        if (entry.contentRect.width === 0 || entry.contentRect.height === 0) return;
        map.invalidateSize({ pan: false });
        keepInsideLand();
      }).observe(element);
      element.dataset.state = "ready";
    }

    function load() {
      element.dataset.state = "loading";
      Promise.all([loadStyle(LEAFLET_STYLE), loadScript(LEAFLET_SCRIPT), loadScript(BASEMAP_SCRIPT)])
        .then(build)
        .catch((error) => {
          element.dataset.state = "failed";
          console.warn(`logbook map: ${error.message}`);
        });
    }

    const observer = new IntersectionObserver(
      (entries) => {
        if (!entries.some((entry) => entry.isIntersecting)) return;
        observer.disconnect();
        load();
      },
      { rootMargin: LOAD_MARGIN }
    );
    observer.observe(element);

    return {
      element,
      /** Shows the whole logbook ("all") or one sea of VIEWS. */
      fit,
      /** The colour axis, a key of the classes app.js gave the marks. */
      setAxis(axis) {
        element.dataset.axis = axis;
      },
      setLabel(text) {
        element.setAttribute("aria-label", text);
      },
    };
  }

  window.LogbookMap = {
    create,
    discRadius,
    views: Object.keys(VIEWS),
    // The legend draws the same ends and arrowhead as the map.
    symbols: { departureRadius: DEPARTURE_RADIUS, arrivalRadius: ARRIVAL_RADIUS, arrow: ARROW },
  };
})();
