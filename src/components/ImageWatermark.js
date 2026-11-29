import React from "react";

export default function ImageWatermark({ children, className = "" }) {
  return (
    <span className={`watermarked-image ${className}`.trim()}>
      {children}
      <span className="image-copyright-watermark" aria-hidden="true">© Sean FH</span>
    </span>
  );
}
