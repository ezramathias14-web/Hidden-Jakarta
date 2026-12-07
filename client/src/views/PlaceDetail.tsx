import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import {
ArrowLeft,
ArrowUpRight,
AtSign,
Check,
Clock,
Globe,
MapPin,
Navigation,
Share2,
} from "lucide-react";
import { MapViewer } from "@hatch/space-sdk/map";
import { api } from "../api";
import { placeImage } from "../images";
import { mapsDirectionsUrl, mapsSearchUrl } from "../map-helpers.mjs";
import {
BookmarkButton,
Kicker,
MetaLine,
PlaceCard,
type Navigate,
type Place,
} from "../components";

export function PlaceDetail({
  slug,
  navigate,
}: {
  slug: string;
  navigate: Navigate;
}) {
  const q = useQuery({
    queryKey: ["place", slug],
    queryFn: () => api.getPlace({ slug }),
  });
  const [shared, setShared] = useState(false);
  const [mapAvailable, setMapAvailable] = useState(true);

  if (q.isPending) {
    return (
      <main className="mx-auto px-4 sm:px-6" style={{ maxWidth: 1100, paddingTop: 48 }}>
        <p style={{ color: "var(--dim)" }}>Loading…</p>
      </main>
    );
  }
  const place = q.data?.place;
  if (!place) {
    return (
      <main className="mx-auto px-4 sm:px-6" style={{ maxWidth: 1100, paddingTop: 48, paddingBottom: 80 }}>
        <p className="font-display" style={{ fontSize: 32 }}>This place isn't in the guide.</p>
        <p style={{ color: "var(--dim)", marginTop: 10 }}>
          It may have been a link to somewhere we haven't verified yet.
        </p>
        <BackButton navigate={navigate} />
      </main>
    );
  }

  const related = q.data?.related ?? [];
  const cover = placeImage(place.coverImage);
  const gallery = [place.coverImage, ...place.gallery]
    .map((k) => placeImage(k))
    .filter((x): x is string => Boolean(x));
  const ref = {
    label: place.name,
    address: place.address ?? undefined,
    locality: "Jakarta",
    country: "Indonesia",
    lat: place.latitude ?? undefined,
    lng: place.longitude ?? undefined,
  };
  const searchUrl = mapsSearchUrl(ref);
  const directionsUrl = mapsDirectionsUrl(ref);

  const share = async () => {
    const text = `${place.name} — ${place.description} (via Hidden Jakarta)`;
    try {
      if (navigator.share) {
        await navigator.share({ title: place.name, text });
        return;
      }
      throw new Error("no native share");
    } catch {
      try {
        await navigator.clipboard.writeText(text);
        setShared(true);
        setTimeout(() => setShared(false), 2200);
      } catch {
        /* clipboard unavailable */
      }
    }
  };

  return (
    <main className="mx-auto px-4 sm:px-6" style={{ maxWidth: 1100, paddingTop: 28, paddingBottom: 80 }}>
      <BackButton navigate={navigate} />

      <div style={{ marginTop: 20 }}>
        <MetaLine place={place} />
        <h1 className="font-display" style={{ fontSize: "clamp(40px, 8vw, 72px)", lineHeight: 1.03, marginTop: 10 }}>
          {place.name}
        </h1>
        <p style={{ fontSize: 19, lineHeight: 1.55, color: "var(--dim)", maxWidth: 640, marginTop: 14 }}>
          {place.description}
        </p>
        <div className="flex" style={{ gap: 10, marginTop: 20 }}>
          <BookmarkButton slug={place.slug} name={place.name} />
          <button
            type="button"
            onClick={share}
            aria-label={`Share ${place.name}`}
            style={{
              display: "inline-flex",
              alignItems: "center",
              gap: 8,
              height: 36,
              padding: "0 14px",
              background: "var(--bg)",
              border: "1px solid var(--border)",
              cursor: "pointer",
              fontSize: 13,
              fontWeight: 500,
            }}
          >
            {shared ? <Check size={15} style={{ color: "var(--accent)" }} /> : <Share2 size={15} />}
            {shared ? "Copied" : "Share"}
          </button>
          {place.verified ? (
            <span className="label-caps" style={{ color: "var(--dim)", alignSelf: "center" }}>
              Details verified
            </span>
          ) : null}
        </div>
      </div>

      {cover ? (
        <figure style={{ marginTop: 32 }}>
          <img
            src={cover}
            alt={`Photograph of ${place.name}`}
            style={{ width: "100%", height: "min(64vh, 580px)", objectFit: "cover", display: "block" }}
          />
        </figure>
      ) : null}

      <div className="grid gap-10 lg:grid-cols-12" style={{ marginTop: 44 }}>
        <div className="lg:col-span-7">
          <Kicker>The story</Kicker>
          <p style={{ fontSize: 18, lineHeight: 1.75, marginTop: 14 }}>{place.editorialDescription}</p>
          <div style={{ borderLeft: "3px solid var(--accent)", paddingLeft: 20, marginTop: 36 }}>
            <Kicker>Why we love this place</Kicker>
            <p className="font-display" style={{ fontSize: 24, lineHeight: 1.4, marginTop: 10 }}>
              {place.whyWeLoveIt}
            </p>
          </div>

          {gallery.length > 1 ? (
            <>
              <h2 className="font-display" style={{ fontSize: 28, marginTop: 48 }}>Gallery</h2>
              <div className="grid gap-4 sm:grid-cols-2" style={{ marginTop: 16 }}>
                {gallery.slice(1).map((src, i) => (
                  <img
                    key={src}
                    src={src}
                    alt={`Photograph ${i + 2} of ${place.name}`}
                    loading="lazy"
                    style={{
                      width: "100%",
                      height: 260,
                      objectFit: "cover",
                      display: "block",
                      gridColumn: gallery.length === 2 ? "1 / -1" : undefined,
                    }}
                  />
                ))}
              </div>
            </>
          ) : null}
        </div>

        <aside className="lg:col-span-5">
          <div style={{ border: "1px solid var(--border)", background: "var(--surface)", padding: 24 }}>
            <Kicker>Visit</Kicker>
            <dl style={{ marginTop: 16, display: "grid", gap: 18 }}>
              {place.address ? (
                <div>
                  <dt className="label-caps flex items-center" style={{ color: "var(--dim)", gap: 6 }}>
                    <MapPin size={13} /> Address
                  </dt>
                  <dd style={{ fontSize: 15, marginTop: 5 }}>{place.address}</dd>
                </div>
              ) : null}
              {place.openingHours ? (
                <div>
                  <dt className="label-caps flex items-center" style={{ color: "var(--dim)", gap: 6 }}>
                    <Clock size={13} /> Opening hours
                  </dt>
                  <dd style={{ fontSize: 15, marginTop: 5 }}>
                    {place.openingHours.split("\n").map((line) => (
                      <span key={line} className="block">{line}</span>
                    ))}
                    <span className="block" style={{ color: "var(--dim)", fontSize: 12, marginTop: 6 }}>
                      Hours as listed by the venue; they can change on public holidays.
                    </span>
                  </dd>
                </div>
              ) : null}
              <div className="flex flex-wrap" style={{ gap: 10 }}>
                {directionsUrl ? (
                  <a
                    href={directionsUrl}
                    target="_blank"
                    rel="noopener"
                    className="label-caps"
                    style={{ display: "inline-flex", alignItems: "center", gap: 7, background: "var(--text)", color: "var(--bg)", textDecoration: "none", padding: "11px 16px", minHeight: 40 }}
                  >
                    <Navigation size={13} /> Directions
                  </a>
                ) : null}
                {searchUrl ? (
                  <a
                    href={searchUrl}
                    target="_blank"
                    rel="noopener"
                    className="label-caps"
                    style={{ display: "inline-flex", alignItems: "center", gap: 7, border: "1px solid var(--border)", color: "var(--text)", textDecoration: "none", padding: "11px 16px", minHeight: 40 }}
                  >
                    Open in Maps <ArrowUpRight size={13} />
                  </a>
                ) : null}
              </div>
              {(place.websiteUrl || place.instagramUrl) && (
                <div className="flex flex-wrap" style={{ gap: 16, borderTop: "1px solid var(--border)", paddingTop: 16 }}>
                  {place.websiteUrl ? (
                    <a href={place.websiteUrl} target="_blank" rel="noopener" style={{ display: "inline-flex", alignItems: "center", gap: 6, color: "var(--accent)", fontSize: 14, fontWeight: 500, textDecoration: "none", minHeight: 32 }}>
                      <Globe size={15} /> Website
                    </a>
                  ) : null}
                  {place.instagramUrl ? (
                    <a href={place.instagramUrl} target="_blank" rel="noopener" style={{ display: "inline-flex", alignItems: "center", gap: 6, color: "var(--accent)", fontSize: 14, fontWeight: 500, textDecoration: "none", minHeight: 32 }}>
                      <AtSign size={15} /> Instagram
                    </a>
                  ) : null}
                </div>
              )}
            </dl>
          </div>

          {place.latitude != null && place.longitude != null ? (
            <div style={{ marginTop: 20 }}>
              {mapAvailable ? (
                <MapViewer
                  places={[{ label: place.name, lat: place.latitude, lng: place.longitude }]}
                  baseStyle="light"
                  zoom={14}
                  onUnavailable={() => setMapAvailable(false)}
                  style={{ width: "100%", height: 260, border: "1px solid var(--border)" }}
                />
              ) : (
                <p style={{ border: "1px solid var(--border)", padding: 18, color: "var(--dim)", fontSize: 14 }}>
                  Map unavailable here — use the Directions button to open the
                  location in your maps app.
                </p>
              )}
            </div>
          ) : null}

          <button
            type="button"
            onClick={() => navigate({ view: "neighborhood", slug: slugify(place.neighborhood) })}
            className="label-caps"
            style={{ background: "none", border: "none", color: "var(--accent)", cursor: "pointer", padding: "8px 0", marginTop: 18 }}
          >
            More of {place.neighborhood} →
          </button>
        </aside>
      </div>

      {related.length > 0 ? (
        <section style={{ marginTop: 64, borderTop: "2px solid var(--text)", paddingTop: 24 }}>
          <h2 className="font-display" style={{ fontSize: 32 }}>Related discoveries</h2>
          <div className="grid gap-x-8 gap-y-12 sm:grid-cols-2 lg:grid-cols-3" style={{ marginTop: 28 }}>
            {related.map((p: Place) => (
              <PlaceCard key={p.id} place={p} navigate={navigate} />
            ))}
          </div>
        </section>
      ) : null}
    </main>
  );
}

function BackButton({ navigate }: { navigate: Navigate }) {
  return (
    <button
      type="button"
      onClick={() => navigate({ view: "discover" })}
      className="label-caps"
      style={{ display: "inline-flex", alignItems: "center", gap: 7, background: "none", border: "none", color: "var(--dim)", cursor: "pointer", padding: "8px 0" }}
    >
      <ArrowLeft size={14} /> Back to Discover
    </button>
  );
}

function slugify(name: string): string {
  return name.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");
}
