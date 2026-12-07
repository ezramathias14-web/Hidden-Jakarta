// Drizzle schema for Hidden Jakarta.
//
// The catalog (categories, neighborhoods, places) is seeded once by the
// seedCatalog action from the curated, source-verified dataset in
// catalog.ts. Submissions are reader-contributed and accumulate over time.

import { integer, real, sqliteTable, text } from "drizzle-orm/sqlite-core";

export const categories = sqliteTable("categories", {
  id: integer("id").primaryKey({ autoIncrement: true }),
  name: text("name").notNull().unique(),
  slug: text("slug").notNull().unique(),
  tagline: text("tagline").notNull().default(""),
});

export const neighborhoods = sqliteTable("neighborhoods", {
  id: integer("id").primaryKey({ autoIncrement: true }),
  name: text("name").notNull().unique(),
  slug: text("slug").notNull().unique(),
  intro: text("intro").notNull().default(""),
  // Slug of a place whose cover photograph introduces the neighborhood.
  heroPlaceSlug: text("hero_place_slug"),
  primary: integer("primary", { mode: "boolean" }).notNull().default(false),
});

export const places = sqliteTable("places", {
  id: integer("id").primaryKey({ autoIncrement: true }),
  name: text("name").notNull(),
  slug: text("slug").notNull().unique(),
  description: text("description").notNull().default(""),
  editorialDescription: text("editorial_description").notNull().default(""),
  whyWeLoveIt: text("why_we_love_it").notNull().default(""),
  category: text("category").notNull(),
  neighborhood: text("neighborhood").notNull(),
  address: text("address"),
  latitude: real("latitude"),
  longitude: real("longitude"),
  // Build-time asset key, e.g. "giyanti-coffee-roastery-cover"; the client
  // resolves keys to imported photographs in client/src/assets/places.
  coverImage: text("cover_image"),
  // JSON array of asset keys.
  gallery: text("gallery").notNull().default("[]"),
  // Human-readable scheduled hours, e.g. "Tue – Thu · 08:30 – 19:00".
  openingHours: text("opening_hours"),
  websiteUrl: text("website_url"),
  instagramUrl: text("instagram_url"),
  featured: integer("featured", { mode: "boolean" }).notNull().default(false),
  editorsPick: integer("editors_pick", { mode: "boolean" })
    .notNull()
    .default(false),
  verified: integer("verified", { mode: "boolean" }).notNull().default(false),
  createdAt: integer("created_at", { mode: "timestamp_ms" })
    .notNull()
    .$defaultFn(() => new Date()),
});

export const submissions = sqliteTable("submissions", {
  id: integer("id").primaryKey({ autoIncrement: true }),
  placeName: text("place_name").notNull(),
  category: text("category").notNull(),
  neighborhood: text("neighborhood").notNull(),
  address: text("address"),
  description: text("description").notNull(),
  whySpecial: text("why_special"),
  submitterName: text("submitter_name"),
  submitterEmail: text("submitter_email"),
  status: text("status", { enum: ["pending", "reviewed"] })
    .notNull()
    .default("pending"),
  createdAt: integer("created_at", { mode: "timestamp_ms" })
    .notNull()
    .$defaultFn(() => new Date()),
});
