/*
 * The map of the logbook: every passage of js/logbook.js on a chart of the seas he sailed.
 *
 * A cruise, out of a home port and back, is a disc on that port whose area grows with its miles; a
 * passage is its route by sea, from port to port, as scripts/update-logbook.mjs worked it out.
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
      map.createPane("marks").style.zIndex = 400;
      map.createPane("hits").style.zIndex = 450;
      L.geoJSON(basemap.land, {
        pane: "land",
        renderer: L.canvas({ pane: "land", padding: 0.5 }),
        interactive: false,
        // An outline in the land's own colour closes the hairline that antialiasing leaves where two
        // levels of detail meet.
        style: { stroke: true, color: land, weight: 1, opacity: 1, fill: true, fillColor: land, fillOpacity: 1 },
      }).addTo(map);

      const markRenderer = L.svg({ pane: "marks" });
      const hitRenderer = L.svg({ pane: "hits" });
      const points = [];
      // Passages first and discs over them, the larger discs first: a cruise stays within reach on its
      // port, where passages start and end, and a smaller disc on the same port stays on top.
      const order = ({ passage }) => (passage.track.cruise ? passage.miles : Number.MAX_VALUE);
      const ordered = [...marks].sort((a, b) => order(b) - order(a));
      for (const { passage, className } of ordered) {
        let mark;
        let hit;
        if (passage.track.cruise) {
          const radius = discRadius(passage.miles);
          points.push(passage.track.cruise);
          mark = L.circleMarker(passage.track.cruise, { pane: "marks", renderer: markRenderer, radius, interactive: false, className: `logbook-map__mark logbook-map__disc ${className}` });
          hit = L.circleMarker(passage.track.cruise, {
            pane: "hits",
            renderer: hitRenderer,
            radius: Math.max(radius, HIT_DISC_MIN_RADIUS),
            opacity: 0,
            fillOpacity: 0,
            className: "logbook-map__hit",
          });
        } else {
          points.push(...passage.track.route);
          mark = L.polyline(passage.track.route, { pane: "marks", renderer: markRenderer, interactive: false, className: `logbook-map__mark logbook-map__line ${className}` });
          hit = L.polyline(passage.track.route, { pane: "hits", renderer: hitRenderer, weight: HIT_LINE_WEIGHT, opacity: 0, className: "logbook-map__hit" });
        }
        mark.addTo(map);
        hit.addTo(map);
        hit.bindTooltip(() => describe(passage), { sticky: true, direction: "top", offset: [0, -10], opacity: 1, className: `logbook-map__tooltip ${className}` });
        hit.on("tooltipopen", () => mark.getElement().classList.add("is-active"));
        hit.on("tooltipclose", () => mark.getElement().classList.remove("is-active"));
      }
      marksBounds = L.latLngBounds(points);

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

  window.LogbookMap = { create, discRadius, views: Object.keys(VIEWS) };
})();
