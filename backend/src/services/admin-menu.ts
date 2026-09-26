import { HttpError } from "../errors/http-error";
import { CategoryModel } from "../models/Category";
import { ProductModel } from "../models/Product";
import type {
  adminCategoryCreateSchema,
  adminCategoryUpdateSchema,
  adminProductCreateSchema,
  adminProductUpdateSchema,
  adminProductOptionsSchema,
} from "../validation/admin-menu";
import type { z } from "zod";

type CategoryCreate = z.infer<typeof adminCategoryCreateSchema>;
type CategoryUpdate = z.infer<typeof adminCategoryUpdateSchema>;
type ProductCreate = z.infer<typeof adminProductCreateSchema>;
type ProductUpdate = z.infer<typeof adminProductUpdateSchema>;
type ProductOptionsUpdate = z.infer<typeof adminProductOptionsSchema>;

type ProductOptionRecord = {
  key: string;
  name: { de: string; en: string };
  priceDeltaCents: number;
  isActive: boolean;
};

function categoryDto(category: {
  _id: { toString(): string };
  slug: string;
  name: { de: string; en: string };
  description?: { de: string; en: string } | null;
  imageUrl?: string;
  displayOrder: number;
  isActive: boolean;
}) {
  return {
    id: category._id.toString(),
    slug: category.slug,
    name: category.name,
    description: category.description ?? { de: "", en: "" },
    imageUrl: category.imageUrl ?? "",
    displayOrder: category.displayOrder,
    isActive: category.isActive,
  };
}

function productDto(product: {
  _id: { toString(): string };
  categoryId: { toString(): string };
  slug: string;
  name: { de: string; en: string };
  description: { de: string; en: string };
  imageUrl?: string;
  basePriceCents: number;
  visualTone: "ember" | "olive" | "sand" | "ink";
  dietaryLabels?: string[];
  sizes?: ProductOptionRecord[];
  extras?: ProductOptionRecord[];
  displayOrder: number;
  isActive: boolean;
  isAvailable: boolean;
  isFeatured: boolean;
}) {
  return {
    id: product._id.toString(),
    categoryId: product.categoryId.toString(),
    slug: product.slug,
    name: product.name,
    description: product.description,
    imageUrl: product.imageUrl ?? "",
    basePriceCents: product.basePriceCents,
    visualTone: product.visualTone,
    dietaryLabels: product.dietaryLabels ?? [],
    sizes: product.sizes ?? [],
    extras: product.extras ?? [],
    optionCounts: { sizes: product.sizes?.length ?? 0, extras: product.extras?.length ?? 0 },
    displayOrder: product.displayOrder,
    isActive: product.isActive,
    isAvailable: product.isAvailable,
    isFeatured: product.isFeatured,
  };
}

async function ensureUniqueSlug(model: typeof CategoryModel | typeof ProductModel, slug: string) {
  const existing = await model.exists({ slug });
  if (existing) throw new HttpError(409, "SLUG_EXISTS", "This URL slug is already in use.");
}

async function ensureCategory(categoryId: string, restaurantId?: string | null) {
  const exists = await CategoryModel.exists({ _id: categoryId, ...(restaurantId ? { restaurantId } : {}) });
  if (!exists) throw new HttpError(422, "CATEGORY_NOT_FOUND", "The selected category does not exist.");
}

export async function getAdminMenu(restaurantId?: string | null) {
  const filter = restaurantId ? { restaurantId } : {};
  const [categories, products] = await Promise.all([
    CategoryModel.find(filter).sort({ displayOrder: 1, createdAt: 1 }).lean(),
    ProductModel.find(filter).sort({ displayOrder: 1, createdAt: 1 }).lean(),
  ]);
  return {
    categories: categories.map((category) => categoryDto(category as never)),
    products: products.map((product) => productDto(product as never)),
  };
}

export async function createAdminCategory(input: CategoryCreate, restaurantId?: string | null) {
  await ensureUniqueSlug(CategoryModel, input.slug);
  const category = await CategoryModel.create({ ...input, ...(restaurantId ? { restaurantId } : {}) });
  return { category: categoryDto(category) };
}

export async function updateAdminCategory(id: string, input: CategoryUpdate) {
  const category = await CategoryModel.findByIdAndUpdate(id, { $set: input }, {
    returnDocument: "after",
    runValidators: true,
  });
  if (!category) throw new HttpError(404, "CATEGORY_NOT_FOUND", "Category not found.");
  return { category: categoryDto(category) };
}

export async function createAdminProduct(input: ProductCreate, restaurantId?: string | null) {
  await Promise.all([ensureUniqueSlug(ProductModel, input.slug), ensureCategory(input.categoryId, restaurantId)]);
  const product = await ProductModel.create({ ...input, ...(restaurantId ? { restaurantId } : {}) });
  return { product: productDto(product) };
}

export async function updateAdminProduct(id: string, input: ProductUpdate) {
  if (input.categoryId) await ensureCategory(input.categoryId);
  const product = await ProductModel.findByIdAndUpdate(id, { $set: input }, {
    returnDocument: "after",
    runValidators: true,
  });
  if (!product) throw new HttpError(404, "PRODUCT_NOT_FOUND", "Menu item not found.");
  return { product: productDto(product) };
}

export async function updateAdminProductOptions(id: string, input: ProductOptionsUpdate) {
  const existing = await ProductModel.findById(id).select({ sizes: 1, extras: 1 }).lean();
  if (!existing) throw new HttpError(404, "PRODUCT_NOT_FOUND", "Menu item not found.");
  for (const field of ["sizes", "extras"] as const) {
    const nextKeys = new Set(input[field].map((option) => option.key));
    const removedKey = (existing[field] ?? []).find((option) => !nextKeys.has(option.key));
    if (removedKey) {
      throw new HttpError(409, "OPTION_KEY_IMMUTABLE", "Existing options must be deactivated instead of removed or renamed.", { field, key: removedKey.key });
    }
  }
  const product = await ProductModel.findByIdAndUpdate(id, {
    $set: { sizes: input.sizes, extras: input.extras },
  }, { returnDocument: "after", runValidators: true });
  if (!product) throw new HttpError(404, "PRODUCT_NOT_FOUND", "Menu item not found.");
  return { product: productDto(product) };
}
