import { useQuery } from "@tanstack/react-query";
import { api } from "../api";
import { Kicker, PlaceCard, useBookmarks, type Navigate } from "../components";

export function Saved({ navigate }: { navigate: Navigate }) {
  const { bookmarks } = useBookmarks();
  const placesQ = useQuery({
    queryKey: ["places", { sort: "editors" }],
    queryFn: () => api.listPlaces({ sort: "editors", limit: 60 }),
    enabled: bookmarks.length > 0,
  });
  const saved = (placesQ.data?.places ?? []).filter((p) => bookmarks.includes(p.slug));

  return (
    <main className="mx-auto px-4 sm:px-6" style={{ maxWidth: 1200, paddingTop: 40, paddingBottom: 88 }}>
      <Kicker>Your collection</Kicker>
      <h1 className="font-display" style={{ fontSize: "clamp(38px, 7vw, 60px)", lineHeight: 1.05, marginTop: 10 }}>
        Saved places
      </h1>
      <p style={{ color: "var(--dim)", fontSize: 16, marginTop: 12, maxWidth: 520 }}>
        Places you've bookmarked live here, kept on this device so your list
        is always one tap away.
      </p>

      {bookmarks.length === 0 ? (
        <div style={{ border: "1px solid var(--border)", padding: "48px 24px", marginTop: 36, textAlign: "center" }}>
          <p className="font-display" style={{ fontSize: 26 }}>Nothing saved yet.</p>
          <p style={{ color: "var(--dim)", marginTop: 8 }}>
            Tap the bookmark on any place and it will wait for you here.
          </p>
          <button
            type="button"
            onClick={() => navigate({ view: "discover" })}
            className="label-caps"
            style={{ background: "var(--text)", color: "var(--bg)", border: "none", padding: "13px 20px", cursor: "pointer", marginTop: 20, minHeight: 46 }}
          >
            Browse the guide
          </button>
        </div>
      ) : placesQ.isPending ? (
        <p style={{ color: "var(--dim)", marginTop: 32 }}>Loading your places…</p>
      ) : (
        <div className="grid gap-x-8 gap-y-12 sm:grid-cols-2 lg:grid-cols-3" style={{ marginTop: 36 }}>
          {saved.map((p) => (
            <PlaceCard key={p.id} place={p} navigate={navigate} />
          ))}
        </div>
      )}
    </main>
  );
}
