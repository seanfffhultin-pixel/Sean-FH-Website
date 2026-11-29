import React, { useCallback, useEffect, useMemo, useState } from "react";
import { AIRPORTS, flights } from "../data/flights";
import reviews from "../data/reviews";
import { sortReviewsByDate } from "../data/useReviews";
import {
  deleteEditorRow,
  deleteGalleryImage,
  deleteSiteAsset,
  getEditorRows,
  getEditorSession,
  saveEditorRow,
  saveEditorRows,
  signInToEditor,
  signOutOfEditor,
  siteEditorConfigured,
  verifyEditorAccess,
  uploadGalleryImage,
  uploadSiteAsset,
  updateEditorRow,
} from "../data/siteEditorApi";
import "./Admin.css";

const RATING_GROUPS = [
  { title: "Airline", fields: [["airline", "Overall"], ["cabin", "Cabin"], ["seat", "Seat"], ["crew", "Crew"], ["food", "Food"], ["entertainment", "Entertainment"], ["service", "Service"]] },
  { title: "Airport", fields: [["departureAirport", "Departure airport"], ["arrivalAirport", "Arrival airport"], ["checkIn", "Check-in"], ["lounge", "Lounge"], ["security", "Security"], ["airportFacilities", "Facilities"]] },
];

const blankFlight = () => ({ date: "", from: "", to: "", airline: "", flight: "", aircraft: "", registration: "", videoID: "" });
const blankAirport = () => ({ code: "", name: "", city: "", longitude: "", latitude: "" });
const blankReview = () => ({ title: "", slug: "", route: "", aircraft: "", flightTime: "", seat: "", date: "", rating: 3, logo: "", story: "", cardBlurb: "", images: [], content: [{ type: "paragraph", text: "" }], videoID: "", categoryRatings: {} });
const flightId = (flight) => `${flight.date}-${flight.from}-${flight.to}-${flight.flight || "flight"}-${Date.now().toString(36)}`;
const flightRowKey = (flight) => [flight.date, (flight.from_code || flight.from || "").toUpperCase(), (flight.to_code || flight.to || "").toUpperCase(), flight.flight || "", flight.registration || ""].join("|");
const importedFlightIndex = (id) => /^site-(\d+)-/.exec(id || "")?.[1];

function flightToRow(flight, id) {
  return {
    id,
    date: flight.date,
    from_code: flight.from.trim().toUpperCase(),
    to_code: flight.to.trim().toUpperCase(),
    airline: flight.airline.trim(),
    flight: flight.flight.trim(),
    aircraft: flight.aircraft.trim(),
    registration: flight.registration.trim(),
    video_id: parseYouTubeVideoId(flight.videoID),
  };
}

function parseYouTubeVideoId(value = "") {
  const input = value.trim();
  if (!input) return "";
  try {
    const url = new URL(input);
    const host = url.hostname.replace(/^www\./, "");
    if (host === "youtu.be") return url.pathname.split("/").filter(Boolean)[0] || "";
    if (!host.endsWith("youtube.com")) return "";
    const pathParts = url.pathname.split("/").filter(Boolean);
    return url.searchParams.get("v") || (["embed", "shorts", "live"].includes(pathParts[0]) ? pathParts[1] || "" : "");
  } catch {
    return input;
  }
}

function airportToRow(airport) {
  return {
    code: airport.code.trim().toUpperCase(),
    name: airport.name.trim(),
    city: airport.city.trim(),
    longitude: Number(airport.longitude),
    latitude: Number(airport.latitude),
  };
}

function SignIn({ onSignIn }) {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const submit = async (event) => {
    event.preventDefault();
    setBusy(true);
    setError("");
    try { await onSignIn(email, password); }
    catch (cause) { setError(cause.message); }
    finally { setBusy(false); }
  };

  return (
    <form className="admin-signin-card" onSubmit={submit}>
      <div className="admin-kicker">PRIVATE SITE EDITOR</div>
      <h1>Sign in</h1>
      <p>Use your editor account to manage flights, airports and review scores.</p>
      <label>Email<input type="email" autoComplete="username" required value={email} onChange={(event) => setEmail(event.target.value)} /></label>
      <label>Password<input type="password" autoComplete="current-password" required value={password} onChange={(event) => setPassword(event.target.value)} /></label>
      {error && <p className="admin-error" role="alert">{error}</p>}
      <button className="btn admin-primary-button" type="submit" disabled={busy}>{busy ? "Signing in…" : "Sign in"}</button>
    </form>
  );
}

function AdminMoreMenu({ actionLabel, onAction, disabled = false }) {
  const [open, setOpen] = useState(false);
  return (
    <div
      className={`admin-more-menu${open ? " is-open" : ""}`}
      onBlur={(event) => { if (!event.currentTarget.contains(event.relatedTarget)) setOpen(false); }}
      onKeyDown={(event) => { if (event.key === "Escape") setOpen(false); }}
    >
      <button type="button" className="admin-more-trigger" aria-label="More actions" aria-haspopup="menu" aria-expanded={open} disabled={disabled} onClick={() => setOpen((value) => !value)}>⋯</button>
      {open && <div className="admin-more-popover" role="menu"><button type="button" role="menuitem" className="admin-delete" disabled={disabled} onClick={() => { setOpen(false); onAction(); }}>{actionLabel}</button></div>}
    </div>
  );
}

