import {
createContext,
useCallback,
useContext,
useEffect,
useMemo,
useState,
type ReactNode,
} from "react";
import { Bookmark, Menu, X } from "lucide-react";
import { api, type ApiResponse } from "./api";
import { placeImage } from "./images";

export type Place = ApiResponse<typeof api, "listPlaces">["places"][number];
export type NeighborhoodInfo = ApiResponse<
  typeof api,
  "listNeighborhoods"
>["neighborhoods"][number];
export type CategoryInfo = ApiResponse<
  typeof api,
  "listCategories"
>["categories"][number];

export type Route =
  | { view: "home" }
  | { view: "discover"; category?: string; neighborhood?: string; query?: string }
  | { view: "place"; slug: string }
  | { view: "neighborhood"; slug: string }
  | { view: "about" }
  | { view: "submit" }
  | { view: "saved" };

export type Navigate = (route: Route) => void;

/* ---------------------------------- bookmarks --------------------------------- */

const BOOKMARK_KEY = "hidden-jakarta-bookmarks";

function readBookmarks(): string[] {
  try {
    const raw = localStorage.getItem(BOOKMARK_KEY);
    if (!raw) return [];
    const parsed: unknown = JSON.parse(raw);
    return Array.isArray(parsed)
      ? parsed.filter((x): x is string => typeof x === "string")
      : [];
  } catch {
    return [];
  }
}

interface BookmarkCtx {
  bookmarks: string[];
  toggle: (slug: string) => void;
  has: (slug: string) => boolean;
}

const Ctx = createContext<BookmarkCtx>({
  bookmarks: [],
  toggle: () => {},
  has: () => false,
});

export function BookmarkProvider({ children }: { children: ReactNode }) {
  const [bookmarks, setBookmarks] = useState<string[]>(readBookmarks);
  useEffect(() => {
    try {
      localStorage.setItem(BOOKMARK_KEY, JSON.stringify(bookmarks));
    } catch {
      /* storage unavailable */
    }
  }, [bookmarks]);
  const toggle = useCallback((slug: string) => {
    setBookmarks((prev) =>
      prev.includes(slug) ? prev.filter((s) => s !== slug) : [...prev, slug],
    );
  }, []);
  const has = useCallback(
    (slug: string) => bookmarks.includes(slug),
    [bookmarks],
  );
  const value = useMemo(() => ({ bookmarks, toggle, has }), [bookmarks, toggle, has]);
  return <Ctx.Provider value={value}>{children}</Ctx.Provider>;
}

export function useBookmarks(): BookmarkCtx {
  return useContext(Ctx);
}

/* ---------------------------------- pieces ---------------------------------- */

export function Kicker({ children, light }: { children: ReactNode; light?: boolean }) {
  return (
    <p
      className="label-caps"
      style={{ color: light ? "#c9c6bb" : "var(--accent)" }}
    >
      {children}
    </p>
  );
}

export function MetaLine({ place, light }: { place: Place; light?: boolean }) {
  return (
    <p
      className="label-caps"
      style={{ color: light ? "#c9c6bb" : "var(--dim)" }}
    >
      {place.category} · {place.neighborhood}
    </p>
  );
}

export function BookmarkButton({
  slug,
  name,
  className,
}: {
  slug: string;
  name: string;
  className?: string;
}) {
  const { has, toggle } = useBookmarks();
  const saved = has(slug);
  return (
    <button
      type="button"
      aria-label={saved ? `Remove ${name} from saved places` : `Save ${name} for later`}
      aria-pressed={saved}
      onClick={(e) => {
        e.preventDefault();
        e.stopPropagation();
        toggle(slug);
      }}
      className={className}
      style={{
        display: "inline-flex",
        alignItems: "center",
        justifyContent: "center",
        width: 36,
        height: 36,
        background: "var(--bg)",
        border: "1px solid var(--border)",
        color: saved ? "var(--accent)" : "var(--text)",
        cursor: "pointer",
      }}
    >
      <Bookmark size={16} fill={saved ? "var(--accent)" : "none"} />
    </button>
  );
}

