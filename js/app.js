/*
 * Renders the CV from window.CV_DATA and runs the two navigations: between profiles and
 * between languages.
 *
 * Profiles. Each profile is a screen addressed by a URL hash (#sailing, #music, #engineering)
 * with one history entry per screen. The scroll position of every entry is kept in
 * history.state, so that Back and Forward land where the reader left that screen. Switching
 * profile from deep in a page brings the new profile to its start, just under the docked
 * navigation bar, which itself never moves.
 *
 * Languages. The language is the `lang` query parameter when the reader chose one, otherwise
 * the last one chosen on this browser, otherwise the browser's own when it is one of the five,
 * otherwise English. Everything above the navigation bar, and the labels inside it, is rendered
 * once per language and stacked in place, so that it keeps the size of its longest translation
 * and nothing moves when the language changes; the profiles below are rendered again.
 */
(function () {
  "use strict";

  const data = window.CV_DATA;
  const logbook = window.CV_LOGBOOK || { passages: [] };
  const createSignalFlag = window.SignalFlags.create;
  const createCountryFlag = window.CountryFlags.create;

  const languageCodes = data.languages.map((language) => language.code);
  const defaultLanguage = languageCodes[0];
  const profileIds = data.profiles.map((profile) => profile.id);
  const defaultProfileId = profileIds[0];
  const LANGUAGE_STORAGE_KEY = "periklis-dazy-cv-language";
  // Scroll positions are written to history once the reader stops scrolling for this long.
  const SCROLL_SAVE_DELAY_MS = 150;

  const navLinks = new Map();
  const languageButtons = new Map();
  const panels = new Map();
  let language = defaultLanguage;
  let currentId = null;
  let scrollSaveTimer = 0;
  // The logbook map, its colour axis and its table survive a change of language as the reader left
  // them: the map is created once and moved into each new rendering.
  let logbookMap = null;
  let logbookAxis = "role";
  let logbookTableOpen = false;

  // ---------------------------------------------------------------- translation

  function isTranslation(value) {
    return value !== null && typeof value === "object" && !Array.isArray(value) && typeof value[defaultLanguage] === "string";
  }

  /** The text of a value in a language: a translation object, or a string shared by all. */
  function t(value, code = language) {
    return isTranslation(value) ? value[code] ?? value[defaultLanguage] : value;
  }

  function fill(template, values) {
    return template.replace(/\{(\w+)\}/g, (match, key) => (key in values ? values[key] : match));
  }

  function warnMissingTranslations(value, path) {
    if (Array.isArray(value)) {
      value.forEach((item, index) => warnMissingTranslations(item, `${path}[${index}]`));
    } else if (isTranslation(value)) {
      const missing = languageCodes.filter((code) => typeof value[code] !== "string");
      if (missing.length > 0) console.warn(`data.js: ${path} has no ${missing.join(", ")} text`);
    } else if (value !== null && typeof value === "object") {
      if ("originalLanguage" in value && !data.ui.sourceLanguages[value.originalLanguage]) {
        console.warn(`data.js: ${path} is written in "${value.originalLanguage}", which ui.sourceLanguages does not name`);
      }
      for (const [key, child] of Object.entries(value)) warnMissingTranslations(child, path ? `${path}.${key}` : key);
    }
  }

  // ---------------------------------------------------------------- rendering helpers

  function h(tag, attributes, ...children) {
    const element = document.createElement(tag);
    for (const [name, value] of Object.entries(attributes || {})) {
      if (value === null || value === undefined || value === false) continue;
      if (name === "className") element.className = value;
      else if (name === "dataset") Object.assign(element.dataset, value);
      else element.setAttribute(name, value === true ? "" : String(value));
    }
    for (const child of children.flat(Infinity)) {
      if (child === null || child === undefined || child === false || child === "") continue;
      element.append(child);
    }
    return element;
  }

  function slot(name) {
    return document.querySelector(`[data-slot="${name}"]`);
  }

  /**
   * One copy of some content per language, stacked in the same place; CSS shows the copy of the
   * current language. The stack keeps the size of its largest copy whatever the language.
   */
  function stacked(tag, className, render) {
    return h(
      tag,
      { className: `i18n ${className}` },
      languageCodes.map((code) => h(tag, { className: "i18n__item", lang: code, dataset: { lang: code } }, render(code)))
    );
  }

  // ---------------------------------------------------------------- masthead and navigation

  function contactValue(value, code, toHref) {
    if (!value) return h("span", { className: "missing" }, `[${t(data.ui.notProvided, code)}]`);
    const text = t(value, code);
    return toHref ? h("a", { href: toHref(text) }, text) : text;
  }

  function renderMastheadDetails(code) {
    const { person, ui } = data;
    const rows = [
      [ui.email, contactValue(person.contact.email, code, (email) => `mailto:${email}`)],
      [ui.phone, contactValue(person.contact.phone, code, (phone) => `tel:${phone.replace(/[^+\d]/g, "")}`)],
      [ui.location, contactValue(person.contact.location, code, null)],
      [
        ui.languages,
        person.languages.map((group) =>
          h("span", { className: "contact__language" }, h("span", { className: "contact__level" }, `${t(group.level, code)}${t(ui.colon, code)}`), t(group.names, code))
        ),
      ],
    ];
    return [
      h("p", { className: "masthead__tagline" }, t(person.tagline, code)),
      h("p", { className: "masthead__approach" }, h("strong", null, `${t(person.approach.title, code)}${t(ui.colon, code)}`), t(person.approach.text, code)),
      h("dl", { className: "masthead__contact" }, rows.map(([label, value]) => h("div", { className: "contact__row" }, h("dt", null, t(label, code)), h("dd", null, value)))),
    ];
  }

  function renderMasthead() {
    slot("name").textContent = data.person.name;
    slot("details").replaceWith(stacked("div", "masthead__details", renderMastheadDetails));
  }

  function renderLanguageSwitch() {
    const group = slot("languages");
    for (const entry of data.languages) {
      const button = h(
        "button",
        {
          type: "button",
          className: "language-switch__button",
          lang: entry.code,
          title: entry.name,
          "aria-label": `${entry.name} (${entry.label})`,
          "aria-pressed": "false",
          dataset: { language: entry.code },
        },
        createCountryFlag(entry.flag, { className: "language-switch__flag" }),
        h("span", { className: "language-switch__code", "aria-hidden": "true" }, entry.label)
      );
      languageButtons.set(entry.code, button);
      group.append(button);
    }
    group.addEventListener("click", (event) => {
      const button = event.target.closest("button[data-language]");
      if (button) setLanguage(button.dataset.language, { remember: true });
    });
  }

  /**
   * Letter of a tab's signal flag: the initial of its label in that language, without accent.
   * Signal flags spell the Latin alphabet only, so a Greek label takes the English initial, as the
   * Greek hoists spell the English words.
   */
  function tabLetter(profile, code) {
    const initial = t(profile.label, code).normalize("NFD").charAt(0).toUpperCase();
    return /^[A-Z]$/.test(initial) ? initial : t(profile.label, defaultLanguage).charAt(0).toUpperCase();
  }

  function renderNav() {
    slot("nav").append(
      ...data.profiles.map((profile) => {
        const link = h(
          "a",
          { className: "profile-nav__link", href: `#${profile.id}`, dataset: { profile: profile.id } },
          stacked("span", "profile-nav__flags", (code) => createSignalFlag(tabLetter(profile, code), { className: "profile-nav__flag" })),
          stacked("span", "profile-nav__label", (code) => t(profile.label, code))
        );
        navLinks.set(profile.id, link);
        return h("li", null, link);
      })
    );
    const print = document.querySelector('[data-action="print"]');
    print.prepend(stacked("span", "print-button__long", (code) => t(data.ui.saveAsPdf, code)));
    print.querySelector(".print-button__short").textContent = data.ui.saveAsPdfShort;
    print.addEventListener("click", () => window.print());
  }

  // ---------------------------------------------------------------- profiles

  function renderHoist(word) {
    const letters = [...word.toUpperCase()];
    return h(
      "div",
      { className: "hoist", role: "img", "aria-label": fill(t(data.ui.hoistLabel), { word }) },
      letters.map((letter, index) => {
        const flag = createSignalFlag(letter, { className: "hoist__flag" });
        flag.style.setProperty("--i", String(index));
        return h("span", { className: "hoist__item" }, flag, h("span", { className: "hoist__letter" }, letter));
      })
    );
  }

  function renderFigures(figures) {
    if (!figures || figures.length === 0) return null;
    return h(
      "ul",
      { className: "figures" },
      figures.map((figure) =>
        h("li", { className: "figure" }, h("span", { className: "figure__value" }, figureValue(figure.value)), " ", h("span", { className: "figure__label" }, t(figure.label)))
      )
    );
  }

  function isLogbookCount(value) {
    return value !== null && typeof value === "object" && Boolean(value.logbook);
  }

  /** A count of the logbook, as data.js describes it. */
  function logbookCount({ logbook: key, where = {}, per = 1, roundTo }) {
    const passages = logbook.passages.filter((passage) => Object.entries(where).every(([field, value]) => passage[field] === value));
    const count = logbookTotal(passages, key) / per;
    return roundTo ? Math.round(count / roundTo) * roundTo : Math.floor(count);
  }

  /** A figure's value: a text, or a count of the logbook. */
  function figureValue(value) {
    return isLogbookCount(value) ? formatNumber(logbookCount(value)) : t(value);
  }

  /** A log row's duration: a text, or a count of the logbook in its unit. */
  function durationText(duration) {
    return isLogbookCount(duration) ? plural(duration.unit, logbookCount(duration)) : t(duration);
  }

  function renderLog(block) {
    const dated = block.rows.some((row) => row.when);
    const hasDuration = block.rows.some((row) => row.duration);
    const classes = ["log", dated ? null : "log--undated", hasDuration ? null : "log--no-duration"].filter(Boolean).join(" ");
    return h(
      "ol",
      { className: classes },
      block.rows.map((row) => {
        const org = row.org && row.href ? h("a", { href: t(row.href) }, t(row.org)) : t(row.org);
        const title = row.orgInTitle && org ? [t(row.title), ", ", org] : t(row.title);
        const where = [row.orgInTitle ? null : org, t(row.place)].filter(Boolean).map((part, index) => [index > 0 ? ", " : "", part]);
        return h(
          "li",
          { className: "log__row" },
          dated ? h("p", { className: "log__when" }, t(row.when) || "") : null,
          h(
            "div",
            { className: "log__what" },
            h("p", { className: "log__title" }, title),
            where.length ? h("p", { className: "log__where" }, where) : null,
            row.detail ? h("p", { className: "log__detail" }, t(row.detail)) : null,
            row.points ? h("ul", { className: "log__points" }, row.points.map((point) => h("li", null, t(point)))) : null
          ),
          hasDuration ? h("p", { className: "log__duration" }, (row.duration && durationText(row.duration)) || "") : null
        );
      })
    );
  }

  /**
   * One row per page, or per work found on several platforms: the label opens the first one, and
   * the platforms are listed after it, each a link.
   */
  function renderLinks(items, className = "links") {
    return h(
      "ul",
      { className },
      items.map((item) => {
        const label = h("a", { className: "links__link", href: t(item.links ? item.links[0].href : item.href) }, t(item.label));
        const detail = item.links
          ? h("span", { className: "links__detail" }, item.links.map((link, index) => [index > 0 ? ", " : "", h("a", { href: t(link.href) }, t(link.name))]))
          : item.detail
            ? h("span", { className: "links__detail" }, t(item.detail))
            : null;
        return h("li", { className: "links__item" }, label, detail);
      })
    );
  }

  function renderReview(item) {
    const original = item.originalLanguage === language;
    const shownLanguage = original ? item.originalLanguage : language;
    const translation = original
      ? null
      : `, ${fill(t(data.ui.translatedFrom), { language: t(data.ui.sourceLanguages[item.originalLanguage]) })}`;
    const href = t(item.href);
    return h(
      "li",
      { className: "review" },
      h(
        "figure",
        { className: "review__figure" },
        h("blockquote", { className: "review__quote", lang: shownLanguage, cite: href || null }, h("p", null, t(item.quote, shownLanguage))),
        h("figcaption", { className: "review__source" }, href ? h("a", { href }, t(item.source)) : t(item.source), translation)
      )
    );
  }

  // ---------------------------------------------------------------- logbook

  // The days of a passage show under its date, and its crew under the role.
  const LOGBOOK_COLUMNS = ["when", "boat", "role", "route", "miles", "nightHours", "maxGust", "seaState"];
  const LOGBOOK_NUMBERS = new Set(["miles", "nightHours", "maxGust"]);
  // On a phone a passage is a card, and these cells carry their column name.
  const LOGBOOK_LABELLED = new Set(["miles", "nightHours", "maxGust", "seaState"]);

  function formatNumber(value) {
    return new Intl.NumberFormat(language).format(value);
  }

  function logbookTotal(passages, key) {
    return passages.reduce((total, passage) => total + (passage[key] || 0), 0);
  }

  /** "12 passages" in the current language, from { one, other } forms holding {count}. */
  function plural(forms, count) {
    const form = forms[new Intl.PluralRules(language).select(count)] || forms.other;
    return fill(t(form), { count: formatNumber(count) });
  }

  /** "Nov 2026", or "Apr – Oct 2024" for a passage over several months, in the current language. */
  function formatPeriod([fromYear, fromMonth], [toYear, toMonth]) {
    const format = new Intl.DateTimeFormat(language, { month: "short", year: "numeric", timeZone: "UTC" });
    const from = new Date(Date.UTC(fromYear, fromMonth - 1, 1));
    const to = new Date(Date.UTC(toYear, toMonth - 1, 1));
    return from.getTime() === to.getTime() ? format.format(to) : format.formatRange(from, to);
  }

  function logbookCell(block, passage, column) {
    switch (column) {
      case "when":
        return [
          h("span", { className: "logbook__period" }, formatPeriod(passage.from, passage.to)),
          h("span", { className: "logbook__days" }, plural(block.dayCount, passage.days)),
        ];
      case "boat":
        return [
          h("strong", { className: "logbook__boat" }, passage.boat),
          h("span", { className: "logbook__model" }, [passage.model, t(block.rigs[passage.rig])].filter(Boolean).join(", ")),
        ];
      case "role":
        return [
          h("span", { className: "logbook__role" }, t(block.roles[passage.role])),
          h("span", { className: "logbook__crew" }, plural(block.crewCount, passage.crew)),
        ];
      case "route":
        return [
          h("span", { className: "logbook__route", lang: "en" }, passage.route),
          h("span", { className: "logbook__purpose" }, t(block.purposes[passage.purpose])),
          passage.rya ? h("span", { className: "logbook__rya", lang: "en" }, `RYA ${passage.rya}`) : null,
        ];
      case "seaState":
        return t(block.seaStates[passage.seaState]);
      default:
        return passage[column] === null ? "" : formatNumber(passage[column]);
    }
  }

  /** The passages grouped by year, each year opened by a row with its total. */
  function logbookTable(block, years) {
    const numberClass = (column) => (LOGBOOK_NUMBERS.has(column) ? "logbook__number" : null);
    return h(
      "table",
      { className: "logbook__table" },
      h("colgroup", null, LOGBOOK_COLUMNS.map((column) => h("col", { className: `logbook__col logbook__col--${column}` }))),
      h("thead", null, h("tr", null, LOGBOOK_COLUMNS.map((column) => h("th", { scope: "col", className: numberClass(column) }, t(block.columns[column]))))),
      years.map(({ year, passages }) =>
        h(
          "tbody",
          null,
          h(
            "tr",
            { className: "logbook__year" },
            h(
              "th",
              { scope: "rowgroup", colspan: LOGBOOK_COLUMNS.length },
              String(year),
              " ",
              h(
                "span",
                { className: "logbook__year-total" },
                fill(t(block.yearTotal), { passages: plural(block.passageCount, passages.length), miles: formatNumber(logbookTotal(passages, "miles")) })
              )
            )
          ),
          passages.map((passage) =>
            h(
              "tr",
              { className: "logbook__passage" },
              LOGBOOK_COLUMNS.map((column) =>
                h(
                  "td",
                  {
                    className: [`logbook__cell--${column}`, numberClass(column)].filter(Boolean).join(" "),
                    dataset: LOGBOOK_LABELLED.has(column) ? { label: t(block.columns[column]) } : null,
                  },
                  logbookCell(block, passage, column)
                )
              )
            )
          )
        )
      )
    );
  }

  // ---------------------------------------------------------------- logbook map

  // The map colours the marks by role, or by group of purposes.
  const LOGBOOK_AXES = ["role", "purpose"];
  // Miles of the discs that show the scale of the cruises.
  const LOGBOOK_SCALE_MILES = [100, 500, 2500];

  function purposeGroup(block, purpose) {
    return Object.keys(block.purposeGroups).find((key) => block.purposeGroups[key].purposes.includes(purpose));
  }

  /** A mark's class on each axis; the stylesheet colours the one of the axis shown. */
  function markClasses(block, passage) {
    return `logbook-map__role--${passage.role} logbook-map__group--${purposeGroup(block, passage.purpose)}`;
  }

  /** What the map tells of a passage under the pointer, in the current language. */
  function describePassage(block, passage) {
    const when = [formatPeriod(passage.from, passage.to), passage.days ? plural(block.dayCount, passage.days) : null];
    const role = [t(block.roles[passage.role]), passage.crew ? plural(block.crewCount, passage.crew) : null];
    const facts = [
      [block.columns.boat, [passage.boat, passage.model, t(block.rigs[passage.rig])].filter(Boolean).join(", ")],
      [block.columns.role, role.filter(Boolean).join(", ")],
      [block.map.axes.purpose, t(block.purposes[passage.purpose])],
      [block.columns.miles, passage.miles],
      [block.columns.nightHours, passage.nightHours],
      [block.columns.maxGust, passage.maxGust],
    ].filter(([, value]) => value !== null && value !== "");
    return h(
      "div",
      { className: "logbook-tip" },
      h("strong", { className: "logbook-tip__route", lang: "en" }, passage.route),
      h("span", { className: "logbook-tip__when" }, when.filter(Boolean).join(", ")),
      h(
        "dl",
        { className: "logbook-tip__facts" },
        facts.map(([label, value]) => [h("dt", null, t(label)), h("dd", null, typeof value === "number" ? formatNumber(value) : value)])
      )
    );
  }

  function logbookMapInstance(block) {
    if (!logbookMap && window.LogbookMap) {
      logbookMap = window.LogbookMap.create({
        marks: logbook.passages.map((passage) => ({ passage, className: markClasses(block, passage) })),
        describe: (passage) => describePassage(block, passage),
      });
      logbookMap.setAxis(logbookAxis);
    }
    return logbookMap;
  }

  /** The keys of one axis; both axes are rendered in the same place and one is shown. */
  function logbookKeys(block, axis) {
    const keys =
      axis === "role"
        ? Object.keys(block.roles).map((key) => [`logbook-map__role--${key}`, t(block.roles[key])])
        : Object.keys(block.purposeGroups).map((key) => [`logbook-map__group--${key}`, t(block.purposeGroups[key].label)]);
    return h(
      "ul",
      { className: "logbook-map__keys", dataset: { axis } },
      keys.map(([className, label]) => h("li", { className: `logbook-map__key ${className}` }, h("span", { className: "logbook-map__swatch", "aria-hidden": "true" }), label))
    );
  }

  /** Three discs at the scale of the map, with their miles. */
  function logbookScale(block) {
    const radii = LOGBOOK_SCALE_MILES.map((miles) => window.LogbookMap.discRadius(miles));
    return h(
      "span",
      { className: "logbook-map__scale" },
      LOGBOOK_SCALE_MILES.map((miles, index) => {
        const size = Math.ceil(radii[index] * 2 + 2);
        const svg = document.createElementNS("http://www.w3.org/2000/svg", "svg");
        svg.setAttribute("viewBox", `0 0 ${size} ${size}`);
        svg.setAttribute("width", size);
        svg.setAttribute("height", size);
        svg.setAttribute("aria-hidden", "true");
        const circle = document.createElementNS("http://www.w3.org/2000/svg", "circle");
        circle.setAttribute("cx", size / 2);
        circle.setAttribute("cy", size / 2);
        circle.setAttribute("r", radii[index]);
        svg.append(circle);
        return h("span", { className: "logbook-map__scale-step" }, svg, fill(t(block.map.discMiles), { miles: formatNumber(miles) }));
      })
    );
  }

  /** An SVG of `size` pixels ([width, height]) centred on 0, holding one shape. */
  function svgSymbol([width, height], name, attributes) {
    const svg = document.createElementNS("http://www.w3.org/2000/svg", "svg");
    svg.setAttribute("viewBox", `${-width / 2} ${-height / 2} ${width} ${height}`);
    svg.setAttribute("width", width);
    svg.setAttribute("height", height);
    const shape = document.createElementNS("http://www.w3.org/2000/svg", name);
    for (const [key, value] of Object.entries(attributes)) shape.setAttribute(key, value);
    svg.append(shape);
    return svg;
  }

  /** A passage as the map draws it, open dot, arrowhead and filled dot, its ends named under it. */
  function logbookRouteKey(block) {
    const { departureRadius, arrivalRadius, arrow } = window.LogbookMap.symbols;
    // Each end's box holds its circle and stroke, so that the line runs up to the circle.
    const departure = Math.ceil(departureRadius * 2 + 2);
    const arrival = Math.ceil(arrivalRadius * 2 + 1);
    const length = Math.max(...arrow.map(([x]) => Math.abs(x))) * 2;
    const width = Math.max(...arrow.map(([, y]) => Math.abs(y))) * 2;
    return h(
      "span",
      { className: "logbook-map__route-key", "aria-hidden": "true" },
      svgSymbol([departure, departure], "circle", { r: departureRadius, class: "logbook-map__mark logbook-map__departure" }),
      h("span", { className: "logbook-map__route-way" }, svgSymbol([length, width], "polygon", { points: arrow.join(" "), class: "logbook-map__arrow" })),
      svgSymbol([arrival, arrival], "circle", { r: arrivalRadius, class: "logbook-map__mark logbook-map__arrival" }),
      h("span", { className: "logbook-map__route-ends" }, h("span", null, t(block.map.departure)), h("span", null, t(block.map.arrival)))
    );
  }

  function renderLogbookMap(block, passages) {
    const map = logbookMapInstance(block);
    if (!map) return null;
    const cruises = passages.filter((passage) => passage.track?.cruise).length;
    map.setLabel(fill(t(block.map.label), { cruises: formatNumber(cruises), passages: formatNumber(passages.length - cruises) }));

    const legend = h(
      "div",
      { className: "logbook-map__legend" },
      h("div", { className: "logbook-map__axes", dataset: { showing: logbookAxis } }, LOGBOOK_AXES.map((axis) => logbookKeys(block, axis))),
      h(
        "ul",
        { className: "logbook-map__shapes" },
        h("li", { className: "logbook-map__shape" }, logbookScale(block), h("span", null, t(block.map.cruise))),
        h(
          "li",
          { className: "logbook-map__shape logbook-map__shape--passage" },
          logbookRouteKey(block),
          h("span", null, t(block.map.passage))
        )
      )
    );

    const axisButtons = LOGBOOK_AXES.map((axis) =>
      h("button", { type: "button", className: "logbook-map__choice", "aria-pressed": String(axis === logbookAxis), dataset: { axis } }, t(block.map.axes[axis]))
    );
    const axisGroup = h(
      "div",
      { className: "logbook-map__control", role: "group", "aria-labelledby": "logbook-colour-by" },
      h("span", { className: "logbook-map__control-label", id: "logbook-colour-by" }, t(block.map.colourBy)),
      axisButtons
    );
    axisGroup.addEventListener("click", (event) => {
      const button = event.target.closest("button[data-axis]");
      if (!button) return;
      logbookAxis = button.dataset.axis;
      map.setAxis(logbookAxis);
      legend.querySelector(".logbook-map__axes").dataset.showing = logbookAxis;
      for (const other of axisButtons) other.setAttribute("aria-pressed", String(other === button));
    });

    const viewGroup = h(
      "div",
      { className: "logbook-map__control", role: "group", "aria-label": t(block.map.viewGroup) },
      ["all", ...window.LogbookMap.views].map((view) => h("button", { type: "button", className: "logbook-map__choice", dataset: { view } }, t(block.map.views[view])))
    );
    viewGroup.addEventListener("click", (event) => {
      const button = event.target.closest("button[data-view]");
      if (button) map.fit(button.dataset.view);
    });

    return h(
      "div",
      { className: "logbook-map" },
      h("div", { className: "logbook-map__controls" }, axisGroup, viewGroup),
      h("div", { className: "logbook-map__frame" }, map.element, h("p", { className: "logbook-map__failed" }, t(block.map.failed))),
      legend,
      h("p", { className: "logbook-map__note" }, t(block.map.routes))
    );
  }

  /**
   * The logbook of js/logbook.js: an intro with its totals, the map, and every passage in a table
   * folded under it, newest first and grouped by year. The summary sits above the table, so that
   * opening it only adds content below the clicked line.
   */
  function renderLogbook(block) {
    const passages = logbook.passages
      .map((passage, index) => ({ passage, index }))
      .sort((a, b) => b.passage.from[0] * 12 + b.passage.from[1] - (a.passage.from[0] * 12 + a.passage.from[1]) || b.index - a.index)
      .map(({ passage }) => passage);
    if (passages.length === 0) return null;

    const years = [];
    for (const passage of passages) {
      const year = passage.from[0];
      if (years.at(-1)?.year !== year) years.push({ year, passages: [] });
      years.at(-1).passages.push(passage);
    }

    const intro = fill(t(block.intro), {
      passages: formatNumber(passages.length),
      firstYear: String(years.at(-1).year),
      miles: formatNumber(logbookTotal(passages, "miles")),
      days: formatNumber(logbookTotal(passages, "days")),
      nightHours: formatNumber(logbookTotal(passages, "nightHours")),
    });
    const table = h(
      "details",
      { className: "logbook__all", open: logbookTableOpen },
      h("summary", { className: "logbook__toggle" }, fill(t(block.table), { passages: plural(block.passageCount, passages.length) })),
      logbookTable(block, years)
    );
    table.addEventListener("toggle", () => {
      logbookTableOpen = table.open;
    });
    return [h("p", { className: "block__text block__text--intro" }, intro), renderLogbookMap(block, passages), table];
  }

  const BLOCK_RENDERERS = {
    log: renderLog,
    list: (block) => h("ul", { className: "list" }, block.items.map((item) => h("li", null, t(item)))),
    text: (block) => h("p", { className: "block__text" }, t(block.text)),
    offWatch: (block) => [h("p", { className: "block__text" }, t(block.text)), block.links ? renderLinks(block.links) : null],
    note: (block) => h("p", { className: "note" }, t(block.text)),
    links: (block) => renderLinks(block.items),
    references: (block) => [
      h("ul", { className: "list" }, block.people.map((person) => h("li", null, t(person)))),
      h("p", { className: "block__text block__text--after" }, t(block.note)),
    ],
    logbook: renderLogbook,
    reviews: (block) => [
      block.intro ? h("p", { className: "block__text block__text--intro" }, t(block.intro)) : null,
      h("ul", { className: "reviews" }, block.items.map(renderReview)),
      block.links ? renderLinks(block.links, "links links--after") : null,
    ],
  };

  function renderBlock(block) {
    const render = BLOCK_RENDERERS[block.type];
    if (!render) throw new Error(`Unknown block type "${block.type}" in data.js`);
    return h("section", { className: `block block--${block.type}` }, h("h3", { className: "block__title" }, t(block.title)), render(block));
  }

  function renderProfile(profile) {
    const headlineId = `headline-${profile.id}`;
    return h(
      "section",
      { className: "profile", id: `profile-${profile.id}`, dataset: { profile: profile.id }, "aria-labelledby": headlineId, hidden: true },
      h(
        "div",
        { className: "wrap profile__content" },
        renderHoist(t(profile.signal)),
        h("h2", { className: "profile__headline", id: headlineId }, t(profile.headline)),
        profile.standfirst ? h("p", { className: "profile__standfirst" }, t(profile.standfirst)) : null,
        profile.seeking ? h("p", { className: "profile__seeking" }, h("strong", null, t(data.ui.lookingFor)), " ", t(profile.seeking)) : null,
        renderFigures(profile.figures),
        h(
          "div",
          { className: "profile__body" },
          h("div", { className: "profile__main" }, profile.main.map(renderBlock)),
          h(
            "aside",
            { className: "profile__aside", "aria-label": fill(t(data.ui.detailsLabel), { profile: t(profile.label) }) },
            profile.aside.map(renderBlock),
            // The off-watch band once more, as the last block of the aside: the screen shows the
            // band at the foot of the profile, paper shows this block, where the column has room.
            renderBlock({ type: "offWatch", ...data.person.offWatch })
          )
        ),
        profile.wide?.length ? h("div", { className: "profile__wide" }, profile.wide.map(renderBlock)) : null
      ),
      renderOffWatch(data.person.offWatch)
    );
  }

  /** The band at the foot of every profile: what he does off watch, and the pages that show it. */
  function renderOffWatch({ title, text, links }) {
    return h(
      "section",
      { className: "off-watch" },
      h(
        "div",
        { className: "wrap off-watch__inner" },
        h("h3", { className: "off-watch__title" }, t(title)),
        h("p", { className: "off-watch__text" }, t(text)),
        links ? renderLinks(links, "links links--off-watch") : null
      )
    );
  }

  function renderProfiles() {
    const container = slot("profiles");
    panels.clear();
    container.replaceChildren(
      ...data.profiles.map((profile) => {
        const panel = renderProfile(profile);
        panels.set(profile.id, panel);
        return panel;
      })
    );
  }

  // ---------------------------------------------------------------- profile navigation

  function profileIdFromHash(hash) {
    const id = decodeURIComponent(hash.replace(/^#/, ""));
    return profileIds.includes(id) ? id : null;
  }

  function updateDocumentTitle() {
    const profile = data.profiles.find((candidate) => candidate.id === currentId);
    document.title = fill(t(data.ui.documentTitle), { name: data.person.name, profile: t(profile.label) });
  }

  function show(id) {
    for (const [panelId, panel] of panels) panel.hidden = panelId !== id;
    for (const [linkId, link] of navLinks) {
      if (linkId === id) link.setAttribute("aria-current", "page");
      else link.removeAttribute("aria-current");
    }
    document.body.dataset.profile = id;
    currentId = id;
    updateDocumentTitle();
  }

  /** Scroll offset at which the navigation bar has just docked and the profile starts under it. */
  function profileStartOffset() {
    const nav = document.getElementById("profile-nav");
    return slot("profiles").getBoundingClientRect().top + window.scrollY - nav.offsetHeight;
  }

  function saveScroll() {
    clearTimeout(scrollSaveTimer);
    history.replaceState({ ...(history.state || {}), profile: currentId, scroll: window.scrollY }, "");
  }

  function onNavClick(event) {
    const link = event.target.closest("a[data-profile]");
    if (!link || event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
    event.preventDefault();
    const id = link.dataset.profile;
    const scroll = Math.min(window.scrollY, profileStartOffset());
    if (id === currentId) {
      window.scrollTo(0, scroll);
      return;
    }
    saveScroll();
    show(id);
    window.scrollTo(0, scroll);
    history.pushState({ profile: id, scroll }, "", `#${id}`);
  }

  function onPopState(event) {
    clearTimeout(scrollSaveTimer);
    const state = event.state || {};
    show(state.profile || profileIdFromHash(location.hash) || defaultProfileId);
    if (typeof state.scroll === "number") window.scrollTo(0, state.scroll);
    else saveScroll();
  }

  // ---------------------------------------------------------------- languages

  function storedLanguage() {
    try {
      return localStorage.getItem(LANGUAGE_STORAGE_KEY);
    } catch (error) {
      return null; // Storage disabled by the browser: the choice simply is not remembered.
    }
  }

  function initialLanguage() {
    const fromUrl = new URLSearchParams(location.search).get("lang");
    if (languageCodes.includes(fromUrl)) return fromUrl;
    const stored = storedLanguage();
    if (languageCodes.includes(stored)) return stored;
    for (const tag of navigator.languages || [navigator.language]) {
      const primary = String(tag).toLowerCase().split("-")[0];
      if (languageCodes.includes(primary)) return primary;
    }
    return defaultLanguage;
  }

  function rememberLanguage(code) {
    try {
      localStorage.setItem(LANGUAGE_STORAGE_KEY, code);
    } catch (error) {
      // Storage disabled by the browser: the URL below still carries the choice.
    }
    const url = new URL(location.href);
    url.searchParams.set("lang", code);
    try {
      history.replaceState(history.state, "", url);
    } catch (error) {
      // Pages opened from the file system may refuse a new query string; the language still applies.
    }
  }

  function setLanguage(code, { remember }) {
    if (!languageCodes.includes(code)) return;
    language = code;
    const root = document.documentElement;
    root.lang = code;
    root.dataset.lang = code;
    for (const [buttonCode, button] of languageButtons) button.setAttribute("aria-pressed", String(buttonCode === code));
    slot("languages").setAttribute("aria-label", t(data.ui.languageGroup));
    document.getElementById("profile-nav").setAttribute("aria-label", t(data.ui.profilesNav));
    const print = document.querySelector('[data-action="print"]');
    print.setAttribute("aria-label", t(data.ui.saveAsPdf));
    print.title = t(data.ui.saveAsPdfHint);
    renderProfiles();
    show(currentId || defaultProfileId);
    if (remember) rememberLanguage(code);
  }

  // ---------------------------------------------------------------- start

  function start() {
    warnMissingTranslations(data, "");
    renderMasthead();
    renderLanguageSwitch();
    renderNav();

    history.scrollRestoration = "manual";
    const saved = history.state || {};
    currentId = profileIdFromHash(location.hash) || saved.profile || defaultProfileId;
    setLanguage(initialLanguage(), { remember: false });
    if (typeof saved.scroll === "number") window.scrollTo(0, saved.scroll);
    saveScroll();

    slot("nav").addEventListener("click", onNavClick);
    window.addEventListener("popstate", onPopState);
    window.addEventListener(
      "scroll",
      () => {
        clearTimeout(scrollSaveTimer);
        scrollSaveTimer = setTimeout(saveScroll, SCROLL_SAVE_DELAY_MS);
      },
      { passive: true }
    );
  }

  start();
})();
