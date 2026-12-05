import { createBrowserRouter, type RouteObject } from 'react-router';
import { RequireAuth } from '@/features/auth';

const routes: RouteObject[] = [
  {
    path: '/auth/sign-in',
    lazy: async () => {
      const { SignInPage } = await import('@/features/auth/pages');
      return { Component: SignInPage };
    },
  },
  {
    path: '/auth/sign-up',
    lazy: async () => {
      const { SignUpPage } = await import('@/features/auth/pages');
      return { Component: SignUpPage };
    },
  },
  {
    path: '/auth/callback',
    lazy: async () => {
      const { AuthCallbackPage } = await import('@/features/auth/pages');
      return { Component: AuthCallbackPage };
    },
  },
  ...(import.meta.env.DEV
    ? [
        {
          path: '/dev/icons',
          lazy: async () => {
            const { DevIconsPage } = await import('./DevIconsPage');
            return { Component: DevIconsPage };
          },
        },
      ]
    : []),
  {
    path: '/',
    lazy: async () => {
      const { AppLayout } = await import('./AppLayout');
      return {
        Component: () => (
          <RequireAuth>
            <AppLayout />
          </RequireAuth>
        ),
      };
    },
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
    ],
  },
];

export const router = createBrowserRouter(routes);
