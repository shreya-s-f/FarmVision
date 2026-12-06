import { Route, Routes } from 'react-router-dom';
import { Logo } from './components/common/Logo';

export default function App() {
  return (
    <Routes>
      <Route
        path="/"
        element={
          <div className="min-h-screen flex flex-col items-center justify-center p-8 bg-cream dark:bg-dark-bg">
            <Logo />
            <h1 className="mt-6 font-heading text-4xl font-bold text-deep-green dark:text-cream">
              Grow Smarter. Live Greener.
            </h1>
          </div>
        }
      />
    </Routes>
  );
}
