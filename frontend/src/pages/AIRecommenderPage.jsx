import { useState } from 'react';
import { Link } from 'react-router-dom';
import {
  Sparkles,
  Brain,
  Sliders,
  CheckCircle2,
  AlertTriangle,
  ArrowUpRight,
  Info,
  BarChart3,
} from 'lucide-react';
import {
  ResponsiveContainer,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  CartesianGrid,
  Legend,
} from 'recharts';
import { api } from '../api/client';
import { formatPKR } from '../utils/format';
import ImageWithFallback from '../components/ImageWithFallback';
import LoadingSpinner from '../components/LoadingSpinner';

const PROJECT_PURPOSES = [
  'Autonomous Indoor Navigation',
  'University Competition Line Following',
  'Vertical Wall & Facade Inspection',
  'Pick-and-Place Manipulation Lab',
  'Aerial Mapping & Drone Telemetry',
  'AI Surveillance & Object Detection',
  'Warehouse AGV Logistics Simulation',
  'Sensor & Microcontroller Prototyping',
];

const ROBOT_TYPES = [
  'Any Robotics Platform',
  'Obstacle Avoiding Robots',
  'Line Following Robots',
  'Wall Climbing Robots',
  'Robotic Arms',
  'Drones',
  'Surveillance Robots',
  'Humanoid Robots',
  'Industrial Robots',
];

const REQUIRED_FEATURES = [
  'Obstacle Avoidance',
  'Line Tracking',
  'AI Object Detection',
  'Pick and Place',
  'Wall Suction Climbing',
  'Wi-Fi Telemetry / IoT',
  'Autonomous Flight',
  'Live Wi-Fi Video',
  'Arduino Uno',
  'ESP32',
  'Raspberry Pi',
  'Ultrasonic Sensor',
  'IR Sensor',
  'Camera Module',
  'Servo Motors',
];

