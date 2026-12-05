// ============================================================================
// Kiuru Home & Jewelry — product catalog
// Central product data source consumed by shop.js, product.js and the
// homepage. Keeping all products in one file makes the catalog easy to
// extend without touching any rendering logic.
//
// This catalog is intentionally EMPTY — the preview/demo products have been
// removed so real products can be added here. Add one object per product
// to the `products` array below, following the shape shown in the
// commented-out example template.
//
// IMAGES: use Kiuru's own product photography. Each product needs at least
// one image per metal listed in `metals`, and every <img> using it must get
// a Finnish alt text (handled automatically by the rendering code from the
// product name + metal).
// ============================================================================

/** Builds an Unsplash CDN url for a given photo id (handy for quick placeholders). */
const img = (id, w = 900) =>
  `https://images.unsplash.com/photo-${id}?w=${w}&q=80&auto=format&fit=crop`;

/** Builds a per-metal image map, cycling through a photo pool for variety. */
function imagesFor(pool, metals, offset = 0) {
  const map = {};
  metals.forEach((metal, i) => {
    const a = pool[(offset + i) % pool.length];
    const b = pool[(offset + i + 1) % pool.length];
    map[metal] = [a, b];
  });
  return map;
}

/**
 * Shared defaults for the products cropped from sheet.jpg (tuotekuva 7–24).
 * Only the fields that differ per product need to be given.
 */
function sheetProduct({ id, name, category, metal, price = 0, image, occasions = [], shortDescription, description, care, specs }) {
  return {
    id,
    name,
    category,
    metals: [metal],
    gemstone: null,
    price,
    oldPrice: null,
    badges: ["uutuus"],
    occasions,
    inStock: true,
    pickupAvailable: true,
    engravable: false,
    variants: null,
    rating: null,
    reviewCount: 0,
    images: { [metal]: [`assets/images/tuotteet/${image}`] },
    shortDescription,
    description,
    care,
    specs,
    dateAdded: "2026-11-30",
  };
}

const SILVER_CARE =
  "Pese käsin lämpimällä vedellä ja miedolla astianpesuaineella, kuivaa heti pehmeällä liinalla. Ei konepesuun. Kirkasta tarvittaessa hopeanpuhdistusliinalla.";
const FRAME_CARE =
  "Pyyhi pölyt pehmeällä, kuivalla liinalla. Vältä hankaavia puhdistusaineita ja kosteutta.";

