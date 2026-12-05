import { render } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import * as Icons from '../index';

describe('AURI custom icon set', () => {
  it('renders every exported icon on a 24x24 grid with 1.75px rounded strokes', () => {
    const iconComponents = Object.entries(Icons).filter(
      ([name, val]) => name.endsWith('Icon') && typeof val === 'function',
    );

    expect(iconComponents.length).toBeGreaterThanOrEqual(15);

    for (const [name, IconComponent] of iconComponents) {
      const { container } = render(<IconComponent label={name} />);
      const svg = container.querySelector('svg');
      expect(svg, `${name} should render an <svg>`).not.toBeNull();
      expect(svg).toHaveAttribute('viewBox', '0 0 24 24');
      expect(svg).toHaveAttribute('stroke-width', '1.75');
      expect(svg).toHaveAttribute('stroke-linecap', 'round');
      expect(svg).toHaveAttribute('stroke-linejoin', 'round');
    }
  });
});