export function PlaceCard({
  place,
  navigate,
  variant = "grid",
}: {
  place: Place;
  navigate: Navigate;
  variant?: "grid" | "list";
}) {
  const img = placeImage(place.coverImage);
  if (variant === "list") {
    return (
      <article className="fade-in" style={{ borderTop: "1px solid var(--border)" }}>
        <button
          type="button"
          onClick={() => navigate({ view: "place", slug: place.slug })}
          className="w-full text-left"
          style={{ display: "flex", gap: 16, padding: "16px 0", alignItems: "stretch", cursor: "pointer", background: "none", border: "none" }}
        >
          {img ? (
            <img
              src={img}
              alt={`Photograph of ${place.name}`}
              loading="lazy"
              style={{ width: 112, minHeight: 96, objectFit: "cover", flexShrink: 0 }}
            />
          ) : null}
          <span style={{ flex: 1, minWidth: 0 }}>
            <MetaLine place={place} />
            <span className="font-display block" style={{ fontSize: 22, lineHeight: 1.15, marginTop: 4 }}>
              {place.name}
            </span>
            <span className="block" style={{ color: "var(--dim)", fontSize: 14, marginTop: 4 }}>
              {place.description}
            </span>
          </span>
        </button>
      </article>
    );
  }
  return (
    <article className="fade-in" style={{ position: "relative" }}>
      <button
        type="button"
        onClick={() => navigate({ view: "place", slug: place.slug })}
        className="w-full text-left"
        style={{ display: "block", cursor: "pointer", background: "none", border: "none", padding: 0 }}
      >
        {img ? (
          <span style={{ display: "block", overflow: "hidden", aspectRatio: "4 / 3", background: "var(--space-surface-alt)" }}>
            <img
              src={img}
              alt={`Photograph of ${place.name}`}
              loading="lazy"
              style={{ width: "100%", height: "100%", objectFit: "cover", display: "block" }}
            />
          </span>
        ) : null}
        <span style={{ display: "block", paddingTop: 14 }}>
          <MetaLine place={place} />
          <span className="font-display block" style={{ fontSize: 24, lineHeight: 1.15, marginTop: 5 }}>
            {place.name}
          </span>
          <span className="block" style={{ color: "var(--dim)", fontSize: 14, marginTop: 5 }}>
            {place.description}
          </span>
        </span>
      </button>
      <span style={{ position: "absolute", top: 10, right: 10 }}>
        <BookmarkButton slug={place.slug} name={place.name} />
      </span>
    </article>
  );
}

/* ---------------------------------- chrome ---------------------------------- */

const NAV_ITEMS: { label: string; route: Route }[] = [
  { label: "Discover", route: { view: "discover" } },
  { label: "About", route: { view: "about" } },
  { label: "Saved", route: { view: "saved" } },
  { label: "Submit a Place", route: { view: "submit" } },
];

export function Header({
  navigate,
  current,
}: {
  navigate: Navigate;
  current: Route["view"];
}) {
  const [open, setOpen] = useState(false);
  const { bookmarks } = useBookmarks();
  const go = (r: Route) => {
    setOpen(false);
    navigate(r);
  };
  return (
    <header
      className="pt-safe"
      style={{
        position: "sticky",
        top: 0,
        zIndex: 40,
        background: "var(--bg)",
        borderBottom: "1px solid var(--border)",
      }}
    >
      <div
        className="mx-auto flex items-center justify-between px-4 sm:px-6"
        style={{ maxWidth: 1200, minHeight: 60 }}
      >
        <button
          type="button"
          onClick={() => go({ view: "home" })}
          aria-label="Hidden Jakarta — home"
          style={{ background: "none", border: "none", cursor: "pointer", padding: "6px 0", textAlign: "left" }}
        >
          <span className="font-display" style={{ fontSize: 24, lineHeight: 1 }}>
            Hidden Jakarta
          </span>
          <span className="label-caps hidden sm:block" style={{ color: "var(--dim)", marginTop: 2 }}>
            Discover the city beyond the obvious
          </span>
        </button>
        <nav aria-label="Primary" className="hidden md:flex" style={{ gap: 28, alignItems: "center" }}>
          {NAV_ITEMS.map((item) => (
            <button
              key={item.label}
              type="button"
              onClick={() => go(item.route)}
              className="label-caps"
              style={{
                background: "none",
                border: "none",
                cursor: "pointer",
                color: current === item.route.view ? "var(--accent)" : "var(--text)",
                padding: "8px 0",
              }}
            >
              {item.label}
              {item.route.view === "saved" && bookmarks.length > 0 ? ` (${bookmarks.length})` : ""}
            </button>
          ))}
        </nav>
        <button
          type="button"
          className="md:hidden"
          aria-label={open ? "Close menu" : "Open menu"}
          aria-expanded={open}
          onClick={() => setOpen((v) => !v)}
          style={{ background: "none", border: "none", cursor: "pointer", padding: 8 }}
        >
          {open ? <X size={22} /> : <Menu size={22} />}
        </button>
      </div>
      {open ? (
        <nav aria-label="Primary" className="md:hidden" style={{ borderTop: "1px solid var(--border)", padding: "8px 16px 16px" }}>
          {NAV_ITEMS.map((item) => (
            <button
              key={item.label}
              type="button"
              onClick={() => go(item.route)}
              className="font-display block w-full text-left"
              style={{ background: "none", border: "none", cursor: "pointer", fontSize: 22, padding: "10px 0", borderBottom: "1px solid var(--border)" }}
            >
              {item.label}
              {item.route.view === "saved" && bookmarks.length > 0 ? ` (${bookmarks.length})` : ""}
            </button>
          ))}
        </nav>
      ) : null}
    </header>
  );
}

