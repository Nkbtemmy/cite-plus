import { Link } from 'preact-router/match';
import { useState, useEffect } from 'preact/hooks';
import style from './style.module.scss';

const Footer = () => {
  const [path, setPath] = useState(
    typeof window !== 'undefined' ? window.location.pathname : '/'
  );

  useEffect(() => {
    const sync = () => setPath(window.location.pathname);
    window.addEventListener('popstate', sync);
    window.addEventListener('pushstate', sync);
    window.addEventListener('replacestate', sync);
    return () => {
      window.removeEventListener('popstate', sync);
      window.removeEventListener('pushstate', sync);
      window.removeEventListener('replacestate', sync);
    };
  }, []);

  if (
    ['/login', '/register', '/forgetpassword'].includes(path) ||
    path.startsWith('/verify-email/') ||
    path.startsWith('/reset-password/')
  ) {
    return null;
  }

  return (
  <footer class={style.footer}>
    <div class={style.inner}>

      {/* Top: brand + columns */}
      <div class={style.top}>

        {/* Brand column */}
        <div class={style.brand}>
          <div class={style.brandLogo}>
            <span class={style.brandLogoTile}>
              <img src="/assets/citeplus.png" alt="" class={style.brandLogoImg} />
            </span>
            <span class={style.brandName}>CitePlus</span>
            <span class={style.brandTag}>Rwanda</span>
          </div>
          <p class={style.brandDesc}>
            Your gateway to discovering Rwanda's stunning landscapes, mountain gorillas, vibrant culture, and unforgettable adventures.
          </p>
          <div class={style.badge}>
            <span>A product of</span>
            <strong>IMAGE Rwanda</strong>
          </div>
          <div class={style.socials}>
            <a href="#" aria-label="Facebook" class={style.socialBtn}>
              <svg width="16" height="16" viewBox="0 0 24 24" fill="currentColor"><path d="M18 2h-3a5 5 0 0 0-5 5v3H7v4h3v8h4v-8h3l1-4h-4V7a1 1 0 0 1 1-1h3z"/></svg>
            </a>
            <a href="#" aria-label="Twitter / X" class={style.socialBtn}>
              <svg width="16" height="16" viewBox="0 0 24 24" fill="currentColor"><path d="M18.244 2.25h3.308l-7.227 8.26 8.502 11.24H16.17l-5.214-6.817L4.99 21.75H1.68l7.73-8.835L1.254 2.25H8.08l4.713 6.231zm-1.161 17.52h1.833L7.084 4.126H5.117z"/></svg>
            </a>
            <a href="#" aria-label="Instagram" class={style.socialBtn}>
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="2" y="2" width="20" height="20" rx="5" ry="5"/><path d="M16 11.37A4 4 0 1 1 12.63 8 4 4 0 0 1 16 11.37z"/><line x1="17.5" y1="6.5" x2="17.51" y2="6.5"/></svg>
            </a>
            <a href="#" aria-label="LinkedIn" class={style.socialBtn}>
              <svg width="16" height="16" viewBox="0 0 24 24" fill="currentColor"><path d="M16 8a6 6 0 0 1 6 6v7h-4v-7a2 2 0 0 0-2-2 2 2 0 0 0-2 2v7h-4v-7a6 6 0 0 1 6-6zM2 9h4v12H2z"/><circle cx="4" cy="4" r="2"/></svg>
            </a>
          </div>
        </div>

        {/* Link columns */}
        <div class={style.links}>
          <div class={style.col}>
            <h4>Explore</h4>
            <ul>
              <li><Link href="/itinerary">Browse Itineraries</Link></li>
              <li><Link href="/itinerary">Gorilla Trekking</Link></li>
              <li><Link href="/itinerary">Lake Adventures</Link></li>
              <li><Link href="/itinerary">Cultural Tours</Link></li>
              <li><Link href="/itinerary">Coffee Experiences</Link></li>
            </ul>
          </div>

          <div class={style.col}>
            <h4>Plan</h4>
            <ul>
              <li><Link href="/register">Create Account</Link></li>
              <li><Link href="/login">Sign In</Link></li>
              <li><Link href="/create">Create Itinerary</Link></li>
              <li><Link href="/bookings">My Bookings</Link></li>
            </ul>
          </div>

          <div class={style.col}>
            <h4>Company</h4>
            <ul>
              <li><Link href="/about">About Us</Link></li>
              <li><a href="https://imagerwanda.com" target="_blank" rel="noreferrer">Image Rwanda</a></li>
              <li><a href="https://www.visitrwanda.com" target="_blank" rel="noreferrer">Visit Rwanda</a></li>
              <li><Link href="/contact">Contact</Link></li>
            </ul>
          </div>

          <div class={style.col}>
            <h4>Legal</h4>
            <ul>
              <li><Link href="/terms">Terms of Service</Link></li>
              <li><Link href="/privacy">Privacy Policy</Link></li>
              <li><Link href="/cookies">Cookie Policy</Link></li>
            </ul>
          </div>
        </div>
      </div>

      {/* Divider */}
      <div class={style.divider} />

      {/* Bottom bar */}
      <div class={style.bottom}>
        <p class={style.copy}>
          &copy; {new Date().getFullYear()} CitePlus Rwanda. All rights reserved. Powered by <strong>IMAGE Rwanda</strong>.
          <br />
          <small>Reference imagery sourced from <a href="https://www.visitrwanda.com" target="_blank" rel="noreferrer">visitrwanda.com</a>.</small>
        </p>
        <div class={style.visitRwanda}>
          <span>Promoting</span>
          <span class={style.rwandaText}>Visit Rwanda</span>
          <span class={style.rwandaFlag}>🇷🇼</span>
        </div>
      </div>

    </div>
  </footer>
  );
};

export default Footer;
