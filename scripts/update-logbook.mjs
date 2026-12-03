#!/usr/bin/env node
/*
 * Rebuilds js/logbook.js from Periklis's sailing logbook, a Google Sheets document.
 *
 *   node scripts/update-logbook.mjs <link to the Google Sheets logbook>
 *   node scripts/update-logbook.mjs --check-routes
 *
 * The link is given on the command line and kept out of this public repository, because the sheet
 * holds phone numbers and e-mail addresses. For the same reason the "Captain's Name / Reference
 * Contact" column, and the phone numbers above the table, are never copied: js/logbook.js keeps
 * only the boat, the passage and the conditions.
 *
 * Every role, purpose, rig and sea state of the sheet must have a key below, translated in the
 * logbook block of js/data.js; the script stops on any value it does not know, so that nothing is
 * published half translated. Run it from the repository root, then commit js/logbook.js.
 *
 * Every itinerary must also be placed in scripts/logbook-places.mjs, which gives the map a home port
 * for a cruise, and the ports of a passage; scripts/sea-routes.mjs then finds the way by sea between
 * them, on the land of js/basemap.js. The script stops on an itinerary it cannot place or route, and
 * notes a passage whose logged mileage is well short of the shortest way between its ports, which
 * points to a wrong port. --check-routes routes every passage of logbook-places.mjs without reading
 * the sheet, and lists each route's length.
 */
import { writeFileSync } from "node:fs";
import { ALIASES, ITINERARIES, POINTS } from "./logbook-places.mjs";
import { landProblems, loadLand, routeLength, seaRoute } from "./sea-routes.mjs";

const OUTPUT = "js/logbook.js";
const BASEMAP = "js/basemap.js";
// A passage shorter than this from start to end is a cruise, and belongs under `cruise`.
const MIN_PASSAGE_NM = 5;
// A passage logged this much shorter than the shortest way between its ports gets a note.
const SHORT_LOG_RATIO = 0.85;

const ROLES = {
  skipper: "skipper",
  "1st mate": "firstMate",
  "first mate": "firstMate",
  crew: "crew",
};

const PURPOSES = {
  charter: "charter",
  "circus tour": "circusTour",
  delivery: "delivery",
  "flotilla skipper": "flotilla",
  "jazz band tour": "bandTour",
  "learning sailing": "learning",
  regatta: "regatta",
  "teaching sailing": "teaching",
  travelling: "travelling",
};

const RIGS = { sloop: "sloop", ketch: "ketch", cat: "catamaran", catamaran: "catamaran" };

// Douglas sea scale, as the logbook names it.
const SEA_STATES = ["calm", "smooth", "slight", "moderate", "rough", "very rough", "high"];

const MONTHS = ["jan", "feb", "mar", "apr", "may", "jun", "jul", "aug", "sep", "oct", "nov", "dec"];

function fail(message) {
  console.error(`update-logbook: ${message}`);
  process.exit(1);
}

function exportUrl(sheetLink) {
  const id = /\/spreadsheets\/d\/([\w-]+)/.exec(sheetLink)?.[1];
  if (!id) fail("give the link of the Google Sheets logbook as the only argument");
  return `https://docs.google.com/spreadsheets/d/${id}/export?format=csv`;
}

/** RFC 4180 CSV: quoted fields may hold commas, line breaks and doubled quotes. */
function parseCsv(text) {
  const rows = [];
  let row = [];
  let field = "";
  let quoted = false;
  for (let index = 0; index < text.length; index += 1) {
    const char = text[index];
    if (quoted) {
      if (char === '"' && text[index + 1] === '"') {
        field += '"';
        index += 1;
      } else if (char === '"') {
        quoted = false;
      } else {
        field += char;
      }
    } else if (char === '"') {
      quoted = true;
    } else if (char === ",") {
      row.push(field);
      field = "";
    } else if (char === "\n" || char === "\r") {
      if (char === "\r" && text[index + 1] === "\n") index += 1;
      row.push(field);
      rows.push(row);
      row = [];
      field = "";
    } else {
      field += char;
    }
  }
  if (field || row.length) rows.push([...row, field]);
  return rows;
}

