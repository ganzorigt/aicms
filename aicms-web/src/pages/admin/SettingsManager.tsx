import { useState, useEffect } from 'react';
import api from '../../api';

const fields = [
  { key: 'site_name', label: 'Сайтын нэр', placeholder: 'AiCMS', type: 'text' },
  { key: 'site_logo', label: 'Лого URL', placeholder: 'https://...', type: 'text' },
  { key: 'commission_rate', label: 'Комисс (%)', placeholder: '10', type: 'text' },
  { key: 'footer_description', label: 'Footer тайлбар', placeholder: 'Товч танилцуулга', type: 'textarea' },
  { key: 'footer_copyright', label: 'Copyright текст', placeholder: '© 2024 AiCMS', type: 'text' },
  { key: 'contact_email', label: 'Холбоо барих и-мэйл', placeholder: 'info@aicms.mn', type: 'text' },
  { key: 'contact_phone', label: 'Холбоо барих утас', placeholder: '+976 9900-0000', type: 'text' },
  { key: 'contact_address', label: 'Хаяг', placeholder: 'Улаанбаатар, Монгол', type: 'text' },
  { key: 'privacy_policy', label: 'Нууцлалын бодлого', placeholder: 'Нууцлалын бодлогын дэлгэрэнгүй мэдээлэл (HTML дэмжинэ)', type: 'richtext' },
  { key: 'terms_of_service', label: 'Үйлчилгээний нөхцөл', placeholder: 'Үйлчилгээний нөхцөлийн мэдээлэл (HTML дэмжинэ)', type: 'richtext' },
  { key: 'cert_title', label: 'Гэрчилгээ гарчиг', placeholder: 'Гэрчилгээ', type: 'text' },
  { key: 'cert_subtitle', label: 'Гэрчилгээ дэд гарчиг', placeholder: 'Certificate of Completion', type: 'text' },
  { key: 'cert_body_prefix', label: 'Текст (хүлээн авагчийн өмнө)', placeholder: 'Энэхүү гэрчилгээг', type: 'text' },
  { key: 'cert_body_suffix', label: 'Текст (хүлээн авагчийн дараа)', placeholder: '-д олгож байна', type: 'text' },
  { key: 'cert_course_text', label: 'Текст (сургалтын өмнө)', placeholder: 'дараах сургалтыг амжилттай дүүргэсэн', type: 'text' },
  { key: 'cert_teacher_label', label: 'Гэрчилгээ багшийн шошго', placeholder: 'Багш:', type: 'text' },
  { key: 'cert_signature_label', label: 'Гэрчилгээ гарын үсэг шошго', placeholder: 'Баталгаажуулав', type: 'text' },
  { key: 'cert_footer_text', label: 'Гэрчилгээ footer текст', placeholder: 'AiCMS — Монголын онлайн сургалтын платформ', type: 'text' },
];

const groups = [
  { id: 'general', title: 'Ерөнхий', icon: '🌐', keys: ['site_name', 'site_logo'] },
  { id: 'contact', title: 'Холбоо барих', icon: '📞', keys: ['contact_email', 'contact_phone', 'contact_address'] },
  { id: 'footer', title: 'Footer', icon: '📄', keys: ['footer_description', 'footer_copyright'] },
  { id: 'legal', title: 'Хууль эрхзүй', icon: '⚖️', keys: ['privacy_policy', 'terms_of_service'] },
  { id: 'certificate', title: 'Гэрчилгээ', icon: '🏅', keys: ['cert_title', 'cert_subtitle', 'cert_body_prefix', 'cert_body_suffix', 'cert_course_text', 'cert_teacher_label', 'cert_signature_label', 'cert_footer_text'] },
];

export default function SettingsManager() {
  const [form, setForm] = useState<any>({});
  const [msg, setMsg] = useState('');
  const [openGroup, setOpenGroup] = useState<string | null>('general');

  useEffect(() => {
    api.get('/admin/cms').then(r => {
      const map: any = {};
      r.data.settings?.forEach((s: any) => { map[s.key] = s.value; });
      setForm(map);
    });
  }, []);

  const save = async () => {
    await api.put('/admin/cms/settings', form);
    setMsg('Хадгалагдлаа');
    setTimeout(() => setMsg(''), 3000);
  };

  const toggleGroup = (id: string) => {
    setOpenGroup(prev => prev === id ? null : id);
  };

  const getFieldValue = (key: string) => form[key] || '';

  return (
    <div>
      <div className="flex items-center justify-between mb-6">
        <div>
          <h1 className="text-3xl font-bold text-white">Сайтын тохиргоо</h1>
          <p className="text-gray-400 text-sm mt-1">Бүх тохиргоог эндээс удирдана</p>
        </div>
        <button onClick={save} className="bg-rose-600 hover:bg-rose-500 text-white px-5 py-2.5 rounded-xl font-medium transition-colors">
          💾 Бүгдийг хадгалах
        </button>
      </div>

      {msg && <div className="bg-emerald-500/10 border border-emerald-500/20 text-emerald-400 p-4 rounded-xl mb-6">{msg}</div>}

      <div className="space-y-3">
        {groups.map(group => {
          const isOpen = openGroup === group.id;
          const groupFields = fields.filter(f => group.keys.includes(f.key));
          return (
            <div key={group.id} className="bg-gray-900 border border-gray-800 rounded-2xl overflow-hidden">
              <button onClick={() => toggleGroup(group.id)}
                className="w-full flex items-center justify-between p-5 hover:bg-gray-800/50 transition-colors text-left">
                <div className="flex items-center gap-3">
                  <span className="text-xl">{group.icon}</span>
                  <div>
                    <h3 className="text-white font-semibold">{group.title}</h3>
                    <p className="text-xs text-gray-500">{groupFields.length} тохиргоо</p>
                  </div>
                </div>
                <span className={`text-gray-400 transition-transform text-lg ${isOpen ? 'rotate-180' : ''}`}>▾</span>
              </button>

              {isOpen && (
                <div className="px-5 pb-5 space-y-4 border-t border-gray-800 pt-4">
                  {groupFields.map(f => (
                    <div key={f.key}>
                      <label className="block text-sm text-gray-400 mb-2">{f.label}</label>
                      {f.type === 'textarea' ? (
                        <textarea className="w-full bg-gray-800 border border-gray-700 rounded-xl px-4 py-3 text-white focus:border-rose-500 focus:outline-none text-sm" rows={3}
                          value={getFieldValue(f.key)}
                          onChange={e => setForm({ ...form, [f.key]: e.target.value })}
                          placeholder={f.placeholder} />
                      ) : f.type === 'richtext' ? (
                        <textarea className="w-full bg-gray-800 border border-gray-700 rounded-xl px-4 py-3 text-white focus:border-rose-500 focus:outline-none font-mono text-sm" rows={8}
                          value={getFieldValue(f.key)}
                          onChange={e => setForm({ ...form, [f.key]: e.target.value })}
                          placeholder={f.placeholder} />
                      ) : (
                        <input className="w-full bg-gray-800 border border-gray-700 rounded-xl px-4 py-3 text-white focus:border-rose-500 focus:outline-none text-sm"
                          value={getFieldValue(f.key)}
                          onChange={e => setForm({ ...form, [f.key]: e.target.value })}
                          placeholder={f.placeholder} />
                      )}
                    </div>
                  ))}
                </div>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
}
