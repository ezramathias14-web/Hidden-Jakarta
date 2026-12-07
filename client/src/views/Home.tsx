import { useQuery } from "@tanstack/react-query";
import { ArrowRight, ArrowUpRight } from "lucide-react";
import { api } from "../api";
import { JAKARTA_HERO, placeImage } from "../images";
import {
Kicker,
MetaLine,
PlaceCard,
type Navigate,
type Place,
} from "../components";

export function Home({ navigate }: { navigate: Navigate }) {
  const placesQ = useQuery({
    queryKey: ["places", { sort: "editors" }],
    queryFn: () => api.listPlaces({ sort: "editors", limit: 60 }),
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
  const featured = places.filter((p) => p.featured);
  const picks = places.filter((p) => p.editorsPick);
  const lead = featured[0];
  const restFeatured = featured.slice(1);
  const bySlug = new Map(places.map((p) => [p.slug, p]));
  const hoods = hoodsQ.data?.neighborhoods ?? [];
  const primaryHoods = hoods.filter((h) => h.primary);
  const otherHoods = hoods.filter((h) => !h.primary && h.placeCount > 0);

  return (
    <main>
      {/* Hero */}
      <section className="mx-auto px-4 sm:px-6" style={{ maxWidth: 1200, paddingTop: 48 }}>
        <Kicker>An independent city guide · Jakarta, Indonesia</Kicker>
        <h1
          className="font-display"
          style={{ fontSize: "clamp(44px, 9vw, 96px)", lineHeight: 1.02, marginTop: 18, maxWidth: 900 }}
        >
          Jakarta has more stories to tell.
        </h1>
        <div className="flex flex-wrap items-end justify-between" style={{ gap: 24, marginTop: 22 }}>
          <p style={{ fontSize: 18, lineHeight: 1.55, color: "var(--dim)", maxWidth: 480 }}>
            A curated guide to the places, people, and spaces worth
            discovering — beyond the obvious.
          </p>
          <button
            type="button"
            onClick={() => navigate({ view: "discover" })}
            className="label-caps"
            style={{
              display: "inline-flex",
              alignItems: "center",
              gap: 10,
              background: "var(--text)",
              color: "var(--bg)",
              border: "none",
              padding: "14px 22px",
              cursor: "pointer",
              minHeight: 48,
            }}
          >
            Explore the city <ArrowRight size={15} />
          </button>
        </div>
        <figure style={{ marginTop: 36 }}>
          <img
            src={JAKARTA_HERO}
            alt="Aerial view of Fatahillah Square and the colonial rooftops of Kota Tua, Jakarta's old town"
            style={{ width: "100%", height: "min(62vh, 560px)", objectFit: "cover", display: "block" }}
          />
          <figcaption style={{ color: "var(--dim)", fontSize: 12, marginTop: 10 }}>
            Fatahillah Square, Kota Tua — where the city's story begins.
          </figcaption>
        </figure>
      </section>

      {/* Featured discoveries */}
      <section className="mx-auto px-4 sm:px-6" style={{ maxWidth: 1200, paddingTop: 72 }}>
        <div className="flex items-end justify-between" style={{ borderTop: "2px solid var(--text)", paddingTop: 18 }}>
          <div>
            <Kicker>Featured discoveries</Kicker>
            <h2 className="font-display" style={{ fontSize: "clamp(30px, 5vw, 44px)", marginTop: 8 }}>
              Start here
            </h2>
          </div>
          <button
            type="button"
            onClick={() => navigate({ view: "discover" })}
            className="label-caps hidden sm:inline-flex"
            style={{ alignItems: "center", gap: 6, background: "none", border: "none", color: "var(--accent)", cursor: "pointer", padding: "8px 0" }}
          >
            All places <ArrowUpRight size={14} />
          </button>
        </div>

        {placesQ.isPending ? (
          <p style={{ color: "var(--dim)", padding: "32px 0" }}>Loading the guide…</p>
        ) : placesQ.isError ? (
          <p style={{ color: "var(--accent)", padding: "32px 0" }}>
            The guide could not be loaded. Please try again in a moment.
          </p>
        ) : lead ? (
          <>
            <FeaturedLead place={lead} navigate={navigate} />
            <div className="grid gap-x-8 gap-y-12 sm:grid-cols-2 lg:grid-cols-4" style={{ marginTop: 48 }}>
              {restFeatured.map((p) => (
                <PlaceCard key={p.id} place={p} navigate={navigate} />
              ))}
            </div>
          </>
        ) : null}
      </section>

      {/* Categories */}
      <section className="mx-auto px-4 sm:px-6" style={{ maxWidth: 1200, paddingTop: 80 }}>
        <Kicker>Explore by category</Kicker>
        <h2 className="font-display" style={{ fontSize: "clamp(30px, 5vw, 44px)", marginTop: 8 }}>
          What are you in the mood for?
        </h2>
        <div style={{ marginTop: 28, borderBottom: "1px solid var(--border)" }}>
          {(catsQ.data?.categories ?? []).map((c, i) => (
            <button
              key={c.id}
              type="button"
              onClick={() => navigate({ view: "discover", category: c.name })}
              className="w-full text-left"
              style={{
                display: "flex",
                alignItems: "baseline",
                gap: 18,
                padding: "18px 0",
                background: "none",
                border: "none",
                borderTop: "1px solid var(--border)",
                cursor: "pointer",
              }}
            >
              <span style={{ color: "var(--accent)", fontSize: 13, fontWeight: 600, width: 28 }}>
                {String(i + 1).padStart(2, "0")}
              </span>
              <span className="font-display" style={{ fontSize: "clamp(24px, 4vw, 34px)", flex: 1, lineHeight: 1.1 }}>
                {c.name}
              </span>
              <span className="hidden md:block" style={{ color: "var(--dim)", fontSize: 14, maxWidth: 320, textAlign: "right" }}>
                {c.tagline}
              </span>
              <ArrowUpRight size={18} style={{ color: "var(--dim)", flexShrink: 0 }} />
            </button>
          ))}
        </div>
      </section>

      {/* Neighborhoods */}
      <section className="mx-auto px-4 sm:px-6" style={{ maxWidth: 1200, paddingTop: 80 }}>
        <Kicker>Neighborhood discoveries</Kicker>
        <h2 className="font-display" style={{ fontSize: "clamp(30px, 5vw, 44px)", marginTop: 8 }}>
          The city, district by district
        </h2>
        <div className="grid gap-x-8 gap-y-10 sm:grid-cols-2 lg:grid-cols-3" style={{ marginTop: 32 }}>
          {primaryHoods.map((h) => {
            const heroPlace = h.heroPlaceSlug ? bySlug.get(h.heroPlaceSlug) : undefined;
            const img = heroPlace ? placeImage(heroPlace.coverImage) : null;
            return (
              <article key={h.id} className="fade-in">
                <button
                  type="button"
                  onClick={() => navigate({ view: "neighborhood", slug: h.slug })}
                  className="w-full text-left"
                  style={{ display: "block", background: "none", border: "none", padding: 0, cursor: "pointer" }}
                >
                  {img ? (
                    <span style={{ display: "block", overflow: "hidden", aspectRatio: "3 / 2", background: "var(--space-surface-alt)" }}>
                      <img src={img} alt={`Photograph from ${h.name}`} loading="lazy" style={{ width: "100%", height: "100%", objectFit: "cover", display: "block" }} />
                    </span>
                  ) : null}
                  <span className="flex items-baseline justify-between" style={{ marginTop: 12 }}>
                    <span className="font-display" style={{ fontSize: 26 }}>{h.name}</span>
                    <span className="label-caps" style={{ color: "var(--dim)" }}>
                      {h.placeCount} {h.placeCount === 1 ? "place" : "places"}
                    </span>
                  </span>
                  <span className="block" style={{ color: "var(--dim)", fontSize: 14, marginTop: 4 }}>
                    {h.intro.split("—")[0]?.split(".")[0]}.
                  </span>
                </button>
              </article>
            );
          })}
        </div>
        {otherHoods.length > 0 ? (
          <p style={{ marginTop: 28, color: "var(--dim)", fontSize: 14 }}>
            Also in the guide:{" "}
            {otherHoods.map((h, i) => (
              <span key={h.id}>
                {i > 0 ? " · " : ""}
                <button
                  type="button"
                  onClick={() => navigate({ view: "neighborhood", slug: h.slug })}
                  style={{ background: "none", border: "none", padding: 0, color: "var(--accent)", cursor: "pointer", fontSize: 14, minHeight: 0 }}
                >
                  {h.name}
                </button>
              </span>
            ))}
          </p>
        ) : null}
      </section>

      {/* Editor's picks — dark section */}
      <section style={{ background: "var(--dark)", color: "#eceade", marginTop: 88 }}>
        <div className="mx-auto px-4 sm:px-6" style={{ maxWidth: 1200, paddingTop: 64, paddingBottom: 64 }}>
          <Kicker light>Editor's picks</Kicker>
          <h2 className="font-display" style={{ fontSize: "clamp(30px, 5vw, 44px)", marginTop: 8, maxWidth: 620 }}>
            Places we keep returning to
          </h2>
          <div className="grid gap-x-10 gap-y-12 md:grid-cols-2" style={{ marginTop: 40 }}>
            {picks.map((p) => {
              const img = placeImage(p.coverImage);
              return (
                <article key={p.id} className="fade-in">
                  <button
                    type="button"
                    onClick={() => navigate({ view: "place", slug: p.slug })}
                    className="w-full text-left"
                    style={{ display: "block", background: "none", border: "none", padding: 0, cursor: "pointer", color: "inherit" }}
                  >
                    {img ? (
                      <span style={{ display: "block", overflow: "hidden", aspectRatio: "16 / 10" }}>
                        <img src={img} alt={`Photograph of ${p.name}`} loading="lazy" style={{ width: "100%", height: "100%", objectFit: "cover", display: "block" }} />
                      </span>
                    ) : null}
                    <span style={{ display: "block", marginTop: 16 }}>
                      <MetaLine place={p} light />
                      <span className="font-display block" style={{ fontSize: 28, marginTop: 6 }}>{p.name}</span>
                      <span className="block" style={{ color: "#b9b6aa", fontSize: 15, lineHeight: 1.6, marginTop: 8 }}>
                        {p.whyWeLoveIt}
                      </span>
                    </span>
                  </button>
                </article>
              );
            })}
          </div>
        </div>
      </section>

      {/* Closing note */}
      <section className="mx-auto px-4 sm:px-6 text-center" style={{ maxWidth: 760, paddingTop: 80, paddingBottom: 88 }}>
        <Kicker>The guide grows slowly</Kicker>
        <p className="font-display" style={{ fontSize: "clamp(26px, 4.5vw, 38px)", lineHeight: 1.25, marginTop: 16 }}>
          Every place here was chosen, visited in spirit, and verified —
          and the list stays short on purpose.
        </p>
        <button
          type="button"
          onClick={() => navigate({ view: "submit" })}
          className="label-caps"
          style={{ background: "none", border: "none", borderBottom: "1.5px solid var(--accent)", color: "var(--text)", cursor: "pointer", padding: "6px 0", marginTop: 24 }}
        >
          Suggest a place we missed
        </button>
      </section>
    </main>
  );
}

function FeaturedLead({ place, navigate }: { place: Place; navigate: Navigate }) {
  const img = placeImage(place.coverImage);
  return (
    <article className="fade-in" style={{ marginTop: 36 }}>
      <button
        type="button"
        onClick={() => navigate({ view: "place", slug: place.slug })}
        className="w-full text-left"
        style={{ display: "block", background: "none", border: "none", padding: 0, cursor: "pointer" }}
      >
        <span className="grid gap-8 lg:grid-cols-12" style={{ alignItems: "end" }}>
          <span className="lg:col-span-8" style={{ display: "block", overflow: "hidden" }}>
            {img ? (
              <img
                src={img}
                alt={`Photograph of ${place.name}`}
                style={{ width: "100%", height: "min(56vh, 520px)", objectFit: "cover", display: "block" }}
              />
            ) : null}
          </span>
          <span className="lg:col-span-4" style={{ display: "block" }}>
            <MetaLine place={place} />
            <span className="font-display block" style={{ fontSize: "clamp(30px, 4vw, 42px)", lineHeight: 1.08, marginTop: 10 }}>
              {place.name}
            </span>
            <span className="block" style={{ color: "var(--dim)", fontSize: 16, lineHeight: 1.6, marginTop: 12 }}>
              {place.editorialDescription.split(". ").slice(0, 2).join(". ")}.
            </span>
            <span className="label-caps" style={{ color: "var(--accent)", display: "inline-flex", alignItems: "center", gap: 6, marginTop: 16 }}>
              Read the story <ArrowRight size={13} />
            </span>
          </span>
        </span>
      </button>
    </article>
  );
}
