import { CategoryModel } from "../models/Category";
import { ProductModel } from "../models/Product";
import { RestaurantModel } from "../models/Restaurant";

type LocalizedText = { de: string; en: string };
type ProductOption = { key: string; name: LocalizedText; priceDeltaCents: number; isActive: boolean };

export async function getPublicMenu(slug = process.env.DEFAULT_RESTAURANT_SLUG ?? "ember-and-oak") {
  const restaurant = await RestaurantModel.findOne({ slug }).select({ _id: 1, name: 1 }).lean().exec();
  if (!restaurant) return { restaurantName: "Restaurant", categories: [{ id: "all", name: { de: "Alles", en: "All" } }], products: [] };

  const [categories, products] = await Promise.all([
    CategoryModel.find({ restaurantId: restaurant._id, isActive: true }).sort({ displayOrder: 1 }).select({ _id: 1, slug: 1, name: 1 }).lean(),
    ProductModel.find({ restaurantId: restaurant._id, isActive: true }).sort({ displayOrder: 1 }).select({ slug: 1, categoryId: 1, name: 1, description: 1, basePriceCents: 1, badges: 1, visualTone: 1, imageUrl: 1, isAvailable: 1, sizes: 1, extras: 1 }).lean(),
  ]);
  const categorySlugById = new Map(categories.map((category) => [category._id.toString(), category.slug]));
  return {
    restaurantName: restaurant.name,
    categories: [{ id: "all", name: { de: "Alles", en: "All" } }, ...categories.map((category) => ({ id: category.slug, name: category.name }))],
    products: products.flatMap((product) => {
      const categoryId = categorySlugById.get(product.categoryId.toString());
      if (!categoryId) return [];
      return [{ id: product.slug, categoryId, name: product.name, description: product.description, priceCents: product.basePriceCents, badges: product.badges ?? [], tone: product.visualTone, imageUrl: product.imageUrl ?? "", available: product.isAvailable, sizes: (product.sizes ?? []).filter((option: ProductOption) => option.isActive).map(({ key, name, priceDeltaCents }: ProductOption) => ({ key, name, priceDeltaCents })), extras: (product.extras ?? []).filter((option: ProductOption) => option.isActive).map(({ key, name, priceDeltaCents }: ProductOption) => ({ key, name, priceDeltaCents })) }];
    }),
  };
}
