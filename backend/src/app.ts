import cors from "cors";
import express, { type NextFunction, type Request, type Response } from "express";
import { rateLimit } from "express-rate-limit";
import helmet from "helmet";

import { HttpError } from "./errors/http-error";
import { connectToDatabase } from "./lib/mongodb";
import { getPublicMenu } from "./services/menu";
import { createOrder } from "./services/orders";
import { getOrderTracking } from "./services/tracking";
import { createAdminLogin, deleteAdminSession, getAdminBySessionToken } from "./services/admin-auth";
import { listAdminOrders, updateAdminOrderStatus } from "./services/admin-orders";
import { getAdminDashboard } from "./services/admin-dashboard";
import { createAdminCategory, createAdminProduct, getAdminMenu, updateAdminCategory, updateAdminProduct, updateAdminProductOptions } from "./services/admin-menu";
import { getAdminCustomerDetails, listAdminCustomers } from "./services/admin-customers";
import { createAdminNewsTickerMessage, getAdminNewsTicker, updateAdminNewsTickerMessage } from "./services/admin-news-ticker";
import { getPublicNewsTicker } from "./services/news-ticker";
import { createAdminNavigationItem, getAdminHeaderSettings, updateAdminHeaderSettings, updateAdminNavigationItem } from "./services/admin-header";
import { getPublicHeaderSettings } from "./services/header";
import { createAdminSlide, getAdminSlider, updateAdminSlide, updateAdminSliderSettings } from "./services/admin-slider";
import { getPublicSlider } from "./services/slider";
import { getAdminAboutContent, publishAdminAboutContent, restoreAdminAboutRevision, updateAdminAboutDraft } from "./services/admin-about";
import { getPublicAboutContent } from "./services/about";
import { getAdminOrderSection, publishAdminOrderSection, restoreAdminOrderSectionRevision, updateAdminOrderSectionDraft } from "./services/admin-order-section";
import { getPublicOrderSection } from "./services/order-section";
import { getAdminGalleryContent, publishAdminGalleryContent, restoreAdminGalleryRevision, updateAdminGalleryDraft } from "./services/admin-gallery";
import { getPublicGalleryContent } from "./services/gallery";
import { getAdminTestimonialsContent, publishAdminTestimonialsContent, restoreAdminTestimonialsRevision, updateAdminTestimonialsDraft } from "./services/admin-testimonials";
import { getPublicTestimonialsContent } from "./services/testimonials";
import { getAdminContactSettings, getPublicContactSettings, updateAdminContactSettings } from "./services/contact";
import { getAdminGeneralSettings, getPublicGeneralSettings, updateAdminGeneralSettings } from "./services/general-settings";
import { listAdminUsers, revokeAdminUserSessions, updateAdminUserStatus } from "./services/admin-users";
import {
  ADMIN_SESSION_COOKIE,
  clearAdminSessionCookie,
  readCookie,
  serializeAdminSessionCookie,
} from "./security/admin-session";
import { adminLoginSchema } from "./validation/admin-auth";
import { adminOrderListQuerySchema, adminOrderStatusSchema } from "./validation/admin-orders";
import { adminCategoryCreateSchema, adminCategoryUpdateSchema, adminMenuIdSchema, adminProductCreateSchema, adminProductOptionsSchema, adminProductUpdateSchema } from "./validation/admin-menu";
import { adminCustomerListQuerySchema, adminCustomerReferenceSchema } from "./validation/admin-customers";
import { adminNewsTickerCreateSchema, adminNewsTickerIdSchema, adminNewsTickerUpdateSchema } from "./validation/admin-news-ticker";
import { adminHeaderSettingsSchema, adminNavigationItemCreateSchema, adminNavigationItemUpdateSchema, adminNavigationKeySchema } from "./validation/admin-header";
import { adminSlideCreateSchema, adminSlideIdSchema, adminSlideUpdateSchema, adminSliderSettingsSchema } from "./validation/admin-slider";
import { adminAboutPayloadSchema, adminAboutRevisionIdSchema } from "./validation/admin-about";
import { adminOrderSectionPayloadSchema, adminOrderSectionRevisionIdSchema } from "./validation/admin-order-section";
import { adminGalleryPayloadSchema, adminGalleryRevisionIdSchema } from "./validation/admin-gallery";
import { adminTestimonialsPayloadSchema, adminTestimonialsRevisionIdSchema } from "./validation/admin-testimonials";
import { adminContactSettingsSchema } from "./validation/admin-contact";
import { adminGeneralSettingsSchema } from "./validation/admin-general-settings";
import { adminUserIdSchema, adminUserStatusSchema } from "./validation/admin-users";
import { checkoutOrderSchema } from "./validation/order";
import { trackingRequestSchema } from "./validation/tracking";
import { platformRestaurantCreateSchema, platformRestaurantListQuerySchema, platformRestaurantStatusSchema, platformRestaurantUpdateSchema } from "./validation/platform-restaurants";
import { createPlatformRestaurant, listPlatformRestaurants, updatePlatformRestaurant, updatePlatformRestaurantStatus } from "./services/platform-restaurants";
import { createRestaurantAdmin, listRestaurantAdmins, updateRestaurantAdminStatus } from "./services/platform-admin-users";
import { getPlatformDashboard } from "./services/platform-dashboard";
import { listPlatformSubscriptions } from "./services/platform-subscriptions";
import { updatePlatformSubscriptionStatus } from "./services/platform-subscriptions";
import { platformSubscriptionStatusSchema } from "./validation/platform-subscriptions";
import { createPlatformPlan, listPlatformPlans, updatePlatformPlan } from "./services/platform-plans";
import { platformPlanCreateSchema, platformPlanUpdateSchema } from "./validation/platform-plans";
import { listPlatformActivity, recordPlatformActivity } from "./services/platform-activity";
import { platformRestaurantAdminCreateSchema } from "./validation/platform-admin-users";
import { createPlatformAdminLogin, deletePlatformAdminSession, getPlatformAdminBySessionToken } from "./services/platform-admin-auth";
import { PLATFORM_ADMIN_SESSION_COOKIE, clearPlatformAdminSessionCookie, serializePlatformAdminSessionCookie } from "./security/platform-admin-session";

