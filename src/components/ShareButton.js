import React, { useEffect, useState } from "react";

export default function ShareButton({ title, text, url, label = "Share", iconOnly = false, className = "" }) {
  const [copied, setCopied] = useState(false);
  const shareUrl = typeof window === "undefined"
    ? (url || "")
    : new URL(url || window.location.href, window.location.origin).href;

  useEffect(() => {
    if (!copied) return undefined;
    const timer = window.setTimeout(() => setCopied(false), 2200);
    return () => window.clearTimeout(timer);
  }, [copied]);

  const share = async () => {
    const payload = { title, text, url: shareUrl };
    if (typeof navigator !== "undefined" && navigator.share) {
      try {
        await navigator.share(payload);
        return;
      } catch (error) {
        if (error.name === "AbortError") return;
      }
    }

    try {
      if (!navigator.clipboard?.writeText) throw new Error("Clipboard unavailable");
      await navigator.clipboard.writeText(shareUrl);
      setCopied(true);
    } catch {
      window.prompt("Copy this link to share", shareUrl);
    }
  };

  return (
    <button type="button" className={`share-button ${className}`} onClick={share} aria-label={iconOnly ? (copied ? "Link copied" : label) : undefined}>
      {iconOnly ? <svg viewBox="0 0 20 20" aria-hidden="true" focusable="false"><circle cx="15" cy="4" r="2.1" /><circle cx="5" cy="10" r="2.1" /><circle cx="15" cy="16" r="2.1" /><path d="m7 9 6-4M7 11l6 4" /></svg> : copied ? "Link copied" : label}
      <span className="share-button-status" aria-live="polite">{copied ? "Link copied" : ""}</span>
    </button>
  );
}
