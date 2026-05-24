import { useState, useEffect } from 'react';
import ReactQuill from 'react-quill-new';
import 'react-quill-new/dist/quill.snow.css';
import api from '../../api';

interface Blog {
  id: number;
  title: string;
  slug: string;
  content: string;
  thumbnail: string;
  excerpt: string;
  category: string;
  meta_title: string;
  meta_description: string;
  is_published: boolean;
  published_at: string;
  created_at: string;
}

export default function BlogsManager() {
  const [blogs, setBlogs] = useState<Blog[]>([]);
  const [meta, setMeta] = useState<any>(null);
  const [page, setPage] = useState(1);
  const [category, setCategory] = useState('');
  const [editing, setEditing] = useState<Partial<Blog> | null>(null);
  const [form, setForm] = useState<any>({ title: '', content: '', thumbnail: '', excerpt: '', category: '', slug: '', meta_title: '', meta_description: '', is_published: true, published_at: '' });
  const [msg, setMsg] = useState('');
  const [uploading, setUploading] = useState(false);
  const [showPreview, setShowPreview] = useState(false);

  const load = () => {
    const params: any = { page };
    if (category) params.category = category;
    api.get('/admin/blogs', { params }).then(r => {
      setBlogs(r.data.data);
      setMeta(r.data.meta);
    });
  };

  useEffect(() => { load(); }, [page, category]);

  const resetForm = () => {
    setEditing(null);
    setForm({ title: '', content: '', thumbnail: '', excerpt: '', category: '', slug: '', meta_title: '', meta_description: '', is_published: true, published_at: '' });
  };

  const handleSave = async () => {
    try {
      if (editing?.id) {
        await api.put(`/admin/blogs/${editing.id}`, form);
        setMsg('Амжилттай шинэчлэгдлээ');
      } else {
        await api.post('/admin/blogs', form);
        setMsg('Амжилттай үүслээ');
      }
      resetForm();
      setPage(1);
      load();
    } catch (e: any) {
      setMsg(e.response?.data?.message || 'Алдаа');
    }
    setTimeout(() => setMsg(''), 3000);
  };

  const handleEdit = (blog: Blog) => {
    setEditing(blog);
    setForm({
      title: blog.title,
      content: blog.content,
      thumbnail: blog.thumbnail,
      excerpt: blog.excerpt || '',
      category: blog.category || '',
      slug: blog.slug,
      meta_title: blog.meta_title || '',
      meta_description: blog.meta_description || '',
      is_published: blog.is_published,
      published_at: blog.published_at || '',
    });
  };

  const handleDelete = async (id: number) => {
    if (!confirm('Устгахдаа итгэлтэй байна уу?')) return;
    await api.delete(`/admin/blogs/${id}`);
    load();
  };

  const handleImageUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploading(true);
    try {
      const fd = new FormData();
      fd.append('image', file);
      const { data } = await api.post('/admin/upload', fd, { headers: { 'Content-Type': 'multipart/form-data' } });
      setForm({ ...form, thumbnail: data.url });
    } catch {
      setMsg('Зураг хуулахад алдаа гарлаа');
    }
    setUploading(false);
  };

  const handleContentImage = async () => {
    const input = document.createElement('input');
    input.type = 'file';
    input.accept = 'image/*';
    input.onchange = async (e: any) => {
      const file = e.target.files?.[0];
      if (!file) return;
      const fd = new FormData();
      fd.append('image', file);
      const { data } = await api.post('/admin/upload', fd, { headers: { 'Content-Type': 'multipart/form-data' } });
      const editor = document.querySelector('.ql-editor');
      if (editor) {
        const img = document.createElement('img');
        img.src = data.url;
        img.style.maxWidth = '100%';
        editor.appendChild(img);
      }
    };
    input.click();
  };

  const slugify = (text: string) =>
    text.toLowerCase().replace(/\s+/g, '-').replace(/[^a-z0-9-]/g, '').replace(/-+/g, '-').replace(/^-|-$/g, '');

  return (
    <div>
      <div className="flex items-center justify-between mb-6">
        <div>
          <h1 className="text-3xl font-bold text-white">Мэдээ / Хуудас</h1>
          <p className="text-gray-400 text-sm mt-1">{meta?.total || blogs.length} бичлэг</p>
        </div>
        <button onClick={() => { resetForm(); setEditing({}); }}
          className="bg-rose-600 hover:bg-rose-500 text-white px-4 py-2.5 rounded-xl text-sm font-medium transition-colors">
          + Шинэ бичлэг
        </button>
      </div>

      {msg && (
        <div className={`p-4 rounded-xl mb-6 text-sm ${msg.includes('Алдаа') ? 'bg-red-500/10 border border-red-500/20 text-red-400' : 'bg-emerald-500/10 border border-emerald-500/20 text-emerald-400'}`}>
          {msg}
        </div>
      )}

      <div className="flex flex-wrap gap-3 mb-6">
        <button onClick={() => setCategory('')} className={`px-4 py-2 rounded-xl text-sm ${!category ? 'bg-rose-600 text-white' : 'text-gray-400 hover:text-white hover:bg-gray-800'}`}>Бүгд</button>
        {Array.from(new Set(blogs.map(b => b.category).filter(Boolean))).map(cat => (
          <button key={cat} onClick={() => setCategory(cat)} className={`px-4 py-2 rounded-xl text-sm ${category === cat ? 'bg-rose-600 text-white' : 'text-gray-400 hover:text-white hover:bg-gray-800'}`}>{cat}</button>
        ))}
      </div>

      <div className="bg-gray-900 border border-gray-800 rounded-2xl overflow-hidden">
        <table className="w-full text-sm">
          <thead>
            <tr className="border-b border-gray-800">
              <th className="p-4 text-left text-gray-500 font-medium">Гарчиг</th>
              <th className="p-4 text-left text-gray-500 font-medium hidden md:table-cell">Ангилал</th>
              <th className="p-4 text-center text-gray-500 font-medium">Төлөв</th>
              <th className="p-4 text-left text-gray-500 font-medium hidden lg:table-cell">Огноо</th>
              <th className="p-4 text-center text-gray-500 font-medium">Үйлдэл</th>
            </tr>
          </thead>
          <tbody>
            {blogs.map(b => (
              <tr key={b.id} className="border-b border-gray-800/50 hover:bg-gray-800/50">
                <td className="p-4">
                  <div className="flex items-center gap-3">
                    {b.thumbnail ? (
                      <img src={b.thumbnail} alt="" className="w-10 h-10 rounded-lg object-cover" />
                    ) : (
                      <div className="w-10 h-10 rounded-lg bg-gray-800 flex items-center justify-center text-gray-600">📝</div>
                    )}
                    <div className="min-w-0">
                      <p className="text-white font-medium truncate">{b.title}</p>
                      <p className="text-gray-600 text-xs truncate">/{b.slug}</p>
                    </div>
                  </div>
                </td>
                <td className="p-4 text-gray-400 hidden md:table-cell">{b.category || '—'}</td>
                <td className="p-4 text-center">
                  <span className={`text-xs px-2.5 py-1 rounded-full font-medium ${
                    b.is_published ? 'bg-emerald-500/10 text-emerald-400 border border-emerald-500/20' : 'bg-amber-500/10 text-amber-400 border border-amber-500/20'
                  }`}>{b.is_published ? 'Нийтэлсэн' : 'Ноорог'}</span>
                </td>
                <td className="p-4 text-gray-400 hidden lg:table-cell text-sm">
                  {new Date(b.published_at || b.created_at).toLocaleDateString('mn-MN', { year: 'numeric', month: 'short', day: 'numeric' })}
                </td>
                <td className="p-4 text-center">
                  <div className="flex items-center justify-center gap-2">
                    <button onClick={() => handleEdit(b)} className="text-xs bg-indigo-600 hover:bg-indigo-500 text-white px-3 py-1.5 rounded-lg">Засах</button>
                    <button onClick={() => handleDelete(b.id)} className="text-xs bg-red-600/20 hover:bg-red-600/40 text-red-400 px-3 py-1.5 rounded-lg">Устгах</button>
                  </div>
                </td>
              </tr>
            ))}
            {blogs.length === 0 && (
              <tr><td colSpan={5} className="p-12 text-center text-gray-600">Бичлэг олдсонгүй</td></tr>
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

      {editing !== null && (
        <div className="fixed inset-0 bg-black/50 z-50 flex items-start justify-center p-4 overflow-y-auto">
          <div className="bg-gray-900 border border-gray-800 rounded-2xl shadow-2xl max-w-3xl w-full my-8 p-6">
            <h3 className="text-lg font-bold text-white mb-4">{editing.id ? 'Бичлэг засах' : 'Шинэ бичлэг'}</h3>

            <div className="space-y-4">
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs text-gray-500 mb-1">Гарчиг *</label>
                  <input className="w-full bg-gray-800 border border-gray-700 rounded-xl px-4 py-3 text-white focus:border-rose-500 focus:outline-none text-sm"
                    value={form.title} onChange={e => setForm({ ...form, title: e.target.value, slug: slugify(e.target.value) })} />
                </div>
                <div>
                  <label className="block text-xs text-gray-500 mb-1">Slug</label>
                  <input className="w-full bg-gray-800 border border-gray-700 rounded-xl px-4 py-3 text-white focus:border-rose-500 focus:outline-none text-sm"
                    value={form.slug} onChange={e => setForm({ ...form, slug: e.target.value })} />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs text-gray-500 mb-1">Ангилал</label>
                  <input className="w-full bg-gray-800 border border-gray-700 rounded-xl px-4 py-3 text-white focus:border-rose-500 focus:outline-none text-sm"
                    value={form.category} onChange={e => setForm({ ...form, category: e.target.value })} />
                </div>
                <div>
                  <label className="block text-xs text-gray-500 mb-1">Нийтийн огноо</label>
                  <input type="datetime-local" className="w-full bg-gray-800 border border-gray-700 rounded-xl px-4 py-3 text-white focus:border-rose-500 focus:outline-none text-sm"
                    value={form.published_at} onChange={e => setForm({ ...form, published_at: e.target.value })} />
                </div>
              </div>

              <div>
                <label className="block text-xs text-gray-500 mb-1">SEO Гарчиг (Meta Title)</label>
                <input className="w-full bg-gray-800 border border-gray-700 rounded-xl px-4 py-3 text-white focus:border-rose-500 focus:outline-none text-sm"
                  value={form.meta_title} onChange={e => setForm({ ...form, meta_title: e.target.value })} />
              </div>
              <div>
                <label className="block text-xs text-gray-500 mb-1">SEO Тайлбар (Meta Description)</label>
                <textarea className="w-full bg-gray-800 border border-gray-700 rounded-xl px-4 py-3 text-white focus:border-rose-500 focus:outline-none text-sm" rows={2}
                  value={form.meta_description} onChange={e => setForm({ ...form, meta_description: e.target.value })} />
              </div>

              <div>
                <label className="block text-xs text-gray-500 mb-1">Тайлбар (Excerpt)</label>
                <textarea className="w-full bg-gray-800 border border-gray-700 rounded-xl px-4 py-3 text-white focus:border-rose-500 focus:outline-none text-sm" rows={2}
                  value={form.excerpt} onChange={e => setForm({ ...form, excerpt: e.target.value })} />
              </div>

              <div>
                <label className="block text-xs text-gray-500 mb-1">Зураг (Thumbnail)</label>
                <div className="flex gap-3">
                  <input className="flex-1 bg-gray-800 border border-gray-700 rounded-xl px-4 py-3 text-white focus:border-rose-500 focus:outline-none text-sm"
                    value={form.thumbnail} onChange={e => setForm({ ...form, thumbnail: e.target.value })} placeholder="URL эсвэл хуулах" />
                  <label className="bg-gray-800 hover:bg-gray-700 text-gray-300 px-4 py-3 rounded-xl text-sm cursor-pointer transition-colors">
                    {uploading ? '...' : 'Хуулах'}
                    <input type="file" accept="image/*" onChange={handleImageUpload} className="hidden" />
                  </label>
                </div>
                {form.thumbnail && <img src={form.thumbnail} alt="" className="mt-2 h-20 rounded-lg object-cover" />}
              </div>

              <div>
                <div className="flex items-center gap-4 mb-1">
                  <label className="text-xs text-gray-500">Агуулга</label>
                  <button type="button" onClick={handleContentImage} className="text-xs text-indigo-400 hover:text-indigo-300">
                    🖼️ Зураг оруулах
                  </button>
                  <button type="button" onClick={() => setShowPreview(!showPreview)} className="text-xs text-indigo-400 hover:text-indigo-300">
                    {showPreview ? '✏️ Засварлах' : '👁 Урьдчилан харах'}
                  </button>
                </div>
                {showPreview ? (
                  <div className="bg-gray-800 border border-gray-700 rounded-xl p-4 min-h-[200px] text-gray-300 prose prose-invert max-w-none text-sm" dangerouslySetInnerHTML={{ __html: form.content }} />
                ) : (
                  <ReactQuill value={form.content} onChange={(v: string) => setForm({ ...form, content: v })}
                    theme="snow" className="bg-gray-800 rounded-xl text-white [&_.ql-editor]:min-h-[200px] [&_.ql-toolbar]:rounded-t-xl [&_.ql-toolbar]:bg-gray-850 [&_.ql-toolbar]:border-gray-700 [&_.ql-container]:rounded-b-xl [&_.ql-container]:border-gray-700" />
                )}
              </div>

              <div className="flex items-center gap-2">
                <input type="checkbox" checked={form.is_published} onChange={e => setForm({ ...form, is_published: e.target.checked })}
                  className="w-4 h-4 rounded border-gray-700 bg-gray-800 text-rose-600 focus:ring-rose-500" />
                <span className="text-sm text-gray-400">Нийтлэх</span>
              </div>
            </div>

            <div className="flex gap-3 mt-6">
              <button onClick={handleSave} className="bg-rose-600 text-white px-6 py-2.5 rounded-xl text-sm hover:bg-rose-500">{editing.id ? 'Хадгалах' : 'Үүсгэх'}</button>
              <button onClick={resetForm} className="bg-gray-700 text-gray-300 px-6 py-2.5 rounded-xl text-sm hover:bg-gray-600">Болих</button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
