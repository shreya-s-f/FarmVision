import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, CheckCircle2, AlertCircle } from 'lucide-react';
import { Logo } from '../components/common/Logo';
import { apiRequest } from '../services/api';

export const ForgotPasswordPage: React.FC = () => {
  const [email, setEmail] = useState('');
  const [token, setToken] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [step, setStep] = useState<'request' | 'reset' | 'done'>('request');
  const [message, setMessage] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const handleRequest = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setLoading(true);
    try {
      const res = await apiRequest<{ success: boolean; message: string; devResetToken?: string }>(
        '/auth/forgot-password',
        {
          method: 'POST',
          body: JSON.stringify({ email }),
        }
      );
      setMessage(res.message);
      if (res.devResetToken) {
        setToken(res.devResetToken);
      }
      setStep('reset');
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to initiate reset.');
    } finally {
      setLoading(false);
    }
  };

  const handleReset = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setLoading(true);
    try {
      const res = await apiRequest<{ success: boolean; message: string }>('/auth/reset-password', {
        method: 'POST',
        body: JSON.stringify({ token, newPassword }),
      });
      setMessage(res.message);
      setStep('done');
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to reset password.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-cream dark:bg-dark-bg bg-botanical-radial flex items-center justify-center px-4 py-12">
      <div className="w-full max-w-md space-y-6">
        <div className="flex justify-center">
          <Link to="/">
            <Logo />
          </Link>
        </div>

        <div className="glass-card rounded-3xl p-8 space-y-6">
          <div className="space-y-2 text-center">
            <h1 className="font-heading text-2xl font-bold">Reset Your Password</h1>
            <p className="text-sm text-forest-green/75 dark:text-sage-green">
              Recover access to your FarmVision 3D account.
            </p>
          </div>

          {error && (
            <div className="flex items-start gap-2 rounded-2xl border border-red-500/30 bg-red-500/10 p-3 text-xs text-red-700 dark:text-red-300">
              <AlertCircle className="h-4 w-4 shrink-0 mt-0.5" />
              <span>{error}</span>
            </div>
          )}

          {message && (
            <div className="flex items-start gap-2 rounded-2xl border border-lime-accent/35 bg-lime-accent/15 p-3 text-xs text-forest-green dark:text-lime-accent">
              <CheckCircle2 className="h-4 w-4 shrink-0 mt-0.5" />
              <span>{message}</span>
            </div>
          )}

          {step === 'request' && (
            <form onSubmit={handleRequest} className="space-y-4">
              <div className="space-y-1.5">
                <label htmlFor="fp-email" className="text-xs font-semibold uppercase tracking-wider">
                  Account Email
                </label>
                <input
                  id="fp-email"
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="you@example.com"
                  className="input-field"
                />
              </div>
              <button type="submit" disabled={loading} className="btn-primary w-full">
                {loading ? 'Sending...' : 'Request Reset Token'}
                <ArrowRight className="h-4 w-4" />
              </button>
            </form>
          )}

          {step === 'reset' && (
            <form onSubmit={handleReset} className="space-y-4">
              <div className="space-y-1.5">
                <label htmlFor="fp-token" className="text-xs font-semibold uppercase tracking-wider">
                  Reset Token
                </label>
                <input
                  id="fp-token"
                  type="text"
                  required
                  value={token}
                  onChange={(e) => setToken(e.target.value)}
                  className="input-field"
                />
              </div>
              <div className="space-y-1.5">
                <label htmlFor="fp-pass" className="text-xs font-semibold uppercase tracking-wider">
                  New Password
                </label>
                <input
                  id="fp-pass"
                  type="password"
                  required
                  minLength={6}
                  value={newPassword}
                  onChange={(e) => setNewPassword(e.target.value)}
                  className="input-field"
                />
              </div>
              <button type="submit" disabled={loading} className="btn-primary w-full">
                {loading ? 'Updating...' : 'Set New Password'}
              </button>
            </form>
          )}

          {step === 'done' && (
            <Link to="/login" className="btn-primary w-full">
              Return to Sign In
            </Link>
          )}
        </div>
      </div>
    </div>
  );
};
