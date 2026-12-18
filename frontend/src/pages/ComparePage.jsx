import { useEffect, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { GitCompare, Plus, X, AlertCircle, Check, Package, GraduationCap } from 'lucide-react';
import { api } from '../api/client';
import { useCompare } from '../context/CompareContext';
import { formatPKR } from '../utils/format';
import ImageWithFallback from '../components/ImageWithFallback';
import LoadingSpinner from '../components/LoadingSpinner';

export default function ComparePage() {
  const [searchParams, setSearchParams] = useSearchParams();
  const initialTab = searchParams.get('tab') === 'projects' ? 'projects' : 'products';
  const [activeTab, setActiveTab] = useState(initialTab);

  const {
    compareItems,
    toggleCompare,
    removeCompare,
    clearCompare,
    compareProjects,
    toggleCompareProject,
    removeCompareProject,
    clearCompareProjects,
  } = useCompare();

  const [allProducts, setAllProducts] = useState([]);
  const [allProjects, setAllProjects] = useState([]);
  const [loading, setLoading] = useState(true);
  const [diffOnly, setDiffOnly] = useState(false);

  useEffect(() => {
    setActiveTab(searchParams.get('tab') === 'projects' ? 'projects' : 'products');
  }, [searchParams]);

  useEffect(() => {
    Promise.all([
      api.getProducts({ limit: 100 }),
      api.getProjects({ limit: 100 }),
    ])
      .then(([prods, projs]) => {
        setAllProducts(prods || []);
        setAllProjects(projs || []);
      })
      .catch(console.error)
      .finally(() => setLoading(false));
  }, []);

  const switchTab = (nextTab) => {
    setActiveTab(nextTab);
    setSearchParams(nextTab === 'projects' ? { tab: 'projects' } : {});
  };

  const handleSelectAddProduct = (productId) => {
    const found = allProducts.find((p) => String(p.id) === String(productId));
    if (found) toggleCompare(found);
  };

  const handleSelectAddProject = (projectId) => {
    const found = allProjects.find((p) => String(p.id) === String(projectId));
    if (found) toggleCompareProject(found);
  };

  const productRows = [
    {
      key: 'price_pkr',
      label: 'Price (PKR)',
      render: (p) => formatPKR(p.discounted_price_pkr || p.price_pkr),
      raw: (p) => p.discounted_price_pkr || p.price_pkr,
    },
    {
      key: 'product_type',
      label: 'Product Type',
      render: (p) => `${p.product_type === 'robot' ? 'Complete Robot' : 'Component'} (${p.category_name})`,
      raw: (p) => `${p.product_type}-${p.category_name}`,
    },
    {
      key: 'sensors',
      label: 'Sensors',
      render: (p) => p.sensors || 'N/A',
      raw: (p) => p.sensors || 'N/A',
    },
    {
      key: 'motors',
      label: 'Motors',
      render: (p) => p.motors || 'N/A',
      raw: (p) => p.motors || 'N/A',
    },
    {
      key: 'features',
      label: 'Features',
      render: (p) => (p.features && p.features.length ? p.features.join(', ') : p.short_description),
      raw: (p) => (p.features || []).join(','),
    },
    {
      key: 'power_requirements',
      label: 'Power Requirements',
      render: (p) => p.power_requirements || 'N/A',
      raw: (p) => p.power_requirements || 'N/A',
    },
    {
      key: 'applications',
      label: 'Applications',
      render: (p) =>
        p.applications && p.applications.length
          ? p.applications.join(', ')
          : 'Academic Research & Prototyping',
      raw: (p) => (p.applications || []).join(','),
    },
    {
      key: 'difficulty_level',
      label: 'Difficulty Level',
      render: (p) => p.difficulty_level || 'N/A',
      raw: (p) => p.difficulty_level || 'N/A',
    },
  ];

  const projectRows = [
    {
      key: 'budget',
      label: 'Estimated Budget (PKR)',
      render: (p) => formatPKR(p.estimated_budget_pkr || 15000),
      raw: (p) => p.estimated_budget_pkr || 15000,
    },
    {
      key: 'difficulty',
      label: 'Difficulty Level',
      render: (p) => p.difficulty_level || 'Intermediate',
      raw: (p) => p.difficulty_level || 'Intermediate',
    },
    {
      key: 'categories',
      label: 'Categories',
      render: (p) => (p.categories && p.categories.length ? p.categories.join(', ') : 'Robotics'),
      raw: (p) => (p.categories || []).join(','),
    },
    {
      key: 'ai_tech',
      label: 'AI / Control Technology',
      render: (p) => p.ai_technology || 'Embedded Control',
      raw: (p) => p.ai_technology || '',
    },
    {
      key: 'components',
      label: 'Required Components',
      render: (p) => (p.components_used || []).join(', '),
      raw: (p) => (p.components_used || []).join(','),
    },
    {
      key: 'code_lang',
      label: 'Source Code Language',
      render: (p) => p.code_language || 'Arduino C++',
      raw: (p) => p.code_language || 'Arduino C++',
    },
    {
      key: 'popularity',
      label: 'Popularity Score',
      render: (p) => `${p.popularity_score || 80}%`,
      raw: (p) => p.popularity_score || 80,
    },
    {
      key: 'applications',
      label: 'Real-World Applications',
      render: (p) => (p.applications && p.applications.length ? p.applications.slice(0, 3).join(', ') : 'University Robotics'),
      raw: (p) => (p.applications || []).join(','),
    },
  ];

  const activeItems = activeTab === 'projects' ? compareProjects : compareItems;
  const activeRows = activeTab === 'projects' ? projectRows : productRows;

  const lowestCost =
    activeItems.length >= 2
      ? Math.min(
          ...activeItems.map((item) =>
            activeTab === 'projects'
              ? Number(item.estimated_budget_pkr || 0)
              : Number(item.discounted_price_pkr || item.price_pkr || 0)
          )
        )
      : null;

  const isRowDifferent = (row) => {
    if (activeItems.length < 2) return false;
    const vals = new Set(activeItems.map((item) => String(row.raw(item))));
    return vals.size > 1;
  };

  if (loading) return <LoadingSpinner label="Loading items for comparison..." />;

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 py-10">
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 mb-6">
        <div>
          <span className="text-xs font-mono uppercase tracking-widest text-cyan-400 flex items-center gap-1.5">
            <GitCompare className="w-4 h-4" />
            Side-by-Side Technical Evaluation
          </span>
          <h1 className="font-display text-3xl sm:text-4xl font-bold text-white mt-1">
            {activeTab === 'projects' ? 'Robotics Project Comparison' : 'Product Comparison'}
          </h1>
          <p className="text-sm text-slate-400 mt-1">
            {activeTab === 'projects'
              ? 'Compare up to 3 robotics projects across PKR budget, difficulty, components, AI tech, and applications.'
              : 'Compare up to 3 products across price, type, sensors, motors, features, power, applications, and difficulty level.'}
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          {activeItems.length >= 2 && (
            <label className="inline-flex items-center gap-2 px-3.5 py-2 rounded-xl bg-navy-900 border border-slate-700 text-xs text-slate-200 cursor-pointer">
              <input
                type="checkbox"
                checked={diffOnly}
                onChange={(e) => setDiffOnly(e.target.checked)}
                className="accent-cyan-400"
              />
              Highlight Differences Only
            </label>
          )}
          {activeItems.length > 0 && (
            <button
              type="button"
              onClick={activeTab === 'projects' ? clearCompareProjects : clearCompare}
              className="px-3.5 py-2 rounded-xl bg-rose-500/15 border border-rose-400/30 text-rose-300 text-xs font-semibold"
            >
              Clear All
            </button>
          )}
        </div>
      </div>

      {/* Mode Switcher */}
      <div className="flex flex-wrap gap-2 mb-6">
        <button
          type="button"
          onClick={() => switchTab('products')}
          className={`px-4 py-2 rounded-xl text-xs font-semibold border inline-flex items-center gap-2 transition ${
            activeTab === 'products'
              ? 'bg-cyan-500/20 border-cyan-400 text-cyan-200'
              : 'bg-navy-900 border-slate-800 text-slate-400 hover:text-white'
          }`}
        >
          <Package className="w-4 h-4" />
          Compare Products ({compareItems.length}/3)
        </button>
        <button
          type="button"
          onClick={() => switchTab('projects')}
          className={`px-4 py-2 rounded-xl text-xs font-semibold border inline-flex items-center gap-2 transition ${
            activeTab === 'projects'
              ? 'bg-cyan-500/20 border-cyan-400 text-cyan-200'
              : 'bg-navy-900 border-slate-800 text-slate-400 hover:text-white'
          }`}
        >
          <GraduationCap className="w-4 h-4" />
          Compare Projects ({compareProjects.length}/3)
        </button>
      </div>

      {/* Selector */}
      {activeItems.length < 3 && (
        <div className="glass-panel rounded-2xl p-4 mb-8 flex flex-col sm:flex-row items-stretch sm:items-center gap-3">
          <div className="flex items-center gap-2 text-xs font-semibold text-cyan-300 shrink-0">
            <Plus className="w-4 h-4" />
            {activeTab === 'projects'
              ? `Add Project to Compare (${compareProjects.length}/3):`
              : `Add Product to Compare (${compareItems.length}/3):`}
          </div>
          {activeTab === 'projects' ? (
            <select
              defaultValue=""
              onChange={(e) => {
                if (e.target.value) {
                  handleSelectAddProject(e.target.value);
                  e.target.value = '';
                }
              }}
              className="flex-1 px-4 py-2.5 rounded-xl bg-navy-950 border border-slate-700 text-sm text-white focus:border-cyan-400 focus:outline-none"
            >
              <option value="" disabled>
                Select a robotics project...
              </option>
              {allProjects
                .filter((p) => !compareProjects.some((c) => c.id === p.id))
                .map((p) => (
                  <option key={p.id} value={p.id}>
                    {p.title} — {formatPKR(p.estimated_budget_pkr)} ({p.difficulty_level})
                  </option>
                ))}
            </select>
          ) : (
            <select
              defaultValue=""
              onChange={(e) => {
                if (e.target.value) {
                  handleSelectAddProduct(e.target.value);
                  e.target.value = '';
                }
              }}
              className="flex-1 px-4 py-2.5 rounded-xl bg-navy-950 border border-slate-700 text-sm text-white focus:border-cyan-400 focus:outline-none"
            >
              <option value="" disabled>
                Select a robot or component...
              </option>
              {allProducts
                .filter((p) => !compareItems.some((c) => c.id === p.id))
                .map((p) => (
                  <option key={p.id} value={p.id}>
                    {p.name} — {formatPKR(p.discounted_price_pkr || p.price_pkr)} ({p.category_name})
                  </option>
                ))}
            </select>
          )}
        </div>
      )}

      {activeItems.length < 2 && (
        <div className="mb-6 p-4 rounded-2xl bg-cyan-500/10 border border-cyan-400/30 text-cyan-200 text-sm flex items-center gap-2.5">
          <AlertCircle className="w-5 h-5 shrink-0 text-cyan-400" />
          <span>
            {activeItems.length === 0
              ? `Select at least 2 ${activeTab} above (or click Compare on any card) to start comparing specifications.`
              : `Select 1 more ${activeTab === 'projects' ? 'project' : 'product'} above to highlight differences side-by-side.`}
          </span>
        </div>
      )}

      {activeItems.length > 0 && (
        <div className="glass-panel rounded-3xl overflow-x-auto border border-cyan-500/20">
          <table className="w-full min-w-[680px] text-left border-collapse">
            <thead>
              <tr className="border-b border-slate-800">
                <th className="p-5 w-48 text-xs font-mono uppercase tracking-wider text-slate-400 align-top">
                  Specification
                </th>
                {activeItems.map((item) => {
                  const itemCost =
                    activeTab === 'projects'
                      ? Number(item.estimated_budget_pkr || 0)
                      : Number(item.discounted_price_pkr || item.price_pkr || 0);
                  const titleText = activeTab === 'projects' ? item.title : item.name;
                  const linkTarget =
                    activeTab === 'projects'
                      ? `/student-projects/${item.id}`
                      : `/products/${item.id}`;
                  return (
                    <th key={item.id} className="p-5 align-top border-l border-slate-800/80">
                      <div className="relative">
                        <button
                          type="button"
                          onClick={() =>
                            activeTab === 'projects'
                              ? removeCompareProject(item.id)
                              : removeCompare(item.id)
                          }
                          className="absolute top-0 right-0 p-1.5 rounded-lg bg-navy-800 text-slate-400 hover:text-rose-300"
                          title="Remove from comparison"
                        >
                          <X className="w-4 h-4" />
                        </button>
                        <div className="h-32 w-full rounded-xl overflow-hidden bg-navy-950 mb-3 border border-slate-800">
                          <ImageWithFallback
                            src={item.image_url}
                            alt={titleText}
                            className="w-full h-full object-cover"
                          />
                        </div>
                        <Link
                          to={linkTarget}
                          className="font-display font-bold text-white hover:text-cyan-300 text-base block pr-7"
                        >
                          {titleText}
                        </Link>
                        {lowestCost !== null && itemCost === lowestCost && (
                          <span className="inline-flex items-center gap-1 mt-1.5 px-2 py-0.5 rounded-full bg-emerald-500/15 border border-emerald-400/35 text-emerald-300 text-[11px] font-medium">
                            <Check className="w-3 h-3" />{' '}
                            {activeTab === 'projects' ? 'Lowest Budget' : 'Lowest Price'}
                          </span>
                        )}
                      </div>
                    </th>
                  );
                })}
              </tr>
            </thead>
            <tbody>
              {activeRows
                .filter((row) => !diffOnly || isRowDifferent(row))
                .map((row) => {
                  const different = isRowDifferent(row);
                  const isCostRow = row.key === 'price_pkr' || row.key === 'budget';
                  return (
                    <tr
                      key={row.key}
                      className={`border-t border-slate-800/80 ${
                        different ? 'bg-cyan-500/[0.06]' : ''
                      }`}
                    >
                      <td className="p-4 text-xs font-semibold text-slate-300 align-top">
                        <div className="flex items-center gap-2">
                          <span>{row.label}</span>
                          {different && (
                            <span className="px-1.5 py-0.5 rounded text-[10px] font-mono bg-cyan-500/20 text-cyan-300">
                              Differs
                            </span>
                          )}
                        </div>
                      </td>
                      {activeItems.map((item) => (
                        <td
                          key={item.id}
                          className={`p-4 text-sm align-top border-l border-slate-800/80 ${
                            isCostRow ? 'font-mono font-bold text-cyan-300' : 'text-slate-200'
                          }`}
                        >
                          {row.render(item)}
                        </td>
                      ))}
                    </tr>
                  );
                })}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
