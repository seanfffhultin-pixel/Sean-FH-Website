const supabaseUrl = process.env.REACT_APP_SUPABASE_URL?.replace(/\/$/, "");
const supabaseKey = process.env.REACT_APP_SUPABASE_PUBLISHABLE_KEY || process.env.REACT_APP_SUPABASE_ANON_KEY;
const sessionStorageKey = "sean-site-editor-session";

export const siteEditorConfigured = Boolean(supabaseUrl && supabaseKey);

function readSession() {
  try { return JSON.parse(window.sessionStorage.getItem(sessionStorageKey) || "null"); }
  catch { return null; }
}

function saveSession(session) {
  if (session) window.sessionStorage.setItem(sessionStorageKey, JSON.stringify(session));
  else window.sessionStorage.removeItem(sessionStorageKey);
}

async function authRequest(path, body, token) {
  const response = await fetch(`${supabaseUrl}/auth/v1/${path}`, {
    method: "POST",
    headers: {
      apikey: supabaseKey,
      "Content-Type": "application/json",
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
    },
    body: JSON.stringify(body),
  });
  const result = await response.json().catch(() => ({}));
  if (!response.ok) throw new Error(result.msg || result.message || result.error_description || "Authentication failed.");
  return result;
}

async function freshSession() {
  let session = readSession();
  if (!session?.access_token) return null;
  if (session.expires_at && session.expires_at < Math.floor(Date.now() / 1000) + 60 && session.refresh_token) {
    try {
      const refreshed = await authRequest("token?grant_type=refresh_token", { refresh_token: session.refresh_token });
      session = { ...refreshed, expires_at: Math.floor(Date.now() / 1000) + (refreshed.expires_in || 3600) };
      saveSession(session);
    } catch {
      saveSession(null);
      return null;
    }
  }
  return session;
}

async function restRequest(path, { method = "GET", body, session, prefer } = {}) {
  if (!siteEditorConfigured) throw new Error("Supabase is not configured yet.");
  const currentSession = session === false ? null : (session || await freshSession());
  const response = await fetch(`${supabaseUrl}/rest/v1/${path}`, {
    method,
    headers: {
      apikey: supabaseKey,
      ...(currentSession?.access_token ? { Authorization: `Bearer ${currentSession.access_token}` } : {}),
      "Content-Type": "application/json",
      ...(prefer ? { Prefer: prefer } : {}),
    },
    ...(body === undefined ? {} : { body: JSON.stringify(body) }),
  });
  if (response.status === 204) return null;
  const result = await response.json().catch(() => null);
  if (!response.ok) throw new Error(result?.message || result?.details || "Could not save changes.");
  return result;
}

export async function signInToEditor(email, password) {
  const result = await authRequest("token?grant_type=password", { email, password });
  const session = { ...result, expires_at: Math.floor(Date.now() / 1000) + (result.expires_in || 3600) };
  saveSession(session);
  return session;
}

export async function signOutOfEditor() {
  const session = await freshSession();
  try { if (session) await authRequest("logout", {}, session.access_token); }
  finally { saveSession(null); }
}

export async function getEditorSession() {
  return freshSession();
}

export async function verifyEditorAccess(session) {
  const rows = await restRequest(`site_admins?select=user_id&user_id=eq.${encodeURIComponent(session.user.id)}`, { session });
  return rows.length > 0;
}

export async function getEditorRows(table) {
  const order = table === "flight_entries" ? "date.desc" : table === "airport_entries" ? "code.asc" : table === "gallery_images" ? "sort_order.asc,created_at.desc" : table === "site_assets" ? "created_at.desc" : "slug.asc";
  const rows = await restRequest(`${table}?select=*&order=${order}`);
  return table === "site_assets" ? rows.map((row) => ({ ...row, url: galleryPublicUrl(row.storage_path) })) : rows;
}

