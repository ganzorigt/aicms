import { createContext, useContext, useState, useEffect, type ReactNode } from 'react';
import api from '../api';

interface SiteData {
  menus: any[];
  settings: Record<string, any>;
}

const SiteDataContext = createContext<SiteData>({ menus: [], settings: {} });

export function SiteDataProvider({ children }: { children: ReactNode }) {
  const [data, setData] = useState<SiteData>({ menus: [], settings: {} });

  useEffect(() => {
    api.get('/home').then(r => {
      setData({
        menus: r.data.data.menu || [],
        settings: r.data.data.settings || {},
      });
    }).catch(() => {});
    api.post('/track', { url: window.location.pathname, title: document.title }).catch(() => {});
  }, []);

  return (
    <SiteDataContext.Provider value={data}>
      {children}
    </SiteDataContext.Provider>
  );
}

export const useSiteData = () => useContext(SiteDataContext);
