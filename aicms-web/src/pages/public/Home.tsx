import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import api from '../../api';

export default function Home() {
  const [data, setData] = useState<any>({ blogs: [], sliders: [], banner: null, settings: {} });

  useEffect(() => {
    api.get('/home').then(r => setData(r.data.data));
  }, []);

  const { settings } = data;

  return (
    <div>
      {/* Hero */}
      <section className="relative min-h-[90vh] flex items-center overflow-hidden bg-gray-950">
        <div className="absolute inset-0 bg-gradient-to-br from-indigo-900/50 via-gray-950 to-purple-900/30" />
        <div className="absolute top-20 right-10 w-72 h-72 bg-indigo-500/10 rounded-full blur-3xl" />
        <div className="absolute bottom-10 left-10 w-96 h-96 bg-purple-500/10 rounded-full blur-3xl" />
        <div className="relative max-w-6xl mx-auto px-4 py-20">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-12 items-center">
            <div>
              <div className="inline-flex items-center gap-2 bg-indigo-500/10 border border-indigo-500/20 rounded-full px-4 py-1.5 mb-6">
                <span className="w-2 h-2 bg-indigo-400 rounded-full animate-pulse" />
                <span className="text-indigo-300 text-sm">Шилдэг технологийн шийдэл</span>
              </div>
              <h1 className="text-5xl lg:text-6xl font-bold text-white leading-tight mb-6">
                {settings.site_name || 'AiCMS'}
                <span className="block text-transparent bg-clip-text bg-gradient-to-r from-indigo-400 to-purple-400">
                  Таны дижитал түнш
                </span>
              </h1>
              <p className="text-lg text-gray-400 mb-8 max-w-lg">
                Вэбсайт хөгжүүлэлт, мобайл аппликейшн, UI/UX дизайн, 
                клауд шийдэл. Бид таны бизнесийг дижитал ертөнцөд хөгжүүлнэ.
              </p>
              <div className="flex gap-4">
                <Link to="/contact" className="bg-indigo-600 hover:bg-indigo-500 text-white px-8 py-3.5 rounded-xl font-semibold transition-colors">
                  Хамтран ажиллах →
                </Link>
                <Link to="/blogs" className="border border-gray-700 text-gray-300 hover:bg-gray-800 px-8 py-3.5 rounded-xl font-semibold transition-colors">
                  Мэдээ үзэх
                </Link>
              </div>
            </div>
            <div className="hidden lg:flex justify-center">
              <div className="relative">
                <div className="w-80 h-80 bg-gradient-to-br from-indigo-600 to-purple-600 rounded-3xl rotate-6 opacity-80 blur-sm" />
                <div className="absolute inset-0 bg-gray-900 rounded-3xl -rotate-6 flex items-center justify-center border border-gray-800">
                  <div className="text-center">
                    <span className="text-7xl">🚀</span>
                    <p className="text-white text-2xl font-bold mt-4">{settings.site_name || 'AiCMS'}</p>
                    <p className="text-gray-400 mt-2">Digital Solutions</p>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Stats */}
      <section className="bg-gray-900 py-16 border-y border-gray-800">
        <div className="max-w-6xl mx-auto px-4">
          <div className="grid grid-cols-2 md:grid-cols-4 gap-8 text-center">
            {[
              { value: '50+', label: 'Төсөл дууссан', icon: '✅' },
              { value: '30+', label: 'Харилцагч', icon: '👥' },
              { value: '5+', label: 'Жил туршлага', icon: '⭐' },
              { value: '24/7', label: 'Тусламж', icon: '💬' },
            ].map((s, i) => (
              <div key={i}>
                <span className="text-3xl">{s.icon}</span>
                <div className="text-3xl font-bold text-white mt-2">{s.value}</div>
                <div className="text-gray-500 text-sm mt-1">{s.label}</div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Services */}
      <section className="bg-gray-950 py-20">
        <div className="max-w-6xl mx-auto px-4">
          <div className="text-center mb-16">
            <span className="text-indigo-400 text-sm font-semibold uppercase tracking-wider">Үйлчилгээ</span>
            <h2 className="text-4xl font-bold text-white mt-3">Бидний үйлчилгээ</h2>
            <p className="text-gray-400 mt-4 max-w-xl mx-auto">Орчин үеийн технологийн шийдлүүдээр таны бизнесийг хөгжүүлнэ</p>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {[
              { icon: '🌐', title: 'Вэб хөгжүүлэлт', desc: 'React, Laravel, Node.js ашиглан орчин үеийн вэбсайт, веб аппликейшн хөгжүүлнэ.', color: 'from-indigo-500 to-blue-600' },
              { icon: '📱', title: 'Мобайл апп', desc: 'iOS, Android платформд зориулсан мобайл аппликейшн хөгжүүлэлт.', color: 'from-purple-500 to-pink-600' },
              { icon: '🎨', title: 'UI/UX Дизайн', desc: 'Хэрэглэгчийн туршлагад төвлөрсөн, гоёмсог интерфейс дизайн.', color: 'from-amber-500 to-orange-600' },
              { icon: '☁️', title: 'Клауд шийдэл', desc: 'AWS, Google Cloud дээр найдвартай, өргөжих боломжтой систем.', color: 'from-emerald-500 to-teal-600' },
              { icon: '🔒', title: 'Кибер аюулгүй байдал', desc: 'Мэдээллийн аюулгүй байдал, өгөгдөл хамгаалал, пентест.', color: 'from-rose-500 to-red-600' },
              { icon: '📊', title: 'Аналитик шийдэл', desc: 'Өгөгдөлд суурилсан шийдвэр гаргалт, BI тайлан, дата аналитик.', color: 'from-cyan-500 to-blue-600' },
            ].map((s, i) => (
              <div key={i} className="bg-gray-900 border border-gray-800 rounded-2xl p-8 hover:border-gray-700 transition-colors group">
                <div className={`w-14 h-14 bg-gradient-to-br ${s.color} rounded-xl flex items-center justify-center text-2xl mb-5 group-hover:scale-110 transition-transform`}>
                  {s.icon}
                </div>
                <h3 className="text-white font-semibold text-lg mb-3">{s.title}</h3>
                <p className="text-gray-400 text-sm leading-relaxed">{s.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Blog */}
      {data.blogs?.length > 0 && (
        <section className="bg-gray-900 py-20">
          <div className="max-w-6xl mx-auto px-4">
            <div className="flex items-center justify-between mb-12">
              <div>
                <span className="text-indigo-400 text-sm font-semibold uppercase tracking-wider">Мэдээ</span>
                <h2 className="text-4xl font-bold text-white mt-3">Сүүлийн үеийн мэдээ</h2>
              </div>
              <Link to="/blogs" className="text-indigo-400 hover:text-indigo-300 font-medium">Бүгд →</Link>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              {data.blogs.slice(0, 3).map((b: any) => (
                <Link key={b.id} to={`/blogs/${b.slug}`} className="bg-gray-800 rounded-2xl overflow-hidden border border-gray-700 hover:border-gray-600 transition-colors group">
                  <div className="h-48 bg-gray-700 overflow-hidden">
                    {b.thumbnail ? (
                      <img src={b.thumbnail} alt="" className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300" />
                    ) : (
                      <div className="w-full h-full flex items-center justify-center text-gray-600 text-4xl">📝</div>
                    )}
                  </div>
                  <div className="p-5">
                    <span className="text-xs text-indigo-400">{b.created_at}</span>
                    <h3 className="text-white font-semibold mt-2 line-clamp-2 group-hover:text-indigo-400 transition-colors">{b.title}</h3>
                    <p className="text-gray-500 text-sm mt-2 line-clamp-2">{b.excerpt}</p>
                  </div>
                </Link>
              ))}
            </div>
          </div>
        </section>
      )}

      {/* CTA */}
      <section className="bg-gray-950 py-20">
        <div className="max-w-4xl mx-auto px-4 text-center">
          <div className="bg-gradient-to-r from-indigo-600 to-purple-600 rounded-3xl p-12">
            <h2 className="text-4xl font-bold text-white mb-4">Төслөө эхлүүлэхэд бэлэн үү?</h2>
            <p className="text-indigo-100 text-lg mb-8">Бидэнтэй холбогдож, санаагаа бодит болгоё</p>
            <Link to="/contact" className="inline-block bg-white text-indigo-700 px-8 py-3.5 rounded-xl font-bold hover:bg-gray-100 transition-colors">
              Холбоо барих →
            </Link>
          </div>
        </div>
      </section>
    </div>
  );
}
