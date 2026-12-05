import { render, screen } from '@testing-library/react';
import { createMemoryRouter, RouterProvider } from 'react-router';
import { describe, expect, it } from 'vitest';
import { AppLayout } from '../AppLayout';
import { AppProviders } from '../providers';

function renderAt(initialEntry = '/') {
  const router = createMemoryRouter(
    [
      {
        path: '/',
        Component: AppLayout,
        children: [
          { index: true, Component: () => <h1>Today</h1> },
          { path: 'companion', Component: () => <h1>Nyri</h1> },
          { path: 'everyday', Component: () => <h1>Everyday</h1> },
          { path: 'play', Component: () => <h1>Play</h1> },
          { path: 'profile', Component: () => <h1>Profile</h1> },
        ],
      },
    ],
    { initialEntries: [initialEntry] },
  );

  return render(
    <AppProviders>
      <RouterProvider router={router} />
    </AppProviders>,
  );
}

describe('AppLayout', () => {
  it('renders all five primary destinations with accessible current page state', () => {
    renderAt('/everyday');

    const bottomNav = screen.getByRole('navigation', { name: 'Bottom navigation' });
    expect(bottomNav).toBeInTheDocument();

    const everydayLinks = screen.getAllByRole('link', { name: 'Everyday' });
    expect(everydayLinks.length).toBeGreaterThanOrEqual(1);
    for (const link of everydayLinks) {
      expect(link).toHaveAttribute('aria-current', 'page');
    }

    for (const label of ['Home', 'Companion', 'Everyday', 'Play', 'Profile']) {
      expect(screen.getAllByRole('link', { name: label }).length).toBeGreaterThanOrEqual(1);
    }
  });
});
