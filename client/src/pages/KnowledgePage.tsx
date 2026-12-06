import React, { useCallback, useEffect, useState } from 'react';
import { BookOpen, Search, Clock } from 'lucide-react';
import { AppShell } from '../components/layout/AppShell';
import { Navbar } from '../components/layout/Navbar';
import { useAuth } from '../context/AuthContext';
import { apiRequest } from '../services/api';

interface Article {
  _id: string;
  title: string;
  category: string;
  summary: string;
  content: string;
  tags: string[];
  readMinutes: number;
}

const CATEGORIES = [
  { value: '', label: 'All Topics' },
  { value: 'flower_gardening', label: 'Flower Gardening' },
  { value: 'indoor_plants', label: 'Indoor Plants' },
  { value: 'balcony_gardening', label: 'Balcony Gardening' },
  { value: 'vegetable_cultivation', label: 'Vegetables' },
  { value: 'organic_gardening', label: 'Organic Gardening' },
  { value: 'plant_diseases', label: 'Plant Diseases' },
  { value: 'seasonal_planting', label: 'Seasonal Planting' },
  { value: 'fertilizer_guides', label: 'Fertilizers' },
  { value: 'watering_techniques', label: 'Watering' },
  { value: 'sustainable_farming', label: 'Sustainable Farming' },
];

export const KnowledgePage: React.FC = () => {
  const { user } = useAuth();
  const [articles, setArticles] = useState<Article[]>([]);
  const [search, setSearch] = useState('');
  const [category, setCategory] = useState('');
  const [selected, setSelected] = useState<Article | null>(null);
  const [loading, setLoading] = useState(true);

  const loadArticles = useCallback(async () => {
    setLoading(true);
    try {
      const res = await apiRequest<{ articles: Article[] }>(
        `/knowledge?category=${encodeURIComponent(category)}&search=${encodeURIComponent(search)}`
      );
      setArticles(res.articles);
    } finally {
      setLoading(false);
    }
  }, [category, search]);

  useEffect(() => {
    loadArticles();
  }, [loadArticles]);

  const body = (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center gap-3">
        <div className="relative flex-1 min-w-[220px]">
          <Search className="pointer-events-none absolute left-3.5 top-3 h-4 w-4 text-forest-green/50 dark:text-sage-green/60" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search guides, pests, fertilizers..."
            className="input-field pl-10"
          />
        </div>
        <select
          value={category}
          onChange={(e) => setCategory(e.target.value)}
          className="input-field w-56"
        >
          {CATEGORIES.map((c) => (
            <option key={c.value} value={c.value}>
              {c.label}
            </option>
          ))}
        </select>
      </div>

      {selected && (
        <div className="glass-card rounded-3xl p-8 space-y-4 border-lime-accent/35">
          <div className="flex items-start justify-between gap-4">
            <div>
              <span className="text-xs font-bold uppercase tracking-wider text-lime-accent">
                {selected.category.replace(/_/g, ' ')}
              </span>
              <h2 className="font-heading text-2xl font-bold mt-1">{selected.title}</h2>
            </div>
            <button
              type="button"
              onClick={() => setSelected(null)}
              className="btn-secondary py-1.5 px-3 text-xs"
            >
              Close
            </button>
          </div>
          <p className="text-sm leading-relaxed text-forest-green/90 dark:text-cream/90">
            {selected.content}
          </p>
        </div>
      )}

      {loading ? (
        <div className="glass-card rounded-3xl p-8 text-center text-sm">Loading guides...</div>
      ) : (
        <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {articles.map((art) => (
            <div
              key={art._id}
              className="glass-card rounded-3xl p-6 flex flex-col justify-between space-y-4"
            >
              <div className="space-y-2.5">
                <div className="flex items-center justify-between text-[11px] font-semibold uppercase tracking-wider text-forest-green/70 dark:text-lime-accent">
                  <span>{art.category.replace(/_/g, ' ')}</span>
                  <span className="inline-flex items-center gap-1">
                    <Clock className="h-3 w-3" />
                    {art.readMinutes} min
                  </span>
                </div>
                <h3 className="font-heading text-lg font-bold">{art.title}</h3>
                <p className="text-xs leading-relaxed text-forest-green/80 dark:text-sage-green">
                  {art.summary}
                </p>
              </div>
              <button
                type="button"
                onClick={() => setSelected(art)}
                className="btn-secondary py-2 px-4 text-xs w-fit"
              >
                <BookOpen className="h-3.5 w-3.5" />
                Read Guide
              </button>
            </div>
          ))}
        </div>
      )}
    </div>
  );

  if (user) {
    return (
      <AppShell
        title="Plant Knowledge Hub"
        subtitle="Practical horticultural and sustainable farming guides"
      >
        {body}
      </AppShell>
    );
  }

  return (
    <div className="min-h-screen w-full bg-cream dark:bg-dark-bg text-deep-green dark:text-cream">
      <Navbar />
      <main className="w-full px-4 py-10 sm:px-8 lg:px-12 xl:px-16 space-y-6">
        <div>
          <h1 className="font-heading text-3xl font-bold">Plant Knowledge Hub</h1>
          <p className="text-sm text-forest-green/75 dark:text-sage-green">
            Explore flower care, indoor plants, organic soil, and sustainable farming guides.
          </p>
        </div>
        {body}
      </main>
    </div>
  );
};
