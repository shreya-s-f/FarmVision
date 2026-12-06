import { describe, it, expect, vi } from 'vitest';
import { render, screen, fireEvent } from '@testing-library/react';
import { PlantDetailsOverlay } from '../components/home/hero/PlantDetailsOverlay';
import { HERO_POTS } from '../components/home/hero/HeroPlantModels';

describe('PlantDetailsOverlay', () => {
  it('displays full FarmVision 3D plant telemetry when a pot is selected and closes cleanly', () => {
    const onClose = vi.fn();
    render(<PlantDetailsOverlay activePot={HERO_POTS[0]} onClose={onClose} />);

    expect(screen.getByText('Crimson Rose')).toBeInTheDocument();
    expect(screen.getByText('Rosa gallica')).toBeInTheDocument();
    expect(screen.getByText(/Morning Direct Sun/i)).toBeInTheDocument();
    expect(screen.getByText(/Every 2 days/i)).toBeInTheDocument();

    fireEvent.click(screen.getByRole('button', { name: /Close plant details/i }));
    expect(onClose).toHaveBeenCalledTimes(1);
  });
});
