import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { apiForm } from './lib/api'
import { ImageUp, Send } from 'lucide-react'

export default function InquiryPage() {
  const navigate = useNavigate()
  const [form, setForm] = useState({
    name: '',
    email: '',
    phone: '',
    partName: '',
    partNumber: '',
    message: '',
  })
  const [images, setImages] = useState([]) // File[]
  const [submitting, setSubmitting] = useState(false)
  const [status, setStatus] = useState('')
  const [error, setError] = useState('')

  function onChange(e) {
    const { name, value } = e.target
    setForm((f) => ({ ...f, [name]: value }))
  }

  function onFiles(e) {
    const files = Array.from(e.target.files || [])
    setImages(files.slice(0, 3))
  }

  async function onSubmit(e) {
    e.preventDefault()
    setError('')
    setStatus('')
    setSubmitting(true)
    try {
      // Enforce 5MB per file to match backend multer limit
      for (const file of images) {
        if (file.size > 5 * 1024 * 1024) throw new Error('Each image must be <= 5MB')
      }
      const fd = new FormData()
      Object.entries(form).forEach(([k, v]) => fd.append(k, v))
      images.forEach((file) => fd.append('images', file))
      const res = await apiForm('/api/inquiries', { method: 'POST', formData: fd })
      setStatus(res?.message || 'Inquiry submitted!')
      navigate('/')
    } catch (err) {
      setError(err.message || 'Failed to submit inquiry')
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <div className="min-h-screen w-full bg-gradient-to-b from-slate-900 to-slate-800 text-white p-6">
      <div className="max-w-3xl mx-auto bg-slate-900/50 border border-slate-700 rounded-xl p-6">
        <h1 className="text-2xl font-semibold mb-2">Auto Parts Inquiry</h1>
        <p className="text-slate-300 mb-6 text-sm">Provide details of the part you need. You may attach up to 3 reference images.</p>

        {error ? <div className="mb-4 text-sm text-red-300">{error}</div> : null}
        {status ? <div className="mb-4 text-sm text-emerald-300">{status}</div> : null}

        <form onSubmit={onSubmit} className="grid md:grid-cols-2 gap-4">
          <div>
            <label className="text-sm text-slate-300">Your name</label>
            <input name="name" value={form.name} onChange={onChange} required className="mt-1 w-full rounded-lg border border-slate-700 bg-slate-900/60 px-3 py-2 outline-none" />
          </div>
          <div>
            <label className="text-sm text-slate-300">Email</label>
            <input type="email" name="email" value={form.email} onChange={onChange} required className="mt-1 w-full rounded-lg border border-slate-700 bg-slate-900/60 px-3 py-2 outline-none" />
          </div>
          <div>
            <label className="text-sm text-slate-300">Phone</label>
            <input name="phone" value={form.phone} onChange={onChange} required className="mt-1 w-full rounded-lg border border-slate-700 bg-slate-900/60 px-3 py-2 outline-none" />
          </div>
          <div>
            <label className="text-sm text-slate-300">Part name</label>
            <input name="partName" value={form.partName} onChange={onChange} required className="mt-1 w-full rounded-lg border border-slate-700 bg-slate-900/60 px-3 py-2 outline-none" />
          </div>
          <div className="md:col-span-2">
            <label className="text-sm text-slate-300">Part number (optional)</label>
            <input name="partNumber" value={form.partNumber} onChange={onChange} className="mt-1 w-full rounded-lg border border-slate-700 bg-slate-900/60 px-3 py-2 outline-none" />
          </div>
          <div className="md:col-span-2">
            <label className="text-sm text-slate-300">Message</label>
            <textarea name="message" value={form.message} onChange={onChange} required rows={4} className="mt-1 w-full rounded-lg border border-slate-700 bg-slate-900/60 px-3 py-2 outline-none" />
          </div>

          <div className="md:col-span-2">
            <label className="text-sm text-slate-300">Attach images (up to 3)</label>
            <div className="mt-1 flex items-center gap-3">
              <label className="inline-flex items-center gap-2 rounded-lg border border-slate-600 hover:border-slate-500 px-3 py-2 text-sm cursor-pointer">
                <ImageUp className="h-4 w-4" /> Choose files
                <input type="file" accept="image/*" multiple hidden onChange={onFiles} />
              </label>
              <div className="text-xs text-slate-400">{images.length} selected</div>
            </div>
            {images.length > 0 ? (
              <ul className="mt-2 grid sm:grid-cols-3 gap-2 text-xs text-slate-400">
                {images.map((f, i) => (
                  <li key={i} className="truncate">{f.name}</li>
                ))}
              </ul>
            ) : null}
          </div>

          <div className="md:col-span-2 flex justify-end">
            <button disabled={submitting} className="inline-flex items-center gap-2 rounded-lg bg-indigo-600 hover:bg-indigo-500 px-4 py-2 text-sm font-medium disabled:opacity-60">
              <Send className="h-4 w-4" /> {submitting ? 'Submitting...' : 'Submit Inquiry'}
            </button>
          </div>
        </form>
      </div>
    </div>
  )
}
