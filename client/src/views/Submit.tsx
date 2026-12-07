import { useState, type FormEvent } from "react";
import { useMutation, useQuery } from "@tanstack/react-query";
import { Check } from "lucide-react";
import { actionFields } from "@hatch/space-sdk/fields" with { type: "macro" };
import type { Actions } from "../../../server/src/actions";
import { api } from "../api";
import { Kicker, type Navigate } from "../components";

const FIELDS = actionFields<typeof Actions>();

const inputStyle: React.CSSProperties = {
  width: "100%",
  border: "1px solid var(--border)",
  background: "var(--surface)",
  padding: "11px 13px",
  fontSize: 15,
  minHeight: 46,
};

const labelStyle: React.CSSProperties = {
  display: "block",
  marginBottom: 7,
};

export function Submit({ navigate }: { navigate: Navigate }) {
  const catsQ = useQuery({
    queryKey: ["categories"],
    queryFn: () => api.listCategories({}),
  });
  const hoodsQ = useQuery({
    queryKey: ["neighborhoods"],
    queryFn: () => api.listNeighborhoods({}),
  });

  const [placeName, setPlaceName] = useState("");
  const [category, setCategory] = useState("");
  const [neighborhood, setNeighborhood] = useState("");
  const [address, setAddress] = useState("");
  const [description, setDescription] = useState("");
  const [whySpecial, setWhySpecial] = useState("");
  const [submitterName, setSubmitterName] = useState("");
  const [submitterEmail, setSubmitterEmail] = useState("");
  const [formError, setFormError] = useState<string | null>(null);
  const [done, setDone] = useState(false);

  const mutation = useMutation({
    mutationFn: async () =>
      await api.submitPlace({
        placeName: placeName.trim(),
        category,
        neighborhood: neighborhood.trim(),
        address: address.trim() || undefined,
        description: description.trim(),
        whySpecial: whySpecial.trim() || undefined,
        submitterName: submitterName.trim() || undefined,
        submitterEmail: submitterEmail.trim() || undefined,
      }),
    onSuccess: () => setDone(true),
    onError: (err) => {
      setFormError(
        err instanceof Error
          ? `The form could not be sent: ${err.message}`
          : "The form could not be sent. Please check the fields and try again.",
      );
    },
  });

  const onSubmit = (e: FormEvent) => {
    e.preventDefault();
    setFormError(null);
    if (placeName.trim().length < 2) {
      setFormError("Please give the place's name.");
      return;
    }
    if (!category) {
      setFormError("Please choose the closest category.");
      return;
    }
    if (!neighborhood.trim()) {
      setFormError("Please tell us the neighborhood.");
      return;
    }
    if (description.trim().length < 20) {
      setFormError("Tell us a little more about the place — at least a sentence or two (20 characters).");
      return;
    }
    if (submitterEmail.trim() && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(submitterEmail.trim())) {
      setFormError("That email address doesn't look complete — or leave it blank.");
      return;
    }
    mutation.mutate();
  };

  if (done) {
    return (
      <main className="mx-auto px-4 sm:px-6" style={{ maxWidth: 720, paddingTop: 64, paddingBottom: 96 }}>
        <span
          style={{
            display: "inline-flex",
            alignItems: "center",
            justifyContent: "center",
            width: 52,
            height: 52,
            borderRadius: "9999px",
            background: "var(--accent)",
            color: "#fff",
          }}
        >
          <Check size={24} />
        </span>
        <h1 className="font-display" style={{ fontSize: "clamp(34px, 6vw, 48px)", lineHeight: 1.1, marginTop: 22 }}>
          Thank you — it's with the editors.
        </h1>
        <p style={{ color: "var(--dim)", fontSize: 17, lineHeight: 1.65, marginTop: 14 }}>
          Every suggestion is read and verified before it joins the guide, so
          it won't appear instantly. If it earns a page, it will show up in
          Discover with the rest of the collection.
        </p>
        <div className="flex flex-wrap" style={{ gap: 12, marginTop: 28 }}>
          <button
            type="button"
            onClick={() => navigate({ view: "discover" })}
            className="label-caps"
            style={{ background: "var(--text)", color: "var(--bg)", border: "none", padding: "13px 20px", cursor: "pointer", minHeight: 46 }}
          >
            Back to the guide
          </button>
          <button
            type="button"
            onClick={() => {
              setDone(false);
              setPlaceName("");
              setCategory("");
              setNeighborhood("");
              setAddress("");
              setDescription("");
              setWhySpecial("");
            }}
            className="label-caps"
            style={{ background: "none", color: "var(--text)", border: "1px solid var(--border)", padding: "13px 20px", cursor: "pointer", minHeight: 46 }}
          >
            Suggest another
          </button>
        </div>
      </main>
    );
  }

  return (
    <main className="mx-auto px-4 sm:px-6" style={{ maxWidth: 720, paddingTop: 48, paddingBottom: 88 }}>
      <Kicker>Submit a place</Kicker>
      <h1 className="font-display" style={{ fontSize: "clamp(36px, 7vw, 56px)", lineHeight: 1.06, marginTop: 10 }}>
        Know somewhere we missed?
      </h1>
      <p style={{ color: "var(--dim)", fontSize: 16, lineHeight: 1.65, marginTop: 14, maxWidth: 560 }}>
        The guide grows through its readers. Tell us about the coffee house,
        gallery, bookshop, or quiet corner that deserves a page — the editors
        verify every suggestion before publishing.
      </p>

      <form onSubmit={onSubmit} noValidate style={{ marginTop: 36, display: "grid", gap: 22 }}>
        <div>
          <label htmlFor="place-name" className="label-caps" style={labelStyle}>Place name *</label>
          <input
            id="place-name"
            {...FIELDS.submitPlace.placeName}
            value={placeName}
            onChange={(e) => setPlaceName(e.target.value)}
            placeholder="e.g. Kedai Kopi Senja"
            style={inputStyle}
          />
        </div>
        <div className="grid gap-5 sm:grid-cols-2">
          <div>
            <label htmlFor="place-category" className="label-caps" style={labelStyle}>Category *</label>
            <select
              id="place-category"
              {...FIELDS.submitPlace.category}
              value={category}
              onChange={(e) => setCategory(e.target.value)}
              style={inputStyle}
            >
              <option value="">Choose a category…</option>
              {(catsQ.data?.categories ?? []).map((c) => (
                <option key={c.id} value={c.name}>{c.name}</option>
              ))}
              <option value="Other">Other</option>
            </select>
          </div>
          <div>
            <label htmlFor="place-neighborhood" className="label-caps" style={labelStyle}>Neighborhood *</label>
            <input
              id="place-neighborhood"
              {...FIELDS.submitPlace.neighborhood}
              value={neighborhood}
              onChange={(e) => setNeighborhood(e.target.value)}
              placeholder="e.g. Menteng"
              list="hood-list"
              style={inputStyle}
            />
            <datalist id="hood-list">
              {(hoodsQ.data?.neighborhoods ?? []).map((h) => (
                <option key={h.id} value={h.name} />
              ))}
            </datalist>
          </div>
        </div>
        <div>
          <label htmlFor="place-address" className="label-caps" style={labelStyle}>Address (if you know it)</label>
          <input
            id="place-address"
            {...FIELDS.submitPlace.address}
            value={address}
            onChange={(e) => setAddress(e.target.value)}
            placeholder="Street and number"
            style={inputStyle}
          />
        </div>
        <div>
          <label htmlFor="place-description" className="label-caps" style={labelStyle}>What is this place? *</label>
          <textarea
            id="place-description"
            {...FIELDS.submitPlace.description}
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            rows={4}
            placeholder="A few sentences about what it is and what happens there."
            style={{ ...inputStyle, minHeight: 110, resize: "vertical" }}
          />
        </div>
        <div>
          <label htmlFor="place-why" className="label-caps" style={labelStyle}>Why is it special?</label>
          <textarea
            id="place-why"
            {...FIELDS.submitPlace.whySpecial}
            value={whySpecial}
            onChange={(e) => setWhySpecial(e.target.value)}
            rows={3}
            placeholder="The detail only a regular would know."
            style={{ ...inputStyle, minHeight: 84, resize: "vertical" }}
          />
        </div>
        <div className="grid gap-5 sm:grid-cols-2">
          <div>
            <label htmlFor="submitter-name" className="label-caps" style={labelStyle}>Your name (optional)</label>
            <input
              id="submitter-name"
              {...FIELDS.submitPlace.submitterName}
              value={submitterName}
              onChange={(e) => setSubmitterName(e.target.value)}
              style={inputStyle}
            />
          </div>
          <div>
            <label htmlFor="submitter-email" className="label-caps" style={labelStyle}>Your email (optional)</label>
            <input
              id="submitter-email"
              type="email"
              {...FIELDS.submitPlace.submitterEmail}
              value={submitterEmail}
              onChange={(e) => setSubmitterEmail(e.target.value)}
              placeholder="Only if you'd like a reply"
              style={inputStyle}
            />
          </div>
        </div>

        {formError ? (
          <p role="alert" style={{ color: "var(--accent)", fontSize: 14, border: "1px solid var(--accent)", padding: "12px 14px" }}>
            {formError}
          </p>
        ) : null}

        <button
          type="submit"
          disabled={mutation.isPending}
          className="label-caps"
          style={{
            background: "var(--text)",
            color: "var(--bg)",
            border: "none",
            padding: "15px 22px",
            cursor: mutation.isPending ? "wait" : "pointer",
            minHeight: 50,
            justifySelf: "start",
          }}
        >
          {mutation.isPending ? "Sending…" : "Send to the editors"}
        </button>
      </form>
    </main>
  );
}