async function requireAdmin(request: Request) {
  const token = readCookie(request.headers.cookie, ADMIN_SESSION_COOKIE);
  if (!token) throw new HttpError(401, "UNAUTHENTICATED", "Authentication required.");

  await connectToDatabase();
  const user = await getAdminBySessionToken(token);
  if (!user) throw new HttpError(401, "UNAUTHENTICATED", "Authentication required.");
  return user;
}

async function requirePlatformAdmin(request: Request) {
  const token = readCookie(request.headers.cookie, PLATFORM_ADMIN_SESSION_COOKIE);
  if (!token) throw new HttpError(401, "UNAUTHENTICATED", "Platform authentication required.");
  await connectToDatabase();
  const user = await getPlatformAdminBySessionToken(token);
  if (!user) throw new HttpError(401, "UNAUTHENTICATED", "Platform authentication required.");
  return user;
}

export function createApp() {
  const app = express();
  const allowedOrigins = (
    process.env.FRONTEND_ORIGIN ?? "http://localhost:3000,http://localhost:3001"
  )
    .split(",")
    .map((origin) => origin.trim());

  app.disable("x-powered-by");
  app.use(helmet());
  app.use(cors({ origin: allowedOrigins, credentials: true }));
  app.use(express.json({ limit: "100kb" }));

  const orderRateLimit = rateLimit({
    windowMs: 60 * 1000,
    limit: 10,
    standardHeaders: "draft-8",
    legacyHeaders: false,
  });
  const trackingRateLimit = rateLimit({
    windowMs: 60 * 1000,
    limit: 30,
    standardHeaders: "draft-8",
    legacyHeaders: false,
  });
  const adminLoginRateLimit = rateLimit({
    windowMs: 15 * 60 * 1000,
    limit: 5,
    standardHeaders: "draft-8",
    legacyHeaders: false,
  });

  app.get("/health", (_request, response) => {
    response.json({ status: "ok", service: "forksuite-backend" });
  });

  app.post("/api/v1/admin/auth/login", adminLoginRateLimit, async (request, response, next) => {
    try {
      const parsed = adminLoginSchema.safeParse(request.body);
      if (!parsed.success) {
        throw new HttpError(422, "VALIDATION_ERROR", "The login request is invalid.");
      }

      await connectToDatabase();
      const login = await createAdminLogin(
        parsed.data.email,
        parsed.data.password,
        parsed.data.remember,
      );
      if (!login) {
        throw new HttpError(401, "INVALID_CREDENTIALS", "Email or password is incorrect.");
      }

      response.setHeader(
        "Set-Cookie",
        serializeAdminSessionCookie(login.token, login.maxAgeSeconds),
      );
      response.json({ user: login.user });
    } catch (error) {
      next(error);
    }
  });

  app.post("/api/v1/platform/auth/login", adminLoginRateLimit, async (request, response, next) => {
    try {
      const parsed = adminLoginSchema.safeParse(request.body);
      if (!parsed.success) throw new HttpError(422, "VALIDATION_ERROR", "The login request is invalid.");
      await connectToDatabase();
      const login = await createPlatformAdminLogin(parsed.data.email, parsed.data.password, parsed.data.remember);
      if (!login) throw new HttpError(401, "INVALID_CREDENTIALS", "Email or password is incorrect.");
      response.setHeader("Set-Cookie", serializePlatformAdminSessionCookie(login.token, login.maxAgeSeconds));
      response.json({ user: login.user });
    } catch (error) { next(error); }
  });

  app.get("/api/v1/platform/auth/me", async (request, response, next) => {
    try { response.json({ user: await requirePlatformAdmin(request) }); } catch (error) { next(error); }
  });

  app.post("/api/v1/platform/auth/logout", async (request, response, next) => {
    try {
      const token = readCookie(request.headers.cookie, PLATFORM_ADMIN_SESSION_COOKIE);
      if (token) { await connectToDatabase(); await deletePlatformAdminSession(token); }
      response.setHeader("Set-Cookie", clearPlatformAdminSessionCookie());
      response.status(204).end();
    } catch (error) { next(error); }
  });

  app.get("/api/v1/platform/restaurants", async (request, response, next) => {
    try {
      await requirePlatformAdmin(request);
      const parsed = platformRestaurantListQuerySchema.safeParse(request.query);
      if (!parsed.success) throw new HttpError(422, "VALIDATION_ERROR", "The restaurant filter is invalid.");
      response.json({ restaurants: await listPlatformRestaurants(parsed.data.status) });
    } catch (error) { next(error); }
  });

  app.post("/api/v1/platform/restaurants", async (request, response, next) => {
    try {
      const actor = await requirePlatformAdmin(request);
      const parsed = platformRestaurantCreateSchema.safeParse(request.body);
      if (!parsed.success) throw new HttpError(422, "VALIDATION_ERROR", "The restaurant details are invalid.", parsed.error.flatten());
      const restaurant = await createPlatformRestaurant(parsed.data);
      if (restaurant) await recordPlatformActivity({ actorId: actor.id, action: "restaurant.created", resourceType: "restaurant", resourceId: restaurant.id, summary: `Created restaurant ${restaurant.name}` });
      response.status(201).json({ restaurant });
    } catch (error) { next(error); }
  });

  app.patch("/api/v1/platform/restaurants/:id", async (request, response, next) => {
    try { await requirePlatformAdmin(request); const parsed = platformRestaurantUpdateSchema.safeParse(request.body); if (!parsed.success) throw new HttpError(422, "VALIDATION_ERROR", "The restaurant update is invalid.", parsed.error.flatten()); const restaurant = await updatePlatformRestaurant(request.params.id, parsed.data); if (!restaurant) throw new HttpError(404, "RESTAURANT_NOT_FOUND", "Restaurant not found."); response.json({ restaurant }); } catch (error) { next(error); }
  });

  app.patch("/api/v1/platform/restaurants/:id/status", async (request, response, next) => {
    try { const actor = await requirePlatformAdmin(request); const parsed = platformRestaurantStatusSchema.safeParse(request.body); if (!parsed.success) throw new HttpError(422, "VALIDATION_ERROR", "The restaurant status is invalid.", parsed.error.flatten()); const restaurant = await updatePlatformRestaurantStatus(request.params.id, parsed.data.status); if (!restaurant) throw new HttpError(404, "RESTAURANT_NOT_FOUND", "Restaurant not found."); await recordPlatformActivity({ actorId: actor.id, action: "restaurant.status_changed", resourceType: "restaurant", resourceId: restaurant.id, summary: `Changed ${restaurant.name} status to ${restaurant.status}` }); response.json({ restaurant }); } catch (error) { next(error); }
  });

  app.post("/api/v1/platform/restaurant-admins", async (request, response, next) => {
    try {
      const actor = await requirePlatformAdmin(request);
      const parsed = platformRestaurantAdminCreateSchema.safeParse(request.body);
      if (!parsed.success) throw new HttpError(422, "VALIDATION_ERROR", "The restaurant admin details are invalid.", parsed.error.flatten());
      const user = await createRestaurantAdmin(parsed.data);
      if (!user) throw new HttpError(404, "RESTAURANT_NOT_FOUND", "Restaurant not found.");
      await recordPlatformActivity({ actorId: actor.id, action: "restaurant_admin.created", resourceType: "admin_user", resourceId: user.id, summary: `Created restaurant admin ${user.email}` });
      response.status(201).json({ user });
    } catch (error) { next(error); }
  });

  app.get("/api/v1/platform/restaurant-admins", async (request, response, next) => {
    try { await requirePlatformAdmin(request); response.json({ users: await listRestaurantAdmins(typeof request.query.restaurantId === "string" ? request.query.restaurantId : undefined) }); } catch (error) { next(error); }
  });

  app.patch("/api/v1/platform/restaurant-admins/:id/status", async (request, response, next) => {
    try { const actor = await requirePlatformAdmin(request); const isActive = request.body?.isActive; if (typeof isActive !== "boolean") throw new HttpError(422, "VALIDATION_ERROR", "isActive must be a boolean."); const user = await updateRestaurantAdminStatus(request.params.id, isActive); if (!user) throw new HttpError(404, "ADMIN_USER_NOT_FOUND", "Administrator not found."); await recordPlatformActivity({ actorId: actor.id, action: "restaurant_admin.status_changed", resourceType: "admin_user", resourceId: user.id, summary: `${isActive ? "Activated" : "Deactivated"} restaurant admin ${user.email}` }); response.json({ user }); } catch (error) { next(error); }
  });

  app.get("/api/v1/platform/dashboard", async (request, response, next) => {
    try { await requirePlatformAdmin(request); response.json(await getPlatformDashboard()); } catch (error) { next(error); }
  });

  app.get("/api/v1/platform/subscriptions", async (request, response, next) => {
    try { await requirePlatformAdmin(request); response.json({ subscriptions: await listPlatformSubscriptions() }); } catch (error) { next(error); }
  });

  app.patch("/api/v1/platform/subscriptions/:id/status", async (request, response, next) => {
    try { const actor = await requirePlatformAdmin(request); const parsed = platformSubscriptionStatusSchema.safeParse(request.body); if (!parsed.success) throw new HttpError(422, "VALIDATION_ERROR", "The subscription status is invalid.", parsed.error.flatten()); const subscription = await updatePlatformSubscriptionStatus(request.params.id, parsed.data.status); if (!subscription) throw new HttpError(404, "SUBSCRIPTION_NOT_FOUND", "Subscription not found."); await recordPlatformActivity({ actorId: actor.id, action: "subscription.status_changed", resourceType: "subscription", resourceId: subscription._id.toString(), summary: `Changed subscription status to ${subscription.status}` }); response.json({ subscription }); } catch (error) { next(error); }
  });

  app.get("/api/v1/platform/plans", async (request, response, next) => {
    try { await requirePlatformAdmin(request); response.json({ plans: await listPlatformPlans() }); } catch (error) { next(error); }
  });

  app.post("/api/v1/platform/plans", async (request, response, next) => {
    try { const actor = await requirePlatformAdmin(request); const parsed = platformPlanCreateSchema.safeParse(request.body); if (!parsed.success) throw new HttpError(422, "VALIDATION_ERROR", "The plan details are invalid.", parsed.error.flatten()); const plan = await createPlatformPlan(parsed.data); await recordPlatformActivity({ actorId: actor.id, action: "plan.created", resourceType: "plan", resourceId: plan._id.toString(), summary: `Created plan ${plan.name}` }); response.status(201).json({ plan }); } catch (error) { next(error); }
  });

  app.patch("/api/v1/platform/plans/:id", async (request, response, next) => {
    try { const actor = await requirePlatformAdmin(request); const parsed = platformPlanUpdateSchema.safeParse(request.body); if (!parsed.success) throw new HttpError(422, "VALIDATION_ERROR", "The plan update is invalid.", parsed.error.flatten()); const plan = await updatePlatformPlan(request.params.id, parsed.data); if (!plan) throw new HttpError(404, "PLAN_NOT_FOUND", "Plan not found."); await recordPlatformActivity({ actorId: actor.id, action: "plan.updated", resourceType: "plan", resourceId: plan._id.toString(), summary: `Updated plan ${plan.name}` }); response.json({ plan }); } catch (error) { next(error); }
  });

  app.get("/api/v1/platform/activity", async (request, response, next) => {
    try { await requirePlatformAdmin(request); response.json({ activity: await listPlatformActivity() }); } catch (error) { next(error); }
  });

  app.get("/api/v1/admin/auth/me", async (request, response, next) => {
    try {
      const user = await requireAdmin(request);
      response.json({ user });
    } catch (error) {
      next(error);
    }
  });

  app.get("/api/v1/admin/orders", async (request, response, next) => {
    try {
      const user = await requireAdmin(request);
      const parsed = adminOrderListQuerySchema.safeParse(request.query);
      if (!parsed.success) {
        throw new HttpError(422, "VALIDATION_ERROR", "The order query is invalid.");
      }
      response.json(await listAdminOrders({ ...parsed.data, restaurantId: user.restaurantId }));
    } catch (error) {
      next(error);
    }
  });

  app.get("/api/v1/admin/dashboard", async (request, response, next) => {
    try {
      const user = await requireAdmin(request);
      response.json(await getAdminDashboard(new Date(), user.restaurantId));
    } catch (error) {
      next(error);
    }
  });

  app.get("/api/v1/admin/menu", async (request, response, next) => {
    try {
      const user = await requireAdmin(request);
      response.json(await getAdminMenu(user.restaurantId));
    } catch (error) {
      next(error);
    }
  });

  app.post("/api/v1/admin/menu/categories", async (request, response, next) => {
    try {
      const user = await requireAdmin(request);
      const parsed = adminCategoryCreateSchema.safeParse(request.body);
      if (!parsed.success) throw new HttpError(422, "VALIDATION_ERROR", "The category is invalid.", parsed.error.flatten());
      response.status(201).json(await createAdminCategory(parsed.data, user.restaurantId));
    } catch (error) {
      next(error);
    }
  });

  app.patch("/api/v1/admin/menu/categories/:id", async (request, response, next) => {
    try {
      await requireAdmin(request);
      const id = adminMenuIdSchema.safeParse({ id: request.params.id });
      const input = adminCategoryUpdateSchema.safeParse(request.body);
      if (!id.success || !input.success) throw new HttpError(422, "VALIDATION_ERROR", "The category update is invalid.");
      response.json(await updateAdminCategory(id.data.id, input.data));
    } catch (error) {
      next(error);
    }
  });

  app.post("/api/v1/admin/menu/products", async (request, response, next) => {
    try {
      const user = await requireAdmin(request);
      const parsed = adminProductCreateSchema.safeParse(request.body);
      if (!parsed.success) throw new HttpError(422, "VALIDATION_ERROR", "The menu item is invalid.", parsed.error.flatten());
      response.status(201).json(await createAdminProduct(parsed.data, user.restaurantId));
    } catch (error) {
      next(error);
    }
  });

  app.patch("/api/v1/admin/menu/products/:id", async (request, response, next) => {
    try {
      await requireAdmin(request);
      const id = adminMenuIdSchema.safeParse({ id: request.params.id });
      const input = adminProductUpdateSchema.safeParse(request.body);
      if (!id.success || !input.success) throw new HttpError(422, "VALIDATION_ERROR", "The menu item update is invalid.");
      response.json(await updateAdminProduct(id.data.id, input.data));
    } catch (error) {
      next(error);
    }
  });

  app.patch("/api/v1/admin/menu/products/:id/options", async (request, response, next) => {
    try {
      await requireAdmin(request);
      const id = adminMenuIdSchema.safeParse({ id: request.params.id });
      const input = adminProductOptionsSchema.safeParse(request.body);
      if (!id.success || !input.success) throw new HttpError(422, "VALIDATION_ERROR", "The product options are invalid.", input.success ? undefined : input.error.flatten());
      response.json(await updateAdminProductOptions(id.data.id, input.data));
    } catch (error) {
      next(error);
    }
  });

  app.get("/api/v1/admin/customers", async (request, response, next) => {
    try {
      const user = await requireAdmin(request);
      const parsed = adminCustomerListQuerySchema.safeParse(request.query);
      if (!parsed.success) throw new HttpError(422, "VALIDATION_ERROR", "The customer query is invalid.");
      response.json(await listAdminCustomers({ ...parsed.data, restaurantId: user.restaurantId }));
    } catch (error) { next(error); }
  });

  app.get("/api/v1/admin/customers/:customerRef", async (request, response, next) => {
    try {
      const user = await requireAdmin(request);
      const parsed = adminCustomerReferenceSchema.safeParse({ customerRef: request.params.customerRef });
      if (!parsed.success) throw new HttpError(422, "VALIDATION_ERROR", "The customer reference is invalid.");
      response.json(await getAdminCustomerDetails(parsed.data.customerRef, user.restaurantId));
    } catch (error) { next(error); }
  });

  app.get("/api/v1/admin/content/news-ticker", async (request, response, next) => {
    try {
      await requireAdmin(request);
      response.json(await getAdminNewsTicker());
    } catch (error) { next(error); }
  });

  app.post("/api/v1/admin/content/news-ticker", async (request, response, next) => {
    try {
      const user = await requireAdmin(request);
      const parsed = adminNewsTickerCreateSchema.safeParse(request.body);
      if (!parsed.success) throw new HttpError(422, "VALIDATION_ERROR", "The news ticker message is invalid.", parsed.error.flatten());
      response.status(201).json(await createAdminNewsTickerMessage(parsed.data, user));
    } catch (error) { next(error); }
  });

  app.patch("/api/v1/admin/content/news-ticker/:id", async (request, response, next) => {
    try {
      const user = await requireAdmin(request);
      const id = adminNewsTickerIdSchema.safeParse({ id: request.params.id });
      const input = adminNewsTickerUpdateSchema.safeParse(request.body);
      if (!id.success || !input.success) throw new HttpError(422, "VALIDATION_ERROR", "The news ticker update is invalid.", input.success ? undefined : input.error.flatten());
      response.json(await updateAdminNewsTickerMessage(id.data.id, input.data, user));
    } catch (error) { next(error); }
  });

  app.get("/api/v1/admin/content/header", async (request, response, next) => {
    try {
      const user = await requireAdmin(request);
      response.json(await getAdminHeaderSettings(user));
    } catch (error) { next(error); }
  });

  app.patch("/api/v1/admin/content/header", async (request, response, next) => {
    try {
      const user = await requireAdmin(request);
      const parsed = adminHeaderSettingsSchema.safeParse(request.body);
      if (!parsed.success) throw new HttpError(422, "VALIDATION_ERROR", "The header settings are invalid.", parsed.error.flatten());
      response.json(await updateAdminHeaderSettings(parsed.data, user));
    } catch (error) { next(error); }
  });

  app.post("/api/v1/admin/content/header/navigation", async (request, response, next) => {
    try {
      const user = await requireAdmin(request);
      const parsed = adminNavigationItemCreateSchema.safeParse(request.body);
      if (!parsed.success) throw new HttpError(422, "VALIDATION_ERROR", "The navigation item is invalid.", parsed.error.flatten());
      response.status(201).json(await createAdminNavigationItem(parsed.data, user));
    } catch (error) { next(error); }
  });

  app.patch("/api/v1/admin/content/header/navigation/:key", async (request, response, next) => {
    try {
      const user = await requireAdmin(request);
      const key = adminNavigationKeySchema.safeParse({ key: request.params.key });
      const input = adminNavigationItemUpdateSchema.safeParse(request.body);
      if (!key.success || !input.success) throw new HttpError(422, "VALIDATION_ERROR", "The navigation update is invalid.", input.success ? undefined : input.error.flatten());
      response.json(await updateAdminNavigationItem(key.data.key, input.data, user));
    } catch (error) { next(error); }
  });

  app.get("/api/v1/admin/content/slider", async (request, response, next) => {
    try {
      const user = await requireAdmin(request);
      response.json(await getAdminSlider(user));
    } catch (error) { next(error); }
  });

  app.patch("/api/v1/admin/content/slider/settings", async (request, response, next) => {
    try {
      const user = await requireAdmin(request);
      const parsed = adminSliderSettingsSchema.safeParse(request.body);
      if (!parsed.success) throw new HttpError(422, "VALIDATION_ERROR", "The slider setting is invalid.");
      response.json(await updateAdminSliderSettings(parsed.data.isEnabled, user));
    } catch (error) { next(error); }
  });

  app.post("/api/v1/admin/content/slider/slides", async (request, response, next) => {
    try {
      const user = await requireAdmin(request);
      const parsed = adminSlideCreateSchema.safeParse(request.body);
      if (!parsed.success) throw new HttpError(422, "VALIDATION_ERROR", "The slide is invalid.", parsed.error.flatten());
      response.status(201).json(await createAdminSlide(parsed.data, user));
    } catch (error) { next(error); }
  });

  app.patch("/api/v1/admin/content/slider/slides/:id", async (request, response, next) => {
    try {
      const user = await requireAdmin(request);
      const id = adminSlideIdSchema.safeParse({ id: request.params.id });
      const input = adminSlideUpdateSchema.safeParse(request.body);
      if (!id.success || !input.success) throw new HttpError(422, "VALIDATION_ERROR", "The slide update is invalid.", input.success ? undefined : input.error.flatten());
      response.json(await updateAdminSlide(id.data.id, input.data, user));
    } catch (error) { next(error); }
  });

  app.get("/api/v1/admin/content/about", async (request, response, next) => {
    try {
      const user = await requireAdmin(request);
      response.json(await getAdminAboutContent(user));
    } catch (error) { next(error); }
  });

  app.patch("/api/v1/admin/content/about/draft", async (request, response, next) => {
    try {
      const user = await requireAdmin(request);
      const parsed = adminAboutPayloadSchema.safeParse(request.body);
      if (!parsed.success) throw new HttpError(422, "VALIDATION_ERROR", "The About Us draft is invalid.", parsed.error.flatten());
      response.json(await updateAdminAboutDraft(parsed.data, user));
    } catch (error) { next(error); }
  });

  app.post("/api/v1/admin/content/about/publish", async (request, response, next) => {
    try {
      const user = await requireAdmin(request);
      response.json(await publishAdminAboutContent(user));
    } catch (error) { next(error); }
  });

  app.post("/api/v1/admin/content/about/revisions/:revisionId/restore", async (request, response, next) => {
    try {
      const user = await requireAdmin(request);
      const parsed = adminAboutRevisionIdSchema.safeParse({ revisionId: request.params.revisionId });
      if (!parsed.success) throw new HttpError(422, "VALIDATION_ERROR", "The revision reference is invalid.");
      response.json(await restoreAdminAboutRevision(parsed.data.revisionId, user));
    } catch (error) { next(error); }
  });

  app.get("/api/v1/admin/content/order-section", async (request, response, next) => {
    try {
      const user = await requireAdmin(request);
      response.json(await getAdminOrderSection(user));
    } catch (error) { next(error); }
  });

  app.patch("/api/v1/admin/content/order-section/draft", async (request, response, next) => {
    try {
      const user = await requireAdmin(request);
      const parsed = adminOrderSectionPayloadSchema.safeParse(request.body);
      if (!parsed.success) throw new HttpError(422, "VALIDATION_ERROR", "The Order Section draft is invalid.", parsed.error.flatten());
      response.json(await updateAdminOrderSectionDraft(parsed.data, user));
    } catch (error) { next(error); }
  });

  app.post("/api/v1/admin/content/order-section/publish", async (request, response, next) => {
    try {
      const user = await requireAdmin(request);
      response.json(await publishAdminOrderSection(user));
    } catch (error) { next(error); }
  });

  app.post("/api/v1/admin/content/order-section/revisions/:revisionId/restore", async (request, response, next) => {
    try {
      const user = await requireAdmin(request);
      const parsed = adminOrderSectionRevisionIdSchema.safeParse({ revisionId: request.params.revisionId });
      if (!parsed.success) throw new HttpError(422, "VALIDATION_ERROR", "The revision reference is invalid.");
      response.json(await restoreAdminOrderSectionRevision(parsed.data.revisionId, user));
    } catch (error) { next(error); }
  });

  app.get("/api/v1/admin/content/gallery", async (request, response, next) => {
    try {
      const user = await requireAdmin(request);
      response.json(await getAdminGalleryContent(user));
    } catch (error) { next(error); }
  });

  app.patch("/api/v1/admin/content/gallery/draft", async (request, response, next) => {
    try {
      const user = await requireAdmin(request);
      const parsed = adminGalleryPayloadSchema.safeParse(request.body);
      if (!parsed.success) throw new HttpError(422, "VALIDATION_ERROR", "The Gallery draft is invalid.", parsed.error.flatten());
      response.json(await updateAdminGalleryDraft(parsed.data, user));
    } catch (error) { next(error); }
  });

  app.post("/api/v1/admin/content/gallery/publish", async (request, response, next) => {
    try {
      const user = await requireAdmin(request);
      response.json(await publishAdminGalleryContent(user));
    } catch (error) { next(error); }
  });

  app.post("/api/v1/admin/content/gallery/revisions/:revisionId/restore", async (request, response, next) => {
    try {
      const user = await requireAdmin(request);
      const parsed = adminGalleryRevisionIdSchema.safeParse({ revisionId: request.params.revisionId });
      if (!parsed.success) throw new HttpError(422, "VALIDATION_ERROR", "The revision reference is invalid.");
      response.json(await restoreAdminGalleryRevision(parsed.data.revisionId, user));
    } catch (error) { next(error); }
  });

  app.get("/api/v1/admin/content/testimonials", async (request, response, next) => {
    try { const user = await requireAdmin(request); response.json(await getAdminTestimonialsContent(user)); } catch (error) { next(error); }
  });

  app.patch("/api/v1/admin/content/testimonials/draft", async (request, response, next) => {
    try {
      const user = await requireAdmin(request); const parsed = adminTestimonialsPayloadSchema.safeParse(request.body);
      if (!parsed.success) throw new HttpError(422, "VALIDATION_ERROR", "The Testimonials draft is invalid.", parsed.error.flatten());
      response.json(await updateAdminTestimonialsDraft(parsed.data, user));
    } catch (error) { next(error); }
  });

  app.post("/api/v1/admin/content/testimonials/publish", async (request, response, next) => {
    try { const user = await requireAdmin(request); response.json(await publishAdminTestimonialsContent(user)); } catch (error) { next(error); }
  });

  app.post("/api/v1/admin/content/testimonials/revisions/:revisionId/restore", async (request, response, next) => {
    try {
      const user = await requireAdmin(request); const parsed = adminTestimonialsRevisionIdSchema.safeParse({ revisionId: request.params.revisionId });
      if (!parsed.success) throw new HttpError(422, "VALIDATION_ERROR", "The revision reference is invalid.");
      response.json(await restoreAdminTestimonialsRevision(parsed.data.revisionId, user));
    } catch (error) { next(error); }
  });

  app.get("/api/v1/admin/contact-settings", async (request, response, next) => {
    try { await requireAdmin(request); response.json(await getAdminContactSettings()); } catch (error) { next(error); }
  });

  app.patch("/api/v1/admin/contact-settings", async (request, response, next) => {
    try {
      const user = await requireAdmin(request); const parsed = adminContactSettingsSchema.safeParse(request.body);
      if (!parsed.success) throw new HttpError(422, "VALIDATION_ERROR", "The contact settings are invalid.", parsed.error.flatten());
      response.json(await updateAdminContactSettings(parsed.data, user));
    } catch (error) { next(error); }
  });

  app.get("/api/v1/admin/general-settings", async (request, response, next) => {
    try { await requireAdmin(request); response.json(await getAdminGeneralSettings()); } catch (error) { next(error); }
  });

  app.patch("/api/v1/admin/general-settings", async (request, response, next) => {
    try {
      const user = await requireAdmin(request); const parsed = adminGeneralSettingsSchema.safeParse(request.body);
      if (!parsed.success) throw new HttpError(422, "VALIDATION_ERROR", "The general settings are invalid.", parsed.error.flatten());
      response.json(await updateAdminGeneralSettings(parsed.data, user));
    } catch (error) { next(error); }
  });

  app.get("/api/v1/admin/users", async (request, response, next) => {
    try {
      const user = await requireAdmin(request);
      response.json(await listAdminUsers(user.id));
    } catch (error) { next(error); }
  });

  app.patch("/api/v1/admin/users/:userId/status", async (request, response, next) => {
    try {
      const user = await requireAdmin(request);
      const id = adminUserIdSchema.safeParse({ userId: request.params.userId });
      const input = adminUserStatusSchema.safeParse(request.body);
      if (!id.success || !input.success) {
        throw new HttpError(422, "VALIDATION_ERROR", "The administrator status update is invalid.");
      }
      response.json(await updateAdminUserStatus(user.id, id.data.userId, input.data.isActive));
    } catch (error) { next(error); }
  });

  app.post("/api/v1/admin/users/:userId/revoke-sessions", async (request, response, next) => {
    try {
      const user = await requireAdmin(request);
      const id = adminUserIdSchema.safeParse({ userId: request.params.userId });
      if (!id.success) throw new HttpError(422, "VALIDATION_ERROR", "The administrator reference is invalid.");
      response.json(await revokeAdminUserSessions(user.id, id.data.userId));
    } catch (error) { next(error); }
  });

  app.patch("/api/v1/admin/orders/:orderNumber/status", async (request, response, next) => {
    try {
      const user = await requireAdmin(request);
      const parsed = adminOrderStatusSchema.safeParse({
        orderNumber: request.params.orderNumber,
        status: request.body?.status,
      });
      if (!parsed.success) {
        throw new HttpError(422, "VALIDATION_ERROR", "The status update is invalid.");
      }
      response.json(await updateAdminOrderStatus(parsed.data.orderNumber, parsed.data.status, user.restaurantId));
    } catch (error) {
      next(error);
    }
  });

  app.post("/api/v1/admin/auth/logout", async (request, response, next) => {
    try {
      const token = readCookie(request.headers.cookie, ADMIN_SESSION_COOKIE);
      if (token) {
        await connectToDatabase();
        await deleteAdminSession(token);
      }
      response.setHeader("Set-Cookie", clearAdminSessionCookie());
      response.status(204).end();
    } catch (error) {
      next(error);
    }
  });

  app.get("/api/v1/menu", async (request, response, next) => {
    try {
      await connectToDatabase();
      const slug = typeof request.query.restaurant === "string" ? request.query.restaurant : undefined;
      response.json(await getPublicMenu(slug));
    } catch (error) {
      next(error);
    }
  });

  app.get("/api/v1/content/news-ticker", async (request, response, next) => {
    try {
      await connectToDatabase();
      response.json(await getPublicNewsTicker(typeof request.query.restaurant === "string" ? request.query.restaurant : undefined));
    } catch (error) { next(error); }
  });

  app.get("/api/v1/content/header", async (request, response, next) => {
    try {
      await connectToDatabase();
      response.json(await getPublicHeaderSettings(typeof request.query.restaurant === "string" ? request.query.restaurant : undefined));
    } catch (error) { next(error); }
  });

  app.get("/api/v1/content/slider", async (request, response, next) => {
    try {
      await connectToDatabase();
      response.json(await getPublicSlider(typeof request.query.restaurant === "string" ? request.query.restaurant : undefined));
    } catch (error) { next(error); }
  });

  app.get("/api/v1/content/about", async (request, response, next) => {
    try {
      await connectToDatabase();
      response.json(await getPublicAboutContent(typeof request.query.restaurant === "string" ? request.query.restaurant : undefined));
    } catch (error) { next(error); }
  });

  app.get("/api/v1/content/order-section", async (request, response, next) => {
    try {
      await connectToDatabase();
      response.json(await getPublicOrderSection(typeof request.query.restaurant === "string" ? request.query.restaurant : undefined));
    } catch (error) { next(error); }
  });

  app.get("/api/v1/content/gallery", async (request, response, next) => {
    try {
      await connectToDatabase();
      response.json(await getPublicGalleryContent(typeof request.query.restaurant === "string" ? request.query.restaurant : undefined));
    } catch (error) { next(error); }
  });

  app.get("/api/v1/content/testimonials", async (request, response, next) => {
    try { await connectToDatabase(); response.json(await getPublicTestimonialsContent(typeof request.query.restaurant === "string" ? request.query.restaurant : undefined)); } catch (error) { next(error); }
  });

  app.get("/api/v1/contact", async (request, response, next) => {
    try { await connectToDatabase(); response.json(await getPublicContactSettings(typeof request.query.restaurant === "string" ? request.query.restaurant : undefined)); } catch (error) { next(error); }
  });

  app.get("/api/v1/restaurant-settings", async (request, response, next) => {
    try { await connectToDatabase(); response.json(await getPublicGeneralSettings(typeof request.query.restaurant === "string" ? request.query.restaurant : undefined)); } catch (error) { next(error); }
  });

  app.post("/api/v1/orders", orderRateLimit, async (request, response, next) => {
    try {
      const parsed = checkoutOrderSchema.safeParse(request.body);
      if (!parsed.success) {
        throw new HttpError(
          422,
          "VALIDATION_ERROR",
          "The order request is invalid.",
          parsed.error.flatten(),
        );
      }

      await connectToDatabase();
      const slug = typeof request.query.restaurant === "string" ? request.query.restaurant : undefined;
      response.status(201).json(await createOrder(parsed.data, slug));
    } catch (error) {
      next(error);
    }
  });

  app.post(
    "/api/v1/orders/:orderNumber/tracking",
    trackingRateLimit,
    async (request, response, next) => {
      try {
        const parsed = trackingRequestSchema.safeParse({
          orderNumber: request.params.orderNumber,
          token: request.body?.token,
        });
        if (!parsed.success) {
          throw new HttpError(404, "TRACKING_NOT_FOUND", "Invalid tracking link.");
        }

        await connectToDatabase();
        response.json(
          await getOrderTracking(parsed.data.orderNumber, parsed.data.token),
        );
      } catch (error) {
        next(error);
      }
    },
  );

  app.use((_request, response) => {
    response.status(404).json({ error: "Not found" });
  });

  app.use((error: unknown, _request: Request, response: Response, _next: NextFunction) => {
    if (error instanceof HttpError) {
      response.status(error.status).json({
        error: { code: error.code, message: error.message, details: error.details },
      });
      return;
    }

    console.error(error instanceof Error ? error.message : "Unexpected backend error");
    response.status(500).json({
      error: { code: "INTERNAL_ERROR", message: "Internal server error" },
    });
  });

  return app;
}
