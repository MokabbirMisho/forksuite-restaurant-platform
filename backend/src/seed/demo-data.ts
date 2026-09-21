type LocalizedText = { de: string; en: string };

export const demoRestaurant = {
  name: "Ember & Oak",
  slug: "ember-and-oak",
  tagline: {
    de: "Ehrliches Essen, direkt aus unserer offenen Küche.",
    en: "Honest food, straight from our open kitchen.",
  },
  email: "hello@emberandoak.example",
  phone: "+49 30 555 0182",
  deliveryFeeCents: 300,
  minimumDeliveryCents: 2000,
} as const;

export const demoCategories: Array<{ id: string; name: LocalizedText }> = [
  { id: "classics", name: { de: "Hausklassiker", en: "House classics" } },
  { id: "bowls", name: { de: "Bowls", en: "Bowls" } },
  { id: "sides", name: { de: "Beilagen", en: "Sides" } },
  { id: "drinks", name: { de: "Getränke", en: "Drinks" } },
];

export const demoProducts = [
  {
    id: "smoky-garden-burger",
    categoryId: "classics",
    name: { de: "Smoky Garden Burger", en: "Smoky Garden Burger" },
    description: {
      de: "Gegrilltes Gemüse-Patty, Cheddar, Tomate, Salat und rauchige Haussauce.",
      en: "Grilled vegetable patty, cheddar, tomato, lettuce, and smoky house sauce.",
    },
    priceCents: 1290,
    badges: [
      { de: "Vegetarisch", en: "Vegetarian" },
      { de: "Beliebt", en: "Popular" },
    ],
    tone: "ember",
    available: true,
  },
  {
    id: "fire-roasted-chicken",
    categoryId: "classics",
    name: { de: "Fire-roasted Chicken", en: "Fire-roasted Chicken" },
    description: {
      de: "Saftiges Hähnchen, Kräuterjus, geröstete Karotten und knusprige Kartoffeln.",
      en: "Juicy chicken, herb jus, roasted carrots, and crisp potatoes.",
    },
    priceCents: 1590,
    badges: [{ de: "Chef-Empfehlung", en: "Chef's pick" }],
    tone: "ink",
    available: true,
  },
  {
    id: "green-harvest-bowl",
    categoryId: "bowls",
    name: { de: "Green Harvest Bowl", en: "Green Harvest Bowl" },
    description: {
      de: "Quinoa, Avocado, Brokkoli, Gurke, Kräuter und Zitronen-Tahini.",
      en: "Quinoa, avocado, broccoli, cucumber, herbs, and lemon tahini.",
    },
    priceCents: 1390,
    badges: [{ de: "Vegan", en: "Vegan" }],
    tone: "olive",
    available: true,
  },
  {
    id: "warm-grain-bowl",
    categoryId: "bowls",
    name: { de: "Warm Grain Bowl", en: "Warm Grain Bowl" },
    description: {
      de: "Geröstetes Getreide, Pilze, Kürbis, Feta und grünes Pesto.",
      en: "Roasted grains, mushrooms, squash, feta, and green pesto.",
    },
    priceCents: 1450,
    badges: [{ de: "Vegetarisch", en: "Vegetarian" }],
    tone: "sand",
    available: true,
  },
  {
    id: "truffle-fries",
    categoryId: "sides",
    name: { de: "Trüffel-Pommes", en: "Truffle Fries" },
    description: {
      de: "Knusprige Pommes, Trüffelöl, Parmesan und Schnittlauch.",
      en: "Crisp fries, truffle oil, parmesan, and chives.",
    },
    priceCents: 650,
    badges: [{ de: "Beliebt", en: "Popular" }],
    tone: "sand",
    available: true,
  },
  {
    id: "citrus-tonic",
    categoryId: "drinks",
    name: { de: "Hausgemachtes Citrus Tonic", en: "House Citrus Tonic" },
    description: {
      de: "Zitrone, Orange, Rosmarin und Premium Tonic Water.",
      en: "Lemon, orange, rosemary, and premium tonic water.",
    },
    priceCents: 420,
    badges: [{ de: "Hausgemacht", en: "House-made" }],
    tone: "olive",
    available: true,
  },
] as const;

export const demoNewsTickerMessages = [
  {
    seedKey: "demo-welcome-offer",
    message: {
      de: "Willkommen bei Ember & Oak — jetzt direkt online bestellen.",
      en: "Welcome to Ember & Oak — order directly online now.",
    },
    linkUrl: "/menu",
    backgroundColor: "#171512",
    textColor: "#f7f3ea",
    displayOrder: 0,
    status: "published",
    isActive: true,
  },
] as const;

export const demoHomepageSlides = [
  {
    seedKey: "demo-honest-food",
    title: { de: "Gutes Essen. Ehrlich gemacht.", en: "Good food. Made honestly." },
    subtitle: {
      de: "Saisonale Zutaten, kräftige Aromen und unkomplizierte Lieblingsgerichte – zur Lieferung oder Abholung.",
      en: "Seasonal ingredients, bold flavours, and uncomplicated favourites — for delivery or pickup.",
    },
    buttonLabel: { de: "Jetzt bestellen", en: "Order now" },
    buttonUrl: "/menu",
    desktopImageUrl: "",
    mobileImageUrl: "",
    textPosition: "left",
    overlayOpacity: 35,
    displayOrder: 0,
    status: "published",
    isActive: true,
  },
] as const;
