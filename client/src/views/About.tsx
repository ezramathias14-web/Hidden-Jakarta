import { useQuery } from "@tanstack/react-query";
import { api } from "../api";
import { Kicker, type Navigate } from "../components";

export function About({ navigate }: { navigate: Navigate }) {
  const placesQ = useQuery({
    queryKey: ["places", { sort: "editors" }],
    queryFn: () => api.listPlaces({ sort: "editors", limit: 60 }),
  });
  const hoodsQ = useQuery({
    queryKey: ["neighborhoods"],
    queryFn: () => api.listNeighborhoods({}),
  });
  const placeCount = placesQ.data?.places.length ?? 0;
  const hoodCount = (hoodsQ.data?.neighborhoods ?? []).filter((h) => h.placeCount > 0).length;

  return (
    <main style={{ paddingBottom: 88 }}>
      <section className="mx-auto px-4 sm:px-6" style={{ maxWidth: 820, paddingTop: 56 }}>
        <Kicker>About Hidden Jakarta</Kicker>
        <h1 className="font-display" style={{ fontSize: "clamp(38px, 7vw, 60px)", lineHeight: 1.08, marginTop: 14 }}>
          Discover the city beyond the obvious.
        </h1>
        <p style={{ fontSize: 20, lineHeight: 1.7, marginTop: 28 }}>
          Jakarta is more than its busy streets and familiar destinations.
          Beyond the obvious, there are independent spaces, hidden corners,
          and stories waiting to be discovered. Hidden Jakarta exists to bring
          these places closer to you.
        </p>
        <p style={{ fontSize: 17, lineHeight: 1.75, color: "var(--dim)", marginTop: 22 }}>
          This is an independent digital city guide — part travel magazine,
          part neighbourhood notebook. We write about hidden coffee shops and
          old kopitiams, independent restaurants, galleries, bookstores,
          vintage corners, quiet parks, and buildings that carry the city's
          memory. Not hundreds of listings: a short, deliberate collection of
          places that deserve more attention, each with a story about why it
          matters.
        </p>
      </section>

      <section className="mx-auto px-4 sm:px-6" style={{ maxWidth: 820, marginTop: 56 }}>
        <div style={{ borderTop: "2px solid var(--text)", paddingTop: 24 }}>
          <Kicker>How a place earns its page</Kicker>
          <div className="grid gap-8 sm:grid-cols-3" style={{ marginTop: 24 }}>
            <div>
              <p className="font-display" style={{ fontSize: 22 }}>It has a story</p>
              <p style={{ color: "var(--dim)", fontSize: 15, lineHeight: 1.65, marginTop: 8 }}>
                A point of view, a history, a craft — something that makes the
                place itself, not just its menu or its shelves.
              </p>
            </div>
            <div>
              <p className="font-display" style={{ fontSize: 22 }}>The facts check out</p>
              <p style={{ color: "var(--dim)", fontSize: 15, lineHeight: 1.65, marginTop: 8 }}>
                Addresses, hours, and links are verified against the venue's
                own records before publication. If we can't verify it, we
                don't print it — and we never publish ratings or reviews we
                invented.
              </p>
            </div>
            <div>
              <p className="font-display" style={{ fontSize: 22 }}>It rewards the trip</p>
              <p style={{ color: "var(--dim)", fontSize: 15, lineHeight: 1.65, marginTop: 8 }}>
                Every entry should make a reader think: I didn't know Jakarta
                had places like this.
              </p>
            </div>
          </div>
        </div>
      </section>

      <section style={{ background: "var(--dark)", color: "#eceade", marginTop: 64 }}>
        <div className="mx-auto px-4 sm:px-6 text-center" style={{ maxWidth: 820, paddingTop: 56, paddingBottom: 56 }}>
          <p className="font-display" style={{ fontSize: "clamp(26px, 4.5vw, 38px)", lineHeight: 1.3 }}>
            {placeCount > 0
              ? `The guide currently holds ${placeCount} places across ${hoodCount} neighborhoods — and grows only when a place earns it.`
              : "The guide grows only when a place earns it."}
          </p>
          <div className="flex flex-wrap justify-center" style={{ gap: 14, marginTop: 30 }}>
            <button
              type="button"
              onClick={() => navigate({ view: "discover" })}
              className="label-caps"
              style={{ background: "#eceade", color: "var(--dark)", border: "none", padding: "14px 22px", cursor: "pointer", minHeight: 48 }}
            >
              Explore the city
            </button>
            <button
              type="button"
              onClick={() => navigate({ view: "submit" })}
              className="label-caps"
              style={{ background: "none", color: "#eceade", border: "1px solid #55564f", padding: "14px 22px", cursor: "pointer", minHeight: 48 }}
            >
              Submit a place
            </button>
          </div>
        </div>
      </section>
    </main>
  );
}