export default function AIRecommenderPage() {
  const [budgetPkr, setBudgetPkr] = useState(35000);
  const [projectPurpose, setProjectPurpose] = useState('Autonomous Indoor Navigation');
  const [experienceLevel, setExperienceLevel] = useState('Intermediate');
  const [robotType, setRobotType] = useState('Obstacle Avoiding Robots');
  const [selectedFeatures, setSelectedFeatures] = useState([
    'Obstacle Avoidance',
    'ESP32',
    'Ultrasonic Sensor',
  ]);
  const [customFeature, setCustomFeature] = useState('');

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [result, setResult] = useState(null);

  const toggleFeature = (feat) => {
    setSelectedFeatures((prev) =>
      prev.includes(feat) ? prev.filter((i) => i !== feat) : [...prev, feat]
    );
  };

  const handleRecommend = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);
    try {
      const features = [
        ...selectedFeatures,
        ...(customFeature.trim() ? [customFeature.trim()] : []),
      ];

      if (features.length === 0) {
        throw new Error('Please select or type at least one required feature.');
      }

      const data = await api.getRecommendations({
        budget_pkr: Number(budgetPkr),
        project_purpose: projectPurpose,
        experience_level: experienceLevel,
        robot_type: robotType === 'Any Robotics Platform' ? projectPurpose : robotType,
        required_features: features,
      });
      setResult(data);
    } catch (err) {
      setError(err.message || 'Failed to compute AI recommendations');
    } finally {
      setLoading(false);
    }
  };

  const chartData =
    result?.recommendations?.map((rec, idx) => ({
      name: `#${idx + 1} ${rec.product.name.slice(0, 16)}${rec.product.name.length > 16 ? '...' : ''}`,
      'Total Score': Math.round(rec.total_score * 100),
      'TF-IDF Match': Math.round(rec.score_breakdown.tfidf_similarity * 100),
      'Budget Fit': Math.round(rec.score_breakdown.budget_fit * 100),
      'Feature Overlap': Math.round(rec.score_breakdown.component_match * 100),
    })) || [];

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 py-10">
      {/* Header */}
      <div className="mb-8">
        <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-cyan-500/15 border border-cyan-400/35 text-cyan-300 text-xs font-mono uppercase tracking-wider mb-3">
          <Brain className="w-3.5 h-3.5" />
          Real Python scikit-learn Recommendation Engine
        </div>
        <h1 className="font-display text-3xl sm:text-4xl font-bold text-white">
          AI Robot Finder
        </h1>
        <p className="text-slate-300 text-sm sm:text-base mt-2 max-w-3xl">
          Specify your PKR budget, project purpose, experience level, robot type, and required
          features. Our <span className="font-mono text-cyan-300">scikit-learn</span> TF-IDF cosine
          similarity &amp; multi-criteria scoring engine evaluates every product and ranks your Top
          3 matches with transparent explanations.
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        {/* Input Form */}
        <form
          onSubmit={handleRecommend}
          className="lg:col-span-5 glass-panel rounded-3xl p-6 space-y-5 border border-cyan-500/25"
        >
          <div className="flex items-center gap-2 pb-3 border-b border-slate-800">
            <Sliders className="w-5 h-5 text-cyan-400" />
            <h2 className="font-display font-semibold text-lg text-white">
              Your Project Requirements
            </h2>
          </div>

          {/* Budget */}
          <div>
            <div className="flex justify-between text-xs mb-1.5">
              <label className="font-medium text-slate-300">Budget (PKR)</label>
              <span className="font-mono font-semibold text-cyan-300">
                {formatPKR(budgetPkr)}
              </span>
            </div>
            <input
              type="range"
              min={2000}
              max={200000}
              step={1000}
              value={budgetPkr}
              onChange={(e) => setBudgetPkr(Number(e.target.value))}
              className="w-full accent-cyan-400"
            />
            <input
              type="number"
              min={500}
              max={1000000}
              value={budgetPkr}
              onChange={(e) => setBudgetPkr(e.target.value)}
              className="mt-2 w-full px-3.5 py-2 rounded-xl bg-navy-950 border border-slate-700 text-sm text-white font-mono"
            />
          </div>

          {/* Project Purpose */}
          <div>
            <label className="block text-xs font-medium text-slate-300 mb-1.5">
              Project Purpose
            </label>
            <select
              value={projectPurpose}
              onChange={(e) => setProjectPurpose(e.target.value)}
              className="w-full px-3.5 py-2.5 rounded-xl bg-navy-950 border border-slate-700 text-sm text-white focus:border-cyan-400 focus:outline-none"
            >
              {PROJECT_PURPOSES.map((p) => (
                <option key={p} value={p}>
                  {p}
                </option>
              ))}
            </select>
          </div>

          {/* Robot Type */}
          <div>
            <label className="block text-xs font-medium text-slate-300 mb-1.5">
              Robot Type
            </label>
            <select
              value={robotType}
              onChange={(e) => setRobotType(e.target.value)}
              className="w-full px-3.5 py-2.5 rounded-xl bg-navy-950 border border-slate-700 text-sm text-white focus:border-cyan-400 focus:outline-none"
            >
              {ROBOT_TYPES.map((rt) => (
                <option key={rt} value={rt}>
                  {rt}
                </option>
              ))}
            </select>
          </div>

          {/* Experience Level */}
          <div>
            <label className="block text-xs font-medium text-slate-300 mb-1.5">
              Experience Level
            </label>
            <div className="grid grid-cols-3 gap-2">
              {['Beginner', 'Intermediate', 'Advanced'].map((lvl) => (
                <button
                  key={lvl}
                  type="button"
                  onClick={() => setExperienceLevel(lvl)}
                  className={`py-2 rounded-xl text-xs font-semibold border transition ${
                    experienceLevel === lvl
                      ? 'bg-cyan-500/20 border-cyan-400 text-cyan-200'
                      : 'bg-navy-950 border-slate-800 text-slate-400 hover:border-slate-600'
                  }`}
                >
                  {lvl}
                </button>
              ))}
            </div>
          </div>

          {/* Required Features */}
          <div>
            <label className="block text-xs font-medium text-slate-300 mb-2">
              Required Features &amp; Hardware
            </label>
            <div className="flex flex-wrap gap-1.5 mb-2.5">
              {REQUIRED_FEATURES.map((feat) => {
                const active = selectedFeatures.includes(feat);
                return (
                  <button
                    key={feat}
                    type="button"
                    onClick={() => toggleFeature(feat)}
                    className={`px-2.5 py-1 rounded-lg text-xs border transition ${
                      active
                        ? 'bg-cyan-500/20 border-cyan-400 text-cyan-200'
                        : 'bg-navy-950 border-slate-800 text-slate-400 hover:border-slate-600'
                    }`}
                  >
                    {feat}
                  </button>
                );
              })}
            </div>
            <input
              type="text"
              value={customFeature}
              onChange={(e) => setCustomFeature(e.target.value)}
              placeholder="Optional custom feature (e.g., ROS2 SLAM, LiPo, Gripper)..."
              className="w-full px-3.5 py-2 rounded-xl bg-navy-950 border border-slate-700 text-xs text-white"
            />
          </div>

          {error && (
            <div className="p-3 rounded-xl bg-rose-500/15 border border-rose-400/35 text-rose-200 text-xs">
              {error}
            </div>
          )}

          <button
            type="submit"
            disabled={loading}
            className="w-full py-3.5 rounded-xl bg-cyan-400 hover:bg-cyan-300 text-navy-950 font-bold text-sm flex items-center justify-center gap-2 transition disabled:opacity-50"
          >
            <Sparkles className="w-4 h-4" />
            {loading ? 'Running scikit-learn Scoring...' : 'Find Top 3 Robots'}
          </button>
        </form>

        {/* Results & Visualization */}
        <div className="lg:col-span-7 space-y-6">
          {loading ? (
            <LoadingSpinner label="Computing TF-IDF cosine similarity & weighted scores..." />
          ) : !result ? (
            <div className="glass-panel rounded-3xl p-10 text-center border border-cyan-500/20">
              <Brain className="w-12 h-12 text-cyan-400 mx-auto mb-4" />
              <h3 className="font-display text-xl font-bold text-white mb-2">
                Ready to Find Your Ideal Robotics Platform
              </h3>
              <p className="text-sm text-slate-400 max-w-md mx-auto">
                Set your budget, project purpose, experience level, robot type, and required
                features on the left, then click <strong className="text-cyan-300">Find Top 3 Robots</strong>{' '}
                to see ranked matches, Recharts score charts, and clear explanations.
              </p>
            </div>
          ) : (
            <>
              <div className="glass-panel rounded-2xl p-4 flex flex-wrap items-center justify-between gap-3 text-xs">
                <div className="flex flex-wrap gap-2">
                  <span className="px-2.5 py-1 rounded-lg bg-navy-800 text-cyan-300 font-mono">
                    Budget: {formatPKR(result.query_summary.budget_pkr)}
                  </span>
                  <span className="px-2.5 py-1 rounded-lg bg-navy-800 text-slate-200">
                    Purpose: {result.query_summary.project_purpose}
                  </span>
                  <span className="px-2.5 py-1 rounded-lg bg-navy-800 text-slate-200">
                    Level: {result.query_summary.experience_level}
                  </span>
                </div>
                <span className="text-slate-400 font-mono">
                  Evaluated {result.total_candidates_evaluated} items ({result.within_budget_count}{' '}
                  within budget)
                </span>
              </div>

              {result.budget_note && (
                <div className="p-3.5 rounded-xl bg-amber-500/10 border border-amber-400/30 text-amber-200 text-xs flex items-center gap-2">
                  <AlertTriangle className="w-4 h-4 shrink-0 text-amber-400" />
                  <span>{result.budget_note}</span>
                </div>
              )}

              {/* Visual Recommendation Scores */}
              <div className="glass-panel rounded-3xl p-6">
                <div className="flex items-center justify-between mb-4">
                  <h3 className="font-display font-semibold text-white flex items-center gap-2">
                    <BarChart3 className="w-5 h-5 text-cyan-400" />
                    Recommendation Score Visualization (%)
                  </h3>
                  <span className="text-xs font-mono text-slate-400">
                    scikit-learn Weighted Model
                  </span>
                </div>
                <div className="h-64 w-full">
                  <ResponsiveContainer width="100%" height="100%">
                    <BarChart data={chartData} margin={{ top: 10, right: 15, left: -10, bottom: 5 }}>
                      <CartesianGrid strokeDasharray="3 3" stroke="#1e293b" />
                      <XAxis dataKey="name" stroke="#94a3b8" fontSize={11} />
                      <YAxis domain={[0, 100]} stroke="#94a3b8" fontSize={11} />
                      <Tooltip
                        contentStyle={{
                          backgroundColor: '#070d1f',
                          borderColor: '#22d3ee',
                          borderRadius: '12px',
                          color: '#f8fafc',
                        }}
                      />
                      <Legend wrapperStyle={{ fontSize: '12px' }} />
                      <Bar dataKey="Total Score" fill="#22d3ee" radius={[6, 6, 0, 0]} />
                      <Bar dataKey="TF-IDF Match" fill="#3b82f6" radius={[6, 6, 0, 0]} />
                      <Bar dataKey="Budget Fit" fill="#10b981" radius={[6, 6, 0, 0]} />
                      <Bar dataKey="Feature Overlap" fill="#a855f7" radius={[6, 6, 0, 0]} />
                    </BarChart>
                  </ResponsiveContainer>
                </div>
              </div>

              {/* Top 3 Ranked Results */}
              <div className="space-y-4">
                {result.recommendations.map((rec, idx) => (
                  <div
                    key={rec.product.id}
                    className="glass-card rounded-3xl p-5 border border-cyan-500/25"
                  >
                    <div className="flex flex-col sm:flex-row gap-5">
                      <div className="sm:w-44 h-36 rounded-2xl overflow-hidden bg-navy-950 shrink-0 border border-slate-800">
                        <ImageWithFallback
                          src={rec.product.image_url}
                          alt={rec.product.name}
                          className="w-full h-full object-cover"
                        />
                      </div>

                      <div className="flex-1">
                        <div className="flex flex-wrap items-center justify-between gap-2 mb-1.5">
                          <div className="flex items-center gap-2">
                            <span className="px-2.5 py-0.5 rounded-full bg-cyan-400 text-navy-950 text-xs font-bold">
                              Rank #{idx + 1}
                            </span>
                            <span className="text-xs font-mono text-cyan-300">
                              {rec.product.category_name}
                            </span>
                          </div>

                          <div className="px-3 py-1 rounded-xl bg-emerald-500/15 border border-emerald-400/35 text-emerald-300 text-sm font-mono font-bold">
                            {Math.round(rec.total_score * 100)}% Match
                          </div>
                        </div>

                        <Link
                          to={`/products/${rec.product.id}`}
                          className="font-display text-xl font-bold text-white hover:text-cyan-300 transition inline-flex items-center gap-1.5"
                        >
                          {rec.product.name}
                          <ArrowUpRight className="w-4 h-4" />
                        </Link>

                        <div className="flex flex-wrap items-center gap-3 text-xs text-slate-400 mt-1 mb-3">
                          <span className="text-cyan-300 font-semibold text-sm">
                            {formatPKR(rec.product.discounted_price_pkr || rec.product.price_pkr)}
                          </span>
                          <span>&bull; Difficulty: {rec.product.difficulty_level}</span>
                          <span>&bull; MCU: {rec.product.microcontroller}</span>
                        </div>

                        <div className="rounded-2xl bg-navy-950/80 border border-slate-800 p-3.5 space-y-1.5">
                          <span className="text-[11px] font-mono uppercase tracking-wider text-cyan-400 block">
                            Why This Product Is Suitable:
                          </span>
                          {rec.explanations.map((line, i) => (
                            <div key={i} className="flex items-start gap-2 text-xs text-slate-300">
                              <CheckCircle2 className="w-3.5 h-3.5 text-cyan-400 shrink-0 mt-0.5" />
                              <span>{line}</span>
                            </div>
                          ))}
                        </div>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </>
          )}

          {/* Transparent Algorithm Documentation */}
          <div className="glass-panel rounded-3xl p-6 border border-cyan-500/20 space-y-4">
            <div className="flex items-center gap-2">
              <Info className="w-5 h-5 text-cyan-400" />
              <h2 className="font-display text-lg font-bold text-white">
                How AI Robot Finder Calculates Scores
              </h2>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-xs text-slate-300 leading-relaxed">
              <div className="p-4 rounded-2xl bg-navy-950/75 border border-slate-800">
                <strong className="text-cyan-300 block mb-1">1. scikit-learn Pipeline</strong>
                Uses <code>TfidfVectorizer</code> (unigrams + bigrams) + <code>cosine_similarity</code>{' '}
                paired with <code>MinMaxScaler</code> price normalization to evaluate every catalog
                item dynamically.
              </div>
              <div className="p-4 rounded-2xl bg-navy-950/75 border border-slate-800">
                <strong className="text-cyan-300 block mb-1">2. Weighted Scoring Formula</strong>
                <code>0.32(TF-IDF) + 0.25(Budget) + 0.18(RobotType) + 0.15(Features) + 0.10(Experience)</code>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
