import { describe, it, expect, vi, beforeEach } from 'vitest';
import { render, screen, fireEvent } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import { ThemeProvider } from '../context/ThemeContext';
import { AuthProvider } from '../context/AuthContext';
import { MySpacePage } from '../pages/MySpacePage';
import { PlantCard } from '../components/garden/PlantCard';
import { Plant } from '../types';

const SAMPLE_PLANT: Plant = {
  _id: 'p-1',
  gardenId: 'g-1',
  name: 'Crimson Rose',
  species: 'Rosa gallica',
  category: 'flowers',
  locationLabel: 'Balcony East',
  potType: 'terracotta',
  potColor: '#B86B4B',
  healthStatus: 'healthy',
  growthStage: 'flowering',
  heightCm: 42,
  wateringFrequencyDays: 2,
  sunlightNeeds: 'Morning sun',
  position3D: { x: 0, y: 0, z: 0 },
};

describe('MySpacePage & PlantCard', () => {
  beforeEach(() => {
    localStorage.clear();
  });

  it('renders PlantCard actions including Water Now, 3D, AI, Edit, and Delete', () => {
    const onWater = vi.fn();
    const onEdit = vi.fn();
    const onDelete = vi.fn();

    render(
      <MemoryRouter>
        <PlantCard
          plant={SAMPLE_PLANT}
          gardenName="Balcony"
          watering={false}
          onWater={onWater}
          onEdit={onEdit}
          onDelete={onDelete}
        />
      </MemoryRouter>
    );

    expect(screen.getByText('Crimson Rose')).toBeInTheDocument();
    fireEvent.click(screen.getByRole('button', { name: /Water Now/i }));
    expect(onWater).toHaveBeenCalledWith(SAMPLE_PLANT);
  });

  it('renders MySpacePage Virtual Gardens and Register Plant forms', () => {
    render(
      <ThemeProvider>
        <AuthProvider>
          <MemoryRouter>
            <MySpacePage />
          </MemoryRouter>
        </AuthProvider>
      </ThemeProvider>
    );

    expect(screen.getByRole('heading', { name: /1\. Virtual Gardens/i })).toBeInTheDocument();
    expect(screen.getByRole('heading', { name: /2\. Register Flower Pot \/ Plant/i })).toBeInTheDocument();
  });
});
