import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { User, Save, CheckCircle2, Mail, ShieldCheck, Heart, ShoppingCart } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { useWishlist } from '../context/WishlistContext';
import { useCart } from '../context/CartContext';
import { api } from '../api/client';
import { formatPKR } from '../utils/format';
import LoadingSpinner from '../components/LoadingSpinner';

export default function ProfilePage() {
  const { user, loading, isAuthenticated, updateProfile } = useAuth();
  const { wishlist } = useWishlist();
  const { totalCount, totalPrice } = useCart();

  const [form, setForm] = useState({
    full_name: '',
    university: '',
    experience_level: 'Beginner',
  });
  const [inquiries, setInquiries] = useState([]);
  const [saving, setSaving] = useState(false);
  const [saved, setSaved] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    if (user) {
      setForm({
        full_name: user.full_name || '',
        university: user.university || '',
        experience_level: user.experience_level || 'Beginner',
      });
      api.getMyInquiries().then(setInquiries).catch(console.error);
    }
  }, [user]);

  const handleSave = async (e) => {
    e.preventDefault();
    setSaving(true);
    setSaved(false);
    setError('');
    try {
      await updateProfile(form);
      setSaved(true);
    } catch (err) {
      setError(err.message || 'Update failed');
    } finally {
      setSaving(false);
    }
  };

  if (loading) return <LoadingSpinner />;
  if (!isAuthenticated) {
    return (
      <div className="max-w-lg mx-auto px-4 py-16 text-center">
        <div className="glass-panel rounded-3xl p-8">
          <h2 className="font-display text-2xl font-bold text-white mb-2">Sign in Required</h2>
          <p className="text-sm text-slate-400 mb-5">
            Please log in to view your RoboMart User Dashboard, profile settings, and inquiry
            history.
          </p>
          <Link
            to="/auth"
            className="px-6 py-2.5 rounded-xl bg-electric-500 text-white text-sm font-semibold"
          >
            Go to Login
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="max-w-6xl mx-auto px-4 sm:px-6 py-10 space-y-8">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <span className="text-xs font-mono uppercase tracking-widest text-cyan-400 flex items-center gap-1.5">
            <User className="w-3.5 h-3.5" />
            User Dashboard &amp; Account
          </span>
          <h1 className="font-display text-3xl font-bold text-white mt-1">{user.full_name}</h1>
          <p className="text-sm text-slate-400">
            {user.email} &bull; {user.university}
          </p>
        </div>
        {user.role === 'admin' && (
          <Link
            to="/admin"
            className="px-4 py-2 rounded-xl bg-amber-500/15 border border-amber-400/35 text-amber-300 text-sm font-semibold flex items-center gap-2"
          >
            <ShieldCheck className="w-4 h-4" />
            Open Admin Dashboard
          </Link>
        )}
      </div>

      {/* Quick Dashboard Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <Link to="/cart" className="glass-panel rounded-2xl p-5 hover:border-cyan-400/40 transition">
          <div className="flex items-center justify-between text-xs font-mono text-slate-400 uppercase">
            <span>Active Cart</span>
            <ShoppingCart className="w-4 h-4 text-cyan-400" />
          </div>
          <div className="font-display text-2xl font-bold text-white mt-2">
            {totalCount} item(s)
          </div>
          <div className="text-xs text-cyan-300 mt-1">{formatPKR(totalPrice)}</div>
        </Link>

        <Link
          to="/wishlist"
          className="glass-panel rounded-2xl p-5 hover:border-rose-400/40 transition"
        >
          <div className="flex items-center justify-between text-xs font-mono text-slate-400 uppercase">
            <span>Saved Wishlist</span>
            <Heart className="w-4 h-4 text-rose-400" />
          </div>
          <div className="font-display text-2xl font-bold text-white mt-2">
            {wishlist.length} product(s)
          </div>
          <div className="text-xs text-slate-400 mt-1">Click to inspect saved hardware</div>
        </Link>

        <div className="glass-panel rounded-2xl p-5">
          <div className="flex items-center justify-between text-xs font-mono text-slate-400 uppercase">
            <span>Submitted Inquiries</span>
            <Mail className="w-4 h-4 text-emerald-400" />
          </div>
          <div className="font-display text-2xl font-bold text-white mt-2">
            {inquiries.length} request(s)
          </div>
          <div className="text-xs text-slate-400 mt-1">Skill Level: {user.experience_level}</div>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
        {/* Profile Form */}
        <form
          onSubmit={handleSave}
          className="lg:col-span-5 glass-panel rounded-3xl p-6 space-y-4 border border-cyan-500/20"
        >
          <h2 className="font-display font-semibold text-lg text-white">Edit Profile</h2>

          {saved && (
            <div className="p-3 rounded-xl bg-emerald-500/15 border border-emerald-400/30 text-emerald-200 text-xs flex items-center gap-2">
              <CheckCircle2 className="w-4 h-4" />
              Profile updated successfully.
            </div>
          )}
          {error && (
            <div className="p-3 rounded-xl bg-rose-500/15 border border-rose-400/30 text-rose-200 text-xs">
              {error}
            </div>
          )}

          <div>
            <label className="block text-xs text-slate-400 mb-1">Full Name</label>
            <input
              type="text"
              required
              value={form.full_name}
              onChange={(e) => setForm({ ...form, full_name: e.target.value })}
              className="w-full px-3.5 py-2.5 rounded-xl bg-navy-950 border border-slate-700 text-sm text-white"
            />
          </div>

          <div>
            <label className="block text-xs text-slate-400 mb-1">University / Lab</label>
            <input
              type="text"
              value={form.university}
              onChange={(e) => setForm({ ...form, university: e.target.value })}
              className="w-full px-3.5 py-2.5 rounded-xl bg-navy-950 border border-slate-700 text-sm text-white"
            />
          </div>

          <div>
            <label className="block text-xs text-slate-400 mb-1">Experience Level</label>
            <select
              value={form.experience_level}
              onChange={(e) => setForm({ ...form, experience_level: e.target.value })}
              className="w-full px-3.5 py-2.5 rounded-xl bg-navy-950 border border-slate-700 text-sm text-white"
            >
              <option value="Beginner">Beginner</option>
              <option value="Intermediate">Intermediate</option>
              <option value="Advanced">Advanced</option>
            </select>
          </div>

          <button
            type="submit"
            disabled={saving}
            className="w-full py-2.5 rounded-xl bg-electric-500 text-white text-sm font-semibold flex items-center justify-center gap-2"
          >
            <Save className="w-4 h-4" />
            {saving ? 'Saving...' : 'Save Changes'}
          </button>
        </form>

        {/* Order / Inquiry History */}
        <div className="lg:col-span-7 glass-panel rounded-3xl p-6 space-y-4">
          <h2 className="font-display font-semibold text-lg text-white flex items-center gap-2">
            <Mail className="w-5 h-5 text-cyan-400" />
            Order &amp; Inquiry History ({inquiries.length})
          </h2>

          {inquiries.length === 0 ? (
            <p className="text-sm text-slate-400 py-6">
              You haven&apos;t submitted any product inquiries yet.
            </p>
          ) : (
            <div className="space-y-3">
              {inquiries.map((inq) => (
                <div
                  key={inq.id}
                  className="p-4 rounded-2xl bg-navy-950/80 border border-slate-800 space-y-2"
                >
                  <div className="flex items-center justify-between text-xs">
                    <span className="font-mono text-cyan-300">Inquiry #{inq.id}</span>
                    <span className="px-2.5 py-0.5 rounded-full bg-cyan-500/15 border border-cyan-400/30 text-cyan-200">
                      {inq.status}
                    </span>
                  </div>
                  <p className="text-sm text-slate-200">{inq.message}</p>
                  <div className="flex items-center justify-between text-xs text-slate-400 pt-1">
                    <span>{(inq.items || []).length} item(s)</span>
                    <span className="font-mono text-cyan-300 font-semibold">
                      {formatPKR(inq.total_pkr)}
                    </span>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
