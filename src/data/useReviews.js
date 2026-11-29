import { useEffect, useState } from "react";
import bundledReviews from "./reviews";
import { getPublicReviews } from "./siteEditorApi";

function reviewTimestamp(review) {
  const value = String(review.date || "").trim();
  const monthYear = /^([a-z]+)\s+(\d{4})$/i.exec(value);
  const timestamp = Date.parse(monthYear ? `${monthYear[1]} 1, ${monthYear[2]}` : value);
  return Number.isFinite(timestamp) ? timestamp : null;
}

export function sortReviewsByDate(reviews) {
  return reviews.map((review, index) => ({ review, index, timestamp: reviewTimestamp(review) }))
    .sort((a, b) => {
      if (a.timestamp === null && b.timestamp === null) return a.index - b.index;
      if (a.timestamp === null) return 1;
      if (b.timestamp === null) return -1;
      return b.timestamp - a.timestamp || a.index - b.index;
    })
    .map(({ review }) => review);
}

export default function useReviews() {
  const [items, setItems] = useState(bundledReviews);
  const [loaded, setLoaded] = useState(false);

  useEffect(() => {
    let active = true;
    getPublicReviews().then((rows) => {
      if (!active) return;
      if (rows) {
        const overrides = new Map(rows.map(({ slug, data }) => [slug, data]));
        const merged = bundledReviews.map((review) => overrides.has(review.slug)
          ? { ...review, ...overrides.get(review.slug) }
          : review);
        const known = new Set(bundledReviews.map((review) => review.slug));
        rows.forEach(({ slug, data }) => { if (!known.has(slug)) merged.push(data); });
        setItems(sortReviewsByDate(merged));
      }
      setLoaded(true);
    });
    return () => { active = false; };
  }, []);

  return { reviews: items, loaded };
}
