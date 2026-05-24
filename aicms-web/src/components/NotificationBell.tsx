import { useState, useEffect, useRef } from 'react';
import { Link } from 'react-router-dom';
import api from '../api';

const POLL_INTERVAL = 15000;

export default function NotificationBell() {
  const [count, setCount] = useState(0);
  const [open, setOpen] = useState(false);
  const [notifications, setNotifications] = useState<any[]>([]);
  const ref = useRef<HTMLDivElement>(null);
  const token = localStorage.getItem('token');

  useEffect(() => {
    if (!token) return;
    api.get('/notifications/unread-count').then(r => setCount(r.data.count));
    const timer = setInterval(() => {
      api.get('/notifications/unread-count').then(r => setCount(r.data.count));
    }, POLL_INTERVAL);
    return () => clearInterval(timer);
  }, [token]);

  useEffect(() => {
    if (!open) return;
    api.get('/notifications').then(r => setNotifications(r.data.data || []));
  }, [open]);

  useEffect(() => {
    const handler = (e: MouseEvent) => {
      if (ref.current && !ref.current.contains(e.target as Node)) setOpen(false);
    };
    document.addEventListener('mousedown', handler);
    return () => document.removeEventListener('mousedown', handler);
  }, []);

  const markRead = async (id: number) => {
    await api.put(`/notifications/${id}/read`);
    setCount(prev => Math.max(0, prev - 1));
    setNotifications(prev => prev.map(n => n.id === id ? { ...n, is_read: true } : n));
  };

  const markAllRead = async () => {
    await api.put('/notifications/read-all');
    setCount(0);
    setNotifications(prev => prev.map(n => ({ ...n, is_read: true })));
  };

  if (!token) return null;

  return (
    <div ref={ref} className="relative">
      <button onClick={() => setOpen(!open)} className="relative p-2 text-gray-500 hover:text-gray-700 transition-colors">
        🔔
        {count > 0 && (
          <span className="absolute -top-0.5 -right-0.5 w-5 h-5 bg-rose-500 text-white text-[10px] font-bold rounded-full flex items-center justify-center">
            {count > 9 ? '9+' : count}
          </span>
        )}
      </button>

      {open && (
        <div className="absolute right-0 mt-2 w-80 bg-white rounded-2xl shadow-xl border border-gray-100 z-50 max-h-96 overflow-y-auto">
          <div className="flex items-center justify-between p-4 border-b">
            <h3 className="font-semibold text-sm text-gray-900">Мэдэгдэл</h3>
            {count > 0 && (
              <button onClick={markAllRead} className="text-xs text-indigo-600 hover:text-indigo-700 font-medium">Бүгдийг уншсан</button>
            )}
          </div>

          {notifications.length === 0 ? (
            <p className="p-6 text-center text-sm text-gray-400">Мэдэгдэл байхгүй</p>
          ) : (
            <div className="divide-y">
              {notifications.map(n => (
                <div key={n.id}
                  onClick={() => { if (!n.is_read) markRead(n.id); }}
                  className={`px-4 py-3 cursor-pointer transition-colors ${n.is_read ? 'bg-white hover:bg-gray-50' : 'bg-indigo-50/50 hover:bg-indigo-50'}`}>
                  {n.link ? (
                    <Link to={n.link} className="block" onClick={e => e.stopPropagation()}>
                      <p className="text-sm font-medium text-gray-900">{n.title}</p>
                      {n.message && <p className="text-xs text-gray-500 mt-0.5">{n.message}</p>}
                      <p className="text-[10px] text-gray-400 mt-1">{new Date(n.created_at).toLocaleString()}</p>
                    </Link>
                  ) : (
                    <>
                      <p className="text-sm font-medium text-gray-900">{n.title}</p>
                      {n.message && <p className="text-xs text-gray-500 mt-0.5">{n.message}</p>}
                      <p className="text-[10px] text-gray-400 mt-1">{new Date(n.created_at).toLocaleString()}</p>
                    </>
                  )}
                </div>
              ))}
            </div>
          )}
        </div>
      )}
    </div>
  );
}
