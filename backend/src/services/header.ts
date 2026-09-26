import { HeaderSettingsModel } from "../models/HeaderSettings";
import { RestaurantModel } from "../models/Restaurant";

export const defaultNavigationItems = [
  { key: "home", label: { de: "Startseite", en: "Home" }, url: "/", displayOrder: 0, isActive: true, showDesktop: true, showMobile: true, isRequired: false },
  { key: "menu", label: { de: "Speisekarte", en: "Menu" }, url: "/menu", displayOrder: 1, isActive: true, showDesktop: true, showMobile: true, isRequired: true },
  { key: "about", label: { de: "Über uns", en: "About" }, url: "#about", displayOrder: 2, isActive: true, showDesktop: true, showMobile: true, isRequired: false },
  { key: "contact", label: { de: "Kontakt", en: "Contact" }, url: "#contact", displayOrder: 3, isActive: true, showDesktop: true, showMobile: true, isRequired: false },
] as const;

export const defaultHeaderSettings = {
  displayName: "Ember & Oak",
  logoUrl: "",
  locationLabel: "Berlin",
  navigationItems: defaultNavigationItems,
  orderButton: { label: { de: "Jetzt bestellen", en: "Order now" }, isVisible: true },
  languageSwitcherVisible: true,
  phoneShortcutVisible: false,
} as const;

type HeaderSource = {
  displayName: string;
  logoUrl: string;
  locationLabel: string;
  navigationItems: Array<{
    key: string;
    label: { de: string; en: string };
    url: string;
    displayOrder: number;
    isActive: boolean;
    showDesktop: boolean;
    showMobile: boolean;
  }>;
  orderButton: { label: { de: string; en: string }; isVisible: boolean };
  languageSwitcherVisible: boolean;
  phoneShortcutVisible: boolean;
};

function publicDto(settings: HeaderSource, phone: string) {
  return {
    displayName: settings.displayName,
    logoUrl: settings.logoUrl,
    locationLabel: settings.locationLabel,
    navigationItems: settings.navigationItems
      .filter((item) => item.isActive)
      .sort((a, b) => a.displayOrder - b.displayOrder)
      .map((item) => ({
        key: item.key,
        label: { de: item.label.de, en: item.label.en || item.label.de },
        url: item.url,
        showDesktop: item.showDesktop,
        showMobile: item.showMobile,
      })),
    orderButton: {
      label: {
        de: settings.orderButton.label.de,
        en: settings.orderButton.label.en || settings.orderButton.label.de,
      },
      isVisible: settings.orderButton.isVisible,
    },
    languageSwitcherVisible: settings.languageSwitcherVisible,
    phoneShortcut: { isVisible: settings.phoneShortcutVisible && Boolean(phone), phone },
  };
}

export async function getPublicHeaderSettings(slug = process.env.DEFAULT_RESTAURANT_SLUG ?? "ember-and-oak") {
  const [settings, restaurant] = await Promise.all([
    HeaderSettingsModel.findOne({ singletonKey: "primary", restaurantId: (await RestaurantModel.findOne({ slug }).select({ _id: 1 }).lean())?._id }).lean(),
    RestaurantModel.findOne({ slug }).select({ name: 1, logoUrl: 1, enabledLocales: 1, "contact.phone": 1, "contact.city": 1 }).lean(),
  ]);
  const source = (settings ?? defaultHeaderSettings) as HeaderSource;
  return publicDto({ ...source, displayName: restaurant?.name ?? source.displayName, logoUrl: restaurant?.logoUrl ?? source.logoUrl, locationLabel: restaurant?.contact?.city || source.locationLabel, languageSwitcherVisible: source.languageSwitcherVisible && (restaurant?.enabledLocales?.length ?? 2) > 1 }, restaurant?.contact?.phone ?? "");
}
