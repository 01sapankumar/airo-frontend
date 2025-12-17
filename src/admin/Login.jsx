import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { api } from '../lib/api';
import { setToken } from '../lib/auth';
import { Lock, Mail } from 'lucide-react';

export default function AdminLogin() {
  const navigate = useNavigate();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  async function onSubmit(e) {
    e.preventDefault();
    setError('');
    setLoading(true);
    try {
      const res = await api('/api/auth/login', {
        method: 'POST',
        body: { email, password },
      });
      if (res?.success && res?.token) {
        setToken(res.token);
        navigate('/admin', { replace: true });
      } else {
        setError(res?.message || 'Login failed');
      }
    } catch (err) {
      setError(err.message || 'Login failed');
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="min-h-screen flex items-center justify-center bg-gradient-to-b from-slate-900 to-slate-800 p-6">
      <div className="w-full max-w-md bg-slate-900/50 border border-slate-700 rounded-xl p-8 text-white">
        <h1 className="text-xl font-semibold mb-6">Admin Login</h1>
        {error ? (
          <div className="mb-4 text-sm text-red-300">{error}</div>
        ) : null}
        <form onSubmit={onSubmit} className="space-y-4">
          <div>
            <label className="text-sm text-slate-300">Email</label>
            <div className="mt-1 flex items-center gap-2 rounded-lg border border-slate-700 bg-slate-900/60 px-3">
              <Mail className="h-4 w-4 text-slate-400" />
              <input
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="w-full bg-transparent outline-none text-sm py-2"
                placeholder="Enter admin email"
                required
              />
            </div>
          </div>
          <div>
            <label className="text-sm text-slate-300">Password</label>
            <div className="mt-1 flex items-center gap-2 rounded-lg border border-slate-700 bg-slate-900/60 px-3">
              <Lock className="h-4 w-4 text-slate-400" />
              <input
                type="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className="w-full bg-transparent outline-none text-sm py-2"
                placeholder="Your password"
                required
              />
            </div>
          </div>
          <button
            type="submit"
            disabled={loading}
            className="w-full rounded-lg bg-indigo-600 hover:bg-indigo-500 transition-colors py-2 text-sm font-medium disabled:opacity-60"
          >
            {loading ? 'Signing in...' : 'Sign in'}
          </button>
        </form>
      </div>
    </div>
  );
}
