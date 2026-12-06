import { describe, it, expect } from 'vitest';
import { render, screen } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import { ThemeProvider } from '../context/ThemeContext';
import App from '../App';

describe('App shell', () => {
  it('renders FarmVision 3D tagline', () => {
    render(
      <ThemeProvider>
        <MemoryRouter>
          <App />
        </MemoryRouter>
      </ThemeProvider>
    );
    expect(screen.getByText(/Grow Smarter\. Live Greener\./i)).toBeInTheDocument();
  });
});
