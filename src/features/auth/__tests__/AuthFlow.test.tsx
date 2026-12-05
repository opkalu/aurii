import { fireEvent, render, screen, waitFor } from '@testing-library/react';
import { createMemoryRouter, RouterProvider } from 'react-router';
import { describe, expect, it, vi, beforeEach } from 'vitest';
import { RequireAuth } from '../RequireAuth';
import { SignInPage } from '../SignInPage';
import { SignUpPage } from '../SignUpPage';
import * as AuthModule from '../authContextDef';

const mockSignInWithPassword = vi.fn();
const mockSignUpWithPassword = vi.fn();
const mockSignInWithMagicLink = vi.fn();

function mockAuthState(overrides: Partial<AuthModule.AuthContextValue> = {}) {
  vi.spyOn(AuthModule, 'useAuth').mockReturnValue({
    session: null,
    user: null,
    loading: false,
    configured: true,
    signInWithPassword: mockSignInWithPassword,
    signUpWithPassword: mockSignUpWithPassword,
    signInWithMagicLink: mockSignInWithMagicLink,
    updatePassword: vi.fn(),
    signOut: vi.fn(),
    ...overrides,
  });
}

describe('Auth routes and forms', () => {
  beforeEach(() => {
    vi.restoreAllMocks();
    mockSignInWithPassword.mockReset();
    mockSignUpWithPassword.mockReset();
    mockSignInWithMagicLink.mockReset();
  });

  it('redirects unauthenticated access from protected routes to /auth/sign-in with redirectTo', async () => {
    mockAuthState({ user: null, loading: false });

    const router = createMemoryRouter(
      [
        {
          path: '/profile',
          element: (
            <RequireAuth>
              <div>Private profile</div>
            </RequireAuth>
          ),
        },
        {
          path: '/auth/sign-in',
          Component: SignInPage,
        },
      ],
      { initialEntries: ['/profile'] },
    );

    render(<RouterProvider router={router} />);

    expect(await screen.findByRole('heading', { name: 'Welcome back' })).toBeInTheDocument();
    expect(router.state.location.pathname).toBe('/auth/sign-in');
    expect(router.state.location.search).toBe('?redirectTo=%2Fprofile');
  });

  it('shows field validation errors and submits valid sign-in credentials', async () => {
    mockAuthState();
    mockSignInWithPassword.mockResolvedValue({ error: null });

    const router = createMemoryRouter(
      [
        { path: '/auth/sign-in', Component: SignInPage },
        { path: '/', Component: () => <h1>Home landed</h1> },
      ],
      { initialEntries: ['/auth/sign-in'] },
    );

    render(<RouterProvider router={router} />);

    fireEvent.click(screen.getByRole('button', { name: 'Sign in' }));
    expect(await screen.findByText('Enter a valid email address.')).toBeInTheDocument();

    fireEvent.change(screen.getByLabelText('Email'), { target: { value: 'traveler@auri.test' } });
    fireEvent.change(screen.getByLabelText('Password'), { target: { value: 'warm-forest-2026' } });
    fireEvent.click(screen.getByRole('button', { name: 'Sign in' }));

    await waitFor(() => {
      expect(mockSignInWithPassword).toHaveBeenCalledWith('traveler@auri.test', 'warm-forest-2026');
    });
  });

  it('shows email confirmation notice after sign up when email confirmation is enabled', async () => {
    mockAuthState();
    mockSignUpWithPassword.mockResolvedValue({ error: null, needsEmailConfirmation: true });

    const router = createMemoryRouter([{ path: '/auth/sign-up', Component: SignUpPage }], {
      initialEntries: ['/auth/sign-up'],
    });

    render(<RouterProvider router={router} />);

    fireEvent.change(screen.getByLabelText('Name'), { target: { value: 'Robin' } });
    fireEvent.change(screen.getByLabelText('Email'), { target: { value: 'robin@auri.test' } });
    fireEvent.change(screen.getByLabelText('Password'), { target: { value: 'forest-kettle-8' } });
    fireEvent.click(screen.getByRole('button', { name: 'Create account' }));

    expect(await screen.findByText(/Check/i)).toBeInTheDocument();
    expect(screen.getByText('robin@auri.test')).toBeInTheDocument();
  });
});
