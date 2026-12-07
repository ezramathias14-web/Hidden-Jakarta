DROP TABLE entries;
--> statement-breakpoint
CREATE TABLE categories (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  name TEXT NOT NULL UNIQUE,
  slug TEXT NOT NULL UNIQUE,
  tagline TEXT NOT NULL DEFAULT ''
);
--> statement-breakpoint
CREATE TABLE neighborhoods (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  name TEXT NOT NULL UNIQUE,
  slug TEXT NOT NULL UNIQUE,
  intro TEXT NOT NULL DEFAULT '',
  hero_place_slug TEXT,
  "primary" INTEGER NOT NULL DEFAULT 0
);
--> statement-breakpoint
CREATE TABLE places (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  name TEXT NOT NULL,
  slug TEXT NOT NULL UNIQUE,
  description TEXT NOT NULL DEFAULT '',
  editorial_description TEXT NOT NULL DEFAULT '',
  why_we_love_it TEXT NOT NULL DEFAULT '',
  category TEXT NOT NULL,
  neighborhood TEXT NOT NULL,
  address TEXT,
  latitude REAL,
  longitude REAL,
  cover_image TEXT,
  gallery TEXT NOT NULL DEFAULT '[]',
  opening_hours TEXT,
  website_url TEXT,
  instagram_url TEXT,
  featured INTEGER NOT NULL DEFAULT 0,
  editors_pick INTEGER NOT NULL DEFAULT 0,
  verified INTEGER NOT NULL DEFAULT 0,
  created_at INTEGER NOT NULL
);
--> statement-breakpoint
CREATE TABLE submissions (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  place_name TEXT NOT NULL,
  category TEXT NOT NULL,
  neighborhood TEXT NOT NULL,
  address TEXT,
  description TEXT NOT NULL,
  why_special TEXT,
  submitter_name TEXT,
  submitter_email TEXT,
  status TEXT NOT NULL DEFAULT 'pending',
  created_at INTEGER NOT NULL
);
