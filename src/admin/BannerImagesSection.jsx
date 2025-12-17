import { useState, useEffect } from 'react';
import { api, apiForm } from '@/lib/api';
import { getToken } from '@/lib/auth';

export default function BannerImagesSection() {
  const token = getToken();
  const [heroItems, setHeroItems] = useState([]);
  const [heroLoading, setHeroLoading] = useState(false);
  const [heroFile, setHeroFile] = useState(null);
  const [heroTitle, setHeroTitle] = useState('');
  const [heroOrder, setHeroOrder] = useState(0);
  const [heroActive, setHeroActive] = useState(true);
  const [error, setError] = useState('');

  async function loadHeroImages() {
    setHeroLoading(true);
    try {
      const res = await api('/api/hero-images/all', { token });
      setHeroItems(res?.data || []);
    } catch (e) {
      setError(e.message || 'Failed to load hero images');
    } finally {
      setHeroLoading(false);
    }
  }

  async function uploadHeroImage(e) {
    e.preventDefault();
    if (!heroFile) return alert('Choose an image first!');
    try {
      const fd = new FormData();
      fd.append('image', heroFile);
      fd.append('title', heroTitle);
      fd.append('order', String(heroOrder));
      fd.append('active', String(heroActive));
      await apiForm('/api/hero-images', { method: 'POST', formData: fd, token });
      await loadHeroImages();
      setHeroFile(null);
      setHeroTitle('');
      setHeroOrder(0);
    } catch (e) {
      setError(e.message);
    }
  }

  async function updateHero(it, patch) {
    await api(`/api/hero-images/${it._id}`, { method: 'PUT', token, body: patch });
    await loadHeroImages();
  }

  async function deleteHero(id) {
    if (!window.confirm('Delete this banner?')) return;
    await api(`/api/hero-images/${id}`, { method: 'DELETE', token });
    await loadHeroImages();
  }

  useEffect(() => {
    loadHeroImages();
  }, []);

  return (
    <div>
      <h2 className="text-lg font-semibold mb-3">Hero Carousel Images</h2>
      <form onSubmit={uploadHeroImage} className="flex flex-wrap gap-3 items-end mb-4">
        <input type="file" accept="image/*" onChange={(e) => setHeroFile(e.target.files?.[0] || null)} className="text-xs" />
        <input type="text" value={heroTitle} onChange={(e) => setHeroTitle(e.target.value)} placeholder="Title (optional)" className="bg-slate-900 border border-slate-700 rounded px-2 py-1 text-xs" />
        <input type="number" value={heroOrder} onChange={(e) => setHeroOrder(Number(e.target.value) || 0)} placeholder="Order" className="w-20 bg-slate-900 border border-slate-700 rounded px-2 py-1 text-xs" />
        <label className="flex items-center gap-2 text-xs">
          <input type="checkbox" checked={heroActive} onChange={(e) => setHeroActive(e.target.checked)} /> Active
        </label>
        <button className="border border-slate-600 hover:border-slate-500 px-3 py-1 text-xs rounded-md">Upload</button>
      </form>

      {error && <div className="text-red-300 text-xs mb-3">{error}</div>}

      <table className="min-w-full text-sm border-t border-slate-700">
        <thead>
          <tr className="text-left text-slate-300 border-b border-slate-700">
            <th className="py-2 pr-4">Preview</th>
            <th className="py-2 pr-4">Title</th>
            <th className="py-2 pr-4">Order</th>
            <th className="py-2 pr-4">Active</th>
            <th className="py-2 pr-4">Actions</th>
          </tr>
        </thead>
        <tbody>
          {heroLoading ? (
            <tr><td colSpan={5} className="py-3 text-slate-400">Loading...</td></tr>
          ) : heroItems.length === 0 ? (
            <tr><td colSpan={5} className="py-3 text-slate-400">No hero images</td></tr>
          ) : heroItems.map((it) => (
            <tr key={it._id} className="border-b border-slate-800">
              <td className="py-2 pr-4"><img src={it.url} alt={it.title} className="h-12 w-20 object-cover rounded" /></td>
              <td className="py-2 pr-4"><input className="bg-slate-900 border border-slate-700 rounded px-2 py-1 text-xs" defaultValue={it.title} onBlur={(e) => updateHero(it, { title: e.target.value })} /></td>
              <td className="py-2 pr-4"><input type="number" className="bg-slate-900 border border-slate-700 rounded px-2 py-1 text-xs w-20" defaultValue={it.order} onBlur={(e) => updateHero(it, { order: Number(e.target.value) || 0 })} /></td>
              <td className="py-2 pr-4">
                <input type="checkbox" defaultChecked={it.active} onChange={(e) => updateHero(it, { active: e.target.checked })} />
              </td>
              <td className="py-2 pr-4">
                <button onClick={() => deleteHero(it._id)} className="border border-red-600 hover:border-red-500 px-2 py-1 text-xs rounded text-red-300">Delete</button>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
