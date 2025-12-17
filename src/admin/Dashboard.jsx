import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { clearToken, getToken } from '../lib/auth';
import { Shield, LogOut, RefreshCcw, Image as ImageIcon, List as ListIcon } from 'lucide-react';
import { api, apiForm } from '../lib/api';

export default function AdminDashboard() {
  const navigate = useNavigate();
  const token = getToken();
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [items, setItems] = useState([]);
  const [count, setCount] = useState(0);
  const [previewOpen, setPreviewOpen] = useState(false);
  const [previewImages, setPreviewImages] = useState([]);
  const [aiOpen, setAiOpen] = useState(false);
  const [aiLoading, setAiLoading] = useState(false);
  const [aiError, setAiError] = useState('');
  const [aiData, setAiData] = useState(null);
  const [aiForId, setAiForId] = useState('');
  const [editStatus, setEditStatus] = useState({}); // id -> status
  const STATUS_OPTIONS = ['new','in_progress','quoted','ordered','shipped','delivered','cancelled'];
  const [deletingId, setDeletingId] = useState('');

  // Hero images admin state
  const [heroItems, setHeroItems] = useState([]);
  const [heroLoading, setHeroLoading] = useState(false);
  const [heroFile, setHeroFile] = useState(null);
  const [heroTitle, setHeroTitle] = useState('');
  const [heroOrder, setHeroOrder] = useState(0);
  const [heroActive, setHeroActive] = useState(true);

  function logout() {
    clearToken();
    navigate('/admin/login', { replace: true });
  }

  // ---- Hero images actions ----
  async function uploadHeroImage(e) {
    e.preventDefault();
    if (!heroFile) { setError('Please choose an image'); return; }
    try {
      const fd = new FormData();
      fd.append('image', heroFile);
      fd.append('title', heroTitle);
      fd.append('order', String(heroOrder));
      fd.append('active', String(heroActive));
      await apiForm('/api/hero-images', { method: 'POST', formData: fd, token });
      setHeroFile(null); setHeroTitle(''); setHeroOrder(0); setHeroActive(true);
      const hero = await api('/api/hero-images/all', { token });
      setHeroItems(hero?.data || []);
    } catch (e) {
      setError(e.message || 'Failed to upload hero image');
    }
  }

  async function updateHero(item, patch) {
    try {
      await api(`/api/hero-images/${item._id}`, { method: 'PUT', token, body: patch });
      const hero = await api('/api/hero-images/all', { token });
      setHeroItems(hero?.data || []);
    } catch (e) {
      setError(e.message || 'Failed to update hero image');
    }
  }

  async function deleteHero(id) {
    try {
      const ok = window.confirm('Delete this hero image?');
      if (!ok) return;
      await api(`/api/hero-images/${id}`, { method: 'DELETE', token });
      const hero = await api('/api/hero-images/all', { token });
      setHeroItems(hero?.data || []);
    } catch (e) {
      setError(e.message || 'Failed to delete hero image');
    }
  }

  async function saveStatus(id) {
    try {
      const status = editStatus[id];
      await api(`/api/inquiries/${id}/status/update`, {
        method: 'PUT',
        token,
        body: { status },
      });
      await load();
    } catch (e) {
      setError(e.message || 'Failed to update status');
    }
  }

  async function deleteInquiry(id) {
    try {
      const ok = window.confirm('Delete this inquiry? This cannot be undone.');
      if (!ok) return;
      setDeletingId(id);
      await api(`/api/inquiries/${id}`, { method: 'DELETE', token });
      await load();
    } catch (e) {
      setError(e.message || 'Failed to delete inquiry');
    } finally {
      setDeletingId('');
    }
  }

  async function load() {
    setError('');
    setLoading(true);
    try {
      // Backend supports filtering/sorting/pagination; start simple
      const res = await api('/api/inquiries?sort=-createdAt&limit=20', { token });
      setItems(res?.data || []);
      setCount(res?.count || (res?.data ? res.data.length : 0));
      // initialize editStatus with current status
      const map = {};
      (res?.data || []).forEach(it => { map[it._id] = it.status || it.processingStatus || 'new'; });
      setEditStatus(map);
      // load hero images (admin)
      try {
        setHeroLoading(true);
        const hero = await api('/api/hero-images/all', { token });
        setHeroItems(hero?.data || []);
      } finally {
        setHeroLoading(false);
      }
    } catch (e) {
      setError(e.message || 'Failed to load inquiries');
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    load();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  async function openAIStatus(id) {
    try {
      setAiError('');
      setAiLoading(true);
      setAiForId(id);
      setAiOpen(true);
      const res = await api(`/api/inquiries/${id}/status`);
      setAiData(res?.data || null);
    } catch (e) {
      setAiError(e.message || 'Failed to fetch status');
    } finally {
      setAiLoading(false);
    }
  }

  async function refreshAIPrices() {
    if (!aiForId) return;
    try {
      setAiError('');
      setAiLoading(true);
      await api(`/api/inquiries/${aiForId}/refresh-prices`, { method: 'POST', token });
      const res = await api(`/api/inquiries/${aiForId}/status`);
      setAiData(res?.data || null);
    } catch (e) {
      setAiError(e.message || 'Failed to refresh prices');
    } finally {
      setAiLoading(false);
    }
  }

  return (
    <div className="min-h-screen bg-gradient-to-b from-slate-900 to-slate-800 p-6 text-white">
      <div className="max-w-6xl mx-auto bg-slate-900/50 border border-slate-700 rounded-xl p-6">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="p-2 rounded-lg bg-indigo-600/20 border border-indigo-400/30">
              <Shield className="h-6 w-6 text-indigo-300" />
            </div>
            <h1 className="text-xl font-semibold">Admin Dashboard</h1>
          </div>
          <div className="flex items-center gap-2">
            <button onClick={load} className="inline-flex items-center gap-2 rounded-lg border border-slate-600 hover:border-slate-500 px-3 py-1.5 text-sm">
              <RefreshCcw className="h-4 w-4" /> Refresh
            </button>
            <button onClick={logout} className="inline-flex items-center gap-2 rounded-lg border border-slate-600 hover:border-slate-500 px-3 py-1.5 text-sm">
              <LogOut className="h-4 w-4" /> Logout
            </button>
          </div>
        </div>

        <div className="mt-4 text-slate-300 text-sm">Total inquiries: {count}</div>
        {/* Sticky admin navbar */}
        <div className="sticky top-0 z-40 mt-4 -mx-6 px-6 py-2 bg-slate-900/70 backdrop-blur border-y border-slate-800">
          <div className="flex items-center gap-2 text-xs">
            <a href="#inquiries" className="inline-flex items-center gap-1 rounded-md border border-slate-700 hover:border-slate-600 px-2 py-1 text-slate-200">
              <ListIcon className="h-3.5 w-3.5" /> Inquiries
            </a>
            <a href="#banner-images" className="inline-flex items-center gap-1 rounded-md border border-slate-700 hover:border-slate-600 px-2 py-1 text-slate-200">
              <ImageIcon className="h-3.5 w-3.5" /> Banner Images
            </a>
          </div>
        </div>
        {error ? (
          <div className="mt-3 text-sm text-red-300">{error}</div>
        ) : null}

        <div id="inquiries" className="mt-6 overflow-x-auto">
          <table className="min-w-full text-sm">
            <thead>
              <tr className="text-left text-slate-300 border-b border-slate-700">
                <th className="py-2 pr-4">Created</th>
                <th className="py-2 pr-4">Name</th>
                <th className="py-2 pr-4">Email</th>
                <th className="py-2 pr-4">Phone</th>
                <th className="py-2 pr-4">Part</th>
                <th className="py-2 pr-4">Part #</th>
                <th className="py-2 pr-4">Status</th>
                <th className="py-2 pr-4">Images</th>
                <th className="py-2 pr-4">AI</th>
                <th className="py-2 pr-4">Actions</th>
              </tr>
            </thead>
            <tbody>
              {loading ? (
                <tr><td colSpan={8} className="py-6 text-slate-400">Loading...</td></tr>
              ) : items.length === 0 ? (
                <tr><td colSpan={8} className="py-6 text-slate-400">No inquiries found.</td></tr>
              ) : (
                items.map((it) => (
                  <tr key={it._id} className="border-b border-slate-800">
                    <td className="py-3 pr-4 text-slate-400">{new Date(it.createdAt || it.created_at || Date.now()).toLocaleString()}</td>
                    <td className="py-3 pr-4">{it.name}</td>
                    <td className="py-3 pr-4 text-slate-300">{it.email}</td>
                    <td className="py-3 pr-4 text-slate-300">{it.phone}</td>
                    <td className="py-3 pr-4">{it.partName}</td>
                    <td className="py-3 pr-4 text-slate-300">{it.partNumber || '-'}</td>
                    <td className="py-3 pr-4">
                      <div className="flex items-center gap-2">
                        <select
                          className="bg-slate-900 border border-slate-700 rounded px-2 py-1 text-xs"
                          value={editStatus[it._id] || it.status || 'new'}
                          onChange={(e) => setEditStatus({ ...editStatus, [it._id]: e.target.value })}
                        >
                          {STATUS_OPTIONS.map(s => (
                            <option key={s} value={s}>{s}</option>
                          ))}
                        </select>
                        <button className="rounded-lg border border-slate-600 hover:border-slate-500 px-2 py-1 text-xs" onClick={() => saveStatus(it._id)}>Save</button>
                      </div>
                    </td>
                    <td className="py-3 pr-4 text-slate-300">
                      {Array.isArray(it.images) && it.images.length > 0 ? (
                        <button
                          className="underline text-indigo-300 hover:text-indigo-200"
                          onClick={() => {
                            setPreviewImages(it.images);
                            setPreviewOpen(true);
                          }}
                        >
                          {it.images.length}
                        </button>
                      ) : (
                        0
                      )}
                    </td>
                    <td className="py-3 pr-4">
                      <button
                        className="rounded-lg border border-slate-600 hover:border-slate-500 px-2 py-1 text-xs"
                        onClick={() => openAIStatus(it._id)}
                      >
                        check with AI
                      </button>
                    </td>
                    <td className="py-3 pr-4">
                      <button
                        disabled={deletingId === it._id}
                        className="rounded-lg border border-red-600 hover:border-red-500 px-2 py-1 text-xs text-red-300 disabled:opacity-60"
                        onClick={() => deleteInquiry(it._id)}
                      >
                        {deletingId === it._id ? 'Deleting...' : 'Delete'}
                      </button>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>

        {/* Banner Images Management */}
        <div id="banner-images" className="mt-10 border-t border-slate-800 pt-6">
          <div className="flex items-center justify-between mb-3">
            <h2 className="text-sm font-semibold">Banner Images</h2>
          </div>
          <form className="flex flex-col sm:flex-row gap-3 items-start sm:items-end mb-4" onSubmit={uploadHeroImage}>
            <input type="file" accept="image/*" onChange={(e)=>setHeroFile(e.target.files?.[0]||null)} className="text-xs" />
            <input type="text" value={heroTitle} onChange={(e)=>setHeroTitle(e.target.value)} placeholder="Title (optional)" className="bg-slate-900 border border-slate-700 rounded px-2 py-1 text-xs" />
            <label className="flex items-center gap-1 text-xs">
              <span>Order</span>
              <input type="number" value={heroOrder} onChange={(e)=>setHeroOrder(Number(e.target.value)||0)} className="w-20 bg-slate-900 border border-slate-700 rounded px-2 py-1 text-xs" />
            </label>
            <label className="flex items-center gap-2 text-xs">
              <input type="checkbox" checked={heroActive} onChange={(e)=>setHeroActive(e.target.checked)} /> Active
            </label>
            <button type="submit" className="rounded-lg border border-slate-600 hover:border-slate-500 px-3 py-1.5 text-xs">Upload</button>
          </form>

          <div className="overflow-x-auto">
            <table className="min-w-full text-sm">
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
                  <tr><td colSpan={5} className="py-4 text-slate-400">Loading...</td></tr>
                ) : heroItems.length === 0 ? (
                  <tr><td colSpan={5} className="py-4 text-slate-400">No hero images</td></tr>
                ) : heroItems.map((it)=>(
                  <tr key={it._id} className="border-b border-slate-800">
                    <td className="py-2 pr-4">
                      <img src={it.url} alt={it.title||'image'} className="h-12 w-20 object-cover rounded" />
                    </td>
                    <td className="py-2 pr-4">
                      <input className="bg-slate-900 border border-slate-700 rounded px-2 py-1 text-xs w-48" defaultValue={it.title||''} onBlur={(e)=>updateHero(it,{ title:e.target.value })} />
                    </td>
                    <td className="py-2 pr-4">
                      <input type="number" className="bg-slate-900 border border-slate-700 rounded px-2 py-1 text-xs w-24" defaultValue={it.order||0} onBlur={(e)=>updateHero(it,{ order: Number(e.target.value)||0 })} />
                    </td>
                    <td className="py-2 pr-4">
                      <label className="inline-flex items-center gap-2 text-xs">
                        <input type="checkbox" defaultChecked={!!it.active} onChange={(e)=>updateHero(it,{ active: e.target.checked })} /> Active
                      </label>
                    </td>
                    <td className="py-2 pr-4">
                      <button className="rounded-lg border border-red-600 hover:border-red-500 px-2 py-1 text-xs text-red-300" onClick={()=>deleteHero(it._id)}>Delete</button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

        {previewOpen ? (
          <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-4" onClick={() => setPreviewOpen(false)}>
            <div className="max-w-4xl w-full bg-slate-900 border border-slate-700 rounded-xl p-4" onClick={(e) => e.stopPropagation()}>
              <div className="flex items-center justify-between mb-3">
                <h3 className="text-sm font-semibold">Inquiry Images</h3>
                <button className="text-slate-300 hover:text-white" onClick={() => setPreviewOpen(false)}>Close</button>
              </div>
              <div className="grid sm:grid-cols-2 md:grid-cols-3 gap-3">
                {previewImages.map((src, i) => (
                  <a key={i} href={src} target="_blank" rel="noreferrer" className="block rounded-lg overflow-hidden border border-slate-700 bg-slate-800">
                    {/* eslint-disable-next-line jsx-a11y/img-redundant-alt */}
                    <img src={src} alt={`image ${i + 1}`} className="w-full h-48 object-cover" />
                  </a>
                ))}
              </div>
            </div>
          </div>
        ) : null}

        {aiOpen ? (
          <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-4" onClick={() => setAiOpen(false)}>
            <div className="max-w-3xl w-full bg-slate-900 border border-slate-700 rounded-xl p-5 max-h-[80vh] overflow-y-auto" onClick={(e) => e.stopPropagation()}>
              <div className="flex items-center justify-between mb-4">
                <h3 className="text-sm font-semibold">AI Inquiry Status</h3>
                <div className="flex items-center gap-2">
                  <button className="rounded-lg border border-slate-600 hover:border-slate-500 px-3 py-1.5 text-xs" onClick={refreshAIPrices} disabled={aiLoading}>
                    Refresh Prices
                  </button>
                  <button className="text-slate-300 hover:text-white" onClick={() => setAiOpen(false)}>Close</button>
                </div>
              </div>
              {aiLoading ? (
                <div className="text-slate-400 text-sm">Loading...</div>
              ) : aiError ? (
                <div className="text-red-300 text-sm">{aiError}</div>
              ) : aiData ? (
                <div className="space-y-4">
                  <div className="grid grid-cols-2 gap-3 text-sm">
                    <div>
                      <div className="text-slate-400">Status</div>
                      <div><span className="px-2 py-1 rounded bg-slate-800 border border-slate-700 text-xs">{aiData.status || 'unknown'}</span></div>
                    </div>
                    <div>
                      <div className="text-slate-400">Last Updated</div>
                      <div>{aiData.lastUpdated ? new Date(aiData.lastUpdated).toLocaleString() : '-'}</div>
                    </div>
                    <div>
                      <div className="text-slate-400">Identified Part</div>
                      <div>{aiData.identifiedPart || '-'}</div>
                    </div>
                    <div>
                      <div className="text-slate-400">Identified Part #</div>
                      <div>{aiData.identifiedPartNumber || '-'}</div>
                    </div>
                  </div>
                  {Array.isArray(aiData.competitorPrices) && aiData.competitorPrices.length > 0 ? (
                    <div>
                      <div className="text-sm font-medium mb-2">Competitor Prices</div>
                      <div className="overflow-x-auto max-h-[50vh] overflow-y-auto">
                        <table className="min-w-full text-sm">
                          <thead>
                            <tr className="text-left text-slate-300 border-b border-slate-700">
                              <th className="py-2 pr-4">Website</th>
                              <th className="py-2 pr-4">Price</th>
                              <th className="py-2 pr-4">Availability</th>
                              <th className="py-2 pr-4">Link</th>
                            </tr>
                          </thead>
                          <tbody>
                            {aiData.competitorPrices.map((c, i) => (
                              <tr key={i} className="border-b border-slate-800">
                                <td className="py-2 pr-4">{c.website}</td>
                                <td className="py-2 pr-4">{typeof c.price === 'number' ? c.price.toFixed(2) : c.price} {c.currency || ''}</td>
                                <td className="py-2 pr-4">{c.availability || '-'}</td>
                                <td className="py-2 pr-4">
                                  {c.productUrl ? (
                                    <a className="text-indigo-300 hover:text-indigo-200 underline" href={c.productUrl} target="_blank" rel="noreferrer">Open</a>
                                  ) : '-'}
                                </td>
                              </tr>
                            ))}
                          </tbody>
                        </table>
                      </div>
                    </div>
                  ) : (
                    <div className="text-slate-400 text-sm">No competitor prices yet.</div>
                  )}
                </div>
              ) : ( 
                <div className="text-slate-400 text-sm">No data.</div>
              )}
            </div>
          </div>
        ) : null}
      </div>
    </div>
  );
}
