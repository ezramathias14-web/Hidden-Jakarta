// Actions for Hidden Jakarta: the curated catalog, discovery queries,
// neighborhood guides, and the reader submission form.

import { defineAction, z, type ActionsModule } from "@hatch/space-sdk";
import { and, asc, desc, eq, like, or } from "drizzle-orm";
import * as schema from "./schema";
import {
CATALOG_CATEGORIES,
CATALOG_NEIGHBORHOODS,
CATALOG_PLACES,
} from "./catalog";

const placeShape = z.object({
  id: z.number(),
  name: z.string(),
  slug: z.string(),
  description: z.string(),
  editorialDescription: z.string(),
  whyWeLoveIt: z.string(),
  category: z.string(),
  neighborhood: z.string(),
  address: z.string().nullable(),
  latitude: z.number().nullable(),
  longitude: z.number().nullable(),
  coverImage: z.string().nullable(),
  gallery: z.array(z.string()),
  openingHours: z.string().nullable(),
  websiteUrl: z.string().nullable(),
  instagramUrl: z.string().nullable(),
  featured: z.boolean(),
  editorsPick: z.boolean(),
  verified: z.boolean(),
  createdAt: z.string(),
});

type PlaceRow = typeof schema.places.$inferSelect;

function toPlace(row: PlaceRow): z.infer<typeof placeShape> {
  let gallery: string[] = [];
  try {
    const parsed: unknown = JSON.parse(row.gallery);
    if (Array.isArray(parsed)) {
      gallery = parsed.filter((x): x is string => typeof x === "string");
    }
  } catch {
    gallery = [];
  }
  return {
    id: row.id,
    name: row.name,
    slug: row.slug,
    description: row.description,
    editorialDescription: row.editorialDescription,
    whyWeLoveIt: row.whyWeLoveIt,
    category: row.category,
    neighborhood: row.neighborhood,
    address: row.address,
    latitude: row.latitude,
    longitude: row.longitude,
    coverImage: row.coverImage,
    gallery,
    openingHours: row.openingHours,
    websiteUrl: row.websiteUrl,
    instagramUrl: row.instagramUrl,
    featured: row.featured,
    editorsPick: row.editorsPick,
    verified: row.verified,
    createdAt: row.createdAt.toISOString(),
  };
}

const neighborhoodShape = z.object({
  id: z.number(),
  name: z.string(),
  slug: z.string(),
  intro: z.string(),
  heroPlaceSlug: z.string().nullable(),
  primary: z.boolean(),
  placeCount: z.number(),
});

