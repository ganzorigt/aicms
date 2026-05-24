import { Link } from 'react-router-dom';
import { useSiteData } from '../context/SiteDataContext';

export default function Footer({ siteName = 'AiCMS' }: { siteName?: string }) {
  const { settings } = useSiteData();

  return (
    <footer className="bg-gray-950 text-white w-full border-t border-gray-800">
      <div className="max-w-6xl mx-auto px-4 py-16">
        <div className="grid grid-cols-2 md:grid-cols-4 gap-10">
          <div>
            <div className="flex items-center gap-2 mb-4">
              <div className="w-8 h-8 bg-gradient-to-br from-indigo-600 to-purple-600 rounded-lg flex items-center justify-center text-white font-bold">E</div>
              <span className="text-lg font-bold">{siteName}</span>
            </div>
            <p className="text-gray-500 text-sm">{settings.footer_description || 'Дижитал шийдлийн түнш'}</p>
          </div>
          <div>
            <h3 className="font-semibold mb-4 text-sm text-gray-300">Холбоос</h3>
            <div className="space-y-2">
              <Link to="/" className="block text-gray-500 hover:text-white transition-colors text-sm">Нүүр</Link>
              <Link to="/blogs" className="block text-gray-500 hover:text-white transition-colors text-sm">Мэдээ</Link>
              <Link to="/contacts" className="block text-gray-500 hover:text-white transition-colors text-sm">Холбоо барих</Link>
            </div>
          </div>
          <div>
            <h3 className="font-semibold mb-4 text-sm text-gray-300">Хууль эрхзүй</h3>
            <div className="space-y-2">
              <Link to="/privacy" className="block text-gray-500 hover:text-white transition-colors text-sm">Нууцлалын бодлого</Link>
              <Link to="/terms" className="block text-gray-500 hover:text-white transition-colors text-sm">Үйлчилгээний нөхцөл</Link>
            </div>
          </div>
          <div>
            <h3 className="font-semibold mb-4 text-sm text-gray-300">Холбоо барих</h3>
            <div className="space-y-2 text-sm text-gray-500">
              {settings.contact_email && <p>{settings.contact_email}</p>}
              {settings.contact_phone && <p>{settings.contact_phone}</p>}
            </div>
          </div>
        </div>
        <div className="border-t border-gray-800 mt-10 pt-6 text-center text-sm text-gray-600">
          © {new Date().getFullYear()} {siteName}. {settings.footer_copyright || 'All rights reserved.'}
        </div>
      </div>
    </footer>
  );
}
