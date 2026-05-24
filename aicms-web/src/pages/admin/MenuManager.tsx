import { useState, useEffect, useCallback } from 'react';
import api from '../../api';

interface MenuItem {
  id: number;
  label: string;
  url: string;
  parent_id: number | null;
  sort_order: number;
  is_active: boolean;
  children?: MenuItem[];
  depth: number;
}

const INDENT = 32;

function buildTree(items: any[]): MenuItem[] {
  const map: Record<number, MenuItem> = {};
  const roots: MenuItem[] = [];
  const sorted = [...items].sort((a, b) => a.sort_order - b.sort_order);
  sorted.forEach(item => {
    map[item.id] = { ...item, children: [], depth: 0 };
  });
  sorted.forEach(item => {
    const node = map[item.id];
    if (item.parent_id && map[item.parent_id]) {
      map[item.parent_id].children!.push(node);
    } else {
      roots.push(node);
    }
  });
  const setDepth = (list: MenuItem[], d: number) => {
    list.forEach(n => { n.depth = d; if (n.children) setDepth(n.children, d + 1); });
  };
  setDepth(roots, 0);
  return roots;
}

function flatten(roots: MenuItem[]): MenuItem[] {
  const result: MenuItem[] = [];
  const walk = (list: MenuItem[]) => {
    list.forEach(n => { result.push(n); if (n.children?.length) walk(n.children); });
  };
  walk(roots);
  return result;
}

function removeItem(tree: MenuItem[], id: number): MenuItem[] {
  return tree.filter(n => n.id !== id).map(n => ({ ...n, children: removeItem(n.children || [], id) }));
}

function insertItem(tree: MenuItem[], item: MenuItem, targetId: number, position: 'before' | 'after' | 'inside'): MenuItem[] {
  const result: MenuItem[] = [];
  let done = false;
  for (const n of tree) {
    if (n.id === targetId && position === 'before') {
      result.push(item);
      result.push(n);
      done = true;
    } else if (n.id === targetId && position === 'after') {
      result.push(n);
      result.push(item);
      done = true;
    } else if (n.id === targetId && position === 'inside') {
      result.push({ ...n, children: [...(n.children || []), item] });
      done = true;
    } else {
      result.push({ ...n, children: insertItem(n.children || [], item, targetId, position) });
    }
  }
  return result;
}

