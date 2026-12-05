import { createBrowserRouter, type RouteObject } from 'react-router';
import { AppLayout } from './AppLayout';

const routes: RouteObject[] = [
  {
    path: '/',
    Component: AppLayout,
    children: [
      {
        index: true,
        lazy: async () => {
          const { HomePage } = await import('@/features/home');
          return { Component: HomePage };
        },
      },
      {
        path: 'companion',
        lazy: async () => {
          const { CompanionPage } = await import('@/features/companion');
          return { Component: CompanionPage };
        },
      },
      {
        path: 'everyday',
        lazy: async () => {
          const { EverydayPage } = await import('@/features/everyday');
          return { Component: EverydayPage };
        },
      },
      {
        path: 'everyday/rituals',
        lazy: async () => {
          const { EverydayPage } = await import('@/features/everyday');
          return { Component: () => <EverydayPage activeTool="Rituals" /> };
        },
      },
      {
        path: 'everyday/focus',
        lazy: async () => {
          const { EverydayPage } = await import('@/features/everyday');
          return { Component: () => <EverydayPage activeTool="Focus" /> };
        },
      },
      {
        path: 'everyday/journal',
        lazy: async () => {
          const { EverydayPage } = await import('@/features/everyday');
          return { Component: () => <EverydayPage activeTool="Journal" /> };
        },
      },
      {
        path: 'everyday/sleep',
        lazy: async () => {
          const { EverydayPage } = await import('@/features/everyday');
          return { Component: () => <EverydayPage activeTool="Sleep Journal" /> };
        },
      },
      {
        path: 'everyday/planner',
        lazy: async () => {
          const { EverydayPage } = await import('@/features/everyday');
          return { Component: () => <EverydayPage activeTool="Planner" /> };
        },
      },
      {
        path: 'everyday/statistics',
        lazy: async () => {
          const { EverydayPage } = await import('@/features/everyday');
          return { Component: () => <EverydayPage activeTool="Life Statistics" /> };
        },
      },
      {
        path: 'play',
        lazy: async () => {
          const { PlayPage } = await import('@/features/play');
          return { Component: PlayPage };
        },
      },
      {
        path: 'profile',
        lazy: async () => {
          const { ProfilePage } = await import('@/features/profile');
          return { Component: ProfilePage };
        },
      },
      ...(import.meta.env.DEV
        ? [
            {
              path: 'dev/icons',
              lazy: async () => {
                const { DevIconsPage } = await import('./DevIconsPage');
                return { Component: DevIconsPage };
              },
            },
          ]
        : []),
    ],
  },
];

export const router = createBrowserRouter(routes);
