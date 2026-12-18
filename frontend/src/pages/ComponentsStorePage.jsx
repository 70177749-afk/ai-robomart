import { useEffect, useState } from 'react';
import { Cpu, Search, Info, SlidersHorizontal } from 'lucide-react';
import { api } from '../api/client';
import ProductCard from '../components/ProductCard';
import LoadingSpinner from '../components/LoadingSpinner';
import EmptyState from '../components/EmptyState';

const PRICE_RANGES = [
  { id: 'all', label: 'All Prices', min: '', max: '' },
  { id: 'under1500', label: 'Under PKR 1,500', min: '', max: 1500 },
  { id: '1500to4000', label: 'PKR 1,500 – 4,000', min: 1500, max: 4000 },
  { id: 'above4000', label: 'Above PKR 4,000', min: 4000, max: '' },
];

export default function ComponentsStorePage() {
  const [products, setProducts] = useState([]);
  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(true);

  const [query, setQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('');
  const [priceRangeId, setPriceRangeId] = useState('all');
  const [sortBy, setSortBy] = useState('featured');

  useEffect(() => {
    api.getCategories('section=components').then(setCategories).catch(console.error);
  }, []);

  useEffect(() => {
    let active = true;
    setLoading(true);
    const range = PRICE_RANGES.find((r) => r.id === priceRangeId) || PRICE_RANGES[0];

    api
      .getProducts({
        product_type: 'component',
        q: query.trim(),
        category: selectedCategory,
        min_price: range.min,
        max_price: range.max,
        sort: sortBy,
      })
      .then((data) => {
        if (active) setProducts(data || []);
      })
      .catch(console.error)
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, [query, selectedCategory, priceRangeId, sortBy]);

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 py-10">
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 mb-6">
        <div>
          <span className="text-xs font-mono uppercase tracking-widest text-cyan-400 flex items-center gap-1.5">
            <Cpu className="w-3.5 h-3.5" />
            Controllers, Compute, Sensors, Actuators &amp; Grippers
          </span>
          <h1 className="font-display text-3xl sm:text-4xl font-bold text-white mt-1">
            Robotics Components Store
          </h1>
          <p className="text-sm text-slate-400 mt-1">
            Arduino Uno &amp; Mega, ESP32, Raspberry Pi, Ultrasonic &amp; IR Sensors, Servo &amp; DC
            Motors, Drivers, Wheels &amp; Chassis, Propellers, Batteries, Cameras &amp; Grippers.
          </p>
        </div>

        <div className="inline-flex items-center gap-2 px-3.5 py-2 rounded-xl bg-amber-500/10 border border-amber-400/25 text-xs text-amber-200">
          <Info className="w-4 h-4 shrink-0 text-amber-400" />
          Demo Listings Only — Estimated PKR academic pricing.
        </div>
      </div>

      {/* Category Filter Chips */}
      <div className="flex flex-wrap gap-2 mb-6">
        <button
          type="button"
          onClick={() => setSelectedCategory('')}
          className={`px-3.5 py-2 rounded-xl text-xs font-semibold transition border ${
            selectedCategory === ''
              ? 'bg-cyan-500/20 border-cyan-400 text-cyan-200'
              : 'bg-navy-900/80 border-slate-800 text-slate-300 hover:border-slate-600'
          }`}
        >
          All Components
        </button>
        {categories.map((cat) => (
          <button
            key={cat.id}
            type="button"
            onClick={() => setSelectedCategory(cat.slug)}
            className={`px-3.5 py-2 rounded-xl text-xs font-semibold transition border ${
              selectedCategory === cat.slug
                ? 'bg-cyan-500/20 border-cyan-400 text-cyan-200'
                : 'bg-navy-900/80 border-slate-800 text-slate-300 hover:border-slate-600'
            }`}
          >
            {cat.name}
          </button>
        ))}
      </div>

      {/* Search, Price Filter & Sort */}
      <div className="glass-panel rounded-2xl p-4 mb-8 flex flex-col lg:flex-row gap-3">
        <div className="relative flex-1">
          <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search Arduino, Mega, Raspberry Pi, ESP32, Gripper, LiPo..."
            className="w-full pl-10 pr-4 py-2.5 rounded-xl bg-navy-950/80 border border-slate-700/70 focus:border-cyan-400 focus:outline-none text-sm text-slate-100"
          />
        </div>

        <div className="flex flex-wrap gap-3 items-center">
          <div className="flex items-center gap-2 text-xs text-slate-400">
            <SlidersHorizontal className="w-4 h-4 text-cyan-400" />
            <span>Price:</span>
          </div>
          <select
            value={priceRangeId}
            onChange={(e) => setPriceRangeId(e.target.value)}
            className="px-3.5 py-2.5 rounded-xl bg-navy-950/80 border border-slate-700/70 text-sm text-slate-200 focus:border-cyan-400 focus:outline-none"
          >
            {PRICE_RANGES.map((r) => (
              <option key={r.id} value={r.id}>
                {r.label}
              </option>
            ))}
          </select>

          <select
            value={sortBy}
            onChange={(e) => setSortBy(e.target.value)}
            className="px-3.5 py-2.5 rounded-xl bg-navy-950/80 border border-slate-700/70 text-sm text-slate-200 focus:border-cyan-400 focus:outline-none"
          >
            <option value="featured">Sort: Featured</option>
            <option value="price_asc">Price: Low to High (PKR)</option>
            <option value="price_desc">Price: High to Low (PKR)</option>
            <option value="rating">Highest Rated</option>
            <option value="name_asc">Name: A to Z</option>
          </select>
        </div>
      </div>

      {loading ? (
        <LoadingSpinner label="Loading electronics components..." />
      ) : products.length === 0 ? (
        <EmptyState
          title="No components match your filter"
          description="Try resetting your category, price range, or search query."
          action={
            <button
              type="button"
              onClick={() => {
                setQuery('');
                setSelectedCategory('');
                setPriceRangeId('all');
              }}
              className="px-4 py-2 rounded-xl bg-cyan-500/20 border border-cyan-400/40 text-cyan-200 text-sm font-semibold"
            >
              Show All Components
            </button>
          }
        />
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
          {products.map((product) => (
            <ProductCard key={product.id} product={product} />
          ))}
        </div>
      )}
    </div>
  );
}
