import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  GraduationCap,
  Search,
  PlusCircle,
  CheckCircle2,
  Heart,
  GitCompare,
  SlidersHorizontal,
  ArrowUpDown,
  RotateCcw,
} from 'lucide-react';
import { api } from '../api/client';
import { useWishlist } from '../context/WishlistContext';
import { useCompare } from '../context/CompareContext';
import ProjectCard from '../components/ProjectCard';
import LoadingSpinner from '../components/LoadingSpinner';
import EmptyState from '../components/EmptyState';

const BUDGET_PRESETS = [
  { id: 'all', label: 'All Budgets (PKR)', min: '', max: '' },
  { id: 'under10k', label: 'Under PKR 10,000', min: '', max: '10000' },
  { id: '10k-25k', label: 'PKR 10,000 – 25,000', min: '10000', max: '25000' },
  { id: 'above25k', label: 'PKR 25,000+', min: '25000', max: '' },
];

const DIFFICULTIES = ['Beginner', 'Intermediate', 'Advanced'];

export default function StudentProjectsPage() {
  const { favoriteProjects, isFavoriteProject } = useWishlist();
  const { compareProjects } = useCompare();

  const [projects, setProjects] = useState([]);
  const [projectCategories, setProjectCategories] = useState([]);
  const [loading, setLoading] = useState(true);

  const [query, setQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('');
  const [difficulty, setDifficulty] = useState('');
  const [budgetPreset, setBudgetPreset] = useState('all');
  const [sortBy, setSortBy] = useState('popularity');
  const [favoritesOnly, setFavoritesOnly] = useState(false);

  const [form, setForm] = useState({
    title: '',
    short_description: '',
    description: '',
    categories: ['Arduino Projects'],
    estimated_budget_pkr: 12000,
    objectives_text: '',
    components_text: '',
    working_principle: '',
    circuit_explanation: '',
    source_code: '',
    code_language: 'Arduino C++',
    ai_technology: '',
    difficulty_level: 'Intermediate',
    team_name: '',
    university: '',
    members_text: '',
    image_url: '/assets/images/project-custom.svg',
  });
  const [submitting, setSubmitting] = useState(false);
  const [submitSuccess, setSubmitSuccess] = useState('');
  const [submitError, setSubmitError] = useState('');

  useEffect(() => {
    api
      .getCategories('section=projects')
      .then((cats) => setProjectCategories(cats || []))
      .catch(console.error);
  }, []);

  const loadProjects = async () => {
    setLoading(true);
    try {
      const preset = BUDGET_PRESETS.find((b) => b.id === budgetPreset) || BUDGET_PRESETS[0];
      const data = await api.getProjects({
        q: query.trim(),
        category: selectedCategory,
        difficulty,
        min_budget: preset.min,
        max_budget: preset.max,
        sort: sortBy,
        limit: 100,
      });
      setProjects(data || []);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadProjects();
  }, [query, selectedCategory, difficulty, budgetPreset, sortBy]);

  const resetFilters = () => {
    setQuery('');
    setSelectedCategory('');
    setDifficulty('');
    setBudgetPreset('all');
    setSortBy('popularity');
    setFavoritesOnly(false);
  };

  const toggleFormCategory = (catName) => {
    setForm((prev) => {
      const exists = prev.categories.includes(catName);
      const next = exists
        ? prev.categories.filter((c) => c !== catName)
        : [...prev.categories, catName];
      return { ...prev, categories: next.length ? next : [catName] };
    });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSubmitError('');
    setSubmitSuccess('');
    setSubmitting(true);
    try {
      const components_used = form.components_text
        .split(',')
        .map((s) => s.trim())
        .filter(Boolean);
      const members = form.members_text
        .split(',')
        .map((s) => s.trim())
        .filter(Boolean);
      const objectives = form.objectives_text
        .split('\n')
        .map((s) => s.trim())
        .filter(Boolean);

      if (components_used.length === 0) {
        throw new Error('Please list at least one required component separated by commas.');
      }

      const required_components = components_used.map((comp) => ({
        name: comp,
        quantity: '1x',
        notes: 'Student suggested component',
      }));

      const created = await api.submitProject({
        title: form.title,
        short_description: form.short_description,
        description: form.description,
        categories: form.categories,
        objectives,
        components_used,
        required_components,
        estimated_budget_pkr: Number(form.estimated_budget_pkr || 12000),
        working_principle: form.working_principle,
        circuit_explanation: form.circuit_explanation,
        source_code: form.source_code,
        code_language: form.code_language,
        ai_technology: form.ai_technology || 'Embedded Sensor Fusion & Control',
        difficulty_level: form.difficulty_level,
        team_name: form.team_name,
        university: form.university || 'Department of AI & Robotics (Demo)',
        members: members.length ? members : [form.team_name],
        image_url: form.image_url,
      });

      setSubmitSuccess(
        `Project suggestion "${created.title}" submitted! Open its card to inspect the full engineering blueprint (status: ${created.status}).`
      );
      setForm({
        title: '',
        short_description: '',
        description: '',
        categories: ['Arduino Projects'],
        estimated_budget_pkr: 12000,
        objectives_text: '',
        components_text: '',
        working_principle: '',
        circuit_explanation: '',
        source_code: '',
        code_language: 'Arduino C++',
        ai_technology: '',
        difficulty_level: 'Intermediate',
        team_name: '',
        university: '',
        members_text: '',
        image_url: '/assets/images/project-custom.svg',
      });
      await loadProjects();
    } catch (err) {
      setSubmitError(err.message || 'Failed to submit project suggestion');
    } finally {
      setSubmitting(false);
    }
  };

  const displayedProjects = favoritesOnly
    ? projects.filter((p) => isFavoriteProject(p.id))
    : projects;

  const hasActiveFilters =
    query || selectedCategory || difficulty || budgetPreset !== 'all' || favoritesOnly;

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 py-10">
      {/* Header */}
      <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-4 mb-8">
        <div>
          <span className="text-xs font-mono uppercase tracking-widest text-cyan-400 flex items-center gap-1.5">
            <GraduationCap className="w-4 h-4" />
            University Robotics &amp; AI Knowledge Portal
          </span>
          <h1 className="font-display text-3xl sm:text-4xl font-bold text-white mt-1">
            Robotics Projects Library
          </h1>
          <p className="text-sm text-slate-400 mt-1 max-w-2xl">
            Explore complete robotics &amp; AI project blueprints with PKR budgets, component BOMs,
            step-by-step build guides, wiring explanations, and Arduino/Python source code.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5 shrink-0">
          <button
            type="button"
            onClick={() => setFavoritesOnly((v) => !v)}
            className={`px-4 py-2.5 rounded-xl text-xs font-semibold border inline-flex items-center gap-1.5 transition ${
              favoritesOnly
                ? 'bg-rose-500/20 border-rose-400/50 text-rose-200'
                : 'bg-navy-900 border-slate-700 text-slate-200 hover:border-rose-400/40'
            }`}
          >
            <Heart className={`w-4 h-4 ${favoritesOnly ? 'fill-current text-rose-400' : 'text-rose-400'}`} />
            Favourites ({favoriteProjects.length})
          </button>

          <Link
            to="/compare?tab=projects"
            className="px-4 py-2.5 rounded-xl bg-navy-900 border border-slate-700 hover:border-cyan-400/50 text-cyan-300 text-xs font-semibold inline-flex items-center gap-1.5 transition"
          >
            <GitCompare className="w-4 h-4" />
            Compare ({compareProjects.length}/3)
          </Link>

          <a
            href="#submit"
            className="px-5 py-2.5 rounded-xl cyber-btn-primary text-sm inline-flex items-center gap-2"
          >
            <PlusCircle className="w-4 h-4" />
            Suggest a Project
          </a>
        </div>
      </div>

      {/* Category & Difficulty Chips */}
      <div className="glass-panel rounded-2xl p-4 sm:p-5 mb-6 space-y-4 border border-cyan-500/20">
        {/* Search + Budget + Sort Row */}
        <div className="grid grid-cols-1 md:grid-cols-12 gap-3">
          <div className="relative md:col-span-5">
            <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search projects (Robotic Arm, Waste Sorting, Solar, ESP32...)"
              className="w-full pl-10 pr-4 py-2.5 rounded-xl bg-navy-950/85 border border-slate-700/70 focus:border-cyan-400 focus:outline-none text-sm text-white"
            />
          </div>

          <div className="md:col-span-2">
            <select
              aria-label="Filter by Difficulty"
              value={difficulty}
              onChange={(e) => setDifficulty(e.target.value)}
              className="w-full px-3.5 py-2.5 rounded-xl bg-navy-950/85 border border-slate-700/70 text-sm text-slate-200 focus:border-cyan-400 focus:outline-none"
            >
              <option value="">All Levels</option>
              {DIFFICULTIES.map((lvl) => (
                <option key={lvl} value={lvl}>
                  {lvl}
                </option>
              ))}
            </select>
          </div>

          <div className="md:col-span-3">
            <select
              aria-label="Filter by Budget"
              value={budgetPreset}
              onChange={(e) => setBudgetPreset(e.target.value)}
              className="w-full px-3.5 py-2.5 rounded-xl bg-navy-950/85 border border-slate-700/70 text-sm text-slate-200 focus:border-cyan-400 focus:outline-none"
            >
              {BUDGET_PRESETS.map((b) => (
                <option key={b.id} value={b.id}>
                  {b.label}
                </option>
              ))}
            </select>
          </div>

          <div className="md:col-span-2 relative">
            <ArrowUpDown className="w-3.5 h-3.5 text-cyan-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
            <select
              aria-label="Sort Projects"
              value={sortBy}
              onChange={(e) => setSortBy(e.target.value)}
              className="w-full pl-8 pr-3 py-2.5 rounded-xl bg-navy-950/85 border border-slate-700/70 text-sm text-slate-200 focus:border-cyan-400 focus:outline-none"
            >
              <option value="popularity">Most Popular</option>
              <option value="cost_asc">Cost: Low to High</option>
              <option value="cost_desc">Cost: High to Low</option>
              <option value="newest">Newest Added</option>
            </select>
          </div>
        </div>

        {/* Category Filter Pills + Difficulty Quick Chips */}
        <div className="flex flex-wrap items-center gap-2 pt-2 border-t border-slate-800/80">
          <span className="text-[11px] font-mono uppercase tracking-wider text-slate-400 flex items-center gap-1 mr-1">
            <SlidersHorizontal className="w-3.5 h-3.5 text-cyan-400" />
            Categories:
          </span>

          <button
            type="button"
            onClick={() => setSelectedCategory('')}
            className={`px-3 py-1 rounded-full text-xs font-medium border transition ${
              selectedCategory === ''
                ? 'bg-cyan-400 text-navy-950 border-cyan-300 font-bold'
                : 'bg-navy-950 border-slate-700 text-slate-300 hover:border-cyan-400/50'
            }`}
          >
            All Projects
          </button>

          {projectCategories.map((cat) => (
            <button
              key={cat.id}
              type="button"
              onClick={() =>
                setSelectedCategory((prev) => (prev === cat.name ? '' : cat.name))
              }
              className={`px-3 py-1 rounded-full text-xs font-medium border transition ${
                selectedCategory === cat.name
                  ? 'bg-cyan-500/25 border-cyan-400 text-cyan-200 font-semibold'
                  : 'bg-navy-950 border-slate-700 text-slate-300 hover:border-cyan-400/50'
              }`}
            >
              {cat.name}
            </button>
          ))}

          {DIFFICULTIES.map((lvl) => (
            <button
              key={lvl}
              type="button"
              onClick={() => setDifficulty((prev) => (prev === lvl ? '' : lvl))}
              className={`px-3 py-1 rounded-full text-xs font-medium border transition ${
                difficulty === lvl
                  ? 'bg-electric-500/25 border-electric-400 text-white font-semibold'
                  : 'bg-navy-900/70 border-slate-800 text-slate-400 hover:text-slate-200 hover:border-slate-600'
              }`}
            >
              {lvl}
            </button>
          ))}

          {hasActiveFilters && (
            <button
              type="button"
              onClick={resetFilters}
              className="ml-auto px-3 py-1 rounded-full text-xs text-amber-300 bg-amber-500/10 border border-amber-400/30 hover:bg-amber-500/20 inline-flex items-center gap-1"
            >
              <RotateCcw className="w-3 h-3" />
              Reset
            </button>
          )}
        </div>
      </div>

      {/* Results Count */}
      <div className="flex items-center justify-between text-xs text-slate-400 mb-5 px-1">
        <span>
          Showing <strong className="text-cyan-300">{displayedProjects.length}</strong> robotics{' '}
          {displayedProjects.length === 1 ? 'project' : 'projects'}
          {selectedCategory ? ` in ${selectedCategory}` : ''}
          {difficulty ? ` • ${difficulty}` : ''}
        </span>
        {favoritesOnly && (
          <span className="text-rose-300 font-mono">Showing Favourites Only</span>
        )}
      </div>

      {/* Gallery Grid */}
      {loading ? (
        <LoadingSpinner label="Loading robotics projects library..." />
      ) : displayedProjects.length === 0 ? (
        <EmptyState
          icon={GraduationCap}
          title="No projects match your current filters"
          description="Try clearing the search query, budget range, or category filter."
          action={
            <button
              type="button"
              onClick={resetFilters}
              className="px-4 py-2 rounded-xl bg-cyan-400 text-navy-950 text-xs font-bold"
            >
              Show All Projects
            </button>
          }
        />
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 mb-16">
          {displayedProjects.map((proj) => (
            <ProjectCard key={proj.id} project={proj} />
          ))}
        </div>
      )}

      {/* Project Suggestion Form */}
      <section id="submit" className="glass-panel rounded-3xl p-6 sm:p-8 border border-cyan-500/25">
        <div className="mb-6">
          <span className="text-xs font-mono uppercase tracking-widest text-cyan-400">
            Community &amp; Student Contributions
          </span>
          <h2 className="font-display text-2xl font-bold text-white mt-1">
            Suggest or Submit a Robotics Project
          </h2>
          <p className="text-sm text-slate-400 mt-1">
            Propose a new robotics build or submit your team&apos;s prototype with BOM, PKR budget,
            working principle, and optional source code.
          </p>
        </div>

        {submitSuccess && (
          <div className="mb-5 p-4 rounded-xl bg-emerald-500/15 border border-emerald-400/35 text-emerald-200 text-sm flex items-center gap-2">
            <CheckCircle2 className="w-5 h-5 shrink-0" />
            <span>{submitSuccess}</span>
          </div>
        )}
        {submitError && (
          <div className="mb-5 p-4 rounded-xl bg-rose-500/15 border border-rose-400/35 text-rose-200 text-sm">
            {submitError}
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
            <div className="md:col-span-2">
              <label className="block text-xs font-medium text-slate-300 mb-1.5">
                Project Title *
              </label>
              <input
                type="text"
                required
                value={form.title}
                onChange={(e) => setForm({ ...form, title: e.target.value })}
                placeholder="e.g., Autonomous Solar Panel Cleaner Bot"
                className="w-full px-4 py-2.5 rounded-xl bg-navy-950/90 border border-slate-700 focus:border-cyan-400 focus:outline-none text-sm text-white"
              />
            </div>

            <div>
              <label className="block text-xs font-medium text-slate-300 mb-1.5">
                Difficulty Level *
              </label>
              <select
                value={form.difficulty_level}
                onChange={(e) => setForm({ ...form, difficulty_level: e.target.value })}
                className="w-full px-4 py-2.5 rounded-xl bg-navy-950/90 border border-slate-700 focus:border-cyan-400 focus:outline-none text-sm text-white"
              >
                <option value="Beginner">Beginner</option>
                <option value="Intermediate">Intermediate</option>
                <option value="Advanced">Advanced</option>
              </select>
            </div>

            <div>
              <label className="block text-xs font-medium text-slate-300 mb-1.5">
                Estimated Budget (PKR) *
              </label>
              <input
                type="number"
                min={500}
                required
                value={form.estimated_budget_pkr}
                onChange={(e) => setForm({ ...form, estimated_budget_pkr: e.target.value })}
                className="w-full px-4 py-2.5 rounded-xl bg-navy-950/90 border border-slate-700 focus:border-cyan-400 focus:outline-none text-sm text-white"
              />
            </div>
          </div>

          {/* Categories Checkboxes */}
          <div>
            <label className="block text-xs font-medium text-slate-300 mb-2">
              Project Categories
            </label>
            <div className="flex flex-wrap gap-2">
              {projectCategories.map((cat) => {
                const active = form.categories.includes(cat.name);
                return (
                  <button
                    key={cat.id}
                    type="button"
                    onClick={() => toggleFormCategory(cat.name)}
                    className={`px-3 py-1.5 rounded-xl text-xs font-medium border transition ${
                      active
                        ? 'bg-cyan-500/20 border-cyan-400 text-cyan-200'
                        : 'bg-navy-950 border-slate-700 text-slate-400 hover:border-slate-500'
                    }`}
                  >
                    {cat.name}
                  </button>
                );
              })}
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div>
              <label className="block text-xs font-medium text-slate-300 mb-1.5">
                AI / Control Technology *
              </label>
              <input
                type="text"
                required
                value={form.ai_technology}
                onChange={(e) => setForm({ ...form, ai_technology: e.target.value })}
                placeholder="e.g., YOLOv8 Vision + PID Control"
                className="w-full px-4 py-2.5 rounded-xl bg-navy-950/90 border border-slate-700 focus:border-cyan-400 focus:outline-none text-sm text-white"
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-slate-300 mb-1.5">
                Student / Team Name *
              </label>
              <input
                type="text"
                required
                value={form.team_name}
                onChange={(e) => setForm({ ...form, team_name: e.target.value })}
                placeholder="e.g., Team MechaPulse (Demo)"
                className="w-full px-4 py-2.5 rounded-xl bg-navy-950/90 border border-slate-700 focus:border-cyan-400 focus:outline-none text-sm text-white"
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-slate-300 mb-1.5">
                University / Department
              </label>
              <input
                type="text"
                value={form.university}
                onChange={(e) => setForm({ ...form, university: e.target.value })}
                placeholder="e.g., AI & Robotics Dept (Demo)"
                className="w-full px-4 py-2.5 rounded-xl bg-navy-950/90 border border-slate-700 focus:border-cyan-400 focus:outline-none text-sm text-white"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-medium text-slate-300 mb-1.5">
                Required Components (comma separated) *
              </label>
              <input
                type="text"
                required
                value={form.components_text}
                onChange={(e) => setForm({ ...form, components_text: e.target.value })}
                placeholder="ESP32, HC-SR04 Ultrasonic Sensor, L298N Motor Driver, 4x DC Motors"
                className="w-full px-4 py-2.5 rounded-xl bg-navy-950/90 border border-slate-700 focus:border-cyan-400 focus:outline-none text-sm text-white"
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-slate-300 mb-1.5">
                Team Members (comma separated)
              </label>
              <input
                type="text"
                value={form.members_text}
                onChange={(e) => setForm({ ...form, members_text: e.target.value })}
                placeholder="Ali, Sara, Hamza"
                className="w-full px-4 py-2.5 rounded-xl bg-navy-950/90 border border-slate-700 focus:border-cyan-400 focus:outline-none text-sm text-white"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-medium text-slate-300 mb-1.5">
                Project Description *
              </label>
              <textarea
                rows={3}
                required
                value={form.description}
                onChange={(e) => setForm({ ...form, description: e.target.value })}
                placeholder="Describe the objective, target environment, and real-world problem solved..."
                className="w-full px-4 py-2.5 rounded-xl bg-navy-950/90 border border-slate-700 focus:border-cyan-400 focus:outline-none text-sm text-white"
              />
            </div>

            <div>
              <label className="block text-xs font-medium text-slate-300 mb-1.5">
                Working Principle *
              </label>
              <textarea
                rows={3}
                required
                value={form.working_principle}
                onChange={(e) => setForm({ ...form, working_principle: e.target.value })}
                placeholder="Explain the sensor-control loop, algorithm, and actuation logic..."
                className="w-full px-4 py-2.5 rounded-xl bg-navy-950/90 border border-slate-700 focus:border-cyan-400 focus:outline-none text-sm text-white"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-medium text-slate-300 mb-1.5">
                Objectives (one per line, optional)
              </label>
              <textarea
                rows={2}
                value={form.objectives_text}
                onChange={(e) => setForm({ ...form, objectives_text: e.target.value })}
                placeholder="Automate edge detection&#10;Log sensor telemetry over Wi-Fi"
                className="w-full px-4 py-2.5 rounded-xl bg-navy-950/90 border border-slate-700 focus:border-cyan-400 focus:outline-none text-sm text-white"
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-slate-300 mb-1.5">
                Circuit / Wiring Notes (optional)
              </label>
              <textarea
                rows={2}
                value={form.circuit_explanation}
                onChange={(e) => setForm({ ...form, circuit_explanation: e.target.value })}
                placeholder="Describe microcontroller pin connections and motor power rail isolation..."
                className="w-full px-4 py-2.5 rounded-xl bg-navy-950/90 border border-slate-700 focus:border-cyan-400 focus:outline-none text-sm text-white"
              />
            </div>
          </div>

          <button
            type="submit"
            disabled={submitting}
            className="px-6 py-3 rounded-xl cyber-btn-primary text-sm disabled:opacity-50"
          >
            {submitting ? 'Submitting Project Suggestion...' : 'Submit Project Suggestion'}
          </button>
        </form>
      </section>
    </div>
  );
}
