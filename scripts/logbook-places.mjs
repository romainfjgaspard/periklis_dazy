/*
 * Where the itineraries of the logbook lie, for its map. Read by scripts/update-logbook.mjs.
 *
 * An itinerary that starts and ends in the same port, or names a cruising area, is a cruise: the map
 * draws a disc on its home port. Any other is a passage, from port to port: scripts/sea-routes.mjs
 * finds the way by sea between them, round the capes and through the straits. A passage names a
 * waypoint between its ports only where the usual track is not the shortest one, such as the trade
 * wind route across the Atlantic.
 *
 * Ports are taken in the harbour's water, off the quay. Coordinates are [latitude, longitude] in
 * decimal degrees.
 */

export const POINTS = {
  // Ports and cruising grounds.
  "Aegina": [37.745, 23.41],
  "Agia Anna": [38.86, 23.47],
  "Alonissos": [39.14, 23.88],
  "Anafi": [36.335, 25.77],
  "Athens": [37.9, 23.7],
  "Azores": [37.725, -25.65],
  "Bay of Quiberon": [47.5, -3.05],
  "Cancun": [21.19, -86.77],
  "Cherbourg": [49.67, -1.62],
  "Cienfuegos": [22.0, -80.46],
  "Corfu": [39.62, 19.94],
  "Derry": [55.15, -7.05],
  "Gibraltar": [36.12, -5.38],
  "Gran Canaria": [28.12, -15.39],
  "Guadeloupe": [16.19, -61.52],
  "Ionian islands": [38.5, 20.72],
  "Lagos": [37.09, -8.66],
  "Lanzarote": [28.95, -13.52],
  "Lavrio": [37.71, 24.07],
  "Lefkas": [38.83, 20.715],
  "Limni": [38.77, 23.3],
  "Lisbon": [38.65, -9.33],
  "Messina": [38.19, 15.58],
  "Milina": [39.16, 23.19],
  "Nea Peramos": [37.96, 23.41],
  "Palaiochora": [35.205, 23.68],
  "Paros": [37.09, 25.13],
  "Paxos": [39.2, 20.2],
  "Poros": [37.495, 23.48],
  "Preveza": [38.955, 20.75],
  // Off the mouth of the bay, which the map's coarse coast closes.
  "Santiago de Cuba": [19.95, -75.87],
  "Souda": [35.5, 24.2],
  "Sporades": [39.13, 23.6],
  "Syros": [37.44, 24.955],
  "Tenerife": [28.45, -16.23],
  "Volos": [39.34, 22.95],

  // Waypoints of the trade wind route: out of Las Palmas down the east coast of Gran Canaria, south
  // until the trade wind sets in, then west along its belt.
  "south of Gran Canaria": [27.6, -15.5],
  "trade winds, off the Cape Verde islands": [20.5, -26.0],
  "trade winds, mid-Atlantic": [17.5, -42.0],
};

// Keyed by the itinerary as the page shows it, in lower case: update-logbook.mjs puts " - " between
// places and sets the sheet's spelling slips right before it looks an itinerary up here.
//
// A passage whose logged mileage is well short of its route by sea is noted, as it points to a wrong
// port; mileageChecked marks one whose ports are right, and whose mileage was logged another way.
export const ITINERARIES = {
  "aigina - aigina": { cruise: "Aegina" },
  "aigina - corfu": { passage: ["Aegina", "Corfu"] },
  "aigina - nea peramos": { passage: ["Aegina", "Nea Peramos"] },
  "aigina weekly cruises": { cruise: "Aegina" },
  "alonissos - volos": { passage: ["Alonissos", "Volos"] },
  "athens - anafi": { passage: ["Athens", "Anafi"] },
  "azores - gibraltar": { passage: ["Azores", "Gibraltar"] },
  "circle around syros": { cruise: "Syros" },
  "corfu - corfu": { cruise: "Corfu" },
  "corfu - poros": { passage: ["Corfu", "Poros"] },
  "cruising french brittany": { cruise: "Bay of Quiberon" },
  "cruising lagos portugal": { cruise: "Lagos" },
  "cruising tenerife": { cruise: "Tenerife" },
  "cuba - cancun": { passage: ["Cienfuegos", "Cancun"] },
  "derry, n. ireland - cherbourg, france": { passage: ["Derry", "Cherbourg"] },
  "gran canaria - guadeloupe": { passage: ["Gran Canaria", "south of Gran Canaria", "trade winds, off the Cape Verde islands", "trade winds, mid-Atlantic", "Guadeloupe"] },
  "guadeloupe - cuba": { passage: ["Guadeloupe", "Santiago de Cuba"] },
  "kefalonia, lefkas, zante, greece": { cruise: "Ionian islands" },
  "lagos - sevilla round trip": { cruise: "Lagos" },
  "lanzarote - gran canaria": { passage: ["Lanzarote", "Gran Canaria"] },
  "lavrio - ag. anna": { passage: ["Lavrio", "Agia Anna"] },
  "lavrio - lavrio": { cruise: "Lavrio" },
  "lefkas - paxos": { passage: ["Lefkas", "Paxos"] },
  "lefkas - preveza, greece": { passage: ["Lefkas", "Preveza"] },
  "lisbon - lanzarote": { passage: ["Lisbon", "Lanzarote"] },
  "milina - limni evias": { passage: ["Milina", "Limni"] },
  "paros - messina": { passage: ["Paros", "Messina"] },
  "paros weekly cruises": { cruise: "Paros" },
  "poros weekly cruise": { cruise: "Poros" },
  // A one-day course, sailed out of Nea Peramos; the logbook gives no place for it.
  "sailing course": { cruise: "Nea Peramos" },
  "souda - palaiochora": { passage: ["Souda", "Palaiochora"] },
  "sporades greece": { cruise: "Sporades" },
  "syros - aigina": { passage: ["Syros", "Aegina"] },
  // Logged as the straight line between the ports, across Kea; the way by sea rounds the islands.
  "syros - lavrio": { passage: ["Syros", "Lavrio"], mileageChecked: true },
  "syros naxos amorgos syros": { cruise: "Syros" },
  "syros weekly cruise": { cruise: "Syros" },
};
