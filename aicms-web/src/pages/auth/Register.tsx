import { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import api from '../../api';

export default function Register() {
  const { register } = useAuth();
  const navigate = useNavigate();
  const [role, setRole] = useState<'student' | 'teacher'>('student');
  const [error, setError] = useState('');
  const [agreed, setAgreed] = useState(false);
  const [registered, setRegistered] = useState(false);
  const [registeredEmail, setRegisteredEmail] = useState('');
  const [categories, setCategories] = useState<any[]>([]);
  const [selectedCats, setSelectedCats] = useState<number[]>([]);
  const [form, setForm] = useState({
    name: '', email: '', password: '', password_confirmation: '', bio: '', phone: ''
  });

  useEffect(() => {
    api.get('/categories').then(r => setCategories(r.data.data || []));
  }, []);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (form.password !== form.password_confirmation) {
      setError('Нууц үг тохирохгүй байна');
      return;
    }
    if (!agreed) {
      setError('Та Нууцлалын бодлого болон Үйлчилгээний нөхцөлийг зөвшөөрөх шаардлагатай');
      return;
    }
    try {
      const payload = { ...form };
      if (role === 'teacher' && selectedCats.length > 0) {
        payload.category_ids = selectedCats;
      }
      const { data } = await register(payload, role);
      setRegisteredEmail(form.email);
      setRegistered(true);
      setError('');
      if (role === 'teacher') navigate('/teacher');
      else navigate('/student');
    } catch (err: any) {
      setError(err.response?.data?.message || Object.values(err.response?.data?.errors || {}).flat().join(', '));
    }
  };

  return (
    <div className="min-h-[80vh] flex items-center justify-center">
      <div className="w-full max-w-md">
        <div className="text-center mb-8">
          <div className="text-4xl mb-3">🚀</div>
          <h1 className="text-3xl font-bold text-gray-800">Бүртгүүлэх</h1>
          <p className="text-gray-500 mt-2">TeachEarn-д нэгдэх</p>
        </div>

        <div className="bg-white rounded-2xl shadow-xl shadow-indigo-100/50 border border-gray-100 p-8">
          {error && (
            <div className="bg-red-50 border border-red-200 text-red-600 px-4 py-3 rounded-xl mb-6 text-sm flex items-center gap-2">
              <span>⚠️</span> {error}
            </div>
          )}

          {registered && (
            <div className="bg-emerald-50 border border-emerald-200 text-emerald-700 px-4 py-3 rounded-xl mb-6 text-sm">
              <p className="font-semibold flex items-center gap-2 mb-2"><span>✅</span> Бүртгэл амжилттай!</p>
              <p><strong>{registeredEmail}</strong> хаяг руу баталгаажуулах холбоос илгээгдлээ. И-мэйлээ шалгана уу.</p>
              <p className="text-xs text-emerald-500 mt-2">Баталгаажуулаагүй ч нэвтэрч болно.</p>
            </div>
          )}

          <div className="flex bg-gray-100 rounded-xl p-1 mb-6">
            <button
              className={`flex-1 py-2.5 text-sm font-medium rounded-lg transition-all ${role === 'student' ? 'bg-white shadow text-gray-800' : 'text-gray-500 hover:text-gray-700'}`}
              onClick={() => setRole('student')}
            >
              🎓 Суралцагч
            </button>
            <button
              className={`flex-1 py-2.5 text-sm font-medium rounded-lg transition-all ${role === 'teacher' ? 'bg-white shadow text-gray-800' : 'text-gray-500 hover:text-gray-700'}`}
              onClick={() => setRole('teacher')}
            >
              👨‍🏫 Багш
            </button>
          </div>

          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label className="block text-sm font-medium text-gray-600 mb-2">Нэр</label>
              <input type="text" required className="w-full px-4 py-3 bg-gray-50 border border-gray-200 rounded-xl text-gray-800 focus:bg-white focus:border-indigo-500 focus:ring-4 focus:ring-indigo-500/10 focus:outline-none transition-all" value={form.name} onChange={e => setForm({ ...form, name: e.target.value })} />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-600 mb-2">И-мэйл</label>
              <input type="email" required className="w-full px-4 py-3 bg-gray-50 border border-gray-200 rounded-xl text-gray-800 focus:bg-white focus:border-indigo-500 focus:ring-4 focus:ring-indigo-500/10 focus:outline-none transition-all" value={form.email} onChange={e => setForm({ ...form, email: e.target.value })} />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-600 mb-2">Нууц үг</label>
              <input type="password" required className="w-full px-4 py-3 bg-gray-50 border border-gray-200 rounded-xl text-gray-800 focus:bg-white focus:border-indigo-500 focus:ring-4 focus:ring-indigo-500/10 focus:outline-none transition-all" value={form.password} onChange={e => setForm({ ...form, password: e.target.value })} />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-600 mb-2">Нууц үг давтах</label>
              <input type="password" required className="w-full px-4 py-3 bg-gray-50 border border-gray-200 rounded-xl text-gray-800 focus:bg-white focus:border-indigo-500 focus:ring-4 focus:ring-indigo-500/10 focus:outline-none transition-all" value={form.password_confirmation} onChange={e => setForm({ ...form, password_confirmation: e.target.value })} />
            </div>
            {role === 'teacher' && (
              <>
                <div>
                  <label className="block text-sm font-medium text-gray-600 mb-2">Танилцуулга</label>
                  <textarea className="w-full px-4 py-3 bg-gray-50 border border-gray-200 rounded-xl text-gray-800 focus:bg-white focus:border-indigo-500 focus:ring-4 focus:ring-indigo-500/10 focus:outline-none transition-all" rows={2} value={form.bio} onChange={e => setForm({ ...form, bio: e.target.value })} required />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-600 mb-2">Мэрэгжлийн чиглэл (категори сонгох)</label>
                  <div className="flex flex-wrap gap-2">
                    {categories.map((cat: any) => (
                      <button key={cat.id} type="button"
                        onClick={() => setSelectedCats(prev =>
                          prev.includes(cat.id) ? prev.filter(x => x !== cat.id) : [...prev, cat.id]
                        )}
                        className={`px-3 py-1.5 rounded-full text-xs font-medium border transition-colors ${
                          selectedCats.includes(cat.id)
                            ? 'bg-indigo-600 text-white border-indigo-600'
                            : 'bg-white text-gray-600 border-gray-300 hover:border-indigo-400'
                        }`}>
                        {cat.name}
                      </button>
                    ))}
                  </div>
                  {selectedCats.length === 0 && <p className="text-xs text-gray-400 mt-1">Заавал биш. Сонговол таны сургалт зөв категорид харагдана.</p>}
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-600 mb-2">Утас</label>
                  <input type="text" className="w-full px-4 py-3 bg-gray-50 border border-gray-200 rounded-xl text-gray-800 focus:bg-white focus:border-indigo-500 focus:ring-4 focus:ring-indigo-500/10 focus:outline-none transition-all" value={form.phone} onChange={e => setForm({ ...form, phone: e.target.value })} required />
                </div>
              </>
            )}

            <div className="flex items-start gap-2">
              <input
                type="checkbox"
                id="agree"
                checked={agreed}
                onChange={e => setAgreed(e.target.checked)}
                className="mt-1 w-4 h-4 text-indigo-600 border-gray-300 rounded focus:ring-indigo-500"
              />
              <label htmlFor="agree" className="text-sm text-gray-500">
                Би{' '}
                <Link to="/privacy" target="_blank" className="text-indigo-600 font-medium hover:text-indigo-700 underline">Нууцлалын бодлого</Link>
                {' '}болон{' '}
                <Link to="/terms" target="_blank" className="text-indigo-600 font-medium hover:text-indigo-700 underline">Үйлчилгээний нөхцөл</Link>
                -ийг зөвшөөрч байна
              </label>
            </div>

            <button type="submit" className="w-full bg-gradient-to-r from-indigo-600 to-violet-600 text-white py-3.5 rounded-xl font-semibold hover:from-indigo-700 hover:to-violet-700 transition-all shadow-lg shadow-indigo-600/25 hover:shadow-xl hover:shadow-indigo-600/30 active:scale-[0.98] mt-2">
              Бүртгүүлэх
            </button>
          </form>

          <div className="mt-6 pt-6 border-t border-gray-100 text-center">
            <p className="text-sm text-gray-500">
              Бүртгэлтэй юу?{' '}
              <Link to="/login" className="text-indigo-600 font-semibold hover:text-indigo-700">Нэвтрэх</Link>
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
