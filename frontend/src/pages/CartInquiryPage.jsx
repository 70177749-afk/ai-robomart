import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  ShoppingCart,
  Trash2,
  Plus,
  Minus,
  Send,
  ShieldAlert,
  CheckCircle2,
  ArrowRight,
} from 'lucide-react';
import { useCart } from '../context/CartContext';
import { useAuth } from '../context/AuthContext';
import { api } from '../api/client';
import { formatPKR } from '../utils/format';
import ImageWithFallback from '../components/ImageWithFallback';
import EmptyState from '../components/EmptyState';

export default function CartInquiryPage() {
  const { items, totalPrice, updateQuantity, removeItem, clearCart } = useCart();
  const { user } = useAuth();

  const [form, setForm] = useState({
    contact_name: '',
    contact_email: '',
    contact_phone: '',
    project_purpose: '',
    message: '',
  });
  const [submitting, setSubmitting] = useState(false);
  const [submittedId, setSubmittedId] = useState(null);
  const [error, setError] = useState('');

  useEffect(() => {
    if (user) {
      setForm((prev) => ({
        ...prev,
        contact_name: prev.contact_name || user.full_name,
        contact_email: prev.contact_email || user.email,
      }));
    }
  }, [user]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (items.length === 0) return;
    setError('');
    setSubmitting(true);

    try {
      const payload = {
        contact_name: form.contact_name,
        contact_email: form.contact_email,
        contact_phone: form.contact_phone,
        message: `${form.project_purpose ? `[Purpose: ${form.project_purpose}] ` : ''}${form.message}`,
        total_pkr: totalPrice,
        items: items.map((item) => ({
          product_id: item.product.id,
          product_name: item.product.name,
          quantity: item.quantity,
          price_pkr: item.product.discounted_price_pkr || item.product.price_pkr,
        })),
      };
      const created = await api.submitInquiry(payload);
      setSubmittedId(created.id);
      await clearCart();
      setForm((prev) => ({ ...prev, project_purpose: '', message: '' }));
    } catch (err) {
      setError(err.message || 'Could not submit inquiry');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 py-10">
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 mb-8">
        <div>
          <span className="text-xs font-mono uppercase tracking-widest text-cyan-400 flex items-center gap-1.5">
            <ShoppingCart className="w-4 h-4" />
            Demo Cart &amp; Seller Inquiry
          </span>
          <h1 className="font-display text-3xl sm:text-4xl font-bold text-white mt-1">
            Inquiry Cart
          </h1>
        </div>

        <div className="inline-flex items-center gap-2 px-3.5 py-2 rounded-xl bg-amber-500/10 border border-amber-400/25 text-xs text-amber-200">
          <ShieldAlert className="w-4 h-4 shrink-0 text-amber-400" />
          No payment processing — submits an inquiry request for university demo purposes.
        </div>
      </div>

      {submittedId && (
        <div className="mb-8 p-6 rounded-2xl bg-emerald-500/15 border border-emerald-400/35 text-emerald-200 flex items-start gap-3">
          <CheckCircle2 className="w-6 h-6 shrink-0 text-emerald-400 mt-0.5" />
          <div>
            <h3 className="font-display font-bold text-lg text-white">
              Inquiry #{submittedId} Submitted Successfully!
            </h3>
            <p className="text-sm text-emerald-100/90 mt-1">
              Your product selection and inquiry details have been saved in RoboMart&apos;s SQLite
              database. Administrators can review it in the Admin Dashboard.
            </p>
            <div className="mt-3 flex gap-3">
              <Link
                to="/robotics-store"
                className="px-4 py-2 rounded-xl bg-emerald-500/25 border border-emerald-400/40 text-xs font-semibold text-white"
              >
                Continue Exploring
              </Link>
              {user && (
                <Link
                  to="/profile"
                  className="px-4 py-2 rounded-xl bg-navy-900 border border-slate-700 text-xs font-semibold text-cyan-300"
                >
                  View My Inquiries
                </Link>
              )}
            </div>
          </div>
        </div>
      )}

      {items.length === 0 ? (
        <EmptyState
          icon={ShoppingCart}
          title="Your inquiry cart is empty"
          description="Add robots or electronic components from the store to estimate PKR cost and send a bundled inquiry."
          action={
            <div className="flex flex-wrap justify-center gap-3">
              <Link
                to="/robotics-store"
                className="px-5 py-2.5 rounded-xl bg-electric-500 text-white text-sm font-semibold"
              >
                Browse Robots
              </Link>
              <Link
                to="/components-store"
                className="px-5 py-2.5 rounded-xl bg-navy-800 border border-slate-700 text-slate-200 text-sm font-semibold"
              >
                Browse Components
              </Link>
            </div>
          }
        />
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          {/* Items List */}
          <div className="lg:col-span-7 space-y-4">
            {items.map((item) => (
              <div
                key={item.id}
                className="glass-panel rounded-2xl p-4 flex flex-col sm:flex-row items-center gap-4"
              >
                <Link
                  to={`/products/${item.product.id}`}
                  className="w-full sm:w-28 h-24 rounded-xl overflow-hidden bg-navy-950 shrink-0 border border-slate-800"
                >
                  <ImageWithFallback
                    src={item.product.image_url}
                    alt={item.product.name}
                    className="w-full h-full object-cover"
                  />
                </Link>

                <div className="flex-1 w-full">
                  <div className="flex items-start justify-between gap-2">
                    <div>
                      <span className="text-[11px] font-mono text-cyan-400 uppercase">
                        {item.product.category_name}
                      </span>
                      <Link
                        to={`/products/${item.product.id}`}
                        className="font-display font-semibold text-white hover:text-cyan-300 block"
                      >
                        {item.product.name}
                      </Link>
                    </div>
                    <button
                      type="button"
                      onClick={() => removeItem(item.id)}
                      className="p-1.5 rounded-lg text-slate-400 hover:text-rose-300 hover:bg-rose-500/10"
                      title="Remove item"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>

                  <div className="mt-3 flex flex-wrap items-center justify-between gap-3">
                    <div className="inline-flex items-center rounded-xl bg-navy-950 border border-slate-700">
                      <button
                        type="button"
                        onClick={() => updateQuantity(item.id, item.quantity - 1)}
                        className="p-2 text-slate-300 hover:text-white"
                      >
                        <Minus className="w-3.5 h-3.5" />
                      </button>
                      <span className="px-3 text-sm font-mono font-semibold text-white">
                        {item.quantity}
                      </span>
                      <button
                        type="button"
                        onClick={() => updateQuantity(item.id, item.quantity + 1)}
                        className="p-2 text-slate-300 hover:text-white"
                      >
                        <Plus className="w-3.5 h-3.5" />
                      </button>
                    </div>

                    <div className="text-right">
                      <div className="text-[11px] text-slate-400">
                        {formatPKR(item.product.discounted_price_pkr || item.product.price_pkr)} each
                      </div>
                      <div className="font-display font-bold text-cyan-300">
                        {formatPKR((item.product.discounted_price_pkr || item.product.price_pkr) * item.quantity)}
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            ))}
          </div>

          {/* Summary & Inquiry Form */}
          <div className="lg:col-span-5 glass-panel rounded-3xl p-6 border border-cyan-500/25 space-y-5">
            <div className="pb-4 border-b border-slate-800">
              <span className="text-xs font-mono uppercase text-slate-400">
                Estimated Demo Total
              </span>
              <div className="font-display text-3xl font-bold text-cyan-300 mt-1">
                {formatPKR(totalPrice)}
              </div>
              <p className="text-xs text-slate-400 mt-1">
                Includes {items.reduce((s, i) => s + i.quantity, 0)} item(s) for academic inquiry.
              </p>
            </div>

            {error && (
              <div className="p-3 rounded-xl bg-rose-500/15 border border-rose-400/35 text-rose-200 text-xs">
                {error}
              </div>
            )}

            <form onSubmit={handleSubmit} className="space-y-3.5">
              <h2 className="font-display font-semibold text-white flex items-center gap-2">
                <Send className="w-4 h-4 text-cyan-400" />
                Submit Inquiry to Seller
              </h2>

              <input
                type="text"
                required
                placeholder="Full Name *"
                value={form.contact_name}
                onChange={(e) => setForm({ ...form, contact_name: e.target.value })}
                className="w-full px-3.5 py-2.5 rounded-xl bg-navy-950 border border-slate-700 text-sm text-white"
              />
              <input
                type="email"
                required
                placeholder="University / Personal Email *"
                value={form.contact_email}
                onChange={(e) => setForm({ ...form, contact_email: e.target.value })}
                className="w-full px-3.5 py-2.5 rounded-xl bg-navy-950 border border-slate-700 text-sm text-white"
              />
              <input
                type="text"
                placeholder="Phone / WhatsApp (Optional)"
                value={form.contact_phone}
                onChange={(e) => setForm({ ...form, contact_phone: e.target.value })}
                className="w-full px-3.5 py-2.5 rounded-xl bg-navy-950 border border-slate-700 text-sm text-white"
              />
              <input
                type="text"
                placeholder="Project Purpose (e.g., Semester AI Project, Lab Kit)"
                value={form.project_purpose}
                onChange={(e) => setForm({ ...form, project_purpose: e.target.value })}
                className="w-full px-3.5 py-2.5 rounded-xl bg-navy-950 border border-slate-700 text-sm text-white"
              />
              <textarea
                rows={3}
                required
                placeholder="Questions about availability, datasheets, or lab pricing..."
                value={form.message}
                onChange={(e) => setForm({ ...form, message: e.target.value })}
                className="w-full px-3.5 py-2.5 rounded-xl bg-navy-950 border border-slate-700 text-sm text-white"
              />

              <button
                type="submit"
                disabled={submitting}
                className="w-full py-3 rounded-xl bg-gradient-to-r from-electric-500 to-cyber-500 text-white font-semibold text-sm flex items-center justify-center gap-2 shadow-glow-blue hover:opacity-95 transition disabled:opacity-50"
              >
                {submitting ? 'Sending Inquiry...' : 'Submit Inquiry Request'}
                <ArrowRight className="w-4 h-4" />
              </button>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
