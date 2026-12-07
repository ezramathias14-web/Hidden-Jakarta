import { useMemo, useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { LayoutGrid, List, Map as MapIcon, Search, X } from "lucide-react";
import { MapViewer } from "@hatch/space-sdk/map";
import { actionFields } from "@hatch/space-sdk/fields" with { type: "macro" };
import type { Actions } from "../../../server/src/actions";
import { api } from "../api";
import { JAKARTA_MAP } from "../images";
import {
Kicker,
PlaceCard,
type Navigate,
type Place,
} from "../components";

type ViewMode = "grid" | "list" | "map";

const FIELDS = actionFields<typeof Actions>();

export function Discover({
  navigate,
  initialCategory,
  initialNeighborhood,
  initialQuery,
}: {
  navigate: Navigate;
  initialCategory?: string;
  initialNeighborhood?: string;
  initialQuery?: string;
}) {
  const [query, setQuery] = useState(initialQuery ?? "");
  const [category, setCategory] = useState<string | null>(initialCategory ?? null);
  const [neighborhood, setNeighborhood] = useState<string | null>(initialNeighborhood ?? null);
  const [sort, setSort] = useState<"editors" | "newest">("editors");
  const [mode, setMode] = useState<ViewMode>("grid");
  const [mapAvailable, setMapAvailable] = useState(true);
  const [selected, setSelected] = useState<number | null>(null);

  const placesQ = useQuery({
    queryKey: ["places", { query, category, neighborhood, sort }],
    queryFn: () =>
      api.listPlaces({
        query: query.trim() || undefined,
        category: category ?? undefined,
        neighborhood: neighborhood ?? undefined,
        sort,
        limit: 60,
      }),
  });
  const catsQ = useQuery({
    queryKey: ["categories"],
    queryFn: () => api.listCategories({}),
  });
  const hoodsQ = useQuery({
    queryKey: ["neighborhoods"],
    queryFn: () => api.listNeighborhoods({}),
  });

  const places = placesQ.data?.places ?? [];
  const mapPlaces = useMemo(
    () =>
      places
        .filter((p) => p.latitude != null && p.longitude != null)
        .map((p) => ({ label: p.name, lat: p.latitude as number, lng: p.longitude as number })),
    [places],
  );
  const selectedPlace: Place | undefined =
    selected != null
      ? places.filter((p) => p.latitude != null && p.longitude != null)[selected]
      : undefined;

  const hasFilters = Boolean(query || category || neighborhood);
  const clearAll = () => {
    setQuery("");
    setCategory(null);
    setNeighborhood(null);
  };

  return (
    <main className="mx-auto px-4 sm:px-6" style={{ maxWidth: 1200, paddingTop: 40, paddingBottom: 80 }}>
      <Kicker>Discover</Kicker>
      <h1 className="font-display" style={{ fontSize: "clamp(38px, 7vw, 64px)", lineHeight: 1.05, marginTop: 10 }}>
        Every place in the guide
      </h1>
      <p style={{ color: "var(--dim)", fontSize: 16, marginTop: 12, maxWidth: 560 }}>
        A short list, kept short on purpose. Search it, filter it, or wander
        the map.
      </p>

      {/* Controls */}
      <div style={{ marginTop: 32, borderTop: "1px solid var(--border)", paddingTop: 20 }}>
        <div className="flex flex-wrap" style={{ gap: 12, alignItems: "center" }}>
          <label
            className="flex items-center"
            style={{ gap: 8, border: "1px solid var(--border)", background: "var(--surface)", padding: "0 12px", flex: "1 1 240px", minHeight: 44 }}
          >
            <Search size={16} style={{ color: "var(--dim)", flexShrink: 0 }} />
            <span className="sr-only">Search places by name</span>
            <input
              type="search"
              {...FIELDS.listPlaces.query}
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search places, neighborhoods…"
              aria-label="Search places by name"
              style={{ border: "none", background: "none", outline: "none", width: "100%", fontSize: 15, minHeight: 44 }}
            />
            {query ? (
              <button type="button" aria-label="Clear search" onClick={() => setQuery("")} style={{ background: "none", border: "none", cursor: "pointer", padding: 4, minHeight: 0 }}>
                <X size={15} />
              </button>
            ) : null}
          </label>
          <label className="flex items-center" style={{ gap: 8 }}>
            <span className="label-caps" style={{ color: "var(--dim)" }}>Area</span>
            <select
              aria-label="Filter by neighborhood"
              {...FIELDS.listPlaces.neighborhood}
              value={neighborhood ?? ""}
              onChange={(e) => setNeighborhood(e.target.value || null)}
              style={{ border: "1px solid var(--border)", background: "var(--surface)", padding: "0 10px", minHeight: 44, fontSize: 14 }}
            >
              <option value="">All neighborhoods</option>
              {(hoodsQ.data?.neighborhoods ?? [])
                .filter((h) => h.placeCount > 0)
                .map((h) => (
                  <option key={h.id} value={h.name}>{h.name}</option>
                ))}
            </select>
          </label>
          <label className="flex items-center" style={{ gap: 8 }}>
            <span className="label-caps" style={{ color: "var(--dim)" }}>Sort</span>
            <select
              aria-label="Sort places"
              value={sort}
              onChange={(e) => setSort(e.target.value as "editors" | "newest")}
              style={{ border: "1px solid var(--border)", background: "var(--surface)", padding: "0 10px", minHeight: 44, fontSize: 14 }}
            >
              <option value="editors">Editor's picks first</option>
              <option value="newest">Newest first</option>
            </select>
          </label>
          <div className="flex" role="group" aria-label="Change layout" style={{ border: "1px solid var(--border)" }}>
            <ViewButton active={mode === "grid"} onClick={() => setMode("grid")} label="Grid view" icon={<LayoutGrid size={16} />} />
            <ViewButton active={mode === "list"} onClick={() => setMode("list")} label="List view" icon={<List size={16} />} />
            <ViewButton active={mode === "map"} onClick={() => setMode("map")} label="Map view" icon={<MapIcon size={16} />} />
          </div>
        </div>

        <div className="flex flex-wrap" style={{ gap: 8, marginTop: 16 }} role="group" aria-label="Filter by category">
          <Chip active={category === null} onClick={() => setCategory(null)} label="All categories" />
          {(catsQ.data?.categories ?? []).map((c) => (
            <Chip key={c.id} active={category === c.name} onClick={() => setCategory(category === c.name ? null : c.name)} label={c.name} />
          ))}
        </div>
      </div>

      <p style={{ color: "var(--dim)", fontSize: 13, marginTop: 24 }} aria-live="polite">
        {placesQ.isPending
          ? "Searching the guide…"
          : `${places.length} ${places.length === 1 ? "place" : "places"}${category ? ` in ${category}` : ""}${neighborhood ? ` around ${neighborhood}` : ""}`}
        {hasFilters ? (
          <>
            {" · "}
            <button type="button" onClick={clearAll} style={{ background: "none", border: "none", padding: 0, color: "var(--accent)", cursor: "pointer", fontSize: 13, minHeight: 0 }}>
              Clear filters
            </button>
          </>
        ) : null}
      </p>

      {placesQ.isError ? (
        <p style={{ color: "var(--accent)", marginTop: 24 }}>
          The guide could not be loaded. Please try again in a moment.
        </p>
      ) : null}

      {!placesQ.isPending && places.length === 0 && !placesQ.isError ? (
        <div style={{ border: "1px solid var(--border)", padding: "40px 24px", marginTop: 16, textAlign: "center" }}>
          <p className="font-display" style={{ fontSize: 26 }}>Nothing in the guide matches — yet.</p>
          <p style={{ color: "var(--dim)", marginTop: 8 }}>
            Try a different search, or{" "}
            <button type="button" onClick={() => navigate({ view: "submit" })} style={{ background: "none", border: "none", padding: 0, color: "var(--accent)", cursor: "pointer", fontSize: 15, minHeight: 0 }}>
              suggest the place
            </button>{" "}
            if it deserves a spot.
          </p>
        </div>
      ) : null}

      {mode === "grid" && places.length > 0 ? (
        <div className="grid gap-x-8 gap-y-12 sm:grid-cols-2 lg:grid-cols-3" style={{ marginTop: 24 }}>
          {places.map((p) => (
            <PlaceCard key={p.id} place={p} navigate={navigate} />
          ))}
        </div>
      ) : null}

      {mode === "list" && places.length > 0 ? (
        <div style={{ marginTop: 8 }}>
          {places.map((p) => (
            <PlaceCard key={p.id} place={p} navigate={navigate} variant="list" />
          ))}
        </div>
      ) : null}

      {mode === "map" && places.length > 0 ? (
        <div style={{ marginTop: 16 }}>
          {mapAvailable ? (
            <MapViewer
              places={mapPlaces}
              baseStyle="light"
              selectedIndex={selected}
              onSelectPlace={(i) => setSelected(i)}
              onUnavailable={() => setMapAvailable(false)}
              marker={(_place, index, isSelected) =>
                `<div class="pin${isSelected ? " pin--on" : ""}">${index + 1}</div>`
              }
              style={{ width: "100%", height: 440, border: "1px solid var(--border)" }}
            />
          ) : (
            <figure>
              <img
                src={JAKARTA_MAP}
                alt="Static map of Jakarta showing the locations of all places in the guide"
                width={1200}
                height={880}
                style={{ width: "100%", height: "auto", display: "block", border: "1px solid var(--border)" }}
              />
              <figcaption style={{ fontSize: 12, marginTop: 8 }}>
                <a href="https://www.facebook.com/maps/attribution_terms" target="_blank" rel="noopener" style={{ color: "var(--dim)" }}>
                  © OpenStreetMap contributors, Map Data Legal Notices
                </a>
              </figcaption>
            </figure>
          )}
          {selectedPlace ? (
            <div className="fade-in" style={{ border: "1px solid var(--border)", borderTop: "3px solid var(--accent)", marginTop: 14 }}>
              <PlaceCard place={selectedPlace} navigate={navigate} variant="list" />
            </div>
          ) : (
            <p style={{ color: "var(--dim)", fontSize: 13, marginTop: 12 }}>
              Tap a numbered pin to see the place.
            </p>
          )}
          <ol style={{ marginTop: 16, borderTop: "1px solid var(--border)" }}>
            {places
              .filter((p) => p.latitude != null)
              .map((p, i) => (
                <li key={p.id}>
                  <button
                    type="button"
                    onClick={() => setSelected(i)}
                    aria-label={`Show ${p.name} on the map`}
                    className={selected === i ? "map-selected" : undefined}
                    style={{ display: "flex", gap: 12, width: "100%", textAlign: "left", background: "none", border: "none", borderBottom: "1px solid var(--border)", padding: "10px 8px", cursor: "pointer", alignItems: "baseline" }}
                  >
                    <span style={{ color: "var(--accent)", fontWeight: 600, fontSize: 13, width: 22 }}>{i + 1}</span>
                    <span className="font-display" style={{ fontSize: 18 }}>{p.name}</span>
                    <span style={{ color: "var(--dim)", fontSize: 13 }}>{p.neighborhood}</span>
                  </button>
                </li>
              ))}
          </ol>
        </div>
      ) : null}
    </main>
  );
}

function ViewButton({
  active,
  onClick,
  label,
  icon,
}: {
  active: boolean;
  onClick: () => void;
  label: string;
  icon: React.ReactNode;
}) {
  return (
    <button
      type="button"
      aria-label={label}
      aria-pressed={active}
      onClick={onClick}
      style={{
        background: active ? "var(--text)" : "var(--surface)",
        color: active ? "var(--bg)" : "var(--text)",
        border: "none",
        padding: "0 13px",
        minHeight: 44,
        cursor: "pointer",
        display: "inline-flex",
        alignItems: "center",
      }}
    >
      {icon}
    </button>
  );
}

function Chip({
  active,
  onClick,
  label,
}: {
  active: boolean;
  onClick: () => void;
  label: string;
}) {
  return (
    <button
      type="button"
      aria-pressed={active}
      onClick={onClick}
      style={{
        border: "1px solid",
        borderColor: active ? "var(--text)" : "var(--border)",
        background: active ? "var(--text)" : "transparent",
        color: active ? "var(--bg)" : "var(--text)",
        padding: "8px 14px",
        fontSize: 13,
        fontWeight: 500,
        cursor: "pointer",
        minHeight: 38,
      }}
    >
      {label}
    </button>
  );
}
