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
  // The earlier years of the logbook stay open or folded when the language changes.
  let earlierLogbookOpen = false;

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

  /** A figure's value: a text, or a total of the logbook, rounded to the nearest `roundTo`. */
  function figureValue(value) {
    if (value !== null && typeof value === "object" && value.logbook) {
      const step = value.roundTo || 1;
      return formatNumber(Math.round(logbookTotal(logbook.passages, value.logbook) / step) * step);
    }
    return t(value);
  }

  function renderLog(block) {
    const dated = block.rows.some((row) => row.when);
    const hasDuration = block.rows.some((row) => row.duration);
    const classes = ["log", dated ? null : "log--undated", hasDuration ? null : "log--no-duration"].filter(Boolean).join(" ");
    return h(
      "ol",
      { className: classes },
      block.rows.map((row) => {
        const where = [t(row.org), t(row.place)].filter(Boolean).join(", ");
        return h(
          "li",
          { className: "log__row" },
          dated ? h("p", { className: "log__when" }, t(row.when) || "") : null,
          h(
            "div",
            { className: "log__what" },
            h("p", { className: "log__title" }, t(row.title)),
            where ? h("p", { className: "log__where" }, where) : null,
            row.detail ? h("p", { className: "log__detail" }, t(row.detail)) : null,
            row.points ? h("ul", { className: "log__points" }, row.points.map((point) => h("li", null, t(point)))) : null
          ),
          hasDuration ? h("p", { className: "log__duration" }, t(row.duration) || "") : null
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

  /** One table per group of years; every table has the same columns, so the groups line up. */
  function logbookTable(block, years, { headerHidden }) {
    const numberClass = (column) => (LOGBOOK_NUMBERS.has(column) ? "logbook__number" : null);
    return h(
      "table",
      { className: "logbook__table" },
      h("colgroup", null, LOGBOOK_COLUMNS.map((column) => h("col", { className: `logbook__col logbook__col--${column}` }))),
      h(
        "thead",
        { className: headerHidden ? "visually-hidden" : null },
        h("tr", null, LOGBOOK_COLUMNS.map((column) => h("th", { scope: "col", className: numberClass(column) }, t(block.columns[column]))))
      ),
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

  /**
   * The logbook of js/logbook.js, newest first and grouped by year. The latest years, enough of them
   * to hold `block.recentPassages`, are open; the earlier ones fold under a summary placed above
   * them, so that opening it only adds content below the clicked line.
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
    let recentCount = 0;
    let shown = 0;
    while (recentCount < years.length && shown < block.recentPassages) shown += years[recentCount++].passages.length;
    const recent = years.slice(0, recentCount);
    const earlier = years.slice(recentCount);

    const intro = fill(t(block.intro), {
      passages: formatNumber(passages.length),
      firstYear: String(years.at(-1).year),
      miles: formatNumber(logbookTotal(passages, "miles")),
      days: formatNumber(logbookTotal(passages, "days")),
      nightHours: formatNumber(logbookTotal(passages, "nightHours")),
    });
    let folded = null;
    if (earlier.length > 0) {
      const earlierCount = earlier.reduce((total, group) => total + group.passages.length, 0);
      folded = h(
        "details",
        { className: "logbook__earlier", open: earlierLogbookOpen },
        h(
          "summary",
          { className: "logbook__toggle" },
          fill(t(block.earlier), { from: String(earlier.at(-1).year), to: String(earlier[0].year), passages: plural(block.passageCount, earlierCount) })
        ),
        logbookTable(block, earlier, { headerHidden: true })
      );
      folded.addEventListener("toggle", () => {
        earlierLogbookOpen = folded.open;
      });
    }
    return [h("p", { className: "block__text block__text--intro" }, intro), logbookTable(block, recent, { headerHidden: false }), folded];
  }

  const BLOCK_RENDERERS = {
    log: renderLog,
    list: (block) => h("ul", { className: "list" }, block.items.map((item) => h("li", null, t(item)))),
    text: (block) => h("p", { className: "block__text" }, t(block.text)),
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
            profile.aside.map(renderBlock)
          )
        ),
        profile.wide?.length ? h("div", { className: "profile__wide" }, profile.wide.map(renderBlock)) : null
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
