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

async function requireAdmin(request: Request) {
  const token = readCookie(request.headers.cookie, ADMIN_SESSION_COOKIE);
  if (!token) throw new HttpError(401, "UNAUTHENTICATED", "Authentication required.");

  await connectToDatabase();
  const user = await getAdminBySessionToken(token);
  if (!user) throw new HttpError(401, "UNAUTHENTICATED", "Authentication required.");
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
      await requireAdmin(request);
      const parsed = adminOrderListQuerySchema.safeParse(request.query);
      if (!parsed.success) {
        throw new HttpError(422, "VALIDATION_ERROR", "The order query is invalid.");
      }
      response.json(await listAdminOrders(parsed.data));
    } catch (error) {
      next(error);
    }
  });

  app.get("/api/v1/admin/dashboard", async (request, response, next) => {
    try {
      await requireAdmin(request);
      response.json(await getAdminDashboard());
    } catch (error) {
      next(error);
    }
  });

  app.get("/api/v1/admin/menu", async (request, response, next) => {
    try {
      await requireAdmin(request);
      response.json(await getAdminMenu());
    } catch (error) {
      next(error);
    }
  });

  app.post("/api/v1/admin/menu/categories", async (request, response, next) => {
    try {
      await requireAdmin(request);
      const parsed = adminCategoryCreateSchema.safeParse(request.body);
      if (!parsed.success) throw new HttpError(422, "VALIDATION_ERROR", "The category is invalid.", parsed.error.flatten());
      response.status(201).json(await createAdminCategory(parsed.data));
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
      await requireAdmin(request);
      const parsed = adminProductCreateSchema.safeParse(request.body);
      if (!parsed.success) throw new HttpError(422, "VALIDATION_ERROR", "The menu item is invalid.", parsed.error.flatten());
      response.status(201).json(await createAdminProduct(parsed.data));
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
      await requireAdmin(request);
      const parsed = adminCustomerListQuerySchema.safeParse(request.query);
      if (!parsed.success) throw new HttpError(422, "VALIDATION_ERROR", "The customer query is invalid.");
      response.json(await listAdminCustomers(parsed.data));
    } catch (error) { next(error); }
  });

  app.get("/api/v1/admin/customers/:customerRef", async (request, response, next) => {
    try {
      await requireAdmin(request);
      const parsed = adminCustomerReferenceSchema.safeParse({ customerRef: request.params.customerRef });
      if (!parsed.success) throw new HttpError(422, "VALIDATION_ERROR", "The customer reference is invalid.");
      response.json(await getAdminCustomerDetails(parsed.data.customerRef));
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
      await requireAdmin(request);
      const parsed = adminOrderStatusSchema.safeParse({
        orderNumber: request.params.orderNumber,
        status: request.body?.status,
      });
      if (!parsed.success) {
        throw new HttpError(422, "VALIDATION_ERROR", "The status update is invalid.");
      }
      response.json(await updateAdminOrderStatus(parsed.data.orderNumber, parsed.data.status));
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

  app.get("/api/v1/menu", async (_request, response, next) => {
    try {
      await connectToDatabase();
      response.json(await getPublicMenu());
    } catch (error) {
      next(error);
    }
  });

  app.get("/api/v1/content/news-ticker", async (_request, response, next) => {
    try {
      await connectToDatabase();
      response.json(await getPublicNewsTicker());
    } catch (error) { next(error); }
  });

  app.get("/api/v1/content/header", async (_request, response, next) => {
    try {
      await connectToDatabase();
      response.json(await getPublicHeaderSettings());
    } catch (error) { next(error); }
  });

  app.get("/api/v1/content/slider", async (_request, response, next) => {
    try {
      await connectToDatabase();
      response.json(await getPublicSlider());
    } catch (error) { next(error); }
  });

  app.get("/api/v1/content/about", async (_request, response, next) => {
    try {
      await connectToDatabase();
      response.json(await getPublicAboutContent());
    } catch (error) { next(error); }
  });

  app.get("/api/v1/content/order-section", async (_request, response, next) => {
    try {
      await connectToDatabase();
      response.json(await getPublicOrderSection());
    } catch (error) { next(error); }
  });

  app.get("/api/v1/content/gallery", async (_request, response, next) => {
    try {
      await connectToDatabase();
      response.json(await getPublicGalleryContent());
    } catch (error) { next(error); }
  });

  app.get("/api/v1/content/testimonials", async (_request, response, next) => {
    try { await connectToDatabase(); response.json(await getPublicTestimonialsContent()); } catch (error) { next(error); }
  });

  app.get("/api/v1/contact", async (_request, response, next) => {
    try { await connectToDatabase(); response.json(await getPublicContactSettings()); } catch (error) { next(error); }
  });

  app.get("/api/v1/restaurant-settings", async (_request, response, next) => {
    try { await connectToDatabase(); response.json(await getPublicGeneralSettings()); } catch (error) { next(error); }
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
      response.status(201).json(await createOrder(parsed.data));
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
