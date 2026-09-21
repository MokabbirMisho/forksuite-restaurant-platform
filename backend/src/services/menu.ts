import type { Types } from "mongoose";

import { CategoryModel } from "../models/Category";
import { ProductModel } from "../models/Product";
import { RestaurantModel } from "../models/Restaurant";

type LocalizedText = { de: string; en: string };
type CategoryRecord = { _id: Types.ObjectId; slug: string; name: LocalizedText };
type ProductRecord = {
  slug: string;
  categoryId: Types.ObjectId;
  name: LocalizedText;
  description: LocalizedText;
  basePriceCents: number;
  badges: LocalizedText[];
  visualTone: "ember" | "olive" | "sand" | "ink";
  isAvailable: boolean;
  sizes: ProductOption[];
  extras: ProductOption[];
};
type ProductOption = { key: string; name: LocalizedText; priceDeltaCents: number; isActive: boolean };

export async function getPublicMenu() {
  const [restaurant, rawCategories, rawProducts] = await Promise.all([
    RestaurantModel.findOne({}).select({ name: 1 }).lean().exec(),
    CategoryModel.find({ isActive: true })
      .sort({ displayOrder: 1 })
      .select({ _id: 1, slug: 1, name: 1 })
      .lean()
      .exec(),
    ProductModel.find({ isActive: true })
      .sort({ displayOrder: 1 })
      .select({
        slug: 1,
        categoryId: 1,
        name: 1,
        description: 1,
        basePriceCents: 1,
        badges: 1,
        visualTone: 1,
        isAvailable: 1,
        sizes: 1,
        extras: 1,
      })
      .lean()
      .exec(),
  ]);

  const categories = rawCategories as unknown as CategoryRecord[];
  const products = rawProducts as unknown as ProductRecord[];
  const categorySlugById = new Map(
    categories.map((category) => [category._id.toString(), category.slug]),
  );

  return {
    restaurantName: restaurant?.name ?? "Restaurant",
    categories: [
      { id: "all", name: { de: "Alles", en: "All" } },
      ...categories.map((category) => ({ id: category.slug, name: category.name })),
    ],
    products: products.flatMap((product) => {
      const categoryId = categorySlugById.get(product.categoryId.toString());
      if (!categoryId) return [];
      return [{
        id: product.slug,
        categoryId,
        name: product.name,
        description: product.description,
        priceCents: product.basePriceCents,
        badges: product.badges ?? [],
        tone: product.visualTone,
        available: product.isAvailable,
        sizes: (product.sizes ?? []).filter((option) => option.isActive).map(({ key, name, priceDeltaCents }) => ({ key, name, priceDeltaCents })),
        extras: (product.extras ?? []).filter((option) => option.isActive).map(({ key, name, priceDeltaCents }) => ({ key, name, priceDeltaCents })),
      }];
    }),
  };
}