const clean = (value) => (value || "").replace(/\s+/g, " ").trim();

function lookup(table, raw, what, line) {
  const key = clean(raw).toLowerCase();
  if (!(key in table)) fail(`line ${line}: unknown ${what} "${clean(raw)}"; add it to ${what.toUpperCase()}S in this script and to js/data.js`);
  return table[key];
}

function number(raw, what, line) {
  const value = clean(raw);
  if (value === "") return null;
  if (!/^\d+(\.\d+)?$/.test(value)) fail(`line ${line}: ${what} "${value}" is not a number`);
  return Number(value);
}

/** "October 2015", "Aug - Oct 2018" or "April - October 2024" into [year, month] pairs. */
function period(raw, line) {
  const value = clean(raw);
  const year = Number(/\b(\d{4})\b/.exec(value)?.[1]);
  const months = (value.match(/[A-Za-z]+/g) || []).map((word) => MONTHS.indexOf(word.slice(0, 3).toLowerCase()) + 1);
  if (!year || months.length === 0 || months.length > 2 || months.includes(0)) fail(`line ${line}: cannot read the date "${value}"`);
  return { from: [year, months[0]], to: [year, months[months.length - 1]] };
}

function rig(raw, line) {
  const words = clean(raw).toLowerCase().replace(/^sy\s*/, "");
  return lookup(RIGS, words, "rig", line);
}

function itineraryKey(raw) {
  return clean(raw)
    .toLowerCase()
    .replace(/\s*-\s*/g, " - ")
    .split(" ")
    .map((word) => ALIASES[word] ?? word)
    .join(" ");
}

function point(name, where) {
  if (!POINTS[name]) fail(`${where}: no point named "${name}" in scripts/logbook-places.mjs`);
  return POINTS[name];
}

// About 100 m: finer than the map shows, and a short line in js/logbook.js.
const round = (position) => position.map((value) => Math.round(value * 1000) / 1000);

const tracks = new Map();

/**
 * Where the map draws an itinerary: { cruise: [lat, lon] }, or { route: [[lat, lon], ...] } by sea
 * from port to port. Each itinerary is routed once, however often it is logged.
 */
function track(key, where, land) {
  if (tracks.has(key)) return tracks.get(key);
  const place = ITINERARIES[key];
  if (!place) fail(`${where}: the itinerary "${key}" is not in scripts/logbook-places.mjs; add it there`);
  let result;
  if (place.cruise) {
    result = { cruise: round(point(place.cruise, where)) };
  } else {
    const stops = place.passage.map((name) => point(name, where));
    if (routeLength([stops[0], stops.at(-1)]) < MIN_PASSAGE_NM) fail(`${where}: "${key}" starts and ends together, so it is a cruise`);
    let route = [stops[0]];
    for (let index = 1; index < stops.length; index += 1) {
      try {
        route = route.concat(seaRoute(stops[index - 1], stops[index], land).slice(1));
      } catch (error) {
        fail(`${where}: "${key}", from "${place.passage[index - 1]}" to "${place.passage[index]}": ${error.message}`);
      }
    }
    route = route.map(round);
    const problems = landProblems(route, route.map((_, index) => `point ${index}`), land);
    if (problems.length) fail(`${where}: the route of "${key}" touches land: ${problems.join("; ")}`);
    result = { route };
  }
  tracks.set(key, result);
  return result;
}

/** Routes every passage of logbook-places.mjs and prints its length. */
function checkRoutes(land) {
  for (const [key, place] of Object.entries(ITINERARIES)) {
    if (!place.passage) continue;
    const { route } = track(key, key, land);
    console.log(`  ${key.padEnd(40)} ${String(Math.round(routeLength(route))).padStart(5)} nm`);
  }
}

function seaState(raw, line) {
  const value = clean(raw).toLowerCase();
  if (!SEA_STATES.includes(value)) fail(`line ${line}: unknown sea state "${clean(raw)}"`);
  return value;
}