export const products = [
  // ----------------------------------------------------------------------
  // TEMPLATE — copy this object, fill in real data and remove the comment
  // markers to add a product. Delete this block once real products exist.
  // ----------------------------------------------------------------------
  // {
  //   id: "tuote-id-pienin-kirjaimin",
  //   name: "Tuotteen nimi",
  //   category: "sormukset", // sormukset | korvakorut | kaulakorut | rannekorut | kellot | hopea | koti-ja-lahjat | miesten-korut
  //   ringStyle: "solitaire", // vain sormuksille: solitaire | halo | kolmen-kiven | sileae-vihkisormus | timanttirivi
  //   metals: ["hopea-925"], // keltakulta | valkokulta | ruusukulta | hopea-925 | kullattu-hopea | teras | messinki
  //   gemstone: null, // timantti | safiiri | smaragdi | rubiini | ametisti | akvamariini | topaasi | helmi | null
  //   price: 99.0,
  //   oldPrice: null,
  //   badges: [], // uutuus | suosittu | ale | vain-verkossa
  //   occasions: [], // haat | ristiaiset | valmistujaiset | vuosipaiva | joulu
  //   inStock: true,
  //   pickupAvailable: true,
  //   engravable: false,
  //   variants: null, // esim. { type: "sormuskoko", options: ["15","16","17","18","19","20","21"] }
  //   rating: 4.8,
  //   reviewCount: 0,
  //   images: { "hopea-925": ["assets/images/tuotteet/kuva1.jpg", "assets/images/tuotteet/kuva2.jpg"] }, // kuvat kansioon assets/images/tuotteet/
  //   shortDescription: "Lyhyt kuvaus tuotekortteihin.",
  //   description: "Pidempi kuvaus tuotesivulle.",
  //   care: "Hoito-ohjeet.",
  //   specs: { Materiaali: "Hopea 925" },
  //   dateAdded: "2026-11-23",
  // },

  {
    id: "tissot-prx-vihrea",
    name: "Tissot PRX, vihreä kellotaulu",
    category: "kellot",
    metals: ["teras"],
    gemstone: null,
    price: 0, // TODO: lisää oikea hinta
    oldPrice: null,
    badges: ["uutuus"],
    occasions: ["valmistujaiset", "vuosipaiva", "joulu"],
    inStock: true,
    pickupAvailable: true,
    engravable: false,
    variants: null,
    rating: null,
    reviewCount: 0,
    images: { teras: ["assets/images/tuotteet/Kello-1.png"] },
    shortDescription: "Ajaton sveitsiläinen kello vihreällä aurinkosädekellotaululla ja integroidulla teräsrannekkeella.",
    description:
      "Tissot PRX yhdistää 1970-luvun muotokielen nykyaikaiseen laatuun. Vihreä aurinkosädekuvioinen kellotaulu, päivyri klo 3:n kohdalla ja ruostumattomasta teräksestä valmistettu integroitu ranneke tekevät siitä tyylikkään kumppanin arkeen ja juhlaan.",
    care: "Pyyhi kello pehmeällä, kuivalla liinalla. Suolaisessa tai kloorivedessä käytön jälkeen huuhtele makealla vedellä. Vesitiiviys 10 bar.",
    specs: {
      Merkki: "Tissot",
      Malli: "PRX",
      Materiaali: "Ruostumaton teräs",
      Kellotaulu: "Vihreä, päivyri",
      Lasi: "Safiirilasi",
      Vesitiiviys: "10 bar (100 m)",
      Valmistusmaa: "Sveitsi",
    },
    dateAdded: "2026-11-23",
  },

  {
    id: "hai-riipus-kaulakoru",
    name: "Hai-riipus kaulakoru",
    category: "kaulakorut",
    metals: ["kullattu-hopea"], // TODO: tarkista materiaali (keltakulta / kullattu hopea / messinki)
    gemstone: null,
    price: 0, // TODO: lisää oikea hinta
    oldPrice: null,
    badges: ["uutuus"],
    occasions: ["ristiaiset", "joulu"],
    inStock: true,
    pickupAvailable: true,
    engravable: false,
    variants: null,
    rating: null,
    reviewCount: 0,
    images: { "kullattu-hopea": ["assets/images/tuotteet/Koru-1.png"] },
    shortDescription: "Leikkisä, kivin koristeltu hai-riipus kullanvärisessä ketjussa.",
    description:
      "Hymyilevä hai-riipus on koristeltu kauttaaltaan kirkkailla kivillä, ja sen silmät on korostettu mustilla kivillä. Riipus roikkuu kullanvärisessä ankkuriketjussa, jossa on hummerilukko. Hauska ja persoonallinen lahja.",
    care: "Säilytä koru erillään muista koruista, jotta kivet eivät naarmuunnu. Vältä hajusteita, kloorivettä ja kosteutta. Puhdista pehmeällä liinalla.",
    specs: {
      Materiaali: "Kullattu hopea", // TODO: tarkista
      Kivet: "Kirkkaat ja mustat kivet", // TODO: tarkista kivityyppi
      Ketju: "Ankkuriketju, hummerilukko",
    },
    dateAdded: "2026-11-23",
  },

  // ----------------------------------------------------------------------
  // Hopeakaulakorut (tuotekuva 1–6). Materiaali oletettu hopeaksi 925 ja
  // merkki Lumoavaksi kuvien esittelytelineen perusteella — TODO: tarkista.
  // ----------------------------------------------------------------------
  {
    id: "hopeariipus-kaarre",
    name: "Hopeariipus ankkuriketjulla",
    category: "kaulakorut",
    metals: ["hopea-925"], // TODO: tarkista materiaali
    gemstone: null,
    price: 0, // TODO: lisää oikea hinta
    oldPrice: null,
    badges: ["uutuus"],
    occasions: ["valmistujaiset", "vuosipaiva", "joulu"],
    inStock: true,
    pickupAvailable: true,
    engravable: false,
    variants: null,
    rating: null,
    reviewCount: 0,
    images: { "hopea-925": ["assets/images/tuotteet/tuotekuva_1_riipus.jpg"] },
    shortDescription: "Graafinen, pitkänomainen hopeariipus tukevassa ankkuriketjussa.",
    description:
      "Pitkänomainen riipus, jonka kaarevat linjat ja keskellä aukeava salmiakkikuvio luovat veistoksellisen vaikutelman. Patinoitu pinta korostaa muotoja. Riipus roikkuu tukevassa ankkuriketjussa.",
    care: "Säilytä koru suljetussa rasiassa tai pussissa. Vältä hajusteita, kloorivettä ja kosteutta. Puhdista hopeanpuhdistusliinalla.",
    specs: {
      Materiaali: "Hopea 925", // TODO: tarkista
      Ketju: "Ankkuriketju",
    },
    dateAdded: "2026-11-29",
  },

  {
    id: "lumoava-punottu-kaulakoru",
    name: "Punottu hopeakaulakoru",
    category: "kaulakorut",
    metals: ["hopea-925"], // TODO: tarkista materiaali
    gemstone: null,
    price: 0, // TODO: lisää oikea hinta
    oldPrice: null,
    badges: ["uutuus"],
    occasions: ["vuosipaiva", "joulu"],
    inStock: true,
    pickupAvailable: true,
    engravable: false,
    variants: null,
    rating: null,
    reviewCount: 0,
    images: { "hopea-925": ["assets/images/tuotteet/tuotekuva_2.jpg"] },
    shortDescription: "Näyttävä, ristikkomaisesti punottu hopeakaulakoru, joka asettuu kauniisti kaulalle.",
    description:
      "Lyhyistä hopeaputkista punottu, ristikkomainen kaulakoru on kevyt mutta näyttävä. Joustava rakenne myötäilee kaulan muotoa ja heijastaa valoa kauniisti joka suuntaan.",
    care: "Säilytä koru suljetussa rasiassa tai pussissa. Vältä hajusteita, kloorivettä ja kosteutta. Puhdista hopeanpuhdistusliinalla.",
    specs: {
      Merkki: "Lumoava", // TODO: tarkista
      Materiaali: "Hopea 925", // TODO: tarkista
      Malli: "Punottu kaulakoru",
    },
    dateAdded: "2026-11-29",
  },

  {
    id: "lumoava-salmiakki-riipus",
    name: "Salmiakkiriipus omegaketjulla",
    category: "kaulakorut",
    metals: ["hopea-925"], // TODO: tarkista materiaali
    gemstone: null,
    price: 0, // TODO: lisää oikea hinta
    oldPrice: null,
    badges: ["uutuus"],
    occasions: ["valmistujaiset", "vuosipaiva", "joulu"],
    inStock: true,
    pickupAvailable: true,
    engravable: false,
    variants: null,
    rating: null,
    reviewCount: 0,
    images: { "hopea-925": ["assets/images/tuotteet/tuotekuva_3.jpg"] },
    shortDescription: "Avoin salmiakkiriipus sileässä omegaketjussa – moderni ja ajaton.",
    description:
      "Avoimen salmiakin muotoinen riipus, jonka pehmeästi kaartuvat reunat tekevät siitä modernin ja kevyen. Riipus on kiinnitetty sileään omegaketjuun kullanvärisellä yksityiskohdalla.",
    care: "Säilytä koru suljetussa rasiassa tai pussissa. Vältä hajusteita, kloorivettä ja kosteutta. Puhdista hopeanpuhdistusliinalla.",
    specs: {
      Merkki: "Lumoava", // TODO: tarkista
      Materiaali: "Hopea 925", // TODO: tarkista
      Ketju: "Omegaketju",
    },
    dateAdded: "2026-11-29",
  },

  {
    id: "lumoava-v-kaulakoru",
    name: "V-muotoinen hopeakaularengas",
    category: "kaulakorut",
    metals: ["hopea-925"], // TODO: tarkista materiaali
    gemstone: null,
    price: 198, // TODO: tarkista – luettu kuvan hintalapusta (198,-)
    oldPrice: null,
    badges: ["uutuus"],
    occasions: ["haat", "vuosipaiva", "joulu"],
    inStock: true,
    pickupAvailable: true,
    engravable: false,
    variants: null,
    rating: null,
    reviewCount: 0,
    images: { "hopea-925": ["assets/images/tuotteet/tuotekuva_4.jpg"] },
    shortDescription: "Pelkistetty, V-muotoon taittuva kaularengas – siro ja vahva yhtä aikaa.",
    description:
      "Tyylikäs kaularengas, joka taittuu edestä pehmeäksi V-muodoksi. Pelkistetty muotoilu tekee korusta helpon yhdistää niin juhla- kuin arkiasuun.",
    care: "Säilytä koru suljetussa rasiassa tai pussissa. Vältä hajusteita, kloorivettä ja kosteutta. Puhdista hopeanpuhdistusliinalla.",
    specs: {
      Merkki: "Lumoava", // TODO: tarkista
      Materiaali: "Hopea 925", // TODO: tarkista
      Malli: "Kaularengas",
    },
    dateAdded: "2026-11-29",
  },

  {
    id: "lumoava-kaari-kaularengas",
    name: "Kaareva hopeakaularengas",
    category: "kaulakorut",
    metals: ["hopea-925"], // TODO: tarkista materiaali
    gemstone: null,
    price: 0, // TODO: lisää oikea hinta
    oldPrice: null,
    badges: ["uutuus"],
    occasions: ["vuosipaiva", "joulu"],
    inStock: true,
    pickupAvailable: true,
    engravable: false,
    variants: null,
    rating: null,
    reviewCount: 0,
    images: { "hopea-925": ["assets/images/tuotteet/tuotekuva_5.jpg"] },
    shortDescription: "Leveä, veistoksellinen kaularengas, jonka päät limittyvät edessä.",
    description:
      "Edestä levenevä kaularengas, jonka päät kiertyvät limittäin toistensa ohi. Veistoksellinen muoto tekee korusta asukokonaisuuden katseenvangitsijan.",
    care: "Säilytä koru suljetussa rasiassa tai pussissa. Vältä hajusteita, kloorivettä ja kosteutta. Puhdista hopeanpuhdistusliinalla.",
    specs: {
      Merkki: "Lumoava", // TODO: tarkista
      Materiaali: "Hopea 925", // TODO: tarkista
      Malli: "Kaularengas",
    },
    dateAdded: "2026-11-29",
  },

  {
    id: "lumoava-viuhka-riipus",
    name: "Viuhkariipus omegaketjulla",
    category: "kaulakorut",
    metals: ["hopea-925"], // TODO: tarkista materiaali
    gemstone: null,
    price: 0, // TODO: lisää oikea hinta
    oldPrice: null,
    badges: ["uutuus"],
    occasions: ["valmistujaiset", "vuosipaiva", "joulu"],
    inStock: true,
    pickupAvailable: true,
    engravable: false,
    variants: null,
    rating: null,
    reviewCount: 0,
    images: { "hopea-925": ["assets/images/tuotteet/tuotekuva_6.jpg"] },
    shortDescription: "Uurrettu, viuhkamainen kolmioriipus siroissa omegaketjussa.",
    description:
      "Kolmion muotoinen riipus, jonka uurteet avautuvat kuin viuhka. Riipus on kiinnitetty siroon omegaketjuun ja asettuu kauniisti kaula-aukkoon.",
    care: "Säilytä koru suljetussa rasiassa tai pussissa. Vältä hajusteita, kloorivettä ja kosteutta. Puhdista hopeanpuhdistusliinalla.",
    specs: {
      Merkki: "Lumoava", // TODO: tarkista
      Materiaali: "Hopea 925", // TODO: tarkista
      Ketju: "Omegaketju",
    },
    dateAdded: "2026-11-29",
  },

  // ----------------------------------------------------------------------
  // Lusikat ja aterimet (tuotekuva 7–18, rajattu sheet.jpg:stä).
  // Materiaali oletettu hopeaksi ja kappalemäärät luettu kuvista — TODO: tarkista.
  // ----------------------------------------------------------------------
  sheetProduct({
    id: "lusikkasetti-simpukka-6",
    name: "Lusikkasetti simpukkakuviolla, 6 kpl",
    category: "hopea",
    metal: "hopea-925", // TODO: tarkista materiaali
    image: "tuotekuva_7.jpg",
    occasions: ["haat", "ristiaiset", "joulu"],
    shortDescription: "Kuuden lusikan setti simpukkakuvioiduin varsin lahjarasiassa.",
    description: "Kuusi lusikkaa, joiden varren päätä koristaa klassinen simpukkakuvio. Setti on pakattu lahjarasiaan, joten se on valmis annettavaksi.",
    care: SILVER_CARE,
    specs: { Materiaali: "Hopea", Sisältö: "6 lusikkaa", Pakkaus: "Lahjarasia" }, // TODO: tarkista
  }),
  sheetProduct({
    id: "kultakeskus-koristeellinen-aterinsetti",
    name: "Koristeellinen aterinsetti",
    category: "hopea",
    metal: "hopea-925", // TODO: tarkista materiaali
    image: "tuotekuva_8.jpg",
    occasions: ["haat", "ristiaiset"],
    shortDescription: "Runsaasti koristeltu aterinsetti lahjarasiassa.",
    description: "Koristeellisin varsin viimeistelty aterinsetti, jossa on lusikoita ja veitsi. Perinteinen muotoilu tekee siitä arvokkaan lahjan juhlaan.",
    care: SILVER_CARE,
    specs: { Merkki: "Kultakeskus", Materiaali: "Hopea", Pakkaus: "Lahjarasia" }, // TODO: tarkista
  }),
  sheetProduct({
    id: "lusikkasetti-simpukkavarsi-6",
    name: "Simpukkavartiset lusikat, 6 kpl",
    category: "hopea",
    metal: "hopea-925", // TODO: tarkista materiaali
    image: "tuotekuva_9.jpg",
    occasions: ["haat", "joulu"],
    shortDescription: "Kuusi suurta lusikkaa simpukkapäätteisin varsin.",
    description: "Kuuden lusikan setti, jonka varret päättyvät kauniiseen simpukkakuvioon. Ajaton malli sopii niin arkeen kuin juhlakattaukseen.",
    care: SILVER_CARE,
    specs: { Materiaali: "Hopea", Sisältö: "6 lusikkaa", Pakkaus: "Lahjarasia" }, // TODO: tarkista
  }),
  sheetProduct({
    id: "koristeellinen-tarjoilulusikka",
    name: "Koristeellinen tarjoilulusikka",
    category: "hopea",
    metal: "hopea-925", // TODO: tarkista materiaali
    image: "tuotekuva_10.jpg",
    occasions: ["haat", "vuosipaiva", "joulu"],
    shortDescription: "Suomessa valmistettu tarjoilulusikka koristeellisella varrella.",
    description: "Leveälehtinen tarjoilulusikka, jonka vartta koristaa perinteinen kuviointi. Pakkauksessa on Avainlippu-merkki, joka kertoo suomalaisesta valmistuksesta.",
    care: SILVER_CARE,
    specs: { Materiaali: "Hopea", Valmistusmaa: "Suomi (Avainlippu)" }, // TODO: tarkista
  }),
  sheetProduct({
    id: "saurum-hopealusikka",
    name: "Saurum hopealusikka",
    category: "hopea",
    metal: "hopea-925", // TODO: tarkista materiaali
    image: "tuotekuva_11.jpg",
    occasions: ["ristiaiset", "valmistujaiset"],
    shortDescription: "Saurumin suomalainen hopealusikka lahjapakkauksessa.",
    description: "Kotimaisen Saurumin lusikka koristeellisella varrella. Pakkauksessa on Avainlippu-merkki. Perinteinen lahja ristiäisiin ja merkkipäiville.",
    care: SILVER_CARE,
    specs: { Merkki: "Saurum", Materiaali: "Hopea", Valmistusmaa: "Suomi (Avainlippu)" }, // TODO: tarkista
  }),
  sheetProduct({
    id: "kultakeskus-lusikkasetti",
    name: "Kultakeskus lusikkasetti",
    category: "hopea",
    metal: "hopea-925", // TODO: tarkista materiaali
    image: "tuotekuva_12.jpg",
    occasions: ["ristiaiset", "joulu"],
    shortDescription: "Kultakeskuksen lusikkasetti lahjarasiassa.",
    description: "Kultakeskuksen lusikat sileällä, kaarevalla varrella. Pakattu lahjarasiaan.",
    care: SILVER_CARE,
    specs: { Merkki: "Kultakeskus", Materiaali: "Hopea", Pakkaus: "Lahjarasia" }, // TODO: tarkista
  }),
  sheetProduct({
    id: "hopealusikkasetti-klassinen",
    name: "Klassinen lusikkasetti",
    category: "hopea",
    metal: "hopea-925", // TODO: tarkista materiaali
    image: "tuotekuva_13.jpg",
    occasions: ["haat", "ristiaiset"],
    shortDescription: "Klassisen mallinen lusikkasetti lahjarasiassa.",
    description: "Perinteiset, sirosti muotoillut lusikat lahjarasiassa. Ajaton malli, joka kulkee sukupolvelta toiselle.",
    care: SILVER_CARE,
    specs: { Materiaali: "Hopea", Pakkaus: "Lahjarasia" }, // TODO: tarkista
  }),
  sheetProduct({
    id: "kultakeskus-lusikat-4",
    name: "Kultakeskus lusikat, 4 kpl",
    category: "hopea",
    metal: "hopea-925", // TODO: tarkista materiaali
    image: "tuotekuva_14.jpg",
    occasions: ["haat", "joulu"],
    shortDescription: "Neljän pitkävartisen lusikan setti Kultakeskukselta.",
    description: "Neljä sirosti kaartuvaa, pitkävartista lusikkaa lahjarasiassa. Kaunis lisä juhlakattaukseen.",
    care: SILVER_CARE,
    specs: { Merkki: "Kultakeskus", Materiaali: "Hopea", Sisältö: "4 lusikkaa" }, // TODO: tarkista
  }),
  sheetProduct({
    id: "kultakeskus-kahvilusikat-6",
    name: "Kultakeskus kahvilusikat, 6 kpl",
    category: "hopea",
    metal: "hopea-925", // TODO: tarkista materiaali
    image: "tuotekuva_15.jpg",
    occasions: ["haat", "joulu"],
    shortDescription: "Kuusi sirolinjaista kahvilusikkaa lahjarasiassa.",
    description: "Kultakeskuksen kahvilusikat kapealla, pelkistetyllä varrella. Kuuden kappaleen setti lahjarasiassa.",
    care: SILVER_CARE,
    specs: { Merkki: "Kultakeskus", Materiaali: "Hopea", Sisältö: "6 lusikkaa" }, // TODO: tarkista
  }),
  sheetProduct({
    id: "lusikkasetti-6-silea",
    name: "Lusikkasetti, 6 kpl",
    category: "hopea",
    metal: "hopea-925", // TODO: tarkista materiaali
    image: "tuotekuva_16.jpg",
    occasions: ["haat", "joulu"],
    shortDescription: "Kuuden lusikan setti sileällä varrella.",
    description: "Kuusi lusikkaa, joiden sileä ja kaareva varsi on ajattoman tyylikäs. Pakattu lahjarasiaan.",
    care: SILVER_CARE,
    specs: { Materiaali: "Hopea", Sisältö: "6 lusikkaa", Pakkaus: "Lahjarasia" }, // TODO: tarkista
  }),
  sheetProduct({
    id: "ruusulusikat-3",
    name: "Ruusulusikat, 3 kpl",
    category: "hopea",
    metal: "hopea-925", // TODO: tarkista materiaali
    image: "tuotekuva_17.jpg",
    occasions: ["ristiaiset", "vuosipaiva"],
    shortDescription: "Kolme lusikkaa, joiden vartta koristaa ruusu.",
    description: "Romanttiset lusikat, joiden varret on muotoiltu ruusuiksi. Kolmen kappaleen setti lahjarasiassa.",
    care: SILVER_CARE,
    specs: { Materiaali: "Hopea", Sisältö: "3 lusikkaa" }, // TODO: tarkista
  }),
  sheetProduct({
    id: "kultakeskus-kullatut-ruusulusikat",
    name: "Kullatut ruusulusikat",
    category: "hopea",
    metal: "kullattu-hopea", // TODO: tarkista materiaali
    price: 13, // TODO: tarkista – hintalapussa 13,00 € / kpl
    image: "tuotekuva_18.jpg",
    occasions: ["ristiaiset", "vuosipaiva", "joulu"],
    shortDescription: "Ruusuvartinen lusikka kullatulla, simpukanmuotoisella kauhalla. Hinta / kpl.",
    description: "Kultakeskuksen ruusulusikka, jonka kauha on kullattu ja muotoiltu simpukaksi. Varren päätä koristaa ruusu. Hinta on kappalehinta.",
    care: SILVER_CARE,
    specs: { Merkki: "Kultakeskus", Materiaali: "Kullattu hopea", Hinta: "13,00 € / kpl" }, // TODO: tarkista
  }),

  // ----------------------------------------------------------------------
  // Kuvakehykset (tuotekuva 19–24, rajattu sheet.jpg:stä).
  // Materiaali oletettu hopeoiduksi — TODO: tarkista.
  // ----------------------------------------------------------------------
  sheetProduct({
    id: "kuvakehys-ruusu-enkeli",
    name: "Kuvakehys ruusulla ja enkelillä",
    category: "koti-ja-lahjat",
    metal: "hopeoitu", // TODO: tarkista materiaali
    image: "tuotekuva_19.jpg",
    occasions: ["ristiaiset"],
    shortDescription: "Hopeanvärinen kuvakehys kullanvärisellä ruusulla ja enkelillä.",
    description: "Harjattu, hopeanvärinen kuvakehys, jota koristavat kullanvärinen ruusu ja pieni enkeli. Kaunis muisto ristiäisiin.",
    care: FRAME_CARE,
    specs: { Materiaali: "Hopeoitu", Koristeet: "Ruusu ja enkeli" }, // TODO: tarkista
  }),
  sheetProduct({
    id: "disney-mikki-kuvakehys",
    name: "Disney Mikki Hiiri -kuvakehys",
    category: "koti-ja-lahjat",
    metal: "hopeoitu", // TODO: tarkista materiaali
    image: "tuotekuva_20.jpg",
    occasions: ["ristiaiset", "joulu"],
    shortDescription: "Hopeanvärinen lasten kuvakehys värikkäällä Mikki Hiiri -koristeella.",
    description: "Leikkisä kuvakehys, jonka kulmaa koristaa värikäs Mikki Hiiri. Ihana lahja lastenhuoneeseen.",
    care: FRAME_CARE,
    specs: { Merkki: "Disney", Materiaali: "Hopeoitu", Koristeet: "Mikki Hiiri" }, // TODO: tarkista
  }),
  sheetProduct({
    id: "kuvakehys-nalle-rusetti",
    name: "Nallekuvakehys rusetilla",
    category: "koti-ja-lahjat",
    metal: "hopeoitu", // TODO: tarkista materiaali
    image: "tuotekuva_21.jpg",
    occasions: ["ristiaiset"],
    shortDescription: "Hopeanvärinen vauvan kuvakehys nalle- ja rusettikoristeella.",
    description: "Harjattu kuvakehys, jonka kulmia koristavat rusetti ja istuva nalle. Ajaton muisto vauvan ensimmäisistä kuvista.",
    care: FRAME_CARE,
    specs: { Materiaali: "Hopeoitu", Koristeet: "Nalle ja rusetti" }, // TODO: tarkista
  }),
  sheetProduct({
    id: "kuvakehys-nalle-kulta",
    name: "Kullanvärinen nallekuvakehys",
    category: "koti-ja-lahjat",
    metal: "messinki", // TODO: tarkista materiaali (kullanvärinen)
    image: "tuotekuva_22.jpg",
    occasions: ["ristiaiset"],
    shortDescription: "Kullanvärinen vauvan kuvakehys nalle- ja rusettikoristeella.",
    description: "Lämpimän kullanvärinen kuvakehys, jonka kulmia koristavat rusetti ja suuri nalle. Kaunis lahja vauvaperheelle.",
    care: FRAME_CARE,
    specs: { Materiaali: "Kullanvärinen metalli", Koristeet: "Nalle ja rusetti" }, // TODO: tarkista
  }),
  sheetProduct({
    id: "baby-kuvakehys-kolme-kuvaa",
    name: "Baby-kuvakehys kolmelle kuvalle",
    category: "koti-ja-lahjat",
    metal: "hopeoitu", // TODO: tarkista materiaali
    image: "tuotekuva_23.jpg",
    occasions: ["ristiaiset"],
    shortDescription: "Vauvan kuvakehys kolmella kuva-aukolla, nallella ja BABY-kuutioilla.",
    description: "Kuvakehys, jossa on soikea pääkuva-aukko ja kaksi pientä ilmapallon muotoista aukkoa. Koristeina nalle, rusetti ja BABY-kirjainkuutiot.",
    care: FRAME_CARE,
    specs: { Materiaali: "Hopeoitu", "Kuva-aukot": "3" }, // TODO: tarkista
  }),
  sheetProduct({
    id: "kuvakehys-rippijuhlaan",
    name: "Kuvakehys rippijuhlaan",
    category: "koti-ja-lahjat",
    metal: "hopeoitu", // TODO: tarkista materiaali
    price: 39, // TODO: tarkista – luettu kuvan hintalapusta (39,00 €)
    image: "tuotekuva_24.jpg",
    shortDescription: "Tyylikäs, hopeanvärinen kuvakehys rippijuhlan muistoksi.",
    description: "Pelkistetty, hopeanvärinen kuvakehys, joka sopii rippikuvalle tai muulle juhlan muistolle.",
    care: FRAME_CARE,
    specs: { Materiaali: "Hopeoitu" }, // TODO: tarkista
  }),

  // ----------------------------------------------------------------------
  // Kellonrannekkeet (kellonrannekkeet.jpg)
  // ----------------------------------------------------------------------
  {
    ...sheetProduct({
      id: "nahkaiset-kellonrannekkeet",
      name: "Nahkainen kellonranneke",
      category: "kellot",
      metal: "nahka",
      price: 0, // TODO: lisää oikea hinta
      image: "kellonrannekkeet.jpg",
      occasions: [],
      shortDescription: "Laaja valikoima nahkaisia kellonrannekkeita eri väreissä, kuvioissa ja leveyksissä.",
      description:
        "Valikoimassamme on runsaasti nahkaisia kellonrannekkeita: sileää ja krokokuvioitua nahkaa ruskean, mustan, vihreän, sinisen, valkoisen ja beigen eri sävyissä sekä hopean- ja kullanvärisin soljin. Valitse rannekkeen leveys, niin autamme myymälässä löytämään kelloosi sopivan värin ja mallin. Rannekkeen vaihto onnistuu myymälässä.",
      care: "Vältä rannekkeen kastumista ja suoraa kosketusta hajusteisiin. Anna kostuneen rannekkeen kuivua huoneenlämmössä. Nahka pehmenee ja muotoutuu käytössä.",
      specs: {
        Materiaali: "Nahka",
        Värit: "Ruskea, musta, vihreä, sininen, valkoinen, beige ym.",
        Soljet: "Hopean- ja kullanväriset",
        Leveydet: "8–22 mm", // TODO: tarkista saatavilla olevat leveydet
      },
    }),
    variants: { type: "rannekkeen-leveys", options: ["8 mm", "10 mm", "12 mm", "14 mm", "16 mm", "18 mm", "20 mm", "22 mm"] }, // TODO: tarkista
  },

  // ----------------------------------------------------------------------
  // Muumikello (muumikello.jpg, rajattu videosta muumikello.MOV)
  // ----------------------------------------------------------------------
  sheetProduct({
    id: "muumikello-niiskuneiti",
    name: "Muumi-rannekello, Niiskuneiti",
    category: "kellot",
    metal: "teras", // TODO: tarkista kotelon materiaali
    price: 0, // TODO: lisää oikea hinta
    image: "muumikello.jpg",
    occasions: ["ristiaiset", "valmistujaiset", "joulu"],
    shortDescription: "Valkoinen nahkarannekkeinen rannekello, jonka kellotaulussa Niiskuneiti poimii marjoja.",
    description:
      "Suloinen Muumi-rannekello, jonka valkoisessa kellotaulussa Niiskuneiti kurkistaa lehvien ja marjojen keskeltä. Teräksenvärinen kotelo ja valkoinen nahkaranneke. Toimitetaan kauniissa, Muumi-kuvituksin koristellussa lahjarasiassa.",
    care: "Pyyhi kello pehmeällä, kuivalla liinalla. Vältä nahkarannekkeen kastumista.",
    specs: {
      Merkki: "Moomin", // TODO: tarkista
      Kellotaulu: "Valkoinen, Niiskuneiti-kuvitus",
      Ranneke: "Valkoinen nahka",
      Pakkaus: "Muumi-lahjarasia",
    },
  }),

  // ----------------------------------------------------------------------
  // Partakorut: My Saaga by Kalevala Jewelry (partakoru_01–36.jpg, rajattu
  // videosta partakorut.MOV). Hinta luettu esittelytelineen hintalapusta.
  // ----------------------------------------------------------------------
  ...Array.from({ length: 36 }, (_, i) => {
    const nro = String(i + 1).padStart(2, "0");
    return sheetProduct({
      id: `my-saaga-partakoru-${nro}`,
      name: `My Saaga partakoru, malli ${nro}`,
      category: "miesten-korut",
      metal: "hopea-925", // TODO: tarkista materiaali
      price: 39, // TODO: tarkista – esittelytelineen hintalapussa 39,-
      image: `partakoru_${nro}.jpg`,
      occasions: ["valmistujaiset", "joulu"],
      shortDescription: "Kalevala Jewelryn My Saaga -partakoru, jota koristaa perinteinen kaiverrettu kuvio.",
      description:
        "My Saaga by Kalevala Jewelry -partakoru on pieni, putkimainen helmi, joka pujotetaan partaan tai hiuksiin. Jokaisessa mallissa on oma kaiverrettu kuvionsa. Yhdistele useita malleja ja luo oma tarinasi.",
      care: "Puhdista hopeanpuhdistusliinalla. Riisu koru saunan ja uinnin ajaksi ja vältä hajusteita.",
      specs: {
        Merkki: "Kalevala Jewelry, My Saaga",
        Materiaali: "Hopea", // TODO: tarkista
        Malli: `Malli ${nro}`,
      },
    });
  }),
];

/** Returns a product by its id, or undefined if not found. */
export function getProductById(id) {
  return products.find((p) => p.id === id);
}
