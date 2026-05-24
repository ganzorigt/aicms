import { useState, useEffect } from 'react';
import api from '../../api';

export default function UsersManager() {
  const [users, setUsers] = useState<any[]>([]);
  const [meta, setMeta] = useState<any>(null);
  const [search, setSearch] = useState('');
  const [msg, setMsg] = useState('');
  const [page, setPage] = useState(1);
  const [showCreate, setShowCreate] = useState(false);
  const [newUser, setNewUser] = useState({ name: '', email: '', password: '', admin_level: '1', phone: '', bio: '' });
  const [sendingResetId, setSendingResetId] = useState<number | null>(null);
  const [editPwId, setEditPwId] = useState<number | null>(null);
  const [newPassword, setNewPassword] = useState('');
  const [editingId, setEditingId] = useState<number | null>(null);
  const [editForm, setEditForm] = useState({ name: '', email: '', phone: '', bio: '' });

  const load = () => {
    const params: any = { page };
    if (search) params.search = search;
    api.get('/admin/users', { params }).then(r => {
      setUsers(r.data.data);
      setMeta(r.data.meta);
    });
  };

  useEffect(() => { load(); }, [page]);

  const doSearch = () => { setPage(1); load(); };

  const toggleUser = async (id: number) => {
    try {
      await api.put(`/admin/users/${id}/toggle`);
      setUsers(prev => prev.map(u => u.id === id ? { ...u, is_active: !u.is_active } : u));
      setMsg('Хэрэглэгчийн төлөв өөрчлөгдлөө');
      setTimeout(() => setMsg(''), 2000);
    } catch (e: any) {
      setMsg(e.response?.data?.message || 'Алдаа');
      setTimeout(() => setMsg(''), 3000);
    }
  };

  const createUser = async () => {
    if (!newUser.name || !newUser.email || !newUser.password) {
      setMsg('Нэр, и-мэйл, нууц үг заавал бөглөнө үү');
      setTimeout(() => setMsg(''), 3000);
      return;
    }
    try {
      await api.post('/admin/users', newUser);
      setMsg('Хэрэглэгч амжилттай үүслээ');
      setShowCreate(false);
      setNewUser({ name: '', email: '', password: '', admin_level: '1', phone: '', bio: '' });
      load();
      setTimeout(() => setMsg(''), 3000);
    } catch (e: any) {
      setMsg(e.response?.data?.message || 'Алдаа');
      setTimeout(() => setMsg(''), 3000);
    }
  };

  const resetPassword = async (id: number) => {
    if (!newPassword || newPassword.length < 6) {
      setMsg('Нууц үг хамгийн багадаа 6 тэмдэгт');
      setTimeout(() => setMsg(''), 3000);
      return;
    }
    try {
      await api.put(`/admin/users/${id}/reset-password`, { password: newPassword });
      setMsg('Нууц үг солигдлоо');
      setEditPwId(null);
      setNewPassword('');
      setTimeout(() => setMsg(''), 3000);
    } catch (e: any) {
      setMsg(e.response?.data?.message || 'Алдаа');
      setTimeout(() => setMsg(''), 3000);
    }
  };

  const startEdit = (u: any) => {
    setEditingId(u.id);
    setEditForm({ name: u.name, email: u.email, phone: u.phone || '', bio: u.bio || '' });
  };

  const saveEdit = async (id: number) => {
    try {
      await api.put(`/admin/users/${id}`, editForm);
      setMsg('Хэрэглэгч шинэчлэгдлээ');
      setEditingId(null);
      load();
      setTimeout(() => setMsg(''), 3000);
    } catch (e: any) {
      setMsg(e.response?.data?.message || 'Алдаа');
      setTimeout(() => setMsg(''), 3000);
    }
  };

  const verifyUserEmail = async (id: number) => {
    try {
      await api.put(`/admin/users/${id}/verify-email`);
      setMsg('И-мэйл амжилттай баталгаажлаа');
      load();
      setTimeout(() => setMsg(''), 3000);
    } catch (e: any) {
      setMsg(e.response?.data?.message || 'Алдаа');
      setTimeout(() => setMsg(''), 3000);
    }
  };

  const formatDate = (d: string) =>
    new Date(d).toLocaleDateString('mn-MN', { year: 'numeric', month: 'short', day: 'numeric' });

  return (
    <div>
      <div className="flex items-center justify-between mb-6">
        <div>
          <h1 className="text-3xl font-bold text-white">Админ хэрэглэгч</h1>
          <p className="text-gray-400 text-sm mt-1">{meta?.total || users.length} хэрэглэгч</p>
        </div>
        <button onClick={() => setShowCreate(true)}
          className="bg-rose-600 hover:bg-rose-500 text-white px-4 py-2.5 rounded-xl text-sm font-medium transition-colors">
          + Шинэ хэрэглэгч
        </button>
      </div>

      {msg && (
        <div className={`p-4 rounded-xl mb-6 text-sm ${msg.includes('Алдаа') || msg.includes('заавал') ? 'bg-red-500/10 border border-red-500/20 text-red-400' : 'bg-emerald-500/10 border border-emerald-500/20 text-emerald-400'}`}>
          {msg}
        </div>
      )}

      {showCreate && (
        <div className="bg-gray-900 border border-gray-800 rounded-2xl p-6 mb-6 space-y-4">
          <h3 className="text-white font-semibold text-lg">Шинэ админ хэрэглэгч</h3>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs text-gray-500 mb-1">Нэр *</label>
              <input className="w-full bg-gray-800 border border-gray-700 rounded-xl px-4 py-3 text-white focus:border-rose-500 focus:outline-none"
                value={newUser.name} onChange={e => setNewUser({ ...newUser, name: e.target.value })} placeholder="Нэр" />
            </div>
            <div>
              <label className="block text-xs text-gray-500 mb-1">И-мэйл *</label>
              <input type="email" className="w-full bg-gray-800 border border-gray-700 rounded-xl px-4 py-3 text-white focus:border-rose-500 focus:outline-none"
                value={newUser.email} onChange={e => setNewUser({ ...newUser, email: e.target.value })} placeholder="email@example.com" />
            </div>
            <div>
              <label className="block text-xs text-gray-500 mb-1">Нууц үг *</label>
              <input type="password" className="w-full bg-gray-800 border border-gray-700 rounded-xl px-4 py-3 text-white focus:border-rose-500 focus:outline-none"
                value={newUser.password} onChange={e => setNewUser({ ...newUser, password: e.target.value })} placeholder="min 6 тэмдэгт" />
            </div>
            <div>
              <label className="block text-xs text-gray-500 mb-1">Утас</label>
              <input className="w-full bg-gray-800 border border-gray-700 rounded-xl px-4 py-3 text-white focus:border-rose-500 focus:outline-none"
                value={newUser.phone} onChange={e => setNewUser({ ...newUser, phone: e.target.value })} placeholder="80000000" />
            </div>
            <div>
              <label className="block text-xs text-gray-500 mb-1">Админ түвшин (1-5)</label>
              <select className="w-full bg-gray-800 border border-gray-700 rounded-xl px-4 py-3 text-white focus:border-rose-500 focus:outline-none"
                value={newUser.admin_level} onChange={e => setNewUser({ ...newUser, admin_level: e.target.value })}>
                <option value="1">Түвшин 1</option>
                <option value="2">Түвшин 2</option>
                <option value="3">Түвшин 3</option>
                <option value="4">Түвшин 4</option>
                <option value="5">Түвшин 5 (Супер админ)</option>
              </select>
            </div>
          </div>
          <div className="flex gap-3">
            <button onClick={createUser} className="bg-rose-600 text-white px-5 py-2 rounded-xl text-sm hover:bg-rose-500">Үүсгэх</button>
            <button onClick={() => setShowCreate(false)} className="bg-gray-700 text-gray-300 px-5 py-2 rounded-xl text-sm hover:bg-gray-600">Болих</button>
          </div>
        </div>
      )}

      <div className="flex gap-3 mb-6">
        <input className="flex-1 bg-gray-900 border border-gray-800 rounded-xl px-4 py-2.5 text-white text-sm focus:border-rose-500 focus:outline-none"
          placeholder="Нэр эсвэл и-мэйлээр хайх..."
          value={search} onChange={e => setSearch(e.target.value)}
          onKeyDown={e => e.key === 'Enter' && doSearch()} />
        <button onClick={doSearch} className="bg-gray-800 hover:bg-gray-700 text-gray-300 px-4 py-2.5 rounded-xl text-sm transition-colors">Хайх</button>
      </div>

      <div className="bg-gray-900 border border-gray-800 rounded-2xl overflow-hidden">
        <table className="w-full text-sm">
          <thead>
            <tr className="border-b border-gray-800">
              <th className="p-4 text-left text-gray-500 font-medium">Хэрэглэгч</th>
              <th className="p-4 text-center text-gray-500 font-medium">Түвшин</th>
              <th className="p-4 text-left text-gray-500 font-medium hidden md:table-cell">Бүртгэл</th>
              <th className="p-4 text-center text-gray-500 font-medium">Баталгаа</th>
              <th className="p-4 text-center text-gray-500 font-medium">Төлөв</th>
              <th className="p-4 text-center text-gray-500 font-medium">Нууц үг</th>
              <th className="p-4 text-center text-gray-500 font-medium">Засвар</th>
            </tr>
          </thead>
          <tbody>
            {users.map(u => (
              <tr key={u.id} className="border-b border-gray-800/50 hover:bg-gray-800/50">
                <td className="p-4">
                  <div className="flex items-center gap-3">
                    <div className="w-10 h-10 rounded-xl bg-gray-800 flex items-center justify-center text-white font-bold text-sm overflow-hidden">
                      {u.avatar ? <img src={u.avatar} alt="" className="w-full h-full object-cover" /> : u.name?.charAt(0)?.toUpperCase()}
                    </div>
                    <div className="min-w-0">
                      <p className="text-white font-medium truncate">{u.name}</p>
                      <p className="text-gray-600 text-xs truncate">{u.email}</p>
                    </div>
                  </div>
                </td>
                <td className="p-4 text-center">
                  <span className={`text-xs px-2.5 py-1 rounded-full font-bold ${
                    u.admin_level >= 5 ? 'bg-rose-500/10 text-rose-400 border border-rose-500/20' :
                    u.admin_level >= 3 ? 'bg-amber-500/10 text-amber-400 border border-amber-500/20' :
                    'bg-gray-500/10 text-gray-400 border border-gray-500/20'
                  }`}>Lv.{u.admin_level || 1}</span>
                </td>
                <td className="p-4 text-gray-400 hidden md:table-cell text-sm">{formatDate(u.created_at)}</td>
                <td className="p-4 text-center">
                  {u.email_verified_at ? (
                    <span className="text-xs text-emerald-400">✅ {u.email_verified_at.slice(0,10)}</span>
                  ) : (
                    <button onClick={() => verifyUserEmail(u.id)} className="text-xs bg-amber-600 hover:bg-amber-500 text-white px-2 py-1 rounded transition-colors">Баталгаажуулах</button>
                  )}
                </td>
                <td className="p-4 text-center">
                  <button onClick={() => toggleUser(u.id)}
                    className={`text-xs px-3 py-1.5 rounded-full font-medium transition-colors ${
                      u.is_active ? 'bg-emerald-500/10 text-emerald-400 border border-emerald-500/20 hover:bg-emerald-500/20' : 'bg-red-500/10 text-red-400 border border-red-500/20 hover:bg-red-500/20'
                    }`}>
                    {u.is_active ? 'Идэвхтэй' : 'Идэвхгүй'}
                  </button>
                </td>
                <td className="p-4 text-center">
                  {editPwId === u.id ? (
                    <div className="flex items-center gap-1">
                      <input type="password" className="w-28 bg-gray-800 border border-gray-700 rounded-lg px-2.5 py-1.5 text-xs text-white focus:border-rose-500 focus:outline-none"
                        value={newPassword} onChange={e => setNewPassword(e.target.value)}
                        onKeyDown={e => e.key === 'Enter' && resetPassword(u.id)} placeholder="Шинэ нууц үг" autoFocus />
                      <button onClick={() => resetPassword(u.id)} className="text-xs bg-rose-600 text-white px-3 py-1.5 rounded-lg hover:bg-rose-500">OK</button>
                      <button onClick={() => { setEditPwId(null); setNewPassword(''); }} className="text-xs text-gray-500 hover:text-white">✕</button>
                    </div>
                  ) : (
                    <button onClick={() => setEditPwId(u.id)} className="text-xs bg-gray-800 hover:bg-gray-700 text-gray-300 px-3 py-1.5 rounded-lg transition-colors">
                      🔑 Солих
                    </button>
                  )}
                </td>
                <td className="p-4 text-center">
                  <button onClick={() => startEdit(u)} className="text-xs bg-indigo-600 hover:bg-indigo-500 text-white px-3 py-1.5 rounded-lg transition-colors">
                    ✏️ Засах
                  </button>
                </td>
              </tr>
            ))}
            {users.length === 0 && (
              <tr><td colSpan={6} className="p-12 text-center text-gray-600">Хэрэглэгч олдсонгүй</td></tr>
            )}
          </tbody>
        </table>
      </div>

      {meta && meta.last_page > 1 && (
        <div className="flex items-center justify-center gap-2 mt-6">
          <button onClick={() => setPage(p => Math.max(1, p - 1))} disabled={page === 1}
            className="px-3 py-2 bg-gray-900 border border-gray-800 rounded-xl text-sm text-gray-400 hover:text-white disabled:opacity-30">Өмнөх</button>
          {Array.from({ length: meta.last_page }, (_, i) => i + 1).map(p => (
            <button key={p} onClick={() => setPage(p)}
              className={`w-10 h-10 rounded-xl text-sm font-medium ${p === page ? 'bg-rose-600 text-white' : 'bg-gray-900 border border-gray-800 text-gray-400 hover:text-white'}`}>
              {p}
            </button>
          ))}
          <button onClick={() => setPage(p => Math.min(meta.last_page, p + 1))} disabled={page === meta.last_page}
            className="px-3 py-2 bg-gray-900 border border-gray-800 rounded-xl text-sm text-gray-400 hover:text-white disabled:opacity-30">Дараах</button>
        </div>
      )}

      {editingId && (
        <div className="fixed inset-0 bg-black/50 z-50 flex items-center justify-center p-4">
          <div className="bg-gray-900 border border-gray-800 rounded-2xl shadow-2xl max-w-md w-full p-6">
            <h3 className="text-lg font-bold text-white mb-4">Хэрэглэгч засах</h3>
            <div className="space-y-4">
              <div>
                <label className="block text-xs text-gray-500 mb-1">Нэр</label>
                <input className="w-full bg-gray-800 border border-gray-700 rounded-xl px-4 py-3 text-white focus:border-rose-500 focus:outline-none"
                  value={editForm.name} onChange={e => setEditForm({ ...editForm, name: e.target.value })} />
              </div>
              <div>
                <label className="block text-xs text-gray-500 mb-1">И-мэйл</label>
                <input type="email" className="w-full bg-gray-800 border border-gray-700 rounded-xl px-4 py-3 text-white focus:border-rose-500 focus:outline-none"
                  value={editForm.email} onChange={e => setEditForm({ ...editForm, email: e.target.value })} />
              </div>
              <div>
                <label className="block text-xs text-gray-500 mb-1">Утас</label>
                <input className="w-full bg-gray-800 border border-gray-700 rounded-xl px-4 py-3 text-white focus:border-rose-500 focus:outline-none"
                  value={editForm.phone} onChange={e => setEditForm({ ...editForm, phone: e.target.value })} />
              </div>
              <div>
                <label className="block text-xs text-gray-500 mb-1">Танилцуулга</label>
                <textarea className="w-full bg-gray-800 border border-gray-700 rounded-xl px-4 py-3 text-white focus:border-rose-500 focus:outline-none" rows={2}
                  value={editForm.bio} onChange={e => setEditForm({ ...editForm, bio: e.target.value })} />
              </div>
            </div>
            <div className="flex gap-3 mt-6">
              <button onClick={() => saveEdit(editingId)} className="flex-1 bg-rose-600 text-white py-2.5 rounded-xl text-sm hover:bg-rose-500">Хадгалах</button>
              <button onClick={() => setEditingId(null)} className="flex-1 bg-gray-700 text-gray-300 py-2.5 rounded-xl text-sm hover:bg-gray-600">Болих</button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
