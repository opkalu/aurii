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
          const { RitualsPage } = await import('@/features/everyday/RitualsPage');
          return { Component: RitualsPage };
        },
      },
      {
        path: 'everyday/focus',
        lazy: async () => {
          const { FocusPage } = await import('@/features/everyday/FocusPage');
          return { Component: FocusPage };
        },
      },
      {
        path: 'everyday/journal',
        lazy: async () => {
          const { JournalPage } = await import('@/features/everyday/JournalPage');
          return { Component: JournalPage };
        },
      },
      {
        path: 'everyday/sleep',
        lazy: async () => {
          const { SleepPage } = await import('@/features/everyday/SleepPage');
          return { Component: SleepPage };
        },
      },
      {
        path: 'everyday/planner',
        lazy: async () => {
          const { PlannerPage } = await import('@/features/everyday/PlannerPage');
          return { Component: PlannerPage };
        },
      },
      {
        path: 'everyday/statistics',
        lazy: async () => {
          const { StatisticsPage } = await import('@/features/everyday/StatisticsPage');
          return { Component: StatisticsPage };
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
