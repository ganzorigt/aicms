import { Link, Outlet } from 'react-router-dom';
import { useState } from 'react';
import { SiteDataProvider, useSiteData } from '../context/SiteDataContext';
import Footer from './Footer';

interface MenuNode {
  id?: number;
  label: string;
  url: string;
  children?: MenuNode[];
}

function LayoutContent() {
  const { menus, settings } = useSiteData();
  const siteName = settings.site_name || 'AiCMS';
  const [openMenu, setOpenMenu] = useState<number | null>(null);

  const renderSubMenu = (children: MenuNode[]): React.ReactNode => {
    return children.map((child, ci) => {
      if (child.children && child.children.length > 0) {
        return (
          <div key={ci} className="relative group/sub pr-3">
            <Link to={child.url} className="flex items-center justify-between px-4 py-2 text-sm text-gray-700 hover:bg-gray-50 hover:text-indigo-600 whitespace-nowrap">
              {child.label} <span className="text-xs text-gray-400 ml-4">›</span>
            </Link>
            <div className="absolute left-full top-0 hidden group-hover/sub:block z-50">
              <div className="bg-white border border-gray-200 rounded-xl shadow-xl py-2 min-w-[180px]">
                {renderSubMenu(child.children)}
              </div>
            </div>
          </div>
        );
      }
      return (
        <Link key={ci} to={child.url} className="block px-4 py-2 text-sm text-gray-700 hover:bg-gray-50 hover:text-indigo-600 whitespace-nowrap">
          {child.label}
        </Link>
      );
    });
  };

  const renderMenuItem = (item: MenuNode, idx: number) => {
    const hasChildren = item.children && item.children.length > 0;
    return (
      <div key={idx} className="relative"
        onMouseEnter={() => setOpenMenu(idx)}
        onMouseLeave={() => setOpenMenu(null)}>
        <Link to={item.url} className="text-gray-400 hover:text-white flex items-center gap-1 text-sm transition-colors">
          {item.label} {hasChildren && <span className="text-xs">▼</span>}
        </Link>
        {hasChildren && openMenu === idx && (
          <div className="absolute top-full left-0 pt-0.5 z-50">
            <div className="bg-white border border-gray-200 rounded-xl shadow-xl py-2 min-w-[180px]">
              {renderSubMenu(item.children!)}
            </div>
          </div>
        )}
      </div>
    );
  };

  return (
    <div className="min-h-screen bg-gray-950 flex flex-col">
      <nav className="bg-gray-950/80 backdrop-blur-sm border-b border-gray-800 sticky top-0 z-50">
        <div className="max-w-6xl mx-auto px-4 flex items-center justify-between h-16">
          <div className="flex items-center gap-8">
            <Link to="/" className="flex items-center gap-2">
              <div className="w-8 h-8 bg-gradient-to-br from-indigo-600 to-purple-600 rounded-lg flex items-center justify-center text-white font-bold text-sm">E</div>
              <span className="text-lg font-bold text-white">{siteName}</span>
            </Link>
            <div className="flex items-center gap-6">
            {menus.map((m, i) => renderMenuItem(m, i))}
            </div>
          </div>
          <div />
        </div>
      </nav>
      <main className="flex-1">
        <Outlet />
      </main>
      <Footer siteName={siteName} />
    </div>
  );
}

export default function Layout() {
  return (
    <SiteDataProvider>
      <LayoutContent />
    </SiteDataProvider>
  );
}
