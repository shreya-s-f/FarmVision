import { Plant } from '../../types';

export const PLANT_PRESETS = [
  { name: 'Rose', species: 'Rosa', category: 'flowers', potColor: '#B86B4B', sunlightNeeds: 'Morning direct sun' },
  { name: 'Jasmine', species: 'Jasminum', category: 'flowers', potColor: '#D8D4C5', sunlightNeeds: 'Bright morning sun' },
  { name: 'Hibiscus', species: 'Hibiscus rosa-sinensis', category: 'flowers', potColor: '#C25B4E', sunlightNeeds: 'Full sun' },
  { name: 'Tulsi', species: 'Ocimum tenuiflorum', category: 'medicinal', potColor: '#B86B4B', sunlightNeeds: 'Full sun' },
  { name: 'Aloe Vera', species: 'Aloe barbadensis', category: 'medicinal', potColor: '#4E6B5C', sunlightNeeds: 'Bright indirect light' },
  { name: 'Money Plant', species: 'Epipremnum aureum', category: 'indoor', potColor: '#D8D4C5', sunlightNeeds: 'Indirect light' },
  { name: 'Snake Plant', species: 'Dracaena trifasciata', category: 'indoor', potColor: '#244A38', sunlightNeeds: 'Low to bright indirect' },
  { name: 'Marigold', species: 'Tagetes', category: 'flowers', potColor: '#B86B4B', sunlightNeeds: 'Full sun' },
] as const;

export const EMPTY_PLANT_FORM = {
  name: '',
  species: '',
  category: 'flowers' as Plant['category'],
  locationLabel: 'Balcony Shelf',
  potType: 'terracotta' as Plant['potType'],
  potColor: '#B86B4B',
  healthStatus: 'healthy' as Plant['healthStatus'],
  growthStage: 'vegetative' as Plant['growthStage'],
  heightCm: 28,
  wateringFrequencyDays: 2,
  sunlightNeeds: 'Moderate morning sun',
  notes: '',
  photoUrl: '',
};
