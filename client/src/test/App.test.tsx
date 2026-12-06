import { describe, it, expect } from 'vitest';
import { render, screen } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import { ThemeProvider } from '../context/ThemeContext';
import { AuthProvider } from '../context/AuthContext';
import App from '../App';

describe('HomePage & Auth Module', () => {
  it('renders FarmVision 3D hero headline, CTAs, and core sections', () => {
    render(
      <ThemeProvider>
        <AuthProvider>
          <MemoryRouter>
            <App />
          </MemoryRouter>
        </AuthProvider>
      </ThemeProvider>
    );

    expect(screen.getByRole('heading', { name: /Grow Smarter\.\s*Live Greener\./i })).toBeInTheDocument();
    expect(screen.getAllByRole('link', { name: /Get Started/i }).length).toBeGreaterThan(0);
    expect(screen.getAllByRole('link', { name: /Explore 3D Garden/i }).length).toBeGreaterThan(0);
    expect(screen.getByText(/Crimson Rose/i)).toBeInTheDocument();
  });

  it('redirects unauthenticated users from /dashboard to /login', () => {
    localStorage.removeItem('fv_token');
    render(
      <ThemeProvider>
        <AuthProvider>
          <MemoryRouter initialEntries={['/dashboard']}>
            <App />
          </MemoryRouter>
        </AuthProvider>
      </ThemeProvider>
    );

    expect(screen.getByRole('heading', { name: /Sign in to FarmVision 3D/i })).toBeInTheDocument();
  });

  it('renders 3D Explorer with 2D fallback in headless test environment', () => {
    localStorage.removeItem('fv_token');
    render(
      <ThemeProvider>
        <AuthProvider>
          <MemoryRouter initialEntries={['/explorer']}>
            <App />
          </MemoryRouter>
        </AuthProvider>
      </ThemeProvider>
    );

    expect(screen.getByText(/2D Interactive Map Fallback/i)).toBeInTheDocument();
    expect(screen.getAllByText(/Heritage Rose/i).length).toBeGreaterThan(0);
  });
});
