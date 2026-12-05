// ============================================================================
// Kiuru Home & Jewelry — store locations
// Placeholder addresses — replace with the real store details before launch.
// ============================================================================

export const stores = [
  {
    id: "kiuruvesi",
    name: "Kiuruvesi",
    address: "Torikatu 5, 74700 Kiuruvesi",
    phone: "017 123 4560",
    hours: {
      Maanantai: "9–14",
      Tiistai: "9–14",
      Keskiviikko: "9–14",
      Torstai: "9–14",
      Perjantai: "9–14",
      Lauantai: "Suljettu",
      Sunnuntai: "Suljettu",
    },
    mapQuery: "Torikatu 5, Kiuruvesi, Suomi",
    services: ["Korjauspalvelu", "Pariston vaihto", "Sormuksen koon muutos"],
  },
];

/** Returns today's Finnish weekday name matching the `hours` object keys. */
export function getTodayName() {
  const days = [
    "Sunnuntai",
    "Maanantai",
    "Tiistai",
    "Keskiviikko",
    "Torstai",
    "Perjantai",
    "Lauantai",
  ];
  return days[new Date().getDay()];
}
