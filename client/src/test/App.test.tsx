import { describe, it, expect } from 'vitest';
import { render, screen } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import { ThemeProvider } from '../context/ThemeContext';
import App from '../App';

describe('HomePage Module 1', () => {
  it('renders FarmVision 3D hero headline, CTAs, and core sections', () => {
    render(
      <ThemeProvider>
        <MemoryRouter>
          <App />
        </MemoryRouter>
      </ThemeProvider>
    );

    expect(screen.getByRole('heading', { name: /Grow Smarter\.\s*Live Greener\./i })).toBeInTheDocument();
    expect(screen.getAllByRole('link', { name: /Get Started/i }).length).toBeGreaterThan(0);
    expect(screen.getAllByRole('link', { name: /Explore 3D Garden/i }).length).toBeGreaterThan(0);
    expect(screen.getByText(/Home Garden Mode/i)).toBeInTheDocument();
    expect(screen.getByText(/Agriculture Mode/i)).toBeInTheDocument();
    expect(screen.getByText(/Snap a Leaf\. Understand Possible Stress Faster\./i)).toBeInTheDocument();
    expect(screen.getByText(/Loved by Balcony Gardeners/i)).toBeInTheDocument();
  });
});
