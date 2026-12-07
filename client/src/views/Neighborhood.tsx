import { useQuery } from "@tanstack/react-query";
import { ArrowLeft } from "lucide-react";
import { api } from "../api";
import { placeImage } from "../images";
import { Kicker, PlaceCard, type Navigate } from "../components";

export function NeighborhoodGuide({
  slug,
  navigate,
}: {
  slug: string;
  navigate: Navigate;
}) {
  const q = useQuery({
    queryKey: ["neighborhood", slug],
    queryFn: () => api.getNeighborhood({ slug }),
  });
  const allQ = useQuery({
    queryKey: ["places", { sort: "editors" }],
    queryFn: () => api.listPlaces({ sort: "editors", limit: 60 }),
  });

  if (q.isPending) {
    return (
      <main className="mx-auto px-4 sm:px-6" style={{ maxWidth: 1100, paddingTop: 48 }}>
        <p style={{ color: "var(--dim)" }}>Loading…</p>
      </main>
    );
  }
  const hood = q.data?.neighborhood;
  if (!hood) {
    return (
      <main className="mx-auto px-4 sm:px-6" style={{ maxWidth: 1100, paddingTop: 48, paddingBottom: 80 }}>
        <p className="font-display" style={{ fontSize: 32 }}>We haven't written this neighborhood yet.</p>
        <button
          type="button"
          onClick={() => navigate({ view: "discover" })}
          className="label-caps"
          style={{ display: "inline-flex", alignItems: "center", gap: 7, background: "none", border: "none", color: "var(--accent)", cursor: "pointer", padding: "8px 0", marginTop: 16 }}
        >
          <ArrowLeft size={14} /> Back to Discover
        </button>
      </main>
    );
  }

  const places = q.data?.places ?? [];
  const others = q.data?.others ?? [];
  const heroPlace = hood.heroPlaceSlug
    ? (allQ.data?.places ?? []).find((p) => p.slug === hood.heroPlaceSlug)
    : undefined;
  const heroImg = heroPlace ? placeImage(heroPlace.coverImage) : null;

  return (
    <main style={{ paddingBottom: 80 }}>
      <div className="mx-auto px-4 sm:px-6" style={{ maxWidth: 1100, paddingTop: 40 }}>
        <Kicker>Neighborhood guide</Kicker>
        <h1 className="font-display" style={{ fontSize: "clamp(42px, 9vw, 80px)", lineHeight: 1.02, marginTop: 10 }}>
          {hood.name}
        </h1>
        <p style={{ fontSize: 18, lineHeight: 1.65, color: "var(--dim)", maxWidth: 680, marginTop: 16 }}>
          {hood.intro}
        </p>
      </div>
      {heroImg ? (
        <figure className="mx-auto px-4 sm:px-6" style={{ maxWidth: 1100, marginTop: 32 }}>
          <img
            src={heroImg}
            alt={heroPlace ? `Photograph of ${heroPlace.name} in ${hood.name}` : `Photograph from ${hood.name}`}
            style={{ width: "100%", height: "min(54vh, 480px)", objectFit: "cover", display: "block" }}
          />
          {heroPlace ? (
            <figcaption style={{ color: "var(--dim)", fontSize: 12, marginTop: 10 }}>
              {heroPlace.name}, {hood.name}.
            </figcaption>
          ) : null}
        </figure>
      ) : null}

      <section className="mx-auto px-4 sm:px-6" style={{ maxWidth: 1100, marginTop: 48 }}>
        <h2 className="font-display" style={{ fontSize: 30 }}>
          Places in {hood.name}{" "}
          <span style={{ color: "var(--dim)", fontSize: 18 }}>({places.length})</span>
        </h2>
        {places.length > 0 ? (
          <div className="grid gap-x-8 gap-y-12 sm:grid-cols-2 lg:grid-cols-3" style={{ marginTop: 28 }}>
            {places.map((p) => (
              <PlaceCard key={p.id} place={p} navigate={navigate} />
            ))}
          </div>
        ) : (
          <p style={{ color: "var(--dim)", marginTop: 16 }}>
            The editors are still walking these streets — no verified places
            here yet.
          </p>
        )}
      </section>

      {others.length > 0 ? (
        <section className="mx-auto px-4 sm:px-6" style={{ maxWidth: 1100, marginTop: 64 }}>
          <div style={{ borderTop: "2px solid var(--text)", paddingTop: 22 }}>
            <Kicker>Keep wandering</Kicker>
            <div className="flex flex-wrap" style={{ gap: "10px 26px", marginTop: 16 }}>
              {others.map((o) => (
                <button
                  key={o.id}
                  type="button"
                  onClick={() => navigate({ view: "neighborhood", slug: o.slug })}
                  className="font-display"
                  style={{ background: "none", border: "none", padding: "4px 0", fontSize: 24, cursor: "pointer", color: "var(--text)", minHeight: 0 }}
                >
                  {o.name}
                  <span style={{ color: "var(--dim)", fontSize: 14, marginLeft: 8 }}>{o.placeCount}</span>
                </button>
              ))}
            </div>
          </div>
        </section>
      ) : null}
    </main>
  );
}
