import { useEffect, useState } from 'react';
import { useParams, Link } from 'react-router-dom';
import {
  ArrowLeft,
  ShoppingCart,
  Heart,
  GitCompare,
  Star,
  CheckCircle2,
  Send,
  ShieldAlert,
  Plus,
  Minus,
  Layers,
} from 'lucide-react';
import { api } from '../api/client';
import { formatPKR } from '../utils/format';
import { useCart } from '../context/CartContext';
import { useWishlist } from '../context/WishlistContext';
import { useCompare } from '../context/CompareContext';
import { useAuth } from '../context/AuthContext';
import ImageWithFallback from '../components/ImageWithFallback';
import ProductCard from '../components/ProductCard';
import LoadingSpinner from '../components/LoadingSpinner';
import EmptyState from '../components/EmptyState';

export default function ProductDetailPage() {
  const { id } = useParams();
  const { addItem } = useCart();
  const { toggleWishlist, isInWishlist } = useWishlist();
  const { toggleCompare, isInCompare } = useCompare();
  const { user } = useAuth();

  const [product, setProduct] = useState(null);
  const [related, setRelated] = useState([]);
  const [activeImage, setActiveImage] = useState('');
  const [quantity, setQuantity] = useState(1);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [addedMsg, setAddedMsg] = useState(false);

  const [inquiryOpen, setInquiryOpen] = useState(false);
  const [inquiryForm, setInquiryForm] = useState({
    contact_name: '',
    contact_email: '',
    message: '',
  });
  const [inquiryStatus, setInquiryStatus] = useState({ loading: false, done: false, err: '' });

  useEffect(() => {
    if (user) {
      setInquiryForm((prev) => ({
        ...prev,
        contact_name: prev.contact_name || user.full_name,
        contact_email: prev.contact_email || user.email,
      }));
    }
  }, [user]);

  useEffect(() => {
    let active = true;
    setLoading(true);
    setQuantity(1);
    Promise.all([api.getProduct(id), api.getRelatedProducts(id).catch(() => [])])
      .then(([prodData, relData]) => {
        if (!active) return;
        setProduct(prodData);
        setActiveImage(prodData.image_url);
        setRelated(relData || []);
      })
      .catch((err) => {
        if (active) setError(err.message || 'Product not found');
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, [id]);

  const handleAddToCart = async () => {
    await addItem(product, quantity);
    setAddedMsg(true);
    setTimeout(() => setAddedMsg(false), 1800);
  };

  const handleInquirySubmit = async (e) => {
    e.preventDefault();
    setInquiryStatus({ loading: true, done: false, err: '' });
    const unitPrice = product.discounted_price_pkr || product.price_pkr;
    try {
      await api.submitInquiry({
        contact_name: inquiryForm.contact_name,
        contact_email: inquiryForm.contact_email,
        message: inquiryForm.message,
        total_pkr: unitPrice * quantity,
        items: [
          {
            product_id: product.id,
            product_name: product.name,
            quantity,
            price_pkr: unitPrice,
          },
        ],
      });
      setInquiryStatus({ loading: false, done: true, err: '' });
      setInquiryForm((prev) => ({ ...prev, message: '' }));
    } catch (err) {
      setInquiryStatus({ loading: false, done: false, err: err.message });
    }
  };

  if (loading) return <LoadingSpinner label="Loading product specifications..." />;
  if (error || !product) {
    return (
      <div className="max-w-4xl mx-auto px-4 py-12">
        <EmptyState
          title="Product not found"
          description={error || 'The requested robotics item could not be loaded.'}
          action={
            <Link
              to="/robotics-store"
              className="px-4 py-2 rounded-xl bg-electric-500 text-white text-sm font-semibold"
            >
              Back to Store
            </Link>
          }
        />
      </div>
    );
  }

  const wishlisted = isInWishlist(product.id);
  const compared = isInCompare(product.id);
  const hasDiscount = Number(product.discount_percent || 0) > 0;
  const effectivePrice = product.discounted_price_pkr || product.price_pkr;
  const gallery =
    product.gallery_images && product.gallery_images.length > 0
      ? product.gallery_images
      : [product.image_url];

  const specTable = [
    { label: 'Product Type', value: product.product_type === 'robot' ? 'Complete Robot System' : 'Electronic Component' },
    { label: 'Category', value: product.category_name },
    { label: 'Controller / Compute', value: product.microcontroller || 'N/A' },
    { label: 'Motors & Actuation', value: product.motors || 'N/A' },
    { label: 'Sensors & Vision', value: product.sensors || 'N/A' },
    { label: 'Power Requirements', value: product.power_requirements || 'N/A' },
    { label: 'Difficulty Level', value: product.difficulty_level },
    { label: 'Demo Stock Status', value: `${product.availability} (${product.stock_count} units)` },
  ];

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 py-10 space-y-14">
      <div>
        <Link
          to={product.product_type === 'component' ? '/components-store' : '/robotics-store'}
          className="inline-flex items-center gap-2 text-sm text-slate-400 hover:text-cyan-300 mb-6 transition"
        >
          <ArrowLeft className="w-4 h-4" />
          Back to {product.product_type === 'component' ? 'Components Store' : 'Robotics Store'}
        </Link>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
          {/* Large Product Gallery Column */}
          <div className="lg:col-span-6 space-y-4">
            <div className="glass-panel rounded-3xl overflow-hidden border border-cyan-500/25">
              <div className="aspect-[4/3] bg-navy-950 relative">
                <ImageWithFallback
                  src={activeImage || product.image_url}
                  alt={product.name}
                  fallbackLabel={product.name}
                  className="w-full h-full object-cover"
                />
                {hasDiscount && (
                  <span className="absolute top-4 left-4 px-3 py-1 rounded-full bg-rose-500 text-white text-xs font-mono font-bold shadow">
                    SAVE {product.discount_percent}%
                  </span>
                )}
              </div>
              <div className="p-4 border-t border-slate-800 flex items-center justify-between text-xs">
                <span className="px-2.5 py-1 rounded-lg bg-cyan-500/15 border border-cyan-400/30 text-cyan-300 font-mono">
                  Demo Listing
                </span>
                <span className="text-slate-300">
                  {product.availability} &bull; {product.stock_count} demo units
                </span>
              </div>
            </div>

            {gallery.length > 1 && (
              <div className="grid grid-cols-4 gap-3">
                {gallery.map((imgUrl, idx) => (
                  <button
                    key={idx}
                    type="button"
                    onClick={() => setActiveImage(imgUrl)}
                    className={`aspect-[4/3] rounded-2xl overflow-hidden border-2 bg-navy-950 transition ${
                      (activeImage || product.image_url) === imgUrl
                        ? 'border-cyan-400 shadow-glow-cyan'
                        : 'border-slate-800 opacity-75 hover:opacity-100'
                    }`}
                  >
                    <ImageWithFallback
                      src={imgUrl}
                      alt={`${product.name} view ${idx + 1}`}
                      className="w-full h-full object-cover"
                    />
                  </button>
                ))}
              </div>
            )}
          </div>

          {/* Product Summary & Controls Column */}
          <div className="lg:col-span-6 space-y-6">
            <div>
              <div className="flex flex-wrap items-center gap-3 mb-2">
                <span className="text-xs font-mono uppercase tracking-widest text-cyan-400">
                  {product.category_name}
                </span>
                <span className="px-2.5 py-0.5 rounded-full text-xs bg-navy-800 border border-slate-700 text-slate-300">
                  {product.difficulty_level}
                </span>
                <div className="flex items-center gap-1 text-xs text-amber-300">
                  <Star className="w-4 h-4 fill-amber-400 text-amber-400" />
                  <span className="font-semibold">{Number(product.rating || 4.7).toFixed(1)}</span>
                  <span className="text-slate-500">({product.review_count} demo ratings)</span>
                </div>
              </div>

              <h1 className="font-display text-3xl sm:text-4xl font-bold text-white mb-3">
                {product.name}
              </h1>
              <p className="text-slate-300 leading-relaxed">{product.description}</p>
            </div>

            {/* Price & Availability Box */}
            <div className="glass-panel rounded-2xl p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <div>
                <span className="text-xs text-slate-400 uppercase tracking-wider block">
                  Demo Reference Price
                </span>
                <div className="flex items-baseline gap-3 mt-0.5">
                  <span className="font-display text-3xl font-bold text-cyan-300">
                    {formatPKR(effectivePrice)}
                  </span>
                  {hasDiscount && (
                    <span className="text-base text-slate-500 line-through font-mono">
                      {formatPKR(product.price_pkr)}
                    </span>
                  )}
                </div>
              </div>
              <div className="flex items-center gap-2 text-xs text-amber-200 bg-amber-500/10 border border-amber-400/25 px-3 py-2 rounded-xl max-w-xs">
                <ShieldAlert className="w-4 h-4 text-amber-400 shrink-0" />
                University demo listing — inquiry cart only, no live checkout.
              </div>
            </div>

            {/* Quantity Selector & Primary Actions */}
            <div className="flex flex-wrap items-center gap-3">
              <div className="inline-flex items-center rounded-xl bg-navy-900 border border-slate-700">
                <button
                  type="button"
                  onClick={() => setQuantity((q) => Math.max(1, q - 1))}
                  className="p-3 text-slate-300 hover:text-white"
                  aria-label="Decrease quantity"
                >
                  <Minus className="w-4 h-4" />
                </button>
                <span className="px-4 text-sm font-mono font-bold text-white">{quantity}</span>
                <button
                  type="button"
                  onClick={() => setQuantity((q) => Math.min(20, q + 1))}
                  className="p-3 text-slate-300 hover:text-white"
                  aria-label="Increase quantity"
                >
                  <Plus className="w-4 h-4" />
                </button>
              </div>

              <button
                type="button"
                onClick={handleAddToCart}
                className="flex-1 min-w-[170px] px-6 py-3 rounded-xl bg-electric-500 hover:bg-electric-600 text-white font-semibold text-sm flex items-center justify-center gap-2 transition"
              >
                {addedMsg ? (
                  <>
                    <CheckCircle2 className="w-4 h-4" />
                    Added {quantity} to Cart
                  </>
                ) : (
                  <>
                    <ShoppingCart className="w-4 h-4" />
                    Add to Cart
                  </>
                )}
              </button>

              <button
                type="button"
                onClick={() => toggleWishlist(product)}
                className={`px-4 py-3 rounded-xl border text-sm font-semibold flex items-center gap-2 transition ${
                  wishlisted
                    ? 'bg-rose-500/20 border-rose-400/50 text-rose-200'
                    : 'bg-navy-800 border-slate-700 text-slate-200 hover:border-rose-400/40'
                }`}
              >
                <Heart className={`w-4 h-4 ${wishlisted ? 'fill-current' : ''}`} />
                {wishlisted ? 'Wishlisted' : 'Wishlist'}
              </button>

              <button
                type="button"
                onClick={() => toggleCompare(product)}
                className={`px-4 py-3 rounded-xl border text-sm font-semibold flex items-center gap-2 transition ${
                  compared
                    ? 'bg-cyan-500/25 border-cyan-400 text-cyan-200'
                    : 'bg-navy-800 border-slate-700 text-slate-200 hover:border-cyan-400/40'
                }`}
              >
                <GitCompare className="w-4 h-4" />
                {compared ? 'Comparing' : 'Compare'}
              </button>
            </div>

            <button
              type="button"
              onClick={() => setInquiryOpen((v) => !v)}
              className="w-full py-2.5 rounded-xl bg-cyan-500/15 hover:bg-cyan-500/25 border border-cyan-400/35 text-cyan-200 font-semibold text-sm flex items-center justify-center gap-2 transition"
            >
              <Send className="w-4 h-4" />
              Contact Demo Seller About This Product
            </button>

            {/* Seller Inquiry Form */}
            {inquiryOpen && (
              <form
                onSubmit={handleInquirySubmit}
                className="glass-panel rounded-2xl p-5 border border-cyan-400/30 space-y-3.5"
              >
                <h3 className="font-display font-semibold text-white">Send Product Inquiry</h3>
                {inquiryStatus.done && (
                  <div className="p-3 rounded-xl bg-emerald-500/15 border border-emerald-400/30 text-emerald-200 text-xs">
                    Your inquiry has been logged in RoboMart&apos;s database!
                  </div>
                )}
                {inquiryStatus.err && (
                  <div className="p-3 rounded-xl bg-rose-500/15 border border-rose-400/30 text-rose-200 text-xs">
                    {inquiryStatus.err}
                  </div>
                )}
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <input
                    type="text"
                    required
                    placeholder="Your Name"
                    value={inquiryForm.contact_name}
                    onChange={(e) =>
                      setInquiryForm({ ...inquiryForm, contact_name: e.target.value })
                    }
                    className="px-3.5 py-2.5 rounded-xl bg-navy-950 border border-slate-700 text-sm text-white"
                  />
                  <input
                    type="email"
                    required
                    placeholder="Your Email"
                    value={inquiryForm.contact_email}
                    onChange={(e) =>
                      setInquiryForm({ ...inquiryForm, contact_email: e.target.value })
                    }
                    className="px-3.5 py-2.5 rounded-xl bg-navy-950 border border-slate-700 text-sm text-white"
                  />
                </div>
                <textarea
                  rows={3}
                  required
                  placeholder={`Ask about ${product.name} specs or lab availability...`}
                  value={inquiryForm.message}
                  onChange={(e) => setInquiryForm({ ...inquiryForm, message: e.target.value })}
                  className="w-full px-3.5 py-2.5 rounded-xl bg-navy-950 border border-slate-700 text-sm text-white"
                />
                <button
                  type="submit"
                  disabled={inquiryStatus.loading}
                  className="px-5 py-2.5 rounded-xl bg-electric-500 text-white text-sm font-semibold"
                >
                  {inquiryStatus.loading ? 'Sending...' : 'Submit Inquiry'}
                </button>
              </form>
            )}

            {/* Features & Applications */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div className="glass-panel rounded-2xl p-5">
                <h2 className="text-xs font-mono uppercase tracking-wider text-cyan-400 mb-3">
                  Key Features
                </h2>
                <ul className="space-y-2 text-sm text-slate-200">
                  {(product.features || []).map((feat, i) => (
                    <li key={i} className="flex items-start gap-2">
                      <CheckCircle2 className="w-4 h-4 text-cyan-400 shrink-0 mt-0.5" />
                      <span>{feat}</span>
                    </li>
                  ))}
                </ul>
              </div>

              <div className="glass-panel rounded-2xl p-5">
                <h2 className="text-xs font-mono uppercase tracking-wider text-cyan-400 mb-3">
                  Applications
                </h2>
                <ul className="space-y-2 text-sm text-slate-200">
                  {(product.applications && product.applications.length > 0
                    ? product.applications
                    : ['Academic Research', 'Student Robotics Prototypes']
                  ).map((app, i) => (
                    <li key={i} className="flex items-start gap-2">
                      <Layers className="w-4 h-4 text-electric-400 shrink-0 mt-0.5" />
                      <span>{app}</span>
                    </li>
                  ))}
                </ul>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Technical Specifications Table */}
      <section className="glass-panel rounded-3xl overflow-hidden border border-cyan-500/20">
        <div className="p-6 border-b border-slate-800">
          <h2 className="font-display text-2xl font-bold text-white">
            Technical Specifications Table
          </h2>
        </div>
        <div className="divide-y divide-slate-800/80">
          {specTable.map((row) => (
            <div
              key={row.label}
              className="grid grid-cols-1 sm:grid-cols-3 px-6 py-4 gap-2 text-sm"
            >
              <div className="font-mono text-xs uppercase tracking-wider text-cyan-400">
                {row.label}
              </div>
              <div className="sm:col-span-2 text-slate-200 font-medium">{row.value}</div>
            </div>
          ))}
        </div>
      </section>

      {/* Related Products */}
      {related.length > 0 && (
        <section>
          <div className="flex items-end justify-between mb-6">
            <div>
              <span className="text-xs font-mono uppercase tracking-widest text-cyan-400">
                Explore Similar Hardware
              </span>
              <h2 className="font-display text-2xl font-bold text-white mt-1">
                Related Products
              </h2>
            </div>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
            {related.map((item) => (
              <ProductCard key={item.id} product={item} />
            ))}
          </div>
        </section>
      )}
    </div>
  );
}
