import React, { Suspense, lazy, useEffect, useRef } from 'react';
import { Link } from 'react-router-dom';
import { motion, useScroll, useTransform } from 'framer-motion';
import gsap from 'gsap';
import {
  ArrowRight,
  Sparkles,
  Sprout,
  Tractor,
  Stethoscope,
  CalendarCheck2,
  BarChart3,
  CloudSun,
  Layers,
  CheckCircle2,
  Quote,
  Leaf,
  Droplets,
  ShieldAlert,
} from 'lucide-react';
import { Navbar } from '../components/layout/Navbar';
import { Footer } from '../components/layout/Footer';
import { HeroFallback2D } from '../components/home/HeroFallback2D';
import { WebGLErrorBoundary, isWebGLSupported } from '../components/common/WebGLErrorBoundary';

const HeroGarden3D = lazy(() => import('../components/home/HeroGarden3D'));

const benefits = [
  {
    icon: Layers,
    title: 'Dual-Mode Unified Ecosystem',
    description:
      'Manage a 5-pot balcony garden and a 20-acre greenhouse farm from one account with instant mode switching.',
  },
  {
    icon: Stethoscope,
    title: 'AI Plant Doctor Insights',
    description:
      'Upload leaf, flower, or crop photos to inspect visible symptoms, severity guidance, and recommended next steps.',
  },
  {
    icon: CalendarCheck2,
    title: 'Smart Care Scheduling',
    description:
      'Automated watering, fertilizing, pruning, and repotting reminders tailored to every plant and crop zone.',
  },
  {
    icon: BarChart3,
    title: 'Real Growth Analytics',
    description:
      'Track growth height, health trends, care completion streaks, and progress photos without fabricated metrics.',
  },
  {
    icon: CloudSun,
    title: 'Weather-Aware Guidance',
    description:
      'Hyper-local temperature, humidity, wind, and rain forecasts paired with actionable garden protection tips.',
  },
  {
    icon: Sparkles,
    title: 'Interactive 3D Visualization',
    description:
      'Explore your real plants and crop zones in a live Three.js garden and farm landscape with watering effects.',
  },
];

const steps = [
  {
    step: '01',
    title: 'Create Your Garden or Farm',
    desc: 'Register your balcony, terrace, greenhouse, or multi-zone agricultural field in seconds.',
  },
  {
    step: '02',
    title: 'Visualize in Live 3D',
    desc: 'Every pot and crop zone renders inside your interactive 3D FarmVision environment.',
  },
  {
    step: '03',
    title: 'Diagnose & Plan Care',
    desc: 'Run AI leaf inspections when needed and stay ahead with smart watering and fertilizer calendars.',
  },
  {
    step: '04',
    title: 'Track Real Growth',
    desc: 'Log measurements, compare progress photos, and adapt to live weather alerts year-round.',
  },
];

const testimonials = [
  {
    name: 'Ananya Deshmukh',
    role: 'Urban Balcony Gardener · Pune',
    quote:
      'I started with six terracotta pots on my apartment balcony. Seeing them in 3D and catching powdery mildew early on my roses saved the whole season.',
  },
  {
    name: 'Raghavendra Patel',
    role: 'Polyhouse & Vegetable Grower · Nashik',
    quote:
      'Switching between my kitchen herbs at home and four tomato crop zones at the farm in one dashboard keeps our entire team aligned every morning.',
  },
  {
    name: 'Elena Morales',
    role: 'Indoor Plant Collector · Austin',
    quote:
      'The watering streaks and weather-aware reminders eliminated overwatering completely. My Monstera and Jasmine have never looked healthier.',
  },
];

