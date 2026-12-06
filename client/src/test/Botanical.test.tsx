import { describe, it, expect } from 'vitest';
import { render, screen } from '@testing-library/react';
import { BotanicalBackground } from '../components/common/BotanicalBackground';
import { HeroFallback2D } from '../components/home/HeroFallback2D';

describe('Botanical UI Components', () => {
  it('renders BotanicalBackground SVG leaf graphics and contour waves', () => {
    const { container } = render(<BotanicalBackground variant="hero" />);
    const svgs = container.querySelectorAll('svg');
    expect(svgs.length).toBeGreaterThan(5);
  });

  it('renders HeroFallback2D with Crimson Rose, Monstera Deliciosa, and Snake Plant', () => {
    render(<HeroFallback2D />);
    expect(screen.getByText(/Crimson Rose/i)).toBeInTheDocument();
    expect(screen.getByText(/Monstera Deliciosa/i)).toBeInTheDocument();
    expect(screen.getByText(/Variegated Snake Plant/i)).toBeInTheDocument();
  });
});
