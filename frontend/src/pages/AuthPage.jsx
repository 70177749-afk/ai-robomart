import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Lock, UserPlus, LogIn, ShieldCheck, GraduationCap } from 'lucide-react';
import { useAuth } from '../context/AuthContext';

export default function AuthPage() {
  const { login, register } = useAuth();
  const navigate = useNavigate();

  const [mode, setMode] = useState('login');
  const [form, setForm] = useState({
    full_name: '',
    email: '',
    password: '',
    university: '',
    experience_level: 'Beginner',
  });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);
    try {
      if (mode === 'login') {
        const loggedUser = await login(form.email, form.password);
        navigate(loggedUser.role === 'admin' ? '/admin' : '/profile');
      } else {
        if (form.password.length < 6) {
          throw new Error('Password must be at least 6 characters.');
        }
        await register({
          full_name: form.full_name,
          email: form.email,
          password: form.password,
          university: form.university || 'University Demo Student',
          experience_level: form.experience_level,
        });
        navigate('/profile');
      }
    } catch (err) {
      setError(err.message || 'Authentication failed');
    } finally {
      setLoading(false);
    }
  };

  const fillDemo = (email, password) => {
    setMode('login');
    setForm((prev) => ({ ...prev, email, password }));
    setError('');
  };

  return (
    <div className="max-w-md mx-auto px-4 py-12">
      <div className="glass-panel cyber-panel-circuit rounded-3xl p-7 border border-[#00E5F0]/30">
        <div className="text-center mb-6">
          <div className="w-12 h-12 rounded-2xl bg-[#061116] border border-[#00E5F0]/50 flex items-center justify-center mx-auto mb-3">
            <Lock className="w-6 h-6 text-[#00E5F0]" />
          </div>
          <h1 className="font-display text-2xl font-bold text-[#F4FFFF]">
            {mode === 'login' ? 'Welcome Back to RoboMart' : 'Create RoboMart Account'}
          </h1>
          <p className="text-xs text-[#A5BEC3] mt-1">
            Secure PBKDF2-SHA256 hashed authentication &amp; JWT sessions
          </p>
        </div>

        {/* Mode Switch */}
        <div className="grid grid-cols-2 gap-2 p-1 rounded-xl bg-[#061116] border border-[#0A3039] mb-6">
          <button
            type="button"
            onClick={() => {
              setMode('login');
              setError('');
            }}
            className={`py-2 rounded-lg text-xs font-semibold flex items-center justify-center gap-1.5 transition ${
              mode === 'login'
                ? 'bg-[#00E5F0] text-[#061116] font-bold'
                : 'text-[#A5BEC3] hover:text-[#F4FFFF]'
            }`}
          >
            <LogIn className="w-3.5 h-3.5" />
            Login
          </button>
          <button
            type="button"
            onClick={() => {
              setMode('register');
              setError('');
            }}
            className={`py-2 rounded-lg text-xs font-semibold flex items-center justify-center gap-1.5 transition ${
              mode === 'register'
                ? 'bg-[#00E5F0] text-[#061116] font-bold'
                : 'text-[#A5BEC3] hover:text-[#F4FFFF]'
            }`}
          >
            <UserPlus className="w-3.5 h-3.5" />
            Register
          </button>
        </div>

        {error && (
          <div className="mb-4 p-3 rounded-xl bg-rose-500/15 border border-rose-400/35 text-rose-200 text-xs">
            {error}
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-4">
          {mode === 'register' && (
            <div>
              <label className="block text-xs font-medium text-[#A5BEC3] mb-1">
                Full Name *
              </label>
              <input
                type="text"
                required
                value={form.full_name}
                onChange={(e) => setForm({ ...form, full_name: e.target.value })}
                placeholder="Ayesha Khan"
                className="w-full px-3.5 py-2.5 rounded-xl bg-[#061116] border border-[#0A3039] focus:border-[#00E5F0] focus:outline-none text-sm text-[#F4FFFF]"
              />
            </div>
          )}

          <div>
            <label className="block text-xs font-medium text-[#A5BEC3] mb-1">
              Email Address *
            </label>
            <input
              type="email"
              required
              value={form.email}
              onChange={(e) => setForm({ ...form, email: e.target.value })}
              placeholder="student@robomart.demo"
              className="w-full px-3.5 py-2.5 rounded-xl bg-[#061116] border border-[#0A3039] focus:border-[#00E5F0] focus:outline-none text-sm text-[#F4FFFF]"
            />
          </div>

          <div>
            <label className="block text-xs font-medium text-[#A5BEC3] mb-1">
              Password *
            </label>
            <input
              type="password"
              required
              value={form.password}
              onChange={(e) => setForm({ ...form, password: e.target.value })}
              placeholder="••••••••"
              className="w-full px-3.5 py-2.5 rounded-xl bg-[#061116] border border-[#0A3039] focus:border-[#00E5F0] focus:outline-none text-sm text-[#F4FFFF]"
            />
          </div>

          {mode === 'register' && (
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-medium text-[#A5BEC3] mb-1">
                  University
                </label>
                <input
                  type="text"
                  value={form.university}
                  onChange={(e) => setForm({ ...form, university: e.target.value })}
                  placeholder="AI & CS Dept"
                  className="w-full px-3 py-2 rounded-xl bg-[#061116] border border-[#0A3039] focus:border-[#00E5F0] focus:outline-none text-xs text-[#F4FFFF]"
                />
              </div>
              <div>
                <label className="block text-xs font-medium text-[#A5BEC3] mb-1">
                  Skill Level
                </label>
                <select
                  value={form.experience_level}
                  onChange={(e) => setForm({ ...form, experience_level: e.target.value })}
                  className="w-full px-3 py-2 rounded-xl bg-[#061116] border border-[#0A3039] focus:border-[#00E5F0] focus:outline-none text-xs text-[#F4FFFF]"
                >
                  <option value="Beginner">Beginner</option>
                  <option value="Intermediate">Intermediate</option>
                  <option value="Advanced">Advanced</option>
                </select>
              </div>
            </div>
          )}

          <button
            type="submit"
            disabled={loading}
            className="w-full py-3 rounded-xl cyber-btn-primary text-sm disabled:opacity-50"
          >
            {loading
              ? 'Authenticating...'
              : mode === 'login'
              ? 'Sign In'
              : 'Create Account'}
          </button>
        </form>

        {/* Demo Account Quick Fill */}
        <div className="mt-6 pt-5 border-t border-[#0A3039] space-y-2">
          <p className="text-[11px] font-mono uppercase tracking-wider text-[#A5BEC3] text-center">
            Demo Evaluator Quick-Fill
          </p>
          <div className="grid grid-cols-2 gap-2">
            <button
              type="button"
              onClick={() => fillDemo('student@robomart.demo', 'Student123!')}
              className="px-3 py-2 rounded-xl cyber-btn-outline text-xs flex items-center justify-center gap-1.5"
            >
              <GraduationCap className="w-3.5 h-3.5 text-[#00E5F0]" />
              Demo Student
            </button>
            <button
              type="button"
              onClick={() => fillDemo('admin@robomart.demo', 'Admin123!')}
              className="px-3 py-2 rounded-xl bg-amber-500/10 border border-amber-400/35 hover:border-amber-400 text-xs text-amber-300 flex items-center justify-center gap-1.5 transition"
            >
              <ShieldCheck className="w-3.5 h-3.5" />
              Demo Admin
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