export default function Admin() {
  const [session, setSession] = useState(null);
  const [access, setAccess] = useState("checking");
  const [tab, setTab] = useState("flights");
  const [flightRows, setFlightRows] = useState([]);
  const [airportRows, setAirportRows] = useState([]);
  const [ratingRows, setRatingRows] = useState([]);
  const [reviewEntries, setReviewEntries] = useState([]);
  const [siteAssets, setSiteAssets] = useState([]);
  const [galleryRows, setGalleryRows] = useState([]);
  const [galleryReady, setGalleryReady] = useState(true);
  const [flightDraft, setFlightDraft] = useState(blankFlight);
  const [airportDraft, setAirportDraft] = useState(blankAirport);
  const [editingFlightId, setEditingFlightId] = useState(null);
  const [editingAirportCode, setEditingAirportCode] = useState(null);
  const [selectedReviewSlug, setSelectedReviewSlug] = useState(reviews[0]?.slug || "");
  const [ratingDraft, setRatingDraft] = useState({});
  const [reviewDraft, setReviewDraft] = useState(blankReview);
  const [editingReviewSlug, setEditingReviewSlug] = useState(null);
  const [galleryFile, setGalleryFile] = useState(null);
  const [galleryAltText, setGalleryAltText] = useState("");
  const [galleryPreview, setGalleryPreview] = useState("");
  const [assetFile, setAssetFile] = useState(null);
  const [assetAltText, setAssetAltText] = useState("");
  const [assetDrafts, setAssetDrafts] = useState({});
  const [search, setSearch] = useState("");
  const [notice, setNotice] = useState("");
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  const allReviews = useMemo(() => {
    const overrides = new Map(reviewEntries.map((row) => [row.slug, row.data]));
    const merged = reviews.map((review) => overrides.has(review.slug) ? { ...review, ...overrides.get(review.slug) } : review);
    const known = new Set(reviews.map((review) => review.slug));
    reviewEntries.forEach((row) => { if (!known.has(row.slug)) merged.push(row.data); });
    return sortReviewsByDate(merged);
  }, [reviewEntries]);
  const newestBundledReviewSlug = reviews[0]?.slug;
  const isReviewEditable = (review) => !reviews.some((item) => item.slug === review.slug) || review.slug === newestBundledReviewSlug;
  const selectedReview = allReviews.find((review) => review.slug === selectedReviewSlug);
  const filteredFlights = useMemo(() => flightRows.filter((row) => `${row.from_code} ${row.to_code} ${row.airline} ${row.flight} ${row.date}`.toLowerCase().includes(search.toLowerCase())), [flightRows, search]);
  const filteredAirports = useMemo(() => airportRows.filter((row) => `${row.code} ${row.name} ${row.city}`.toLowerCase().includes(search.toLowerCase())), [airportRows, search]);

  const loadRows = useCallback(async () => {
    const [nextFlights, nextAirports, nextRatings, nextGallery, nextReviewEntries, nextAssets] = await Promise.all([
      getEditorRows("flight_entries"),
      getEditorRows("airport_entries"),
      getEditorRows("review_ratings"),
      getEditorRows("gallery_images").catch(() => null),
      getEditorRows("review_entries").catch(() => []),
      getEditorRows("site_assets").catch(() => []),
    ]);
    setFlightRows(nextFlights || []);
    setAirportRows(nextAirports || []);
    setRatingRows(nextRatings || []);
    setGalleryRows(nextGallery || []);
    setGalleryReady(Boolean(nextGallery));
    setReviewEntries(nextReviewEntries || []);
    setSiteAssets(nextAssets || []);
  }, []);

  const checkAccess = useCallback(async (currentSession) => {
    setAccess("checking");
    setError("");
    try {
      if (!currentSession || !(await verifyEditorAccess(currentSession))) {
        await signOutOfEditor();
        setSession(null);
        setAccess("denied");
        return;
      }
      setSession(currentSession);
      await loadRows();
      setAccess("allowed");
    } catch (cause) {
      setError(cause.message);
      setAccess("denied");
    }
  }, [loadRows]);

  useEffect(() => {
    if (!siteEditorConfigured) { setAccess("not-configured"); return; }
    getEditorSession().then(checkAccess).catch(() => setAccess("signed-out"));
  }, [checkAccess]);

  useEffect(() => {
    const currentRatings = ratingRows.find((row) => row.slug === selectedReviewSlug)?.category_ratings || selectedReview?.categoryRatings || {};
    setRatingDraft(Object.fromEntries(RATING_GROUPS.flatMap((group) => group.fields).map(([key]) => [key, currentRatings[key] ?? ""])));
  }, [ratingRows, selectedReview, selectedReviewSlug]);

  useEffect(() => {
    if (!galleryFile) { setGalleryPreview(""); return undefined; }
    const previewUrl = URL.createObjectURL(galleryFile);
    setGalleryPreview(previewUrl);
    return () => URL.revokeObjectURL(previewUrl);
  }, [galleryFile]);

  const withBusy = async (action, successMessage) => {
    setBusy(true);
    setError("");
    setNotice("");
    try {
      await action();
      if (successMessage) setNotice(successMessage);
    } catch (cause) {
      setError(cause.message);
    } finally { setBusy(false); }
  };

  const handleSignIn = async (email, password) => {
    const nextSession = await signInToEditor(email, password);
    await checkAccess(nextSession);
  };

  const handleSignOut = async () => {
    await signOutOfEditor();
    setSession(null);
    setAccess("signed-out");
  };

  const importFlights = () => {
    const rowsByKey = new Map();
    flightRows.forEach((row) => {
      const key = flightRowKey(row);
      rowsByKey.set(key, [...(rowsByKey.get(key) || []), row]);
    });
    const sourceKeys = new Set(flights.map(flightRowKey));
    const usedIds = new Set();
    const rows = flights.map((flight, index) => {
      const freshRow = flightToRow(flight, `site-${index}-${flight.date}-${flight.from}-${flight.to}`);
      const exactMatches = (rowsByKey.get(flightRowKey(freshRow)) || []).filter((row) => !usedIds.has(row.id));
      const indexedMatches = flightRows.filter((row) => importedFlightIndex(row.id) === String(index)
        && !usedIds.has(row.id)
        && (!sourceKeys.has(flightRowKey(row)) || flightRowKey(row) === flightRowKey(freshRow)));
      const existing = exactMatches.find((row) => importedFlightIndex(row.id) !== undefined)
        || exactMatches[0]
        || indexedMatches[0];
      if (existing) usedIds.add(existing.id);
      return {
        ...freshRow,
        id: existing?.id || freshRow.id,
        video_id: freshRow.video_id || existing?.video_id || exactMatches.find((row) => row.video_id)?.video_id || "",
      };
    });
    const importedKeys = new Set(rows.map(flightRowKey));
    const sourceIndexes = new Set(flights.map((_, index) => String(index)));
    const duplicates = flightRows.filter((row) => !usedIds.has(row.id)
      && (importedKeys.has(flightRowKey(row)) || sourceIndexes.has(importedFlightIndex(row.id))));

    withBusy(async () => {
      await saveEditorRows("flight_entries", rows);
      for (const duplicate of duplicates) await deleteEditorRow("flight_entries", "id", duplicate.id);
      await loadRows();
    }, `Imported ${flights.length} flights${duplicates.length ? ` and removed ${duplicates.length} duplicate${duplicates.length === 1 ? "" : "s"}` : ""}.`);
  };

  const importAirports = () => withBusy(async () => {
    const rows = Object.entries(AIRPORTS).map(([code, airport]) => ({ code, name: airport.name, city: airport.city, longitude: airport.coordinates[0], latitude: airport.coordinates[1] }));
    await saveEditorRows("airport_entries", rows);
    await loadRows();
  }, `Imported ${Object.keys(AIRPORTS).length} airports.`);

  const importRatings = () => {
    return withBusy(async () => {
      const rows = reviews.filter((review) => review.categoryRatings && Object.keys(review.categoryRatings).length).map((review) => ({ slug: review.slug, category_ratings: review.categoryRatings }));
      if (rows.length) await saveEditorRows("review_ratings", rows);
      await loadRows();
    }, rowsMessage(reviews));
  };

  const saveFlight = (event) => {
    event.preventDefault();
    const id = editingFlightId || flightId(flightDraft);
    withBusy(async () => {
      await saveEditorRow("flight_entries", flightToRow(flightDraft, id));
      await loadRows();
      setFlightDraft(blankFlight());
      setEditingFlightId(null);
    }, "Flight saved.");
  };

  const saveAirport = (event) => {
    event.preventDefault();
    withBusy(async () => {
      const row = airportToRow(airportDraft);
      await saveEditorRow("airport_entries", row);
      await loadRows();
      setAirportDraft(blankAirport());
      setEditingAirportCode(null);
    }, "Airport saved.");
  };

  const saveRatings = (event) => {
    event.preventDefault();
    const categoryRatings = Object.fromEntries(Object.entries(ratingDraft).filter(([, value]) => value !== "").map(([key, value]) => [key, Number(value)]));
    withBusy(async () => {
      await saveEditorRow("review_ratings", { slug: selectedReviewSlug, category_ratings: categoryRatings });
      await loadRows();
    }, "Review ratings saved.");
  };

  const beginReviewEdit = (review) => {
    if (!isReviewEditable(review)) return;
    const stored = reviewEntries.find((row) => row.slug === review.slug)?.data;
    setReviewDraft({ ...blankReview(), ...review, ...(stored || {}), images: [...(stored?.images || review.images || [])], content: [...(stored?.content || review.content || [])] });
    setEditingReviewSlug(review.slug);
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const saveReview = (event) => {
    event.preventDefault();
    if (editingReviewSlug && !isReviewEditable({ slug: editingReviewSlug })) { setError("Only the newest bundled review can be edited."); return; }
    const slug = reviewDraft.slug.trim().toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");
    if (!slug) { setError("Add a title so a review URL can be created."); return; }
    const bundledMatch = reviews.find((review) => review.slug === slug);
    if (bundledMatch && !isReviewEditable(bundledMatch)) { setError("Older bundled reviews are read only."); return; }
    const data = { ...reviewDraft, slug, title: reviewDraft.title.trim(), cardBlurb: (reviewDraft.cardBlurb || "").trim(), rating: Number(reviewDraft.rating), videoID: parseYouTubeVideoId(reviewDraft.videoID) };
    withBusy(async () => {
      await saveEditorRow("review_entries", { slug, data });
      await loadRows();
      setReviewDraft(blankReview());
      setEditingReviewSlug(null);
    }, "Review saved. It is now available on the public site.");
  };

  const updateReviewBlock = (index, changes) => setReviewDraft((draft) => ({
    ...draft,
    content: draft.content.map((block, blockIndex) => blockIndex === index ? { ...block, ...changes } : block),
  }));

  const reviewUsesAsset = (asset) => [...allReviews, reviewDraft].some((review) => {
    const legacyImages = Array.isArray(review.images) ? review.images : [];
    const contentImages = (review.content || []).flatMap((block) => [
      block.src,
      ...(block.images || []).map((image) => image.src),
    ]);
    return [...legacyImages, ...contentImages].includes(asset.url);
  });

  const saveAssetDetails = (asset) => withBusy(async () => {
    const draft = assetDrafts[asset.id] || asset;
    await updateEditorRow("site_assets", "id", asset.id, { file_name: draft.file_name.trim(), alt_text: draft.alt_text.trim() });
    await loadRows();
    setAssetDrafts((current) => { const next = { ...current }; delete next[asset.id]; return next; });
  }, "Asset details saved.");

  const removeAsset = (asset) => {
    if (reviewUsesAsset(asset)) { setError("This image is used by a saved review. Remove it from the review first, then delete the asset."); return; }
    if (!window.confirm(`Delete ${asset.file_name} from the assets library?`)) return;
    withBusy(async () => {
      await deleteSiteAsset(asset);
      await loadRows();
    }, "Asset deleted.");
  };

  const removeReview = (review) => {
    if (!isReviewEditable(review)) return;
    const isBundled = reviews.some((item) => item.slug === review.slug);
    const hasSavedRow = reviewEntries.some((row) => row.slug === review.slug);
    if (!hasSavedRow) { setError("This bundled review has no saved editor changes to delete."); return; }
    const prompt = isBundled
      ? `Discard editor changes to “${review.title}” and restore its bundled version?`
      : `Delete the editor-created review “${review.title}”?`;
    if (!window.confirm(prompt)) return;
    withBusy(async () => {
      await deleteEditorRow("review_entries", "slug", review.slug);
      await deleteEditorRow("review_ratings", "slug", review.slug);
      await loadRows();
      if (editingReviewSlug === review.slug) { setReviewDraft(blankReview()); setEditingReviewSlug(null); }
    }, isBundled ? "Saved changes removed; the bundled review is restored." : "Review deleted.");
  };

  const saveGalleryImage = (event) => {
    event.preventDefault();
    if (!galleryFile) return;
    const form = event.currentTarget;
    withBusy(async () => {
      await uploadGalleryImage(galleryFile, galleryAltText);
      await loadRows();
      setGalleryFile(null);
      setGalleryAltText("");
      form.reset();
    }, "Image added to the gallery.");
  };

  const moveGalleryImage = (index, offset) => {
    const targetIndex = index + offset;
    if (targetIndex < 0 || targetIndex >= galleryRows.length) return;
    const reordered = [...galleryRows];
    [reordered[index], reordered[targetIndex]] = [reordered[targetIndex], reordered[index]];
    withBusy(async () => {
      for (let order = 0; order < reordered.length; order += 1) {
        await updateEditorRow("gallery_images", "id", reordered[order].id, { sort_order: order });
      }
      await loadRows();
    }, "Gallery order saved.");
  };

  const saveAsset = (event) => {
    event.preventDefault();
    if (!assetFile) return;
    const form = event.currentTarget;
    withBusy(async () => {
      await uploadSiteAsset(assetFile, assetAltText);
      await loadRows();
      setAssetFile(null);
      setAssetAltText("");
      form.reset();
    }, "Image added to the assets library.");
  };

  if (access === "not-configured") {
    return <main className="admin-page"><section className="admin-setup-card"><div className="admin-kicker">PRIVATE SITE EDITOR</div><h1>Connect the editor</h1><p>The editor is ready, but Supabase still needs to be connected.</p><ol><li>Create a Supabase project.</li><li>Run <code>supabase/comments.sql</code> and <code>supabase/site-editor.sql</code> in its SQL Editor.</li><li>Create your user under Authentication → Users, then add that user's UUID to <code>site_admins</code>.</li><li>Set <code>REACT_APP_SUPABASE_URL</code> and <code>REACT_APP_SUPABASE_PUBLISHABLE_KEY</code> in your local and hosting build settings, then redeploy.</li><li>Open <code>/admin</code>, sign in, and import the current flights and airports.</li></ol><p className="admin-note">To enable gallery uploads, run <code>supabase/gallery-storage.sql</code> after connecting.</p><p className="admin-note">The site's current flight log and review ratings continue to work while this is being set up.</p></section></main>;
  }

  if (access === "checking") return <main className="admin-page"><div className="admin-loading">Checking editor access…</div></main>;
  if (access === "signed-out" || access === "denied") return <main className="admin-page"><SignIn onSignIn={handleSignIn} />{access === "denied" && <p className="admin-error admin-denied">{error || "This account does not have editor access."}</p>}</main>;

  return (
    <main className="admin-page">
      <header className="admin-header"><div><h1>Manage your site</h1><p>Signed in as {session?.user?.email}</p></div><button type="button" className="admin-signout" onClick={handleSignOut}>Sign out</button></header>
      <nav className="admin-tabs" aria-label="Editor sections">
        {[["flights", "Flights"], ["airports", "Airports"], ["reviews", "Reviews"], ["assets", "Assets"], ["ratings", "Review ratings"], ["gallery", "Gallery"]].map(([key, label]) => <button type="button" key={key} className={tab === key ? "is-active" : ""} onClick={() => { setTab(key); setSearch(""); setNotice(""); setError(""); }}>{label}</button>)}
      </nav>
      {notice && <p className="admin-notice" role="status">{notice}</p>}
      {error && <p className="admin-error" role="alert">{error}</p>}

      {tab === "flights" && <section className="admin-panel">
        <div className="admin-panel-heading"><div><h2>Flight log</h2><p>{flightRows.length} flights saved</p></div><button type="button" className="admin-secondary-button" disabled={busy} onClick={importFlights}>Import current flights</button></div>
        <form className="admin-editor-form" onSubmit={saveFlight}>
          <h3>{editingFlightId ? "Edit flight" : "Add a flight"}</h3>
          <div className="admin-form-grid">
            <label>Date<input type="date" required value={flightDraft.date} onChange={(event) => setFlightDraft({ ...flightDraft, date: event.target.value })} /></label>
            <label>From<input required maxLength="3" placeholder="LHR" value={flightDraft.from} onChange={(event) => setFlightDraft({ ...flightDraft, from: event.target.value.toUpperCase() })} /></label>
            <label>To<input required maxLength="3" placeholder="JFK" value={flightDraft.to} onChange={(event) => setFlightDraft({ ...flightDraft, to: event.target.value.toUpperCase() })} /></label>
            <label>Airline<input value={flightDraft.airline} onChange={(event) => setFlightDraft({ ...flightDraft, airline: event.target.value })} /></label>
            <label>Flight number<input value={flightDraft.flight} onChange={(event) => setFlightDraft({ ...flightDraft, flight: event.target.value })} /></label>
            <label>Aircraft<input value={flightDraft.aircraft} onChange={(event) => setFlightDraft({ ...flightDraft, aircraft: event.target.value })} /></label>
            <label>Registration<input value={flightDraft.registration} onChange={(event) => setFlightDraft({ ...flightDraft, registration: event.target.value })} /></label>
            <label className="admin-video-field">YouTube video <span className="admin-optional">(optional)</span><input value={flightDraft.videoID} onChange={(event) => setFlightDraft({ ...flightDraft, videoID: event.target.value })} placeholder="Paste a video link or ID" /></label>
          </div>
          <div className="admin-form-actions"><button type="submit" className="btn admin-primary-button" disabled={busy}>{busy ? "Saving…" : "Save flight"}</button>{editingFlightId && <button type="button" className="admin-cancel-button" onClick={() => { setFlightDraft(blankFlight()); setEditingFlightId(null); }}>Cancel</button>}</div>
        </form>
        <label className="admin-search">Find a flight<input value={search} onChange={(event) => setSearch(event.target.value)} placeholder="Airport, airline or flight number" /></label>
        <div className="admin-record-list">{filteredFlights.map((row) => <article className="admin-record-card" key={row.id}><div><strong>{row.from_code} → {row.to_code}</strong><span>{row.airline || "Airline not set"}{row.flight ? ` · ${row.flight}` : ""}</span><small>{formatAdminDate(row.date)}{row.aircraft ? ` · ${row.aircraft}` : ""}</small></div><div className="admin-record-actions"><button type="button" onClick={() => { setFlightDraft({ date: row.date, from: row.from_code, to: row.to_code, airline: row.airline || "", flight: row.flight || "", aircraft: row.aircraft || "", registration: row.registration || "", videoID: row.video_id || "" }); setEditingFlightId(row.id); window.scrollTo({ top: 0, behavior: "smooth" }); }}>Edit</button><AdminMoreMenu actionLabel="Delete flight" onAction={() => window.confirm(`Delete ${row.from_code} to ${row.to_code}?`) && withBusy(async () => { await deleteEditorRow("flight_entries", "id", row.id); await loadRows(); }, "Flight deleted.")} /></div></article>)}{filteredFlights.length === 0 && <p className="admin-empty">No matching flights. Import the current log or add a flight above.</p>}</div>
      </section>}

      {tab === "airports" && <section className="admin-panel">
        <div className="admin-panel-heading"><div><h2>Airports</h2><p>{airportRows.length} airports saved</p></div><button type="button" className="admin-secondary-button" disabled={busy} onClick={importAirports}>Import current airports</button></div>
        <form className="admin-editor-form" onSubmit={saveAirport}>
          <h3>{editingAirportCode ? `Edit ${editingAirportCode}` : "Add an airport"}</h3>
          <div className="admin-form-grid">
            <label>Code<input required maxLength="3" placeholder="NCE" value={airportDraft.code} onChange={(event) => setAirportDraft({ ...airportDraft, code: event.target.value.toUpperCase() })} /></label>
            <label>Airport name<input required value={airportDraft.name} onChange={(event) => setAirportDraft({ ...airportDraft, name: event.target.value })} /></label>
            <label>City<input required value={airportDraft.city} onChange={(event) => setAirportDraft({ ...airportDraft, city: event.target.value })} /></label>
            <label>Longitude<input required type="number" min="-180" max="180" step="any" value={airportDraft.longitude} onChange={(event) => setAirportDraft({ ...airportDraft, longitude: event.target.value })} /></label>
            <label>Latitude<input required type="number" min="-90" max="90" step="any" value={airportDraft.latitude} onChange={(event) => setAirportDraft({ ...airportDraft, latitude: event.target.value })} /></label>
          </div>
          <div className="admin-form-actions"><button type="submit" className="btn admin-primary-button" disabled={busy}>{busy ? "Saving…" : "Save airport"}</button>{editingAirportCode && <button type="button" className="admin-cancel-button" onClick={() => { setAirportDraft(blankAirport()); setEditingAirportCode(null); }}>Cancel</button>}</div>
        </form>
        <label className="admin-search">Find an airport<input value={search} onChange={(event) => setSearch(event.target.value)} placeholder="Code, airport or city" /></label>
        <div className="admin-record-list">{filteredAirports.map((row) => <article className="admin-record-card" key={row.code}><div><strong>{row.code} · {row.city}</strong><span>{row.name}</span><small>{row.longitude}, {row.latitude}</small></div><div className="admin-record-actions"><button type="button" onClick={() => { setAirportDraft({ code: row.code, name: row.name, city: row.city, longitude: String(row.longitude), latitude: String(row.latitude) }); setEditingAirportCode(row.code); window.scrollTo({ top: 0, behavior: "smooth" }); }}>Edit</button><AdminMoreMenu actionLabel="Delete airport" onAction={() => window.confirm(`Delete ${row.code}?`) && withBusy(async () => { await deleteEditorRow("airport_entries", "code", row.code); await loadRows(); }, "Airport deleted.")} /></div></article>)}{filteredAirports.length === 0 && <p className="admin-empty">No matching airports. Import the current airport list or add one above.</p>}</div>
      </section>}

      {tab === "reviews" && <section className="admin-panel">
        <div className="admin-panel-heading"><div><h2>Full reviews</h2><p>Write a review, arrange its sections and add a YouTube video. Older bundled reviews are read only.</p></div><button type="button" className="admin-secondary-button" onClick={() => { setReviewDraft(blankReview()); setEditingReviewSlug(null); }}>New review</button></div>
        <label className="admin-review-select">Edit a review<select value={editingReviewSlug || ""} onChange={(event) => { const item = allReviews.find((review) => review.slug === event.target.value); if (item) beginReviewEdit(item); else { setReviewDraft(blankReview()); setEditingReviewSlug(null); } }}><option value="">Choose a review</option>{allReviews.filter(isReviewEditable).map((review) => <option key={review.slug} value={review.slug}>{review.title}</option>)}</select></label>
        <form className="admin-editor-form" onSubmit={saveReview}>
          <h3>{editingReviewSlug ? `Edit ${reviewDraft.title || "review"}` : "Write a review"}</h3>
          <div className="admin-form-grid">
            <label>Review title<input required value={reviewDraft.title} onChange={(event) => setReviewDraft({ ...reviewDraft, title: event.target.value })} /></label>
            <label>URL slug<input required readOnly={Boolean(editingReviewSlug)} value={reviewDraft.slug} onChange={(event) => setReviewDraft({ ...reviewDraft, slug: event.target.value })} placeholder="airline-cabin-flight" /></label>
            <label>Route / flight number<input value={reviewDraft.route} onChange={(event) => setReviewDraft({ ...reviewDraft, route: event.target.value })} placeholder="AB123 LHR → JFK" /></label>
            <label>Aircraft<input value={reviewDraft.aircraft} onChange={(event) => setReviewDraft({ ...reviewDraft, aircraft: event.target.value })} /></label>
            <label>Flight time<input value={reviewDraft.flightTime} onChange={(event) => setReviewDraft({ ...reviewDraft, flightTime: event.target.value })} /></label>
            <label>Seat<input value={reviewDraft.seat} onChange={(event) => setReviewDraft({ ...reviewDraft, seat: event.target.value })} /></label>
            <label>Date<input value={reviewDraft.date} onChange={(event) => setReviewDraft({ ...reviewDraft, date: event.target.value })} placeholder="November 2026" /></label>
            <label>Rating (out of 5)<input type="number" min="0" max="5" step="1" value={reviewDraft.rating} onChange={(event) => setReviewDraft({ ...reviewDraft, rating: event.target.value })} /></label>
            <label>Airline logo URL<input value={reviewDraft.logo} onChange={(event) => setReviewDraft({ ...reviewDraft, logo: event.target.value })} placeholder="/assets/airline-logo.png" /></label>
            <label className="admin-video-field">YouTube video<input value={reviewDraft.videoID} onChange={(event) => setReviewDraft({ ...reviewDraft, videoID: event.target.value })} placeholder="Paste a YouTube link or video ID" /></label>
          </div>
          {reviewDraft.content?.length > 0
            ? <label className="admin-review-writing-field">Reviews page card blurb <span className="admin-optional">(optional; shown only when written)</span><textarea rows="4" value={reviewDraft.cardBlurb || ""} onChange={(event) => setReviewDraft({ ...reviewDraft, cardBlurb: event.target.value })} placeholder="Write a separate short introduction for the review card" /></label>
            : <label className="admin-review-writing-field">Quick review text<textarea rows="5" value={reviewDraft.story} onChange={(event) => setReviewDraft({ ...reviewDraft, story: event.target.value })} /></label>}
          <label className="admin-review-writing-field">Card image URLs <span className="admin-optional">(one per line)</span><textarea rows="3" value={(reviewDraft.images || []).join("\n")} onChange={(event) => setReviewDraft({ ...reviewDraft, images: event.target.value.split("\n").map((url) => url.trim()).filter(Boolean) })} placeholder="/assets/flight-photo.jpg" /></label>
          <div className="admin-review-blocks-heading"><div><h3>Full review</h3><p>Add text, image and YouTube sections in the order they should appear.</p></div><div className="admin-review-block-add">{[["heading", "Heading"], ["paragraph", "Paragraph"], ["quote", "Quote"], ["image", "Image"], ["youtube", "YouTube video"], ["split", "Image + text"], ["imageRow", "Image row"]].map(([type, label]) => <button key={type} type="button" onClick={() => setReviewDraft({ ...reviewDraft, content: [...(reviewDraft.content || []), type === "image" ? { type, src: "", alt: "", caption: "", layout: "wide" } : type === "youtube" ? { type, videoID: "", caption: "", layout: "wide" } : type === "split" ? { type, paragraphs: [""], src: "", alt: "", caption: "", imagePosition: "right" } : type === "imageRow" ? { type, images: [{ src: "", alt: "", caption: "" }] } : { type, text: "" }] })}>+ {label}</button>)}</div></div>
          <div className="admin-review-block-list">{(reviewDraft.content || []).map((block, index) => <fieldset className="admin-review-block" key={`${index}-${block.type}`}>
            <legend>{block.type === "image" ? "Image" : block.type[0].toUpperCase() + block.type.slice(1)}</legend>
            <div className="admin-review-block-actions"><button type="button" disabled={index === 0} onClick={() => { const content = [...reviewDraft.content]; [content[index - 1], content[index]] = [content[index], content[index - 1]]; setReviewDraft({ ...reviewDraft, content }); }}>Move up</button><button type="button" disabled={index === reviewDraft.content.length - 1} onClick={() => { const content = [...reviewDraft.content]; [content[index + 1], content[index]] = [content[index], content[index + 1]]; setReviewDraft({ ...reviewDraft, content }); }}>Move down</button><AdminMoreMenu actionLabel="Remove section" onAction={() => setReviewDraft({ ...reviewDraft, content: reviewDraft.content.filter((_, blockIndex) => blockIndex !== index) })} /></div>
            {block.type === "youtube" ? <><div className="admin-form-grid"><label>YouTube URL or video ID<input value={block.videoID || block.url || ""} onChange={(event) => updateReviewBlock(index, { videoID: event.target.value, url: "" })} placeholder="https://youtu.be/..." /></label><label>Caption<input value={block.caption || ""} onChange={(event) => updateReviewBlock(index, { caption: event.target.value })} /></label><label>Position<select value={block.layout || "wide"} onChange={(event) => updateReviewBlock(index, { layout: event.target.value })}><option value="wide">Full width</option><option value="small">Small, centered</option><option value="left">Float left</option><option value="right">Float right</option></select></label><label>Width<input value={block.width || ""} onChange={(event) => updateReviewBlock(index, { width: event.target.value })} placeholder="40% or 420px" /></label></div>{block.videoID && <div className="admin-video-preview">YouTube embed saved for this section</div>}</> : block.type === "image" ? <><div className="admin-form-grid"><label>Image URL<input value={block.src || ""} onChange={(event) => updateReviewBlock(index, { src: event.target.value })} placeholder="/assets/photo.jpg" /></label><label>Choose an asset<select value={siteAssets.some((asset) => asset.url === block.src) ? block.src : ""} onChange={(event) => updateReviewBlock(index, { src: event.target.value })}><option value="">Select from library</option>{siteAssets.map((asset) => <option key={asset.id} value={asset.url}>{asset.file_name}</option>)}</select></label><label>Upload image<input type="file" accept="image/jpeg,image/png,image/webp,image/avif" onChange={(event) => { const file = event.target.files?.[0]; if (file) withBusy(async () => { const asset = await uploadSiteAsset(file, block.alt || ""); await loadRows(); updateReviewBlock(index, { src: asset.url }); }, "Image added to assets."); event.target.value = ""; }} /></label><label>Alt text<input value={block.alt || ""} onChange={(event) => updateReviewBlock(index, { alt: event.target.value })} /></label><label>Caption<input value={block.caption || ""} onChange={(event) => updateReviewBlock(index, { caption: event.target.value })} /></label><label>Position<select value={block.layout || "wide"} onChange={(event) => updateReviewBlock(index, { layout: event.target.value })}><option value="wide">Full width</option><option value="small">Small, centered</option><option value="left">Float left</option><option value="right">Float right</option></select></label><label>Width<input value={block.width || ""} onChange={(event) => updateReviewBlock(index, { width: event.target.value })} placeholder="40% or 420px" /></label></div>{block.src && <img className="admin-review-image-preview" src={block.src} alt={block.alt || "Review image preview"} />}</> : block.type === "split" ? <><label className="admin-review-writing-field">Text beside image<textarea rows={6} value={(block.paragraphs || []).join("\n\n")} onChange={(event) => updateReviewBlock(index, { paragraphs: event.target.value.split(/\n\s*\n/).filter(Boolean) })} /></label><div className="admin-form-grid"><label>Image URL<input value={block.src || ""} onChange={(event) => updateReviewBlock(index, { src: event.target.value })} /></label><label>Choose an asset<select value={siteAssets.some((asset) => asset.url === block.src) ? block.src : ""} onChange={(event) => updateReviewBlock(index, { src: event.target.value })}><option value="">Select from library</option>{siteAssets.map((asset) => <option key={asset.id} value={asset.url}>{asset.file_name}</option>)}</select></label><label>Upload image<input type="file" accept="image/jpeg,image/png,image/webp,image/avif" onChange={(event) => { const file = event.target.files?.[0]; if (file) withBusy(async () => { const asset = await uploadSiteAsset(file, block.alt || ""); await loadRows(); updateReviewBlock(index, { src: asset.url }); }, "Image added to assets."); event.target.value = ""; }} /></label><label>Alt text<input value={block.alt || ""} onChange={(event) => updateReviewBlock(index, { alt: event.target.value })} /></label><label>Caption<input value={block.caption || ""} onChange={(event) => updateReviewBlock(index, { caption: event.target.value })} /></label><label>Image position<select value={block.imagePosition || "right"} onChange={(event) => updateReviewBlock(index, { imagePosition: event.target.value })}><option value="right">Right</option><option value="left">Left</option></select></label><label>Image width<input value={block.imageWidth || ""} onChange={(event) => updateReviewBlock(index, { imageWidth: event.target.value })} placeholder="40%" /></label></div>{block.src && <img className="admin-review-image-preview" src={block.src} alt={block.alt || "Review image preview"} />}</> : block.type === "imageRow" ? <><div className="admin-review-row-images">{(block.images || []).map((image, imageIndex) => <div className="admin-review-row-image" key={imageIndex}><strong>Photo {imageIndex + 1}</strong><label>Image URL<input value={image.src || ""} onChange={(event) => updateReviewBlock(index, { images: block.images.map((item, itemIndex) => itemIndex === imageIndex ? { ...item, src: event.target.value } : item) })} /></label><label>Choose an asset<select value={siteAssets.some((asset) => asset.url === image.src) ? image.src : ""} onChange={(event) => updateReviewBlock(index, { images: block.images.map((item, itemIndex) => itemIndex === imageIndex ? { ...item, src: event.target.value } : item) })}><option value="">Select from library</option>{siteAssets.map((asset) => <option key={asset.id} value={asset.url}>{asset.file_name}</option>)}</select></label><label>Upload image<input type="file" accept="image/jpeg,image/png,image/webp,image/avif" onChange={(event) => { const file = event.target.files?.[0]; if (file) withBusy(async () => { const asset = await uploadSiteAsset(file, image.alt || ""); await loadRows(); updateReviewBlock(index, { images: block.images.map((item, itemIndex) => itemIndex === imageIndex ? { ...item, src: asset.url } : item) }); }, "Image added to assets."); event.target.value = ""; }} /></label><label>Alt text<input value={image.alt || ""} onChange={(event) => updateReviewBlock(index, { images: block.images.map((item, itemIndex) => itemIndex === imageIndex ? { ...item, alt: event.target.value } : item) })} /></label><label>Caption<input value={image.caption || ""} onChange={(event) => updateReviewBlock(index, { images: block.images.map((item, itemIndex) => itemIndex === imageIndex ? { ...item, caption: event.target.value } : item) })} /></label><AdminMoreMenu actionLabel="Remove photo" onAction={() => updateReviewBlock(index, { images: block.images.filter((_, itemIndex) => itemIndex !== imageIndex) })} /></div>)}</div><button type="button" className="admin-secondary-button" disabled={(block.images || []).length >= 5} onClick={() => updateReviewBlock(index, { images: [...(block.images || []), { src: "", alt: "", caption: "" }] })}>+ Add photo</button></> : <label className="admin-review-writing-field">{block.type === "heading" ? "Section heading" : block.type === "quote" ? "Quote" : "Paragraph"}<textarea rows={block.type === "paragraph" ? 6 : 2} value={block.text || ""} onChange={(event) => updateReviewBlock(index, { text: event.target.value })} /></label>}
          </fieldset>)}</div>
          <div className="admin-form-actions"><button type="submit" className="btn admin-primary-button" disabled={busy}>{busy ? "Saving…" : "Save review"}</button>{editingReviewSlug && <button type="button" className="admin-cancel-button" onClick={() => { setReviewDraft(blankReview()); setEditingReviewSlug(null); }}>Cancel</button>}</div>
        </form>
        <div className="admin-record-list">{allReviews.map((review) => { const hasSavedChanges = reviewEntries.some((row) => row.slug === review.slug); const isBundled = reviews.some((item) => item.slug === review.slug); return <article className="admin-record-card" key={review.slug}><div><strong>{review.title}</strong><span>{review.route || review.slug}</span><small>{hasSavedChanges ? "Saved in editor" : "Bundled review"}{review.videoID ? " · Video attached" : ""}</small></div><div className="admin-record-actions">{isReviewEditable(review) ? <><button type="button" onClick={() => beginReviewEdit(review)}>Edit</button>{hasSavedChanges && <AdminMoreMenu actionLabel={isBundled ? "Revert saved changes" : "Delete review"} disabled={busy} onAction={() => removeReview(review)} />}</> : <span className="admin-read-only">Read only</span>}</div></article>; })}</div>
      </section>}

      {tab === "ratings" && <section className="admin-panel">
        <div className="admin-panel-heading"><div><h2>Review ratings</h2><p>Set your own category scores from 0 to 10.</p></div><button type="button" className="admin-secondary-button" disabled={busy} onClick={importRatings}>Import ratings from code</button></div>
        <label className="admin-review-select">Choose a review<select value={selectedReviewSlug} onChange={(event) => setSelectedReviewSlug(event.target.value)}>{allReviews.filter((review) => review.slug).map((review) => <option key={review.slug} value={review.slug}>{review.title}</option>)}</select></label>
        {selectedReview && <form className="admin-editor-form admin-rating-form" onSubmit={saveRatings}><h3>{selectedReview.route}</h3><div className="admin-rating-groups">{RATING_GROUPS.map((group) => <fieldset key={group.title}><legend>{group.title}</legend>{group.fields.map(([key, label]) => <label key={key}>{label}<input type="number" min="0" max="10" step="1" value={ratingDraft[key] ?? ""} onChange={(event) => setRatingDraft({ ...ratingDraft, [key]: event.target.value })} placeholder="—" /></label>)}</fieldset>)}</div><div className="admin-form-actions"><button type="submit" className="btn admin-primary-button" disabled={busy}>{busy ? "Saving…" : "Save ratings"}</button></div></form>}
      </section>}

      {tab === "assets" && <section className="admin-panel admin-gallery-panel">
        <div className="admin-panel-heading"><div><h2>Assets library</h2><p>{siteAssets.length} reusable images</p></div></div>
        <form className="admin-editor-form admin-gallery-upload" onSubmit={saveAsset}>
          <h3>Add an image asset</h3>
          <label className="admin-file-picker">Choose an image<input type="file" accept="image/jpeg,image/png,image/webp,image/avif" required onChange={(event) => setAssetFile(event.target.files?.[0] || null)} /></label>
          <p className="admin-field-hint">JPEG, PNG, WebP or AVIF · up to 15 MB</p>
          <label>Image description <span className="admin-optional">(optional)</span><input type="text" maxLength="180" value={assetAltText} onChange={(event) => setAssetAltText(event.target.value)} placeholder="Describe what’s in the image" /></label>
          <div className="admin-form-actions"><button type="submit" className="btn admin-primary-button" disabled={busy || !assetFile}>{busy ? "Uploading…" : "Add to assets"}</button></div>
        </form>
        <div className="admin-uploaded-gallery admin-assets-grid" aria-label="Site image assets">{siteAssets.map((asset) => { const draft = assetDrafts[asset.id] || asset; const used = reviewUsesAsset(asset); return <article className="admin-uploaded-image" key={asset.id}>
          <img src={asset.url} alt={draft.alt_text || ""} />
          <div><label>File name<input value={draft.file_name || ""} onChange={(event) => setAssetDrafts({ ...assetDrafts, [asset.id]: { ...draft, file_name: event.target.value } })} /></label><label>Description<input value={draft.alt_text || ""} onChange={(event) => setAssetDrafts({ ...assetDrafts, [asset.id]: { ...draft, alt_text: event.target.value } })} /></label><input aria-label={`URL for ${asset.file_name}`} readOnly value={asset.url} onFocus={(event) => event.target.select()} /><div className="admin-asset-actions"><button type="button" disabled={busy || !draft.file_name?.trim()} onClick={() => saveAssetDetails(asset)}>Save details</button><AdminMoreMenu actionLabel="Delete asset" disabled={busy || used} onAction={() => removeAsset(asset)} /></div>{used && <small>Used in a saved review</small>}</div>
        </article>; })}</div>
        {siteAssets.length === 0 && <p className="admin-empty">No image assets yet. Upload images here to reuse them in review content.</p>}
      </section>}

      {tab === "gallery" && <section className="admin-panel admin-gallery-panel">
        <div className="admin-panel-heading"><div><h2>Photo gallery</h2><p>{galleryRows.length} uploaded {galleryRows.length === 1 ? "image" : "images"}. Uploaded images appear before code-bundled photos; use Move up and Move down to reorder them.</p></div></div>
        {!galleryReady ? <div className="admin-gallery-setup"><strong>One-time setup needed</strong><p>Run <code>supabase/gallery-storage.sql</code> in your Supabase SQL Editor. This creates the image bucket and limits uploads to your editor account.</p></div> : <>
          <form className="admin-editor-form admin-gallery-upload" onSubmit={saveGalleryImage}>
            <h3>Add a gallery image</h3>
            <label className="admin-file-picker">Choose an image<input type="file" accept="image/jpeg,image/png,image/webp,image/avif" required onChange={(event) => setGalleryFile(event.target.files?.[0] || null)} /></label>
            <p className="admin-field-hint">JPEG, PNG, WebP or AVIF · up to 15 MB</p>
            {galleryPreview && <div className="admin-upload-preview"><img src={galleryPreview} alt="Preview of selected upload" /><span>{galleryFile?.name}</span></div>}
            <label>Image description <span className="admin-optional">(optional)</span><input type="text" maxLength="180" value={galleryAltText} onChange={(event) => setGalleryAltText(event.target.value)} placeholder="Describe what’s in the photo" /></label>
            <div className="admin-form-actions"><button type="submit" className="btn admin-primary-button" disabled={busy || !galleryFile}>{busy ? "Uploading…" : "Add to gallery"}</button></div>
          </form>
          <div className="admin-uploaded-gallery" aria-label="Uploaded gallery images">{galleryRows.map((image, index) => <article className="admin-uploaded-image" key={image.id}>
            <img src={`${process.env.REACT_APP_SUPABASE_URL?.replace(/\/$/, "")}/storage/v1/object/public/gallery-images/${image.storage_path.split("/").map(encodeURIComponent).join("/")}`} alt={image.alt_text || ""} />
            <div><strong>{image.alt_text || image.storage_path.split("-").slice(1).join("-")}</strong><div className="admin-gallery-image-actions"><button type="button" disabled={busy || index === 0} onClick={() => moveGalleryImage(index, -1)}>Move up</button><button type="button" disabled={busy || index === galleryRows.length - 1} onClick={() => moveGalleryImage(index, 1)}>Move down</button><AdminMoreMenu actionLabel="Remove from gallery" disabled={busy} onAction={() => window.confirm("Remove this image from the public gallery?") && withBusy(async () => { await deleteGalleryImage(image); await loadRows(); }, "Image removed from the gallery.")} /></div></div>
          </article>)}</div>
        </>}
      </section>}
      <p className="admin-data-note">Changes sync to the public site after saving. The publishable key is for the site; never put a Supabase secret or service-role key in frontend settings.</p>
    </main>
  );
}

function rowsMessage(items) {
  const count = items.filter((item) => item.categoryRatings && Object.keys(item.categoryRatings).length).length;
  return count ? `Imported ratings for ${count} reviews.` : "There are no ratings in the current code to import yet.";
}

function formatAdminDate(date) {
  if (!date) return "Date not set";
  return new Date(`${date}T12:00:00`).toLocaleDateString("en-GB", { day: "numeric", month: "long", year: "numeric" });
}
