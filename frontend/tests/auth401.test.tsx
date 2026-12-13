/**
 * Item 7 — Frontend 401 redirect tests (RED)
 *
 * When any protected API call returns 401, the user must be:
 *   1. Logged out (token cleared from localStorage)
 *   2. Shown a "Session expired" message on the login page
 *   3. Redirected to the login screen
 *
 * The redirect must NOT fire for a failed login attempt (which also returns 401).
 */
import { act, render, screen, waitFor } from '@testing-library/react';
import { describe, expect, it, vi, beforeEach, afterEach } from 'vitest';
import { apiClient } from '../src/api/client';

// ── helpers ──────────────────────────────────────────────────────────────────

function setStoredAuth(token: string) {
  localStorage.setItem(
    'eventpulse_auth',
    JSON.stringify({ token, user: { id: 'u1', name: 'Test', email: 'a@b.com', role: 'user' } })
  );
}

// ── tests ─────────────────────────────────────────────────────────────────────

describe('API client — 401 / session-expiry handling', () => {
  beforeEach(() => {
    localStorage.clear();
    // Reset any registered onUnauthorized handler between tests
    apiClient.setOnUnauthorized(null);
  });

  it('apiClient exposes a setOnUnauthorized() method', () => {
    expect(typeof apiClient.setOnUnauthorized).toBe('function');
  });

  it('calls the registered onUnauthorized callback when a protected request returns 401', async () => {
    const handler = vi.fn();
    apiClient.setOnUnauthorized(handler);

    // Stub fetch to return 401
    const fetchSpy = vi.spyOn(globalThis, 'fetch').mockResolvedValueOnce(
      new Response(JSON.stringify({ error: 'Token expired' }), {
        status: 401,
        headers: { 'Content-Type': 'application/json' },
      })
    );

    // getEvents is a protected call — should trigger the handler
    await expect(apiClient.getEvents('stale-token')).rejects.toThrow();
    expect(handler).toHaveBeenCalledOnce();

    fetchSpy.mockRestore();
  });

  it('does NOT call onUnauthorized when login itself returns 401 (wrong password)', async () => {
    const handler = vi.fn();
    apiClient.setOnUnauthorized(handler);

    const fetchSpy = vi.spyOn(globalThis, 'fetch').mockResolvedValueOnce(
      new Response(JSON.stringify({ error: 'Invalid credentials' }), {
        status: 401,
        headers: { 'Content-Type': 'application/json' },
      })
    );

    // login is an auth call — must NOT trigger the handler
    await expect(apiClient.login({ email: 'a@b.com', password: 'wrong' })).rejects.toThrow();
    expect(handler).not.toHaveBeenCalled();

    fetchSpy.mockRestore();
  });

  it('does NOT call onUnauthorized when register returns an error', async () => {
    const handler = vi.fn();
    apiClient.setOnUnauthorized(handler);

    const fetchSpy = vi.spyOn(globalThis, 'fetch').mockResolvedValueOnce(
      new Response(JSON.stringify({ error: 'Already exists' }), {
        status: 409,
        headers: { 'Content-Type': 'application/json' },
      })
    );

    await expect(
      apiClient.register({ name: 'X', email: 'a@b.com', password: 'pass123' })
    ).rejects.toThrow();
    expect(handler).not.toHaveBeenCalled();

    fetchSpy.mockRestore();
  });
});

describe('AuthContext — session expiry wires through to logout', () => {
  beforeEach(() => {
    localStorage.clear();
    apiClient.setOnUnauthorized(null);
  });

  it('AuthContext registers logout as onUnauthorized handler on mount', async () => {
    // We import App lazily here to avoid module-level side-effects
    const { BrowserRouter } = await import('react-router-dom');
    const { AuthProvider, useAuth } = await import('../src/context/AuthContext');
    const { act } = await import('@testing-library/react');
    const React = await import('react');

    let capturedHandler: (() => void) | null = null;
    const originalSet = apiClient.setOnUnauthorized.bind(apiClient);
    vi.spyOn(apiClient, 'setOnUnauthorized').mockImplementation((fn) => {
      capturedHandler = fn;
      originalSet(fn);
    });

    function Probe() {
      const { logout } = useAuth();
      return React.createElement('button', { onClick: logout, children: 'logout' });
    }

    render(
      React.createElement(BrowserRouter, null,
        React.createElement(AuthProvider, null,
          React.createElement(Probe)
        )
      )
    );

    await waitFor(() => {
      expect(capturedHandler).not.toBeNull();
    });

    // Calling the handler should clear auth state
    setStoredAuth('some-token');
    expect(localStorage.getItem('eventpulse_auth')).not.toBeNull();

    act(() => {
      capturedHandler!();
    });

    expect(localStorage.getItem('eventpulse_auth')).toBeNull();

    vi.restoreAllMocks();
  });
});

describe('Session expired banner — user sees message after 401 redirect', () => {
  afterEach(() => {
    localStorage.clear();
    apiClient.setOnUnauthorized(null);
    vi.restoreAllMocks();
  });

  it('shows "Session expired" on the login page after onUnauthorized fires', async () => {
    vi.spyOn(globalThis, 'fetch').mockResolvedValue(
      new Response(JSON.stringify({ events: [] }), {
        status: 200,
        headers: { 'Content-Type': 'application/json' },
      })
    );

    // Plant a valid-looking stored session so AuthContext starts authenticated
    localStorage.setItem(
      'eventpulse_auth',
      JSON.stringify({
        token: 'fake-jwt',
        user: { id: 'u1', name: 'Test User', email: 'test@test.com', role: 'user' },
      })
    );

    // Capture the handler that AuthContext registers
    let registeredHandler: (() => void) | null = null;
    const originalSet = apiClient.setOnUnauthorized.bind(apiClient);
    vi.spyOn(apiClient, 'setOnUnauthorized').mockImplementation((fn) => {
      registeredHandler = fn;
      originalSet(fn);
    });

    // Render the full App — it starts authenticated
    const { default: App } = await import('../src/App');
    let container!: ReturnType<typeof render>;
    act(() => {
      container = render(<App />);
    });

    // AuthContext mounts and registers its handler
    await waitFor(() => {
      expect(registeredHandler).not.toBeNull();
    });

    // The login heading should NOT be visible while authenticated
    expect(screen.queryByRole('heading', { name: /sign in to your account/i })).toBeNull();

    // Fire the onUnauthorized callback (simulates expired-token 401)
    act(() => {
      registeredHandler!();
    });

    // User should now see the login page with the Session expired banner
    await waitFor(() => {
      expect(screen.getByText(/session expired/i)).toBeInTheDocument();
    });

    // localStorage must be cleared
    expect(localStorage.getItem('eventpulse_auth')).toBeNull();

    container.unmount();
  }, 15000);
});
