import { useCallback, useEffect, useRef, useState } from "react";
import { useMutation } from "@tanstack/react-query";
import { api } from "./api";
import { BookmarkProvider, Footer, Header, type Route } from "./components";
import { Home } from "./views/Home";
import { Discover } from "./views/Discover";
import { PlaceDetail } from "./views/PlaceDetail";
import { NeighborhoodGuide } from "./views/Neighborhood";
import { About } from "./views/About";
import { Submit } from "./views/Submit";
import { Saved } from "./views/Saved";

export function App() {
  const [route, setRoute] = useState<Route>({ view: "home" });
  const seededRef = useRef(false);

  // Seed the curated catalog once on first load; the action is idempotent
  // and never rewrites existing rows.
  const seed = useMutation({ mutationFn: async () => await api.seedCatalog({}) });
  const seedMutate = seed.mutate;
  useEffect(() => {
    if (seededRef.current) return;
    seededRef.current = true;
    seedMutate();
  }, [seedMutate]);

  const navigate = useCallback((next: Route) => {
    setRoute(next);
  }, []);

  // The shell scrolls inside the space root, not the window — reset it on
  // every navigation so each view opens at its top.
  useEffect(() => {
    const scroller = document.querySelector<HTMLElement>(
      "[data-hatch-space-root]",
    );
    scroller?.scrollTo({ top: 0 });
    window.scrollTo({ top: 0 });
  }, [route]);

  return (
    <BookmarkProvider>
      <div style={{ minHeight: "100vh", background: "var(--bg)", color: "var(--text)", fontFamily: "var(--font-sans)" }}>
        <Header navigate={navigate} current={route.view} />
        {route.view === "home" ? <Home navigate={navigate} /> : null}
        {route.view === "discover" ? (
          <Discover
            key={`${route.category ?? ""}|${route.neighborhood ?? ""}|${route.query ?? ""}`}
            navigate={navigate}
            initialCategory={route.category}
            initialNeighborhood={route.neighborhood}
            initialQuery={route.query}
          />
        ) : null}
        {route.view === "place" ? (
          <PlaceDetail key={route.slug} slug={route.slug} navigate={navigate} />
        ) : null}
        {route.view === "neighborhood" ? (
          <NeighborhoodGuide key={route.slug} slug={route.slug} navigate={navigate} />
        ) : null}
        {route.view === "about" ? <About navigate={navigate} /> : null}
        {route.view === "submit" ? <Submit navigate={navigate} /> : null}
        {route.view === "saved" ? <Saved navigate={navigate} /> : null}
        <Footer navigate={navigate} />
      </div>
    </BookmarkProvider>
  );
}
