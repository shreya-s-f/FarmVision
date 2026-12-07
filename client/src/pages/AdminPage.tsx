import React, { useCallback, useEffect, useState } from 'react';
import { Shield, Users, BookOpen, Send, Sparkles, CheckCircle2, AlertCircle } from 'lucide-react';
import {
  ResponsiveContainer,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  CartesianGrid,
} from 'recharts';
import { AppShell } from '../components/layout/AppShell';
import { apiRequest } from '../services/api';

interface AdminOverview {
  stats: {
    totalUsers: number;
    homeGardeners: number;
    farmers: number;
    bothUsers: number;
    totalGardens: number;
    totalPlants: number;
    totalFarms: number;
    totalZones: number;
    totalAnalyses: number;
    knowledgeCount: number;
  };
  aiUsageBySeverity: Array<{ severity: string; count: number }>;
}

interface AdminUser {
  _id: string;
  fullName: string;
  email: string;
  role: string;
  userCategory: string;
  isActive: boolean;
}

export const AdminPage: React.FC = () => {
  const [overview, setOverview] = useState<AdminOverview | null>(null);
  const [users, setUsers] = useState<AdminUser[]>([]);
  const [articleForm, setArticleForm] = useState({
    title: '',
    category: 'flower_gardening',
    summary: '',
    content: '',
  });
  const [broadcast, setBroadcast] = useState({ title: '', message: '' });
  const [feedback, setFeedback] = useState('');
  const [error, setError] = useState('');

  const load = useCallback(async () => {
    setError('');
    try {
      const [ov, us] = await Promise.all([
        apiRequest<AdminOverview>('/admin/overview'),
        apiRequest<{ users: AdminUser[] }>('/admin/users'),
      ]);
      setOverview(ov);
      setUsers(us.users);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to load admin overview.');
    }
  }, []);

  useEffect(() => {
    load();
  }, [load]);

  const toggleUser = async (u: AdminUser) => {
    setError('');
    try {
      await apiRequest(`/admin/users/${u._id}/status`, {
        method: 'PATCH',
        body: JSON.stringify({ isActive: !u.isActive }),
      });
      await load();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to update user status.');
    }
  };

  const handlePublishArticle = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    try {
      await apiRequest('/admin/knowledge', {
        method: 'POST',
        body: JSON.stringify(articleForm),
      });
      setArticleForm({ title: '', category: 'flower_gardening', summary: '', content: '' });
      setFeedback('Knowledge article published.');
      await load();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to publish knowledge article.');
    }
  };

  const handleBroadcast = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    try {
      const res = await apiRequest<{ deliveredCount: number }>('/admin/notifications/broadcast', {
        method: 'POST',
        body: JSON.stringify(broadcast),
      });
      setBroadcast({ title: '', message: '' });
      setFeedback(`Broadcast delivered to ${res.deliveredCount} active users.`);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to send broadcast.');
    }
  };

  const s = overview?.stats;
  const userBreakdown = s
    ? [
        { type: 'Home Gardeners', count: s.homeGardeners },
        { type: 'Farmers', count: s.farmers },
        { type: 'Both', count: s.bothUsers },
      ]
    : [];

  return (
    <AppShell
      title="Admin Control Center"
      subtitle="Platform analytics, user governance, knowledge CMS, and system broadcasts"
    >
      <div className="space-y-6">
        {error && (
          <div className="flex items-center gap-2 rounded-2xl border border-red-400/40 bg-red-500/10 p-3.5 text-xs text-red-500 dark:text-red-300">
            <AlertCircle className="h-4 w-4 shrink-0" />
            <span>{error}</span>
          </div>
        )}
        {feedback && (
          <div className="flex items-center gap-2 rounded-2xl border border-lime-accent/40 bg-lime-accent/15 p-3.5 text-xs text-forest-green dark:text-lime-accent">
            <CheckCircle2 className="h-4 w-4 shrink-0" />
            <span>{feedback}</span>
          </div>
        )}

        {/* KPIs */}
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {[
            { label: 'Total Users', value: s?.totalUsers ?? 0, icon: Users },
            { label: 'Plants & Crop Zones', value: (s?.totalPlants ?? 0) + (s?.totalZones ?? 0), icon: Shield },
            { label: 'AI Plant Scans', value: s?.totalAnalyses ?? 0, icon: Sparkles },
            { label: 'Knowledge Guides', value: s?.knowledgeCount ?? 0, icon: BookOpen },
          ].map((k) => (
            <div key={k.label} className="glass-card rounded-3xl p-5 space-y-1">
              <div className="flex items-center justify-between text-xs uppercase text-forest-green/70 dark:text-sage-green">
                <span>{k.label}</span>
                <k.icon className="h-4 w-4 text-lime-accent" />
              </div>
              <p className="font-heading text-3xl font-extrabold">{k.value}</p>
            </div>
          ))}
        </div>

        {/* Analytics Chart & Broadcast */}
        <div className="grid gap-6 lg:grid-cols-12">
          <div className="lg:col-span-6 glass-card rounded-3xl p-6 space-y-4">
            <h2 className="font-heading text-lg font-bold">Grower Category Distribution</h2>
            <div className="h-56">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={userBreakdown}>
                  <CartesianGrid strokeDasharray="3 3" stroke="rgba(168,195,160,0.18)" />
                  <XAxis dataKey="type" stroke="#A8C3A0" fontSize={11} />
                  <YAxis stroke="#A8C3A0" fontSize={11} allowDecimals={false} />
                  <Tooltip
                    contentStyle={{
                      backgroundColor: '#0B2118',
                      borderRadius: '12px',
                      borderColor: 'rgba(182,227,136,0.3)',
                    }}
                  />
                  <Bar dataKey="count" fill="#B6E388" radius={[8, 8, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </div>

          <form onSubmit={handleBroadcast} className="lg:col-span-6 glass-card rounded-3xl p-6 space-y-4">
            <h2 className="font-heading text-lg font-bold flex items-center gap-2">
              <Send className="h-4 w-4 text-lime-accent" />
              Broadcast Platform Notification
            </h2>
            <input
              type="text"
              required
              placeholder="Alert title"
              value={broadcast.title}
              onChange={(e) => setBroadcast((b) => ({ ...b, title: e.target.value }))}
              className="input-field"
            />
            <textarea
              rows={3}
              required
              placeholder="Message for all active users..."
              value={broadcast.message}
              onChange={(e) => setBroadcast((b) => ({ ...b, message: e.target.value }))}
              className="input-field"
            />
            <button type="submit" className="btn-primary text-sm">
              Send Broadcast
            </button>
          </form>
        </div>

        {/* User Management & Knowledge CMS */}
        <div className="grid gap-6 lg:grid-cols-12">
          <div className="lg:col-span-7 glass-card rounded-3xl p-6 space-y-4 overflow-x-auto">
            <h2 className="font-heading text-lg font-bold">User Management</h2>
            <table className="w-full text-left text-xs">
              <thead>
                <tr className="border-b border-forest-green/15 dark:border-sage-green/15 text-sage-green">
                  <th className="pb-2">Name</th>
                  <th className="pb-2">Email</th>
                  <th className="pb-2">Category</th>
                  <th className="pb-2">Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-forest-green/10 dark:divide-sage-green/10">
                {users.map((u) => (
                  <tr key={u._id}>
                    <td className="py-2.5 font-semibold">{u.fullName}</td>
                    <td className="py-2.5">{u.email}</td>
                    <td className="py-2.5 capitalize">{u.userCategory.replace('_', ' ')}</td>
                    <td className="py-2.5">
                      <button
                        type="button"
                        onClick={() => toggleUser(u)}
                        className={`rounded-full px-2.5 py-0.5 text-[11px] font-semibold ${
                          u.isActive
                            ? 'bg-lime-accent/20 text-lime-accent'
                            : 'bg-red-500/20 text-red-400'
                        }`}
                      >
                        {u.isActive ? 'Active' : 'Suspended'}
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          <form
            onSubmit={handlePublishArticle}
            className="lg:col-span-5 glass-card rounded-3xl p-6 space-y-3"
          >
            <h2 className="font-heading text-lg font-bold">Publish Knowledge Article</h2>
            <input
              type="text"
              required
              placeholder="Article title"
              value={articleForm.title}
              onChange={(e) => setArticleForm((a) => ({ ...a, title: e.target.value }))}
              className="input-field"
            />
            <select
              value={articleForm.category}
              onChange={(e) => setArticleForm((a) => ({ ...a, category: e.target.value }))}
              className="input-field"
            >
              <option value="flower_gardening">Flower Gardening</option>
              <option value="indoor_plants">Indoor Plants</option>
              <option value="balcony_gardening">Balcony Gardening</option>
              <option value="vegetable_cultivation">Vegetables</option>
              <option value="organic_gardening">Organic Gardening</option>
              <option value="plant_diseases">Plant Diseases</option>
              <option value="sustainable_farming">Sustainable Farming</option>
            </select>
            <input
              type="text"
              required
              placeholder="Short summary"
              value={articleForm.summary}
              onChange={(e) => setArticleForm((a) => ({ ...a, summary: e.target.value }))}
              className="input-field"
            />
            <textarea
              rows={3}
              required
              placeholder="Full educational guide content..."
              value={articleForm.content}
              onChange={(e) => setArticleForm((a) => ({ ...a, content: e.target.value }))}
              className="input-field"
            />
            <button type="submit" className="btn-primary w-full text-sm">
              Publish Guide
            </button>
          </form>
        </div>
      </div>
    </AppShell>
  );
};