export const Actions = {
  seedCatalog: defineAction({
    description:
      "Seeds the curated Hidden Jakarta catalog (categories, neighborhoods, places) into the database if it is empty. Idempotent: existing rows are never rewritten.",
    request: z.object({}),
    response: z.object({
      seeded: z.boolean(),
      places: z.number(),
    }),
    async handler(ctx) {
      const db = ctx.db<typeof schema>();
      const existing = await db
        .select({ id: schema.places.id })
        .from(schema.places)
        .limit(1);
      if (existing.length > 0) {
        const all = await db
          .select({ id: schema.places.id })
          .from(schema.places);
        return { seeded: false, places: all.length };
      }
      for (const c of CATALOG_CATEGORIES) {
        await db.insert(schema.categories).values(c);
      }
      for (const n of CATALOG_NEIGHBORHOODS) {
        await db.insert(schema.neighborhoods).values(n);
      }
      for (const p of CATALOG_PLACES) {
        await db.insert(schema.places).values({
          name: p.name,
          slug: p.slug,
          description: p.description,
          editorialDescription: p.editorialDescription,
          whyWeLoveIt: p.whyWeLoveIt,
          category: p.category,
          neighborhood: p.neighborhood,
          address: p.address,
          latitude: p.latitude,
          longitude: p.longitude,
          coverImage: p.coverImage,
          gallery: JSON.stringify(p.gallery),
          openingHours: p.openingHours,
          websiteUrl: p.websiteUrl,
          instagramUrl: p.instagramUrl,
          featured: p.featured,
          editorsPick: p.editorsPick,
          verified: p.verified,
        });
      }
      ctx.invalidateQueries();
      return { seeded: true, places: CATALOG_PLACES.length };
    },
  }),

  listPlaces: defineAction({
    description:
      "Lists catalog places, optionally filtered by search text, category name, or neighborhood name, sorted by editor's picks or newest.",
    request: z.object({
      query: z.string().max(120).optional(),
      category: z.string().max(80).optional(),
      neighborhood: z.string().max(80).optional(),
      sort: z.enum(["editors", "newest"]).default("editors"),
      limit: z.number().int().positive().max(100).default(60),
    }),
    response: z.object({ places: z.array(placeShape) }),
    async handler(ctx, args) {
      const db = ctx.db<typeof schema>();
      const conditions = [];
      if (args.query) {
        const pattern = `%${args.query}%`;
        conditions.push(
          or(
            like(schema.places.name, pattern),
            like(schema.places.description, pattern),
            like(schema.places.neighborhood, pattern),
            like(schema.places.category, pattern),
          ),
        );
      }
      if (args.category) {
        conditions.push(eq(schema.places.category, args.category));
      }
      if (args.neighborhood) {
        conditions.push(eq(schema.places.neighborhood, args.neighborhood));
      }
      const rows = await db
        .select()
        .from(schema.places)
        .where(conditions.length > 0 ? and(...conditions) : undefined)
        .orderBy(
          args.sort === "newest"
            ? desc(schema.places.id)
            : desc(schema.places.editorsPick),
          desc(schema.places.featured),
          asc(schema.places.name),
        )
        .limit(args.limit);
      return { places: rows.map(toPlace) };
    },
  }),

  getPlace: defineAction({
    description:
      "Returns one place by slug together with related discoveries from the same neighborhood and category.",
    request: z.object({ slug: z.string().min(1).max(120) }),
    response: z.object({
      place: placeShape.nullable(),
      related: z.array(placeShape),
    }),
    async handler(ctx, args) {
      const db = ctx.db<typeof schema>();
      const rows = await db
        .select()
        .from(schema.places)
        .where(eq(schema.places.slug, args.slug))
        .limit(1);
      const place = rows[0];
      if (!place) return { place: null, related: [] };
      const siblings = await db
        .select()
        .from(schema.places)
        .where(
          or(
            eq(schema.places.neighborhood, place.neighborhood),
            eq(schema.places.category, place.category),
          ),
        )
        .orderBy(desc(schema.places.featured), asc(schema.places.name));
      const related = siblings
        .filter((r) => r.id !== place.id)
        .slice(0, 3)
        .map(toPlace);
      return { place: toPlace(place), related };
    },
  }),

  listNeighborhoods: defineAction({
    description:
      "Lists all neighborhood guides with the number of catalog places in each.",
    request: z.object({}),
    response: z.object({ neighborhoods: z.array(neighborhoodShape) }),
    async handler(ctx) {
      const db = ctx.db<typeof schema>();
      const hoods = await db
        .select()
        .from(schema.neighborhoods)
        .orderBy(desc(schema.neighborhoods.primary), asc(schema.neighborhoods.name));
      const allPlaces = await db
        .select({ neighborhood: schema.places.neighborhood })
        .from(schema.places);
      const counts = new Map<string, number>();
      for (const p of allPlaces) {
        counts.set(p.neighborhood, (counts.get(p.neighborhood) ?? 0) + 1);
      }
      return {
        neighborhoods: hoods.map((n) => ({
          id: n.id,
          name: n.name,
          slug: n.slug,
          intro: n.intro,
          heroPlaceSlug: n.heroPlaceSlug,
          primary: n.primary,
          placeCount: counts.get(n.name) ?? 0,
        })),
      };
    },
  }),

  getNeighborhood: defineAction({
    description:
      "Returns one neighborhood guide by slug with its places and the other neighborhoods.",
    request: z.object({ slug: z.string().min(1).max(120) }),
    response: z.object({
      neighborhood: neighborhoodShape.nullable(),
      places: z.array(placeShape),
      others: z.array(neighborhoodShape),
    }),
    async handler(ctx, args) {
      const db = ctx.db<typeof schema>();
      const rows = await db
        .select()
        .from(schema.neighborhoods)
        .where(eq(schema.neighborhoods.slug, args.slug))
        .limit(1);
      const hood = rows[0];
      if (!hood) return { neighborhood: null, places: [], others: [] };
      const allPlaces = await db.select().from(schema.places);
      const counts = new Map<string, number>();
      for (const p of allPlaces) {
        counts.set(p.neighborhood, (counts.get(p.neighborhood) ?? 0) + 1);
      }
      const shape = (n: typeof hood): z.infer<typeof neighborhoodShape> => ({
        id: n.id,
        name: n.name,
        slug: n.slug,
        intro: n.intro,
        heroPlaceSlug: n.heroPlaceSlug,
        primary: n.primary,
        placeCount: counts.get(n.name) ?? 0,
      });
      const allHoods = await db
        .select()
        .from(schema.neighborhoods)
        .orderBy(desc(schema.neighborhoods.primary), asc(schema.neighborhoods.name));
      return {
        neighborhood: shape(hood),
        places: allPlaces
          .filter((p) => p.neighborhood === hood.name)
          .map(toPlace),
        others: allHoods.filter((n) => n.id !== hood.id).map(shape),
      };
    },
  }),

  listCategories: defineAction({
    description: "Lists the guide's categories with their taglines.",
    request: z.object({}),
    response: z.object({
      categories: z.array(
        z.object({
          id: z.number(),
          name: z.string(),
          slug: z.string(),
          tagline: z.string(),
        }),
      ),
    }),
    async handler(ctx) {
      const db = ctx.db<typeof schema>();
      const rows = await db
        .select()
        .from(schema.categories)
        .orderBy(asc(schema.categories.id));
      return { categories: rows };
    },
  }),

  submitPlace: defineAction({
    description:
      "Saves a reader's suggestion of a place for the editors to review. Submissions are stored as pending and never published automatically.",
    request: z.object({
      placeName: z.string().trim().min(2).max(120),
      category: z.string().trim().min(1).max(80),
      neighborhood: z.string().trim().min(1).max(80),
      address: z.string().trim().max(240).optional(),
      description: z.string().trim().min(20).max(1200),
      whySpecial: z.string().trim().max(600).optional(),
      submitterName: z.string().trim().max(80).optional(),
      submitterEmail: z
        .string()
        .trim()
        .email()
        .max(120)
        .optional()
        .or(z.literal("")),
    }),
    response: z.object({ id: z.number() }),
    async handler(ctx, args) {
      const db = ctx.db<typeof schema>();
      const result = await db
        .insert(schema.submissions)
        .values({
          placeName: args.placeName,
          category: args.category,
          neighborhood: args.neighborhood,
          address: args.address || null,
          description: args.description,
          whySpecial: args.whySpecial || null,
          submitterName: args.submitterName || null,
          submitterEmail: args.submitterEmail || null,
        })
        .returning({ id: schema.submissions.id });
      const inserted = result[0];
      if (!inserted) throw new Error("submitPlace: insert returned no rows");
      ctx.invalidateQueries();
      return { id: inserted.id };
    },
  }),
} satisfies ActionsModule;
