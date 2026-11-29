import React from 'react';
import { Link } from 'react-router-dom';
import ShareButton from './ShareButton';

const MERVA_WEBSITE_URL = 'https://merva-dev.vercel.app';
const MERVA_LOGO_SRC = '/assets/merva-logo.png';

function MervaFooterLink() {
  const [logoLoaded, setLogoLoaded] = React.useState(false);
  const [logoFailed, setLogoFailed] = React.useState(false);
  if (!MERVA_WEBSITE_URL) return null;

  return (
    <div className="footer-merva-credit">
      <span>from</span>
      {!logoLoaded && <span className="footer-merva-wordmark">Merva</span>}
      {!logoFailed && <a href={MERVA_WEBSITE_URL} className="footer-merva-logo-link" target="_blank" rel="noreferrer" aria-label="Merva website (opens in a new tab)">
        <img src={MERVA_LOGO_SRC} alt="Merva" onLoad={() => setLogoLoaded(true)} onError={() => setLogoFailed(true)} />
      </a>}
    </div>
  );
}

export default function Footer() {
  return (
    <footer className="footer">
      <div className="footer-content">
        <div className="footer-copyright-group">
          <p>© 2026 Sean FH</p>
          <MervaFooterLink />
        </div>
        
        <nav className="footer-links" aria-label="Footer links">
          <Link to="/about" className="footer-link">About</Link>
          <Link to="/privacy" className="footer-link">Privacy</Link>
          <ShareButton title="Sean FH" text="Take a look at my travel website." url="/" label="Share site" className="footer-link footer-share-button" />
        </nav>
      </div>

      <img src="/assets/logo512 (1).png" alt="Sean FH Logo" className="footer-logo" />
    </footer>
  );
}
