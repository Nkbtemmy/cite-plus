import { Link } from 'preact-router/match';
import { useState, useEffect } from 'preact/hooks';
import style from './style.module.scss';
import { LEGAL_CONTENT } from './content';
import { ArrowUp, FileText, Shield, Cookie, Calendar } from 'lucide-react';

const ICONS = {
  terms: FileText,
  privacy: Shield,
  cookies: Cookie,
};

const Legal = ({ kind = 'terms' }) => {
  const data = LEGAL_CONTENT[kind] || LEGAL_CONTENT.terms;
  const Icon = ICONS[kind] || FileText;
  const [activeId, setActiveId] = useState(data.sections[0]?.id);

  useEffect(() => {
    setActiveId(data.sections[0]?.id);
  }, [kind]);

  // Highlight section in TOC as user scrolls
  useEffect(() => {
    const handler = () => {
      const offsets = data.sections
        .map((s) => {
          const el = document.getElementById(s.id);
          return { id: s.id, top: el ? el.getBoundingClientRect().top : Infinity };
        })
        .filter((s) => s.top <= 120);
      if (offsets.length) setActiveId(offsets[offsets.length - 1].id);
    };
    window.addEventListener('scroll', handler, { passive: true });
    return () => window.removeEventListener('scroll', handler);
  }, [data]);

  const scrollToTop = () =>
    window.scrollTo({ top: 0, behavior: 'smooth' });

  return (
    <article class={style.legal}>
      <header class={style.legalHero}>
        <div class={style.legalHeroInner}>
          <nav class={style.crumbs} aria-label="Breadcrumb">
            <Link href="/">Home</Link>
            <span aria-hidden="true">/</span>
            <span class={style.crumbActive}>{data.title}</span>
          </nav>

          <div class={style.legalHeroIcon}><Icon size={26} /></div>
          <span class={style.legalEyebrow}>{data.eyebrow}</span>
          <h1>{data.title}</h1>
          <p class={style.legalIntro}>{data.intro}</p>

          <div class={style.legalMeta}>
            <span><Calendar size={14} /> Last updated {data.updated}</span>
            <span class={style.legalMetaSep}>·</span>
            <span>Effective immediately</span>
          </div>

          <div class={style.legalNavLinks}>
            <Link href="/terms" class={kind === 'terms' ? style.legalNavActive : ''}>Terms</Link>
            <Link href="/privacy" class={kind === 'privacy' ? style.legalNavActive : ''}>Privacy</Link>
            <Link href="/cookies" class={kind === 'cookies' ? style.legalNavActive : ''}>Cookies</Link>
          </div>
        </div>
      </header>

      <div class={style.legalBody}>
        <aside class={style.toc} aria-label="Table of contents">
          <h4>Contents</h4>
          <ul>
            {data.sections.map((s) => (
              <li key={s.id}>
                <a
                  href={`#${s.id}`}
                  class={activeId === s.id ? style.tocActive : ''}
                >
                  {s.heading}
                </a>
              </li>
            ))}
          </ul>
        </aside>

        <main class={style.legalContent}>
          {data.sections.map((s) => (
            <section key={s.id} id={s.id} class={style.legalSection}>
              <h2>{s.heading}</h2>
              {s.body.map((para, i) => (
                <p key={i}>{para}</p>
              ))}
            </section>
          ))}

          <div class={style.legalFootCard}>
            <div>
              <strong>Need help?</strong>
              <span>Reach out to our team — we're happy to walk you through anything.</span>
            </div>
            <Link href="/contact" class={style.legalFootCta}>
              Contact us
            </Link>
          </div>
        </main>
      </div>

      <button class={style.backToTop} onClick={scrollToTop} aria-label="Back to top">
        <ArrowUp size={18} />
      </button>
    </article>
  );
};

export default Legal;
