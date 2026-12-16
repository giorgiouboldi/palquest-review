/* Places: refugee camps data for the prototype: the four camps on the live map.
   The villages are not here: places-map.js loads them from the IPS map service. */
window.PLACES = {
  camps: [
    // The four camps on the live refugee camps map, with the figures from their live pages.
    // [name, Arabic name, host, lat, lon, status ("active" | "dismantled"), established, area in dunums, live page node]
    ["Aida Refugee Camp", "مخيم عايدة", "West Bank", 31.719556, 35.198919, "active", "1950", 71, 41070],
    ["Baqa’a Refugee Camp", "مخيم البقعة", "Jordan", 32.072936, 35.842638, "active", "1968", 1400, 41068],
    ["Shatila Refugee Camp", "مخيم شاتيلا", "Lebanon", 33.8639176, 35.4993592, "active", "1949", 68, 40192],
    ["Zarqa Refugee Camp", "مخيم الزرقاء", "Jordan", 32.0585115, 36.0929428, "active", "1949", 180, 40179]
  ]
};
