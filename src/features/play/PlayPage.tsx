export function PlayPage() {
  return (
    <div style={{ display: 'grid', gap: 'var(--space-6)' }}>
      <header style={{ display: 'grid', gap: 'var(--space-2)' }}>
        <span className="auri-pillar-tag auri-pillar-tag--play" style={{ justifySelf: 'start' }}>
          Play
        </span>
        <h1 className="auri-heading-xl">Play</h1>
        <p className="auri-text-muted" style={{ margin: 0 }}>
          Chess, online multiplayer cards, and original one-handed minigames arrive in Phase 6 as lazy-loaded modules.
        </p>
      </header>

      <section className="auri-surface" style={{ padding: 'var(--space-6)' }}>
        <h2 className="auri-heading-md">Game shell architecture ready</h2>
        <p className="auri-text-muted" style={{ margin: '8px 0 0', fontSize: 'var(--text-sm)' }}>
          Opening Play does not bundle game code until a specific title is selected.
        </p>
      </section>
    </div>
  );
}
