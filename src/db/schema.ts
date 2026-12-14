import { bigint, boolean, date, integer, pgTable, text, timestamp } from "drizzle-orm/pg-core";

// Refleja db/schema.sql (las restricciones CHECK viven en el SQL).
const id = () => bigint("id", { mode: "number" }).primaryKey().generatedAlwaysAsIdentity();
const tz = (name: string) => timestamp(name, { withTimezone: true, mode: "date" });

export const settings = pgTable("settings", {
  id: integer("id").primaryKey().default(1),
  togetherSince: date("together_since"),
  nextVisit: tz("next_visit"),
});

export const loginAttempts = pgTable("login_attempts", {
  id: id(),
  ipHash: text("ip_hash").notNull(),
  attemptedAt: tz("attempted_at").notNull().defaultNow(),
});

export const letters = pgTable("letters", {
  id: id(),
  kind: text("kind", { enum: ["principal", "abreme"] }).notNull(),
  title: text("title").notNull(),
  body: text("body").notNull().default(""),
  openedAt: tz("opened_at"),
  author: text("author", { enum: ["ruben", "luci"] }).notNull().default("ruben"),
});

export const CATEGORIES = ["ruben", "luci", "pendientes", "videos", "fotos"] as const;
export type Category = (typeof CATEGORIES)[number];

export const plans = pgTable("plans", {
  id: id(),
  category: text("category", { enum: CATEGORIES }).notNull(),
  content: text("content").notNull(),
  link: text("link"),
  done: boolean("done").notNull().default(false),
  createdAt: tz("created_at").notNull().defaultNow(),
});

export const photos = pgTable("photos", {
  id: id(),
  url: text("url").notNull(),
  caption: text("caption"),
  takenOn: date("taken_on"),
  createdAt: tz("created_at").notNull().defaultNow(),
});

export const songs = pgTable("songs", {
  id: id(),
  title: text("title").notNull(),
  url: text("url").notNull(),
  dedicatedBy: text("dedicated_by", { enum: ["ruben", "luci"] }).notNull(),
  note: text("note"),
  dedicatedOn: date("dedicated_on"),
});

export const reasons = pgTable("reasons", {
  id: id(),
  content: text("content").notNull(),
  lastShownAt: tz("last_shown_at"),
  author: text("author", { enum: ["ruben", "luci"] }).notNull().default("ruben"),
});

export const coupons = pgTable("coupons", {
  id: id(),
  title: text("title").notNull(),
  redeemedAt: tz("redeemed_at"),
});

export type Plan = typeof plans.$inferSelect;
export type Photo = typeof photos.$inferSelect;
export type Song = typeof songs.$inferSelect;
export type Letter = typeof letters.$inferSelect;
export type Coupon = typeof coupons.$inferSelect;
export type Reason = typeof reasons.$inferSelect;