export default function MenuManager() {
  const [items, setItems] = useState<MenuItem[]>([]);
  const [flatItems, setFlatItems] = useState<MenuItem[]>([]);
  const [editing, setEditing] = useState<MenuItem | null>(null);
  const [form, setForm] = useState({ label: '', url: '', sort_order: 0, parent_id: null as number | null, is_active: true });
  const [dragId, setDragId] = useState<number | null>(null);
  const [dropTarget, setDropTarget] = useState<{ id: number; pos: 'before' | 'after' | 'inside' } | null>(null);

  const load = useCallback(() => {
    api.get('/admin/cms').then(r => {
      const tree = buildTree(r.data.menus || []);
      setItems(tree);
      setFlatItems(flatten(tree));
    });
  }, []);

  useEffect(() => { load(); }, [load]);

  const saveForm = async () => {
    if (!form.label.trim() || !form.url.trim()) return;
    if (editing?.id) {
      await api.put(`/admin/cms/menus/${editing.id}`, form);
    } else {
      await api.post('/admin/cms/menus', form);
    }
    setEditing(null); setForm({ label: '', url: '', sort_order: 0, parent_id: null, is_active: true });
    load();
  };

  const del = async (id: number) => {
    if (!confirm('Энэ цэсийг устгах уу? Доторх цэснүүд мөн устана.')) return;
    await api.delete(`/admin/cms/menus/${id}`);
    load();
  };

  const startEdit = (item: MenuItem) => {
    setEditing(item);
    setForm({ label: item.label, url: item.url, sort_order: item.sort_order, parent_id: item.parent_id, is_active: item.is_active });
  };

  const saveOrder = (newItems: MenuItem[]) => {
    const flat = flatten(newItems);
    const order = flat.map((n, i) => ({ id: n.id, parent_id: n.parent_id ?? null, sort_order: i }));
    api.put('/admin/cms/menus/reorder', { items: order }).catch(() => {});
  };

  // Drag & Drop
  const handleDragStart = (e: React.DragEvent, id: number) => {
    setDragId(id);
    e.dataTransfer.effectAllowed = 'move';
    e.dataTransfer.setData('text/plain', String(id));
  };

  const handleDragOver = (e: React.DragEvent, id: number, depth: number) => {
    e.preventDefault();
    if (dragId === id) return;
    const rect = (e.currentTarget as HTMLElement).getBoundingClientRect();
    const y = e.clientY - rect.top;
    const h = rect.height;
    const x = e.clientX - rect.left;
    const indentPx = depth * INDENT + 16;

    if (y < h * 0.25) {
      setDropTarget({ id, pos: 'before' });
    } else if (y > h * 0.75) {
      setDropTarget({ id, pos: 'after' });
    } else if (x > indentPx + 100) {
      setDropTarget({ id, pos: 'inside' });
    } else {
      setDropTarget({ id, pos: 'inside' });
    }
  };

  const handleDragLeave = () => {
    setDropTarget(null);
  };

  const handleDrop = (e: React.DragEvent, targetId: number) => {
    e.preventDefault();
    setDropTarget(null);
    if (dragId === null || dragId === targetId) return;
    if (!dropTarget) return;

    const dragged = flatItems.find(n => n.id === dragId);
    if (!dragged) return;

    let newTree = removeItem(items, dragId);
    newTree = insertItem(newTree, { ...dragged, children: [], parent_id: null, depth: 0 }, targetId, dropTarget.pos);

    // fix parent_id
    const repair = (list: MenuItem[], parentId: number | null): MenuItem[] =>
      list.map(n => ({ ...n, parent_id: parentId, children: repair(n.children || [], n.id) }));

    newTree = repair(newTree, null);
    setItems(newTree);
    setFlatItems(flatten(newTree));
    saveOrder(newTree);
    setDragId(null);
  };

  const handleDragEnd = () => {
    setDragId(null);
    setDropTarget(null);
  };

  const dropIndicator = (pos: 'before' | 'after' | 'inside') => {
    if (pos === 'inside') return 'border-l-2 border-indigo-400 bg-indigo-500/5';
    return '';
  };

  return (
    <div>
      <div className="flex items-center justify-between mb-6">
        <div>
          <h1 className="text-3xl font-bold text-white">Цэс удирдлага</h1>
          <p className="text-gray-400 text-sm mt-1">Чирж зөөж байрлал, дэд цэс тохируулна</p>
        </div>
        <button onClick={() => { setEditing({} as any); setForm({ label: '', url: '', sort_order: 0, parent_id: null, is_active: true }); }}
          className="bg-rose-600 hover:bg-rose-500 text-white px-5 py-2.5 rounded-xl font-medium transition-colors">+ Цэс нэмэх</button>
      </div>

      {editing !== null && (
        <div className="bg-gray-900 border border-gray-800 rounded-2xl p-6 mb-6 space-y-4">
          <h3 className="text-white font-semibold text-lg">{editing?.id ? 'Цэс засах' : 'Шинэ цэс'}</h3>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <input className="bg-gray-800 border border-gray-700 rounded-xl px-4 py-3 text-white focus:border-rose-500 focus:outline-none"
              placeholder="Нэр (жишээ: Нүүр)" value={form.label}
              onChange={e => setForm({ ...form, label: e.target.value })} />
            <input className="bg-gray-800 border border-gray-700 rounded-xl px-4 py-3 text-white focus:border-rose-500 focus:outline-none"
              placeholder="Холбоос (жишээ: /courses)" value={form.url}
              onChange={e => setForm({ ...form, url: e.target.value })} />
            <select className="bg-gray-800 border border-gray-700 rounded-xl px-4 py-3 text-white focus:border-rose-500 focus:outline-none"
              value={form.parent_id ?? ''}
              onChange={e => setForm({ ...form, parent_id: e.target.value ? Number(e.target.value) : null })}>
              <option value="">-- Үндсэн цэс --</option>
              {flatItems.filter(n => n.id !== editing?.id).map(n => (
                <option key={n.id} value={n.id}>{'— '.repeat(n.depth)}{n.label}</option>
              ))}
            </select>
          </div>
          <div className="flex gap-3">
            <button onClick={saveForm} className="bg-rose-600 text-white px-6 py-2 rounded-xl text-sm hover:bg-rose-500">Хадгалах</button>
            <button onClick={() => { setEditing(null); setForm({ label: '', url: '', sort_order: 0, parent_id: null, is_active: true }); }}
              className="bg-gray-700 text-gray-300 px-6 py-2 rounded-xl text-sm hover:bg-gray-600">Болих</button>
          </div>
        </div>
      )}

      <div className="space-y-1">
        <div className="grid grid-cols-12 gap-2 text-xs text-gray-500 px-4 py-2 uppercase tracking-wider font-semibold border-b border-gray-800 mb-2">
          <div className="col-span-6">Цэс</div>
          <div className="col-span-3">Холбоос</div>
          <div className="col-span-3 text-right"></div>
        </div>

        {flatItems.length === 0 && <p className="text-gray-600 text-center py-8">Цэс байхгүй</p>}

        {flatItems.map(n => (
          <div key={n.id}
            draggable
            onDragStart={e => handleDragStart(e, n.id)}
            onDragOver={e => handleDragOver(e, n.id, n.depth)}
            onDragLeave={handleDragLeave}
            onDrop={e => handleDrop(e, n.id)}
            onDragEnd={handleDragEnd}
            className={`grid grid-cols-12 gap-2 items-center bg-gray-900 border rounded-xl p-3 hover:border-gray-700 transition-colors cursor-grab active:cursor-grabbing group ${
              dragId === n.id ? 'opacity-40' : ''
            } ${
              dropTarget?.id === n.id && dropTarget.pos === 'inside' ? 'border-indigo-500/50 bg-indigo-500/5' : 'border-gray-800'
            } ${
              dropTarget?.id === n.id && dropTarget.pos === 'before' ? 'border-t-indigo-400 border-t' : ''
            } ${
              dropTarget?.id === n.id && dropTarget.pos === 'after' ? 'border-b-indigo-400 border-b' : ''
            }`}
            style={{ paddingLeft: `${n.depth * INDENT + 16}px` }}
          >
            <div className="col-span-6 flex items-center gap-2 min-w-0">
              <span className="text-gray-600 text-xs flex-shrink-0">⋮⋮</span>
              <span className="text-white text-sm font-medium truncate">{n.label}</span>
              {n.children && n.children.length > 0 && (
                <span className="text-xs text-gray-600 bg-gray-800 px-1.5 py-0.5 rounded">+{n.children.length}</span>
              )}
            </div>
            <div className="col-span-3">
              <span className="text-gray-500 text-xs truncate block">{n.url}</span>
            </div>
            <div className="col-span-3 flex gap-1 justify-end">
              <button onClick={() => startEdit(n)} className="text-gray-500 hover:text-rose-400 text-sm px-1">✏️</button>
              <button onClick={() => del(n.id)} className="text-gray-500 hover:text-red-400 text-sm px-1">🗑️</button>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
