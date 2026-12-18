import { useEffect, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { Bot, Search, SlidersHorizontal, Info } from 'lucide-react';
import { api } from '../api/client';
import ProductCard from '../components/ProductCard';
import LoadingSpinner from '../components/LoadingSpinner';
import EmptyState from '../components/EmptyState';

export default function RoboticsStorePage() {
  const [searchParams, setSearchParams] = useSearchParams();
  const [products, setProducts] = useState([]);
  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(true);

  const [query, setQuery] = useState(searchParams.get('q') || '');
  const [selectedCategory, setSelectedCategory] = useState(searchParams.get('category') || '');
  const [difficulty, setDifficulty] = useState('');
  const [sortBy, setSortBy] = useState('featured');

  useEffect(() => {
    setQuery(searchParams.get('q') || '');
    setSelectedCategory(searchParams.get('category') || '');
  }, [searchParams]);

  useEffect(() => {
    api.getCategories('section=robotics').then(setCategories).catch(console.error);
  }, []);

  useEffect(() => {
    let active = true;
    setLoading(true);
    api
      .getProducts({
        product_type: 'robot',
        q: query.trim(),
        category: selectedCategory,
        difficulty,
        sort: sortBy,
      })
      .then((data) => {
        if (active) setProducts(data || []);
      })
      .catch((err) => console.error(err))
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, [query, selectedCategory, difficulty, sortBy]);

  const handleCategoryClick = (slug) => {
    setSelectedCategory(slug);
    const next = new URLSearchParams(searchParams);
    if (slug) next.set('category', slug);
    else next.delete('category');
    setSearchParams(next);
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 py-10">
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 mb-6">
        <div>
          <span className="text-xs font-mono uppercase tracking-widest text-cyan-400 flex items-center gap-1.5">
            <Bot className="w-3.5 h-3.5" />
            Complete Robot Platforms
          </span>
          <h1 className="font-display text-3xl sm:text-4xl font-bold text-white mt-1">
            Robotics Store
          </h1>
          <p className="text-sm text-slate-400 mt-1">
            Explore Humanoid, Industrial, Wall Climbing, Line Following, Obstacle Avoiding, Arms,
            Drones &amp; Surveillance Robots.
          </p>
        </div>

        <div className="inline-flex items-center gap-2 px-3.5 py-2 rounded-xl bg-amber-500/10 border border-amber-400/25 text-xs text-amber-200">
          <Info className="w-4 h-4 shrink-0 text-amber-400" />
          Demo Listings Only — Products shown are for university AI demonstration, not live sale.
        </div>
      </div>

      {/* Category Pills */}
      <div className="flex flex-wrap gap-2 mb-6">
        <button
          type="button"
          onClick={() => handleCategoryClick('')}
          className={`px-3.5 py-2 rounded-xl text-xs font-semibold transition border ${
            selectedCategory === ''
              ? 'bg-cyan-500/20 border-cyan-400 text-cyan-200'
              : 'bg-navy-900/80 border-slate-800 text-slate-300 hover:border-slate-600'
          }`}
        >
          All Robots
        </button>
        {categories.map((cat) => (
          <button
            key={cat.id}
            type="button"
            onClick={() => handleCategoryClick(cat.slug)}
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

      {/* Filter & Sort Bar */}
      <div className="glass-panel rounded-2xl p-4 mb-8 flex flex-col md:flex-row gap-3 items-stretch md:items-center">
        <div className="relative flex-1">
          <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search robots by name, sensor, controller..."
            className="w-full pl-10 pr-4 py-2.5 rounded-xl bg-navy-950/80 border border-slate-700/70 focus:border-cyan-400 focus:outline-none text-sm text-slate-100"
          />
        </div>

        <div className="flex flex-wrap gap-3 items-center">
          <div className="flex items-center gap-2 text-xs text-slate-400">
            <SlidersHorizontal className="w-4 h-4 text-cyan-400" />
            <span>Difficulty:</span>
          </div>
          <select
            value={difficulty}
            onChange={(e) => setDifficulty(e.target.value)}
            className="px-3 py-2.5 rounded-xl bg-navy-950/80 border border-slate-700/70 text-sm text-slate-200 focus:border-cyan-400 focus:outline-none"
          >
            <option value="">All Levels</option>
            <option value="Beginner">Beginner</option>
            <option value="Intermediate">Intermediate</option>
            <option value="Advanced">Advanced</option>
          </select>

          <select
            value={sortBy}
            onChange={(e) => setSortBy(e.target.value)}
            className="px-3 py-2.5 rounded-xl bg-navy-950/80 border border-slate-700/70 text-sm text-slate-200 focus:border-cyan-400 focus:outline-none"
          >
            <option value="featured">Sort: Featured</option>
            <option value="price_asc">Price: Low to High (PKR)</option>
            <option value="price_desc">Price: High to Low (PKR)</option>
            <option value="rating">Highest Rated</option>
          </select>
        </div>
      </div>

      {/* Product Grid */}
      {loading ? (
        <LoadingSpinner label="Loading robotics catalog..." />
      ) : products.length === 0 ? (
        <EmptyState
          title="No matching robots found"
          description="Try clearing a filter or searching with broader robotics keywords."
          action={
            <button
              type="button"
              onClick={() => {
                setQuery('');
                setDifficulty('');
                handleCategoryClick('');
              }}
              className="px-4 py-2 rounded-xl bg-cyan-500/20 border border-cyan-400/40 text-cyan-200 text-sm font-semibold"
            >
              Reset Filters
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
