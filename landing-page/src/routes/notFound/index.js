import { Link } from 'preact-router/match';
import { route } from 'preact-router';
import { Home, ArrowLeft, Map, Compass } from 'lucide-react';
import style from './style.module.scss';

const NotFound = () => {
  const goBack = () => {
    if (typeof window !== 'undefined' && window.history.length > 1) {
      window.history.back();
    } else {
      route('/');
    }
  };

  return (
    <div class={style.notFound}>
      <div class={style.glow} aria-hidden="true" />

      <div class={style.inner}>
        <div class={style.codeStack}>
          <span class={style.code}>404</span>
          <span class={style.tag}>
            <Compass size={14} />
            Lost in Rwanda
          </span>
        </div>

        <h1>This trail leads nowhere.</h1>
        <p>
          We couldn't find the page you were looking for. It may have moved,
          been retired, or never existed in the first place. Let's get you back
          to safer ground.
        </p>

        <div class={style.actions}>
          <button onClick={goBack} class={style.ghostBtn}>
            <ArrowLeft size={16} />
            Go back
          </button>
          <Link href="/" class={style.primaryBtn}>
            <Home size={16} />
            Back to home
          </Link>
        </div>

        <div class={style.suggestions}>
          <span class={style.suggestionsLabel}>Or explore:</span>
          <Link href="/itinerary"><Map size={14} /> Itineraries</Link>
          <Link href="/about">About us</Link>
          <Link href="/contact">Contact</Link>
        </div>
      </div>
    </div>
  );
};

export default NotFound;
