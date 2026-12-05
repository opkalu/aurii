/**
 * Companion destination shell for Phase 1 review: presents Nyri's character design sheet.
 */
export function CompanionPage() {
  return (
    <div style={{ display: 'grid', gap: 'var(--space-6)' }}>
      <header style={{ display: 'grid', gap: 'var(--space-2)' }}>
        <span className="auri-pillar-tag auri-pillar-tag--companion" style={{ justifySelf: 'start' }}>
          Companion
        </span>
        <h1 className="auri-heading-xl">Nyri</h1>
        <p className="auri-text-muted" style={{ margin: 0 }}>
          Original character design sheet: front and three-quarter silhouettes, accessory anchors, scale checks, and seven expressions.
        </p>
      </header>

      <figure className="auri-surface" style={{ margin: 0, padding: 'var(--space-4)', overflow: 'hidden' }}>
        <img
          src="/assets/companion/nyri-design-sheet.svg"
          alt="Nyri character design sheet showing front view with anchor points, three-quarter view, 48px to 160px scale readability, and seven facial expressions"
          width={1200}
          height={900}
          style={{ width: '100%', height: 'auto', borderRadius: 'var(--radius-md)' }}
        />
      </figure>
    </div>
  );
}