export function Footer({ navigate }: { navigate: Navigate }) {
  return (
    <footer style={{ background: "var(--dark)", color: "#e8e6dd", marginTop: 0 }}>
      <div className="mx-auto px-4 sm:px-6" style={{ maxWidth: 1200, paddingTop: 56, paddingBottom: 40 }}>
        <p className="font-display" style={{ fontSize: 34, lineHeight: 1.15, maxWidth: 560 }}>
          Jakarta has more stories to tell.
        </p>
        <div className="grid gap-10 sm:grid-cols-3" style={{ marginTop: 40 }}>
          <div>
            <Kicker light>About</Kicker>
            <p style={{ color: "#b9b6aa", fontSize: 14, marginTop: 12, maxWidth: 300 }}>
              An independent city guide to the places, people, and spaces worth
              discovering in Jakarta — curated slowly, verified carefully.
            </p>
            <button
              type="button"
              onClick={() => navigate({ view: "about" })}
              className="label-caps"
              style={{ background: "none", border: "none", borderBottom: "1px solid var(--accent)", color: "#e8e6dd", cursor: "pointer", padding: "4px 0", marginTop: 14 }}
            >
              About Hidden Jakarta
            </button>
          </div>
          <div>
            <Kicker light>Contribute</Kicker>
            <p style={{ color: "#b9b6aa", fontSize: 14, marginTop: 12, maxWidth: 300 }}>
              Know a place that belongs in these pages? Tell the editors —
              every suggestion is read and verified before it is published.
            </p>
            <button
              type="button"
              onClick={() => navigate({ view: "submit" })}
              className="label-caps"
              style={{ background: "none", border: "none", borderBottom: "1px solid var(--accent)", color: "#e8e6dd", cursor: "pointer", padding: "4px 0", marginTop: 14 }}
            >
              Submit a Place
            </button>
          </div>
          <div>
            <Kicker light>Contact</Kicker>
            <p style={{ color: "#b9b6aa", fontSize: 14, marginTop: 12, maxWidth: 300 }}>
              Spotted an outdated detail — a moved café, new hours? The
              fastest way to reach the editors is the submission form; mark it
              as a correction.
            </p>
            <button
              type="button"
              onClick={() => navigate({ view: "submit" })}
              className="label-caps"
              style={{ background: "none", border: "none", borderBottom: "1px solid var(--accent)", color: "#e8e6dd", cursor: "pointer", padding: "4px 0", marginTop: 14 }}
            >
              Send a correction
            </button>
          </div>
        </div>
        <div
          className="flex flex-wrap items-center justify-between"
          style={{ borderTop: "1px solid #3a3b35", marginTop: 44, paddingTop: 20, gap: 12 }}
        >
          <p className="label-caps" style={{ color: "#8f8c81" }}>
            Hidden Jakarta — an independent guide
          </p>
          <p style={{ color: "#8f8c81", fontSize: 12 }}>
            Place details verified against venue records at publication.
          </p>
        </div>
      </div>
    </footer>
  );
}
