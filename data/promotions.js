// ============================================================================
// Kiuru Home & Jewelry — current promotions
// Consumed by the promo bar / promo box (see js/promo.js).
// ============================================================================

const img = (id, w = 700) =>
  `https://images.unsplash.com/photo-${id}?w=${w}&q=80&auto=format&fit=crop`;

export const promotions = [
  {
    id: "hopea-ale",
    title: "-20 % kaikista hopeakoruista",
    image: img("1617038220319-276d3cfab638"),
    imageAlt: "Hopeisia korvakoruja esillä",
    code: null,
    codeNote: "Ei koodia tarvita",
    validity: "Voimassa 31.12. asti",
    terms:
      "Alennus koskee kaikkia hopea 925 -koruja myymälässämme Kiuruvedellä. Alennusta ei voi yhdistää muihin tarjouksiin. Ei koske aiemmin tehtyjä ostoksia.",
  },
  {
    id: "varaa-ja-nouda",
    title: "Varaa verkossa, nouda ja maksa myymälässä",
    image: img("1633934542430-0905ccb5f050"),
    imageAlt: "Lahjapaketoitu koru valkoisella pöydällä",
    code: null,
    codeNote: "Ei koodia tarvita",
    validity: "Toistaiseksi voimassa",
    terms:
      "Varaaminen on aina veloituksetonta. Noudat ja maksat tuotteen Kiuruveden myymälässä, eikä varaus sido sinua ostoon.",
  },
];
