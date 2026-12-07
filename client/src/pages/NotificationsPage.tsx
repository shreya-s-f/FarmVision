import React, { useCallback, useEffect, useState } from 'react';
import { Bell, CheckCheck, Trash2 } from 'lucide-react';
import { AppShell } from '../components/layout/AppShell';
import { apiRequest } from '../services/api';

interface NotifItem {
  _id: string;
  type: string;
  title: string;
  message: string;
  isRead: boolean;
  createdAt: string;
}

export const NotificationsPage: React.FC = () => {
  const [items, setItems] = useState<NotifItem[]>([]);
  const [unreadCount, setUnreadCount] = useState(0);
  const [error, setError] = useState('');

  const load = useCallback(async () => {
    try {
      setError('');
      const res = await apiRequest<{ notifications: NotifItem[]; unreadCount: number }>('/notifications');
      setItems(res.notifications);
      setUnreadCount(res.unreadCount);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to load notifications.');
    }
  }, []);

  useEffect(() => {
    load();
  }, [load]);

  const markRead = async (id: string) => {
    try {
      await apiRequest(`/notifications/${id}/read`, { method: 'PATCH' });
      await load();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to mark notification read.');
    }
  };

  const markAll = async () => {
    try {
      await apiRequest('/notifications/read-all', { method: 'PATCH' });
      await load();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to mark all read.');
    }
  };

  const remove = async (id: string) => {
    try {
      await apiRequest(`/notifications/${id}`, { method: 'DELETE' });
      await load();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to delete notification.');
    }
  };

  return (
    <AppShell
      title="Notifications & Alerts"
      subtitle="Watering, fertilizer, AI scan, missed task, and weather notifications"
      unreadCount={unreadCount}
    >
      <div className="space-y-5 max-w-4xl">
        {error && (
          <div className="rounded-2xl border border-red-500/35 bg-red-500/10 p-3.5 text-xs text-red-500">
            {error}
          </div>
        )}
        <div className="flex items-center justify-between">
          <span className="text-sm font-medium text-forest-green/80 dark:text-sage-green">
            {unreadCount} unread notification{unreadCount === 1 ? '' : 's'}
          </span>
          {unreadCount > 0 && (
            <button type="button" onClick={markAll} className="btn-secondary py-2 px-4 text-xs">
              <CheckCheck className="h-4 w-4" />
              Mark All Read
            </button>
          )}
        </div>

        {items.length === 0 ? (
          <div className="glass-card rounded-3xl p-10 text-center space-y-2">
            <Bell className="h-8 w-8 mx-auto text-lime-accent" />
            <p className="font-heading text-lg font-bold">All Caught Up</p>
            <p className="text-xs text-forest-green/70 dark:text-sage-green">
              Alerts for missed watering, AI scans, and weather events will appear here.
            </p>
          </div>
        ) : (
          <div className="space-y-3">
            {items.map((n) => (
              <div
                key={n._id}
                className={`glass-card rounded-2xl p-4 flex items-center justify-between gap-4 ${
                  !n.isRead ? 'border-lime-accent/50' : 'opacity-80'
                }`}
              >
                <div className="space-y-1">
                  <div className="flex items-center gap-2">
                    {!n.isRead && <span className="h-2 w-2 rounded-full bg-lime-accent" />}
                    <p className="font-heading text-sm font-bold">{n.title}</p>
                    <span className="text-[10px] uppercase tracking-wider rounded-full bg-forest-green/15 px-2 py-0.5 text-sage-green">
                      {n.type.replace('_', ' ')}
                    </span>
                  </div>
                  <p className="text-xs text-forest-green/80 dark:text-sage-green">{n.message}</p>
                  <p className="text-[11px] text-forest-green/60 dark:text-sage-green/70">
                    {new Date(n.createdAt).toLocaleString()}
                  </p>
                </div>

                <div className="flex items-center gap-2 shrink-0">
                  {!n.isRead && (
                    <button
                      type="button"
                      onClick={() => markRead(n._id)}
                      className="btn-secondary py-1.5 px-3 text-xs"
                    >
                      Mark Read
                    </button>
                  )}
                  <button
                    type="button"
                    onClick={() => remove(n._id)}
                    aria-label="Delete notification"
                    className="rounded-lg p-1.5 text-red-500 hover:bg-red-500/10"
                  >
                    <Trash2 className="h-4 w-4" />
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </AppShell>
  );
};