async function main() {
  const link = process.argv[2];
  if (link === "--check-routes") {
    checkRoutes(loadLand(BASEMAP));
    console.log("every passage has a route by sea");
    return;
  }
  if (!link) fail("usage: node scripts/update-logbook.mjs <link to the Google Sheets logbook> | --check-routes");
  const response = await fetch(exportUrl(link));
  if (!response.ok) fail(`the sheet answered ${response.status}: is it shared with anyone who has the link?`);
  const rows = parseCsv(await response.text());

  const headerIndex = rows.findIndex((row) => clean(row[0]).toLowerCase() === "boat name");
  if (headerIndex < 0) fail('no "Boat name" header row in the sheet');
  const header = rows[headerIndex].map((cell) => clean(cell).toLowerCase());
  const column = (start) => {
    const index = header.findIndex((cell) => cell.startsWith(start));
    if (index < 0) fail(`no "${start}" column in the sheet`);
    return index;
  };
  const at = {
    boat: column("boat name"),
    model: column("boat model"),
    rig: column("boat type"),
    role: column("position"),
    crew: column("total crew"),
    miles: column("mileage"),
    days: column("days"),
    nightHours: column("night hours"),
    maxGust: column("max gust"),
    seaState: column("max sea state"),
    date: column("date"),
    route: column("itinerary"),
    purpose: column("purpose"),
    rya: column("rya level"),
  };

  const land = loadLand(BASEMAP);
  const passages = [];
  for (const [offset, row] of rows.slice(headerIndex + 1).entries()) {
    const line = headerIndex + offset + 2;
    if (!clean(row[at.boat])) continue;
    passages.push({
      boat: clean(row[at.boat]),
      model: clean(row[at.model]),
      rig: rig(row[at.rig], line),
      role: lookup(ROLES, row[at.role], "role", line),
      crew: number(row[at.crew], "crew", line),
      miles: number(row[at.miles], "mileage", line),
      days: number(row[at.days], "days", line),
      nightHours: number(row[at.nightHours], "night hours", line),
      maxGust: number(row[at.maxGust], "max gust", line),
      seaState: seaState(row[at.seaState], line),
      ...period(row[at.date], line),
      route: clean(row[at.route]),
      purpose: lookup(PURPOSES, row[at.purpose], "purpose", line),
      rya: clean(row[at.rya]),
      track: track(itineraryKey(row[at.route]), `line ${line}`, land),
    });
    const { miles, route, track: seaway } = passages.at(-1);
    const shortest = seaway.route && routeLength(seaway.route);
    if (shortest && miles && miles < shortest * SHORT_LOG_RATIO) {
      console.log(`note: line ${line}, "${route}": ${miles} nm logged, ${Math.round(shortest)} nm by the shortest way between its ports; check them in scripts/logbook-places.mjs`);
    }
  }
  if (passages.length === 0) fail("the sheet has no passage");

  const exportedOn = new Date().toISOString().slice(0, 10);
  const body = [
    "/*",
    " * Periklis's sailing logbook, generated by scripts/update-logbook.mjs: do not edit by hand, edit",
    " * the Google Sheets logbook and run the script again. The captains and their contact details are",
    " * left out on purpose: the page is public.",
    " */",
    "window.CV_LOGBOOK = {",
    `  exportedOn: ${JSON.stringify(exportedOn)},`,
    "  // One passage per line, in the order of the logbook.",
    "  passages: [",
    ...passages.map((passage) => `    ${JSON.stringify(passage)},`),
    "  ],",
    "};",
    "",
  ].join("\n");
  writeFileSync(OUTPUT, body, "utf-8");

  const sum = (key) => passages.reduce((total, passage) => total + (passage[key] || 0), 0);
  console.log(`${OUTPUT}: ${passages.length} passages, ${sum("miles")} nm, ${sum("days")} days, ${sum("nightHours")} night hours`);
}

main().catch((error) => fail(error.message));
