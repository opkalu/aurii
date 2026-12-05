import { HomeIcon } from '@/shared/icons';
import { Link } from 'react-router';

/**
 * Phase 1 Home editorial layout benchmark.
 * Shows the real visual hierarchy without fake data or unbuilt action controls.
 */
export function HomePage() {
  return (
    <div style={{ display: 'grid', gap: 'var(--space-6)' }}>
      <header style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'baseline', flexWrap: 'wrap', gap: 'var(--space-3)' }}>
        <div>
          <h1 className="auri-heading-xl">Today</h1>
          <p className="auri-text-muted" style={{ margin: '4px 0 0' }}>
            Quietly arranged around what matters right now.
          </p>
        </div>
        <span className="auri-pillar-tag auri-pillar-tag--companion">
          <HomeIcon size={14} />
          <span>Phase 1 Foundation</span>
        </span>
      </header>

      <div className="auri-home-grid">
        <article className="auri-hero-frame">
          <picture>
            <source
              type="image/avif"
              srcSet="/assets/everyday/overview/hero-640.avif 640w, /assets/everyday/overview/hero-1280.avif 1280w"
              sizes="(max-width: 1023px) 100vw, 60vw"
            />
            <source
              type="image/webp"
              srcSet="/assets/everyday/overview/hero-640.webp 640w, /assets/everyday/overview/hero-1280.webp 1280w"
              sizes="(max-width: 1023px) 100vw, 60vw"
            />
            <img
              src="/assets/everyday/overview/hero-1280.webp"
              alt="A wooden windowsill at morning with a stoneware tea mug, potted herb plant, brass desk clock, and open linen notebook"
              width={1280}
              height={720}
            />
          </picture>
          <div className="auri-hero-caption">
            <div>
              <h2 className="auri-heading-md">Morning windowsill</h2>
              <p className="auri-text-muted" style={{ margin: '4px 0 0', fontSize: 'var(--text-sm)' }}>
                Benchmark destination illustration for the Everyday pillar.
              </p>
            </div>
            <Link to="/everyday" className="auri-btn auri-btn-secondary">
              Open Everyday
            </Link>
          </div>
        </article>

        <div style={{ display: 'grid', gap: 'var(--space-4)' }}>
          <section className="auri-surface" style={{ padding: 'var(--space-6)', display: 'grid', gap: 'var(--space-3)' }}>
            <span className="auri-pillar-tag auri-pillar-tag--companion" style={{ justifySelf: 'start' }}>
              Companion · Nyri
            </span>
            <h2 className="auri-heading-md">Meet Nyri</h2>
            <p className="auri-text-muted" style={{ margin: 0, fontSize: 'var(--text-sm)' }}>
              Nyri’s character design sheet and modular expression layers are ready for review in Companion.
            </p>
            <div>
              <Link to="/companion" className="auri-btn auri-btn-primary">
                Inspect design sheet
              </Link>
            </div>
          </section>

          <section className="auri-surface" style={{ padding: 'var(--space-6)', display: 'grid', gap: 'var(--space-2)' }}>
            <span className="auri-pillar-tag auri-pillar-tag--everyday" style={{ justifySelf: 'start' }}>
              Everyday
            </span>
            <h2 className="auri-heading-md">Your day begins blank</h2>
            <p className="auri-text-muted" style={{ margin: 0, fontSize: 'var(--text-sm)' }}>
              Rituals, Focus, Journal, Sleep, and Planner arrive in Phase 3 with real persistence and zero seeded placeholder data.
            </p>
          </section>
        </div>
      </div>
    </div>
  );
}