export const HomePage: React.FC = () => {
  const heroTitleRef = useRef<HTMLHeadingElement>(null);
  const { scrollYProgress } = useScroll();
  const parallaxY = useTransform(scrollYProgress, [0, 0.4], [0, -50]);
  const webglReady = typeof window !== 'undefined' && isWebGLSupported();

  useEffect(() => {
    if (!heroTitleRef.current) return;
    const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (prefersReduced) return;

    const ctx = gsap.context(() => {
      gsap.from('.hero-stagger', {
        y: 26,
        opacity: 0,
        duration: 0.75,
        stagger: 0.1,
        ease: 'power3.out',
      });
    }, heroTitleRef);

    return () => ctx.revert();
  }, []);

  return (
    <div className="min-h-screen bg-cream dark:bg-dark-bg text-deep-green dark:text-cream overflow-x-hidden">
      <Navbar />

      {/* HERO SECTION */}
      <section className="relative bg-botanical-radial pt-10 pb-20 lg:pt-16 lg:pb-28">
        {/* Floating Botanical Accents */}
        <motion.div
          style={{ y: parallaxY }}
          aria-hidden="true"
          className="pointer-events-none absolute top-16 left-6 hidden xl:flex h-14 w-14 items-center justify-center rounded-2xl glass-card animate-float text-forest-green dark:text-lime-accent"
        >
          <Leaf className="h-6 w-6" />
        </motion.div>
        <motion.div
          style={{ y: parallaxY }}
          aria-hidden="true"
          className="pointer-events-none absolute bottom-16 right-10 hidden xl:flex h-12 w-12 items-center justify-center rounded-full glass-card animate-float-slow text-forest-green dark:text-lime-accent"
        >
          <Droplets className="h-5 w-5" />
        </motion.div>

        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="grid items-center gap-12 lg:grid-cols-12">
            <div ref={heroTitleRef} className="lg:col-span-6 space-y-6">
              <div className="hero-stagger inline-flex items-center gap-2 rounded-full glass-pill px-4 py-1.5 text-xs font-semibold uppercase tracking-wider text-forest-green dark:text-lime-accent">
                <Sparkles className="h-3.5 w-3.5" />
                3D Smart Gardening &amp; Agriculture Ecosystem
              </div>

              <h1 className="hero-stagger font-heading text-4xl sm:text-5xl lg:text-6xl font-extrabold tracking-tight leading-[1.06] text-deep-green dark:text-cream">
                Grow Smarter.{' '}
                <span className="bg-gradient-to-r from-forest-green via-emerald-600 to-lime-600 dark:from-lime-accent dark:via-sage-green dark:to-emerald-300 bg-clip-text text-transparent">
                  Live Greener.
                </span>
              </h1>

              <p className="hero-stagger max-w-xl text-base sm:text-lg leading-relaxed text-forest-green/85 dark:text-sage-green/90">
                Whether you own two flower pots or twenty acres of farmland, FarmVision 3D helps
                you grow smarter with interactive 3D gardens, AI plant health analysis, smart care
                calendars, and live growth analytics.
              </p>

              <div className="hero-stagger flex flex-wrap items-center gap-4 pt-2">
                <Link to="/register" className="btn-primary">
                  Get Started
                  <ArrowRight className="h-4 w-4" />
                </Link>
                <Link to="/explorer" className="btn-secondary">
                  <Sprout className="h-4 w-4 text-forest-green dark:text-lime-accent" />
                  Explore 3D Garden
                </Link>
              </div>

              <div className="hero-stagger grid grid-cols-3 gap-4 pt-4 max-w-md">
                <div className="glass-card rounded-2xl p-3.5">
                  <p className="font-heading text-xl font-bold text-forest-green dark:text-lime-accent">
                    2 Modes
                  </p>
                  <p className="text-xs text-forest-green/75 dark:text-sage-green">
                    Home &amp; Farm
                  </p>
                </div>
                <div className="glass-card rounded-2xl p-3.5">
                  <p className="font-heading text-xl font-bold text-forest-green dark:text-lime-accent">
                    3D Live
                  </p>
                  <p className="text-xs text-forest-green/75 dark:text-sage-green">
                    Three.js Scenes
                  </p>
                </div>
                <div className="glass-card rounded-2xl p-3.5">
                  <p className="font-heading text-xl font-bold text-forest-green dark:text-lime-accent">
                    Gemini AI
                  </p>
                  <p className="text-xs text-forest-green/75 dark:text-sage-green">
                    Plant Doctor
                  </p>
                </div>
              </div>
            </div>

            <div className="lg:col-span-6">
              <WebGLErrorBoundary fallback={<HeroFallback2D />}>
                {webglReady ? (
                  <Suspense fallback={<HeroFallback2D />}>
                    <HeroGarden3D />
                  </Suspense>
                ) : (
                  <HeroFallback2D />
                )}
              </WebGLErrorBoundary>
            </div>
          </div>
        </div>
      </section>

      {/* ABOUT SECTION */}
      <section id="about" className="py-20 border-t border-forest-green/10 dark:border-sage-green/10">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="grid gap-10 lg:grid-cols-12 items-center">
            <div className="lg:col-span-5 space-y-4">
              <span className="text-xs font-bold uppercase tracking-[0.2em] text-forest-green dark:text-lime-accent">
                About FarmVision 3D
              </span>
              <h2 className="font-heading text-3xl sm:text-4xl font-bold tracking-tight">
                One Living Digital Twin for Every Grower
              </h2>
            </div>
            <div className="lg:col-span-7 space-y-4 text-forest-green/85 dark:text-sage-green/90 text-base leading-relaxed">
              <p>
                Most gardening apps offer static checklists, while farm tools lock out everyday
                plant lovers. FarmVision 3D bridges both worlds inside one serene, data-driven
                workspace.
              </p>
              <p>
                Visualize every flower pot on your balcony or every irrigation zone across your
                greenhouse in 3D, log real measurements, receive weather-responsive reminders, and
                inspect stressed foliage with AI guidance whenever something looks off.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* HOME GARDENING & AGRICULTURE MODES */}
      <section id="home-garden" className="py-20 bg-forest-green/5 dark:bg-deep-green/45">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="text-center max-w-2xl mx-auto mb-14 space-y-3">
            <span className="text-xs font-bold uppercase tracking-[0.2em] text-forest-green dark:text-lime-accent">
              Dual Experience · Single Account
            </span>
            <h2 className="font-heading text-3xl sm:text-4xl font-bold">
              Switch Seamlessly Between Home Garden &amp; Agriculture
            </h2>
          </div>

          <div id="agriculture" className="grid gap-8 lg:grid-cols-2">
            {/* Home Gardener Card */}
            <motion.div
              whileHover={{ y: -4 }}
              className="glass-card rounded-3xl p-8 flex flex-col justify-between space-y-6"
            >
              <div className="space-y-4">
                <div className="inline-flex h-12 w-12 items-center justify-center rounded-2xl bg-lime-accent/20 text-forest-green dark:text-lime-accent">
                  <Sprout className="h-6 w-6" />
                </div>
                <h3 className="font-heading text-2xl font-bold">Home Garden Mode</h3>
                <p className="text-sm leading-relaxed text-forest-green/80 dark:text-sage-green">
                  Designed for indoor spaces, flower pots, balconies, terraces, kitchen herbs, and
                  medicinal plants like Rose, Jasmine, Tulsi, Aloe Vera, and Money Plant.
                </p>
                <ul className="space-y-2.5 text-sm">
                  {[
                    'Arrange custom virtual balconies and terraces in 3D',
                    'Track pot watering, repotting, and sunlight spots',
                    'Log progress photos and bloom milestones',
                  ].map((item) => (
                    <li key={item} className="flex items-center gap-2.5">
                      <CheckCircle2 className="h-4 w-4 shrink-0 text-forest-green dark:text-lime-accent" />
                      <span>{item}</span>
                    </li>
                  ))}
                </ul>
              </div>
              <Link to="/register" className="btn-secondary w-fit text-sm">
                Start a Home Garden
                <ArrowRight className="h-4 w-4" />
              </Link>
            </motion.div>

            {/* Agriculture Card */}
            <motion.div
              whileHover={{ y: -4 }}
              className="glass-card rounded-3xl p-8 flex flex-col justify-between space-y-6 border-lime-accent/25"
            >
              <div className="space-y-4">
                <div className="inline-flex h-12 w-12 items-center justify-center rounded-2xl bg-forest-green/20 dark:bg-lime-accent/20 text-forest-green dark:text-lime-accent">
                  <Tractor className="h-6 w-6" />
                </div>
                <h3 className="font-heading text-2xl font-bold">Agriculture Mode</h3>
                <p className="text-sm leading-relaxed text-forest-green/80 dark:text-sage-green">
                  Built for farms, open crop fields, polyhouses, and commercial greenhouses managing
                  multiple crop zones, planting schedules, and field inspections.
                </p>
                <ul className="space-y-2.5 text-sm">
                  {[
                    'Navigate 3D crop zones color-coded by health status',
                    'Track planting dates, growth stages, and yield inspections',
                    'Monitor weather alerts across fields and greenhouses',
                  ].map((item) => (
                    <li key={item} className="flex items-center gap-2.5">
                      <CheckCircle2 className="h-4 w-4 shrink-0 text-forest-green dark:text-lime-accent" />
                      <span>{item}</span>
                    </li>
                  ))}
                </ul>
              </div>
              <Link to="/register" className="btn-primary w-fit text-sm">
                Launch Farm Workspace
                <ArrowRight className="h-4 w-4" />
              </Link>
            </motion.div>
          </div>
        </div>
      </section>

      {/* AI PLANT DOCTOR & SMART PLANT CARE */}
      <section id="ai-doctor" className="py-20">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 space-y-12">
          <div className="grid gap-8 lg:grid-cols-12 items-center">
            <div className="lg:col-span-6 glass-card rounded-3xl p-8 space-y-5">
              <div className="inline-flex items-center gap-2 rounded-full bg-lime-accent/20 px-3.5 py-1 text-xs font-semibold text-forest-green dark:text-lime-accent">
                <Stethoscope className="h-3.5 w-3.5" />
                AI Plant Doctor
              </div>
              <h3 className="font-heading text-3xl font-bold">
                Snap a Leaf. Understand Possible Stress Faster.
              </h3>
              <p className="text-sm leading-relaxed text-forest-green/80 dark:text-sage-green">
                Upload photographs of leaves, stems, flowers, or entire crops. Our Google Gemini
                vision pipeline evaluates visible symptoms, suggests possible causes, and outlines
                practical care steps saved directly to your plant&apos;s history.
              </p>
              <div className="rounded-2xl border border-amber-500/30 bg-amber-500/10 p-4 flex items-start gap-3 text-xs leading-relaxed text-amber-900 dark:text-amber-200">
                <ShieldAlert className="h-4 w-4 shrink-0 mt-0.5" />
                <span>
                  AI findings are advisory decision-support—not confirmed diagnoses. For severe
                  crop disease or high-value harvests, always verify with a local agronomist.
                </span>
              </div>
              <Link to="/doctor" className="btn-primary text-sm">
                Try AI Plant Doctor
                <ArrowRight className="h-4 w-4" />
              </Link>
            </div>

            <div className="lg:col-span-6 glass-card rounded-3xl p-8 space-y-5">
              <div className="inline-flex items-center gap-2 rounded-full bg-forest-green/15 dark:bg-sage-green/15 px-3.5 py-1 text-xs font-semibold text-forest-green dark:text-sage-green">
                <CalendarCheck2 className="h-3.5 w-3.5" />
                Smart Plant Care
              </div>
              <h3 className="font-heading text-3xl font-bold">
                Never Miss a Watering, Pruning, or Fertilizer Cycle
              </h3>
              <p className="text-sm leading-relaxed text-forest-green/80 dark:text-sage-green">
                Every registered plant and crop zone receives a customizable schedule covering
                watering, organic or mineral fertilization, sunlight checks, pruning, and repotting.
              </p>
              <div className="grid grid-cols-2 gap-3 pt-1">
                {[
                  { label: 'Watering Cadence', detail: 'Daily & custom intervals' },
                  { label: 'Nutrient Alerts', detail: 'NPK & compost reminders' },
                  { label: 'Missed Task Alerts', detail: 'Instant notifications' },
                  { label: 'Care Logs', detail: 'Complete audit trail' },
                ].map((c) => (
                  <div
                    key={c.label}
                    className="rounded-2xl border border-forest-green/10 dark:border-sage-green/15 bg-white/50 dark:bg-deep-green/60 p-3.5"
                  >
                    <p className="font-heading text-sm font-bold">{c.label}</p>
                    <p className="text-xs text-forest-green/70 dark:text-sage-green/80">
                      {c.detail}
                    </p>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* PLATFORM BENEFITS */}
      <section className="py-20 bg-forest-green/5 dark:bg-deep-green/40">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="text-center max-w-2xl mx-auto mb-14 space-y-3">
            <span className="text-xs font-bold uppercase tracking-[0.2em] text-forest-green dark:text-lime-accent">
              Platform Benefits
            </span>
            <h2 className="font-heading text-3xl sm:text-4xl font-bold">
              Built for Real-World Gardening &amp; Precision Growing
            </h2>
          </div>
          <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {benefits.map((b) => (
              <div key={b.title} className="glass-card rounded-3xl p-6 space-y-3">
                <div className="flex h-11 w-11 items-center justify-center rounded-2xl bg-lime-accent/20 text-forest-green dark:text-lime-accent">
                  <b.icon className="h-5 w-5" />
                </div>
                <h3 className="font-heading text-lg font-bold">{b.title}</h3>
                <p className="text-sm leading-relaxed text-forest-green/80 dark:text-sage-green/90">
                  {b.description}
                </p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* HOW IT WORKS */}
      <section id="how-it-works" className="py-20">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="text-center max-w-2xl mx-auto mb-14 space-y-3">
            <span className="text-xs font-bold uppercase tracking-[0.2em] text-forest-green dark:text-lime-accent">
              How It Works
            </span>
            <h2 className="font-heading text-3xl sm:text-4xl font-bold">
              From First Pot to Thriving Harvest in Four Steps
            </h2>
          </div>
          <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
            {steps.map((s) => (
              <div key={s.step} className="glass-card rounded-3xl p-6 space-y-3">
                <span className="font-heading text-3xl font-extrabold text-forest-green/35 dark:text-lime-accent/50">
                  {s.step}
                </span>
                <h3 className="font-heading text-lg font-bold">{s.title}</h3>
                <p className="text-sm leading-relaxed text-forest-green/80 dark:text-sage-green/90">
                  {s.desc}
                </p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* TESTIMONIALS */}
      <section className="py-20 bg-forest-green/5 dark:bg-deep-green/40">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="text-center max-w-2xl mx-auto mb-14 space-y-3">
            <span className="text-xs font-bold uppercase tracking-[0.2em] text-forest-green dark:text-lime-accent">
              Community Voices
            </span>
            <h2 className="font-heading text-3xl sm:text-4xl font-bold">
              Loved by Balcony Gardeners &amp; Modern Farmers
            </h2>
          </div>
          <div className="grid gap-6 md:grid-cols-3">
            {testimonials.map((t) => (
              <div key={t.name} className="glass-card rounded-3xl p-6 flex flex-col justify-between space-y-5">
                <div className="space-y-3">
                  <Quote className="h-6 w-6 text-forest-green/40 dark:text-lime-accent/60" />
                  <p className="text-sm leading-relaxed text-forest-green/90 dark:text-cream/90">
                    &ldquo;{t.quote}&rdquo;
                  </p>
                </div>
                <div className="border-t border-forest-green/10 dark:border-sage-green/15 pt-4">
                  <p className="font-heading text-sm font-bold">{t.name}</p>
                  <p className="text-xs text-forest-green/70 dark:text-sage-green">{t.role}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* FINAL CTA */}
      <section className="py-20">
        <div className="mx-auto max-w-5xl px-4 sm:px-6 lg:px-8">
          <div className="glass-card rounded-3xl p-10 sm:p-14 text-center space-y-6 bg-gradient-to-br from-forest-green/15 via-transparent to-lime-accent/15">
            <h2 className="font-heading text-3xl sm:text-4xl font-bold">
              Ready to Build Your Living 3D Garden?
            </h2>
            <p className="mx-auto max-w-2xl text-sm sm:text-base text-forest-green/80 dark:text-sage-green">
              Join FarmVision 3D to organize flower pots, monitor agricultural crop zones, and
              receive intelligent plant-care guidance every day.
            </p>
            <div className="flex flex-wrap justify-center gap-4">
              <Link to="/register" className="btn-primary">
                Create Free Account
                <ArrowRight className="h-4 w-4" />
              </Link>
              <Link to="/knowledge" className="btn-secondary">
                Browse Plant Knowledge Hub
              </Link>
            </div>
          </div>
        </div>
      </section>

      <Footer />
    </div>
  );
};