export async function saveEditorRows(table, rows) {
  if (!rows.length) return;
  const conflictKey = table === "flight_entries" || table === "gallery_images" || table === "site_assets" ? "id" : table === "airport_entries" ? "code" : "slug";
  await restRequest(`${table}?on_conflict=${conflictKey}`, {
    method: "POST",
    body: rows,
    prefer: "resolution=merge-duplicates,return=minimal",
  });
}

export async function saveEditorRow(table, row) {
  await saveEditorRows(table, [row]);
}

export async function updateEditorRow(table, key, value, changes) {
  await restRequest(`${table}?${key}=eq.${encodeURIComponent(value)}`, {
    method: "PATCH",
    body: changes,
    prefer: "return=minimal",
  });
}

export async function deleteEditorRow(table, key, value) {
  await restRequest(`${table}?${key}=eq.${encodeURIComponent(value)}`, { method: "DELETE", prefer: "return=minimal" });
}

export async function getPublicFlights() {
  if (!siteEditorConfigured) return null;
  try {
    const rows = await restRequest("flight_entries?select=id,date,from_code,to_code,airline,flight,aircraft,registration,video_id&order=date.desc", { session: false });
    return rows.map(({ from_code, to_code, video_id, ...flight }) => ({ ...flight, from: from_code, to: to_code, videoID: video_id || "" }));
  } catch { return null; }
}

export async function getPublicAirports() {
  if (!siteEditorConfigured) return null;
  try {
    return await restRequest("airport_entries?select=code,name,city,longitude,latitude", { session: false });
  } catch { return null; }
}

export async function getPublicReviewRatings(slug) {
  if (!siteEditorConfigured) return null;
  try {
    const rows = await restRequest(`review_ratings?select=category_ratings&slug=eq.${encodeURIComponent(slug)}`, { session: false });
    return rows[0]?.category_ratings || null;
  } catch { return null; }
}

export async function getPublicReviews() {
  if (!siteEditorConfigured) return null;
  try {
    return await restRequest("review_entries?select=slug,data&order=slug.asc", { session: false });
  } catch { return null; }
}

export async function getPublicSiteAssets() {
  if (!siteEditorConfigured) return null;
  try {
    const rows = await restRequest("site_assets?select=id,storage_path,file_name,alt_text,content_type,created_at&order=created_at.desc", { session: false });
    return rows.map((row) => ({ ...row, url: galleryPublicUrl(row.storage_path) }));
  } catch { return null; }
}

const galleryBucket = "gallery-images";
const galleryImageTypes = new Set(["image/jpeg", "image/png", "image/webp", "image/avif"]);

function galleryPublicUrl(path) {
  return `${supabaseUrl}/storage/v1/object/public/${galleryBucket}/${path.split("/").map(encodeURIComponent).join("/")}`;
}

async function removeGalleryObject(path, session) {
  const response = await fetch(`${supabaseUrl}/storage/v1/object/${galleryBucket}`, {
    method: "DELETE",
    headers: {
      apikey: supabaseKey,
      Authorization: `Bearer ${session.access_token}`,
      "Content-Type": "application/json",
    },
    body: JSON.stringify({ prefixes: [path] }),
  });
  if (!response.ok) {
    const result = await response.json().catch(() => ({}));
    throw new Error(result.message || result.error || "Could not remove the gallery image file.");
  }
}

export async function getPublicGalleryImages() {
  if (!siteEditorConfigured) return null;
  try {
    const rows = await restRequest("gallery_images?select=id,storage_path,alt_text,sort_order,created_at&order=sort_order.asc,created_at.desc", { session: false });
    return rows.map((row) => ({ ...row, url: galleryPublicUrl(row.storage_path) }));
  } catch { return null; }
}

