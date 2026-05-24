import { useState } from 'react';
import api from '../../api';
import { useSiteData } from '../../context/SiteDataContext';

export default function Contact() {
  const [form, setForm] = useState({ name: '', email: '', subject: '', message: '' });
  const [sent, setSent] = useState(false);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const { settings } = useSiteData();

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError('');
    try {
      await api.post('/contact', form);
      setSent(true);
    } catch (e: any) {
      setError(e.response?.data?.message || 'Алдаа гарлаа');
    }
    setLoading(false);
  };

  return (
    <div className="max-w-5xl mx-auto py-12">
      <div className="text-center mb-10">
        <span className="text-5xl">📬</span>
        <h1 className="text-3xl font-bold text-gray-900 dark:text-white mt-4">Холбоо барих</h1>
        <p className="text-gray-500 dark:text-gray-400 mt-2">Санал хүсэлт, асуултаа илгээнэ үү</p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
        <div className="lg:col-span-6">
      {sent ? (
        <div className="bg-emerald-50 dark:bg-emerald-500/10 border border-emerald-200 dark:border-emerald-500/20 rounded-2xl p-8 text-center">
          <span className="text-5xl">✅</span>
          <h2 className="text-xl font-bold text-emerald-700 dark:text-emerald-400 mt-4">Мессеж илгээгдлээ!</h2>
          <p className="text-emerald-600 dark:text-emerald-500 mt-2">Бид тун удахгүй холбогдох болно. Баярлалаа!</p>
        </div>
      ) : (
        <form onSubmit={handleSubmit} className="bg-white dark:bg-gray-800 rounded-2xl shadow-sm border border-gray-100 dark:border-gray-700 p-8 space-y-5">
          {error && (
            <div className="bg-red-50 dark:bg-red-500/10 border border-red-200 dark:border-red-500/20 text-red-600 dark:text-red-400 px-4 py-3 rounded-xl text-sm">{error}</div>
          )}

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-gray-600 dark:text-gray-400 mb-2">Нэр</label>
              <input type="text" required className="w-full px-4 py-3 bg-gray-50 dark:bg-gray-700 border border-gray-200 dark:border-gray-600 rounded-xl text-gray-800 dark:text-white focus:border-indigo-500 focus:ring-4 focus:ring-indigo-500/10 focus:outline-none transition-all"
                value={form.name} onChange={e => setForm({ ...form, name: e.target.value })} />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-600 dark:text-gray-400 mb-2">И-мэйл</label>
              <input type="email" required className="w-full px-4 py-3 bg-gray-50 dark:bg-gray-700 border border-gray-200 dark:border-gray-600 rounded-xl text-gray-800 dark:text-white focus:border-indigo-500 focus:ring-4 focus:ring-indigo-500/10 focus:outline-none transition-all"
                value={form.email} onChange={e => setForm({ ...form, email: e.target.value })} />
            </div>
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-600 dark:text-gray-400 mb-2">Гарчиг</label>
            <input type="text" required className="w-full px-4 py-3 bg-gray-50 dark:bg-gray-700 border border-gray-200 dark:border-gray-600 rounded-xl text-gray-800 dark:text-white focus:border-indigo-500 focus:ring-4 focus:ring-indigo-500/10 focus:outline-none transition-all"
              value={form.subject} onChange={e => setForm({ ...form, subject: e.target.value })} />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-600 dark:text-gray-400 mb-2">Мессеж</label>
            <textarea rows={5} required className="w-full px-4 py-3 bg-gray-50 dark:bg-gray-700 border border-gray-200 dark:border-gray-600 rounded-xl text-gray-800 dark:text-white focus:border-indigo-500 focus:ring-4 focus:ring-indigo-500/10 focus:outline-none transition-all"
              value={form.message} onChange={e => setForm({ ...form, message: e.target.value })} />
          </div>
          <button type="submit" disabled={loading}
            className="w-full bg-indigo-600 hover:bg-indigo-500 text-white py-3.5 rounded-xl font-semibold transition-colors disabled:opacity-50">
            {loading ? 'Илгээж байна...' : 'Илгээх'}
          </button>
        </form>
      )}
        </div>

        <div className="lg:col-span-6">
          <div className="bg-white dark:bg-gray-800 rounded-2xl shadow-sm border border-gray-100 dark:border-gray-700 p-6 sticky top-24">
            <h3 className="font-semibold text-gray-900 dark:text-white text-lg mb-4">Холбоо барих мэдээлэл</h3>
            <div className="space-y-4">
              {settings.contact_email ? (
                <div className="flex items-start gap-3">
                  <span className="text-xl mt-0.5">✉️</span>
                  <div>
                    <p className="text-xs text-gray-500 dark:text-gray-400">И-мэйл</p>
                    <a href={`mailto:${settings.contact_email}`} className="text-sm text-indigo-600 dark:text-indigo-400 hover:underline">
                      {settings.contact_email}
                    </a>
                  </div>
                </div>
              ) : (
                <div className="flex items-start gap-3 opacity-30">
                  <span className="text-xl mt-0.5">✉️</span>
                  <div>
                    <p className="text-xs text-gray-500 dark:text-gray-400">И-мэйл</p>
                    <p className="text-sm text-gray-400">Тохируулаагүй</p>
                  </div>
                </div>
              )}
              {settings.contact_phone ? (
                <div className="flex items-start gap-3">
                  <span className="text-xl mt-0.5">📞</span>
                  <div>
                    <p className="text-xs text-gray-500 dark:text-gray-400">Утас</p>
                    <a href={`tel:${settings.contact_phone}`} className="text-sm text-gray-700 dark:text-gray-300 hover:underline">
                      {settings.contact_phone}
                    </a>
                  </div>
                </div>
              ) : null}
              {settings.contact_address ? (
                <div className="flex items-start gap-3">
                  <span className="text-xl mt-0.5">📍</span>
                  <div>
                    <p className="text-xs text-gray-500 dark:text-gray-400">Хаяг</p>
                    <p className="text-sm text-gray-700 dark:text-gray-300">{settings.contact_address}</p>
                  </div>
                </div>
              ) : null}
            </div>

            {!settings.contact_email && !settings.contact_phone && !settings.contact_address && (
              <p className="text-sm text-gray-400 text-center py-4">Холбоо барих мэдээлэл оруулаагүй байна</p>
            )}

            <hr className="border-gray-200 dark:border-gray-700 my-4" />
            <p className="text-xs text-gray-400 dark:text-gray-500">
              Админ самбараас <strong>Тохиргоо → Сайтын тохиргоо</strong> хэсэгт энэ мэдээллийг өөрчлөх боломжтой.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