export async function uploadGalleryImage(file, altText = "") {
  if (!siteEditorConfigured) throw new Error("Supabase is not configured yet.");
  if (!galleryImageTypes.has(file.type)) throw new Error("Choose a JPEG, PNG, WebP or AVIF image.");
  if (file.size > 15 * 1024 * 1024) throw new Error("Choose an image smaller than 15 MB.");

  const session = await freshSession();
  if (!session?.access_token) throw new Error("Your editor session has expired. Sign in again and retry.");
  const safeName = file.name.normalize("NFKD").replace(/[^a-zA-Z0-9._-]+/g, "-").replace(/^-+|-+$/g, "") || "photo";
  const unique = window.crypto?.randomUUID?.() || `${Date.now()}-${Math.random().toString(36).slice(2)}`;
  const path = `${unique}-${safeName}`;
  const response = await fetch(`${supabaseUrl}/storage/v1/object/${galleryBucket}/${encodeURIComponent(path)}`, {
    method: "POST",
    headers: {
      apikey: supabaseKey,
      Authorization: `Bearer ${session.access_token}`,
      "Content-Type": file.type,
      "x-upsert": "false",
    },
    body: file,
  });
  if (!response.ok) {
    const result = await response.json().catch(() => ({}));
    throw new Error(result.message || result.error || "Upload failed. Check that the gallery storage SQL has been run.");
  }

  try {
    const rows = await restRequest("gallery_images?select=id,storage_path,alt_text,sort_order,created_at", {
      method: "POST",
      session,
      body: { storage_path: path, alt_text: altText.trim() },
      prefer: "return=representation",
    });
    return { ...rows[0], url: galleryPublicUrl(path) };
  } catch (error) {
    await removeGalleryObject(path, session).catch(() => {});
    throw error;
  }
}

export async function uploadSiteAsset(file, altText = "") {
  if (!siteEditorConfigured) throw new Error("Supabase is not configured yet.");
  if (!galleryImageTypes.has(file.type)) throw new Error("Choose a JPEG, PNG, WebP or AVIF image.");
  if (file.size > 15 * 1024 * 1024) throw new Error("Choose an image smaller than 15 MB.");
  const session = await freshSession();
  if (!session?.access_token) throw new Error("Your editor session has expired. Sign in again and retry.");
  const safeName = file.name.normalize("NFKD").replace(/[^a-zA-Z0-9._-]+/g, "-").replace(/^-+|-+$/g, "") || "review-photo";
  const unique = window.crypto?.randomUUID?.() || `${Date.now()}-${Math.random().toString(36).slice(2)}`;
  const path = `assets/${unique}-${safeName}`;
  const response = await fetch(`${supabaseUrl}/storage/v1/object/${galleryBucket}/${path.split("/").map(encodeURIComponent).join("/")}`, {
    method: "POST",
    headers: { apikey: supabaseKey, Authorization: `Bearer ${session.access_token}`, "Content-Type": file.type, "x-upsert": "false" },
    body: file,
  });
  if (!response.ok) {
    const result = await response.json().catch(() => ({}));
    throw new Error(result.message || result.error || "Image upload failed. Check the image storage setup.");
  }
  try {
    const rows = await restRequest("site_assets?select=id,storage_path,file_name,alt_text,content_type,created_at", {
      method: "POST",
      session,
      body: { storage_path: path, file_name: safeName, alt_text: altText.trim(), content_type: file.type },
      prefer: "return=representation",
    });
    return { ...rows[0], url: galleryPublicUrl(path) };
  } catch (error) {
    await removeGalleryObject(path, session).catch(() => {});
    throw error;
  }
}

export async function deleteGalleryImage(image) {
  const session = await freshSession();
  if (!session?.access_token) throw new Error("Your editor session has expired. Sign in again and retry.");
  await removeGalleryObject(image.storage_path, session);
  await restRequest(`gallery_images?id=eq.${encodeURIComponent(image.id)}`, {
    method: "DELETE",
    session,
    prefer: "return=minimal",
  });
}

export async function deleteSiteAsset(asset) {
  const session = await freshSession();
  if (!session?.access_token) throw new Error("Your editor session has expired. Sign in again and retry.");
  await removeGalleryObject(asset.storage_path, session);
  await restRequest(`site_assets?id=eq.${encodeURIComponent(asset.id)}`, {
    method: "DELETE",
    session,
    prefer: "return=minimal",
  });
}
