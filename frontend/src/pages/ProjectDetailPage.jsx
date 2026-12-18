import { useEffect, useState } from 'react';
import { useParams, Link } from 'react-router-dom';
import {
  ArrowLeft,
  Cpu,
  Users,
  Sparkles,
  Lightbulb,
  Play,
  Pause,
  RotateCcw,
  Video,
  PlusCircle,
  Heart,
  GitCompare,
  Target,
  Wrench,
  Cable,
  Code2,
  Copy,
  Check,
  Briefcase,
  ThumbsUp,
  AlertTriangle,
  Wallet,
  Flame,
} from 'lucide-react';
import { api } from '../api/client';
import { useWishlist } from '../context/WishlistContext';
import { useCompare } from '../context/CompareContext';
import { formatPKR } from '../utils/format';
import ImageWithFallback from '../components/ImageWithFallback';
import ProjectCard from '../components/ProjectCard';
import LoadingSpinner from '../components/LoadingSpinner';
import EmptyState from '../components/EmptyState';

function CircuitBlockDiagram({ project }) {
  const connections = Array.isArray(project.circuit_connections)
    ? project.circuit_connections
    : [];
  const categories = project.categories || [];
  const controllerLabel = categories.some((c) => c.toLowerCase().includes('esp32'))
    ? 'ESP32 Controller'
    : categories.some((c) => c.toLowerCase().includes('computer vision'))
    ? 'Raspberry Pi / Vision'
    : 'Arduino MCU';

  if (connections.length === 0) return null;

  return (
    <div className="rounded-2xl bg-navy-950/90 border border-cyan-500/20 p-4 overflow-x-auto">
      <div className="text-[11px] font-mono uppercase tracking-wider text-cyan-400 mb-3">
        System Interconnect Schematic ({controllerLabel})
      </div>
      <div className="min-w-[540px] grid grid-cols-12 gap-4 items-center">
        {/* Left: Input / Sensor / Supply Nodes */}
        <div className="col-span-4 space-y-2.5">
          {connections.map((conn, idx) => (
            <div
              key={idx}
              className="px-3 py-2 rounded-xl bg-navy-900 border border-slate-700/80 text-xs"
            >
              <div className="font-semibold text-white truncate">{conn.source}</div>
              <div className="text-[10px] font-mono text-cyan-300 truncate">{conn.pin}</div>
            </div>
          ))}
        </div>

        {/* Center: Signal Bus + Controller Core */}
        <div className="col-span-4 flex flex-col items-center justify-center">
          <div className="w-full rounded-2xl bg-gradient-to-br from-navy-800 to-navy-950 border-2 border-cyan-400/50 p-4 text-center shadow-glow-cyan">
            <Cpu className="w-7 h-7 text-cyan-400 mx-auto mb-1.5" />
            <div className="font-display font-bold text-sm text-white">{controllerLabel}</div>
            <div className="text-[10px] font-mono text-cyan-300 mt-0.5">
              {project.code_language || 'Embedded Logic'}
            </div>
            <div className="mt-2 pt-2 border-t border-slate-700/80 text-[10px] text-slate-400">
              {connections.length} Active Signal Buses
            </div>
          </div>
        </div>

        {/* Right: Target Modules / Actuators */}
        <div className="col-span-4 space-y-2.5">
          {connections.map((conn, idx) => (
            <div
              key={idx}
              className="px-3 py-2 rounded-xl bg-navy-900 border border-electric-500/35 text-xs"
            >
              <div className="font-semibold text-cyan-200 truncate">{conn.target}</div>
              <div className="text-[10px] text-slate-400 truncate">{conn.purpose}</div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

export default function ProjectDetailPage() {
  const { id } = useParams();
  const { toggleFavoriteProject, isFavoriteProject } = useWishlist();
  const { toggleCompareProject, isProjectInCompare } = useCompare();

  const [project, setProject] = useState(null);
  const [related, setRelated] = useState([]);
  const [activeImage, setActiveImage] = useState('');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [copied, setCopied] = useState(false);

  // Interactive Demo Walkthrough state
  const [playing, setPlaying] = useState(false);
  const [simStep, setSimStep] = useState(0);

  useEffect(() => {
    let active = true;
    setLoading(true);
    setError('');
    setPlaying(false);
    setSimStep(0);

    Promise.all([
      api.getProject(id),
      api.getRelatedProjects(id, 3).catch(() => []),
    ])
      .then(([data, relData]) => {
        if (!active) return;
        setProject(data);
        setActiveImage(data.image_url);
        setRelated(relData || []);
      })
      .catch((err) => {
        if (active) setError(err.message || 'Project not found');
      })
      .finally(() => {
        if (active) setLoading(false);
      });

    return () => {
      active = false;
    };
  }, [id]);

  useEffect(() => {
    if (!playing) return;
    const timer = setInterval(() => {
      setSimStep((s) => (s + 1) % 4);
    }, 1500);
    return () => clearInterval(timer);
  }, [playing]);

  const handleCopyCode = async () => {
    if (!project?.source_code) return;
    try {
      await navigator.clipboard.writeText(project.source_code);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      // Fallback ignored in restricted environments
    }
  };

  if (loading) return <LoadingSpinner label="Loading robotics project blueprint..." />;
  if (error || !project) {
    return (
      <div className="max-w-4xl mx-auto px-4 py-12">
        <EmptyState
          title="Project not found"
          description={error || 'The requested robotics project blueprint was not found.'}
          action={
            <Link
              to="/student-projects"
              className="px-4 py-2 rounded-xl bg-electric-500 text-white text-sm font-semibold"
            >
              Back to Projects Library
            </Link>
          }
        />
      </div>
    );
  }

  const gallery =
    project.gallery_images && project.gallery_images.length > 0
      ? project.gallery_images
      : [project.image_url];

  const requiredComponents =
    project.required_components && project.required_components.length > 0
      ? project.required_components
      : (project.components_used || []).map((c) => ({
          name: c,
          quantity: '1x',
          notes: 'Core hardware module',
        }));

  const objectives = project.objectives || [];
  const steps = project.construction_steps || [];
  const connections = project.circuit_connections || [];
  const applications = project.applications || [];
  const advantages = project.advantages || [];
  const limitations = project.limitations || [];
  const categories = project.categories || [];
  const favorited = isFavoriteProject(project.id);
  const compared = isProjectInCompare(project.id);

  const simStages = [
    {
      label: '1. Sensor Acquisition',
      detail: `Reading live inputs from ${(project.components_used || [])[1] || 'onboard sensors'}...`,
    },
    {
      label: '2. AI / Logic Processing',
      detail: `Executing ${project.ai_technology} decision logic...`,
    },
    {
      label: '3. Actuator Dispatch',
      detail: 'Computing PWM / servo / relay control outputs...',
    },
    {
      label: '4. Telemetry & Safety',
      detail: 'Logging state & verifying safe operation loop.',
    },
  ];

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 py-10 space-y-10">
      {/* Top Breadcrumb & Quick Actions */}
      <div className="flex flex-wrap items-center justify-between gap-4">
        <Link
          to="/student-projects"
          className="inline-flex items-center gap-2 text-sm text-slate-400 hover:text-cyan-300 transition"
        >
          <ArrowLeft className="w-4 h-4" />
          Back to Robotics Projects Library
        </Link>

        <div className="flex flex-wrap items-center gap-2.5">
          <button
            type="button"
            onClick={() => toggleFavoriteProject(project)}
            className={`px-4 py-2 rounded-xl text-xs font-semibold border inline-flex items-center gap-1.5 transition ${
              favorited
                ? 'bg-rose-500/20 border-rose-400/50 text-rose-200'
                : 'bg-navy-900 border-slate-700 text-slate-200 hover:border-rose-400/40'
            }`}
          >
            <Heart className={`w-4 h-4 ${favorited ? 'fill-current text-rose-400' : 'text-rose-400'}`} />
            {favorited ? 'Favourited' : 'Add to Favourites'}
          </button>

          <button
            type="button"
            onClick={() => toggleCompareProject(project)}
            className={`px-4 py-2 rounded-xl text-xs font-semibold border inline-flex items-center gap-1.5 transition ${
              compared
                ? 'bg-cyan-500/25 border-cyan-400 text-cyan-200'
                : 'bg-navy-900 border-slate-700 text-slate-200 hover:border-cyan-400/40'
            }`}
          >
            <GitCompare className="w-4 h-4 text-cyan-400" />
            {compared ? 'In Compare List' : 'Compare Project'}
          </button>

          <Link
            to="/student-projects#submit"
            className="px-4 py-2 rounded-xl bg-cyan-500/15 border border-cyan-400/35 text-cyan-200 text-xs font-semibold inline-flex items-center gap-1.5"
          >
            <PlusCircle className="w-3.5 h-3.5" />
            Suggest a Project
          </Link>
        </div>
      </div>

      {/* Hero Section: Gallery + Overview */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
        {/* Left: Project Visuals */}
        <div className="lg:col-span-6 space-y-4">
          <div className="glass-panel rounded-3xl overflow-hidden border border-cyan-500/25">
            <div className="aspect-[4/3] bg-navy-950">
              <ImageWithFallback
                src={activeImage || project.image_url}
                alt={project.title}
                className="w-full h-full object-cover"
              />
            </div>
            <div className="p-4 border-t border-slate-800 flex flex-wrap items-center justify-between gap-3 text-xs">
              <div className="flex items-center gap-2">
                <span className="px-2.5 py-1 rounded-lg bg-cyan-500/15 border border-cyan-400/30 text-cyan-300 font-mono">
                  {project.difficulty_level}
                </span>
                <span className="px-2.5 py-1 rounded-lg bg-amber-500/15 border border-amber-400/30 text-amber-300 font-mono inline-flex items-center gap-1">
                  <Flame className="w-3.5 h-3.5" />
                  Popularity {project.popularity_score || 85}%
                </span>
              </div>
              <span className="text-slate-400">
                Status: <strong className="text-emerald-300">{project.status}</strong>
              </span>
            </div>
          </div>

          {gallery.length > 1 && (
            <div className="grid grid-cols-3 gap-3">
              {gallery.map((img, i) => (
                <button
                  key={i}
                  type="button"
                  onClick={() => setActiveImage(img)}
                  className={`aspect-[4/3] rounded-2xl overflow-hidden border-2 bg-navy-950 transition ${
                    (activeImage || project.image_url) === img
                      ? 'border-cyan-400 shadow-glow-cyan'
                      : 'border-slate-800 opacity-75 hover:opacity-100'
                  }`}
                >
                  <ImageWithFallback
                    src={img}
                    alt={`${project.title} view ${i + 1}`}
                    className="w-full h-full object-cover"
                  />
                </button>
              ))}
            </div>
          )}
        </div>

        {/* Right: Title, Short Description, Budget, AI Tech, Working Principle, Team */}
        <div className="lg:col-span-6 space-y-5">
          <div>
            {categories.length > 0 && (
              <div className="flex flex-wrap gap-2 mb-2.5">
                {categories.map((cat) => (
                  <Link
                    key={cat}
                    to="/student-projects"
                    className="px-2.5 py-0.5 rounded-full text-[11px] font-mono bg-electric-500/15 border border-electric-400/30 text-electric-400"
                  >
                    {cat}
                  </Link>
                ))}
              </div>
            )}

            <h1 className="font-display text-3xl sm:text-4xl font-bold text-white mb-2">
              {project.title}
            </h1>

            {project.short_description && (
              <p className="text-cyan-200/90 text-sm font-medium mb-3">
                {project.short_description}
              </p>
            )}
            <p className="text-slate-300 text-sm leading-relaxed">{project.description}</p>
          </div>

          {/* Budget & AI Technology Metrics */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="glass-panel rounded-2xl p-4 border border-cyan-400/30">
              <div className="text-[11px] font-mono uppercase tracking-wider text-cyan-400 flex items-center gap-1.5 mb-1">
                <Wallet className="w-3.5 h-3.5" />
                Estimated Build Budget
              </div>
              <div className="font-display text-2xl font-bold text-white">
                {formatPKR(project.estimated_budget_pkr || 15000)}
              </div>
              <div className="text-[11px] text-slate-400 mt-0.5">
                Approximate Pakistan local BOM cost
              </div>
            </div>

            <div className="glass-panel rounded-2xl p-4 border border-cyan-400/30">
              <div className="text-[11px] font-mono uppercase tracking-wider text-cyan-400 flex items-center gap-1.5 mb-1">
                <Sparkles className="w-3.5 h-3.5" />
                AI &amp; Control Core
              </div>
              <div className="text-sm font-semibold text-white leading-snug">
                {project.ai_technology}
              </div>
            </div>
          </div>

          {/* Working Principle */}
          <div className="glass-panel rounded-2xl p-5">
            <h2 className="text-xs font-mono uppercase tracking-wider text-cyan-400 flex items-center gap-1.5 mb-2">
              <Lightbulb className="w-4 h-4" />
              Working Principle
            </h2>
            <p className="text-sm text-slate-300 leading-relaxed">{project.working_principle}</p>
          </div>

          {/* Team Info */}
          <div className="glass-panel rounded-2xl p-5 flex flex-wrap items-center justify-between gap-3 text-sm">
            <div className="flex items-center gap-2.5">
              <Users className="w-5 h-5 text-cyan-400" />
              <div>
                <div className="font-semibold text-white">{project.team_name}</div>
                <div className="text-xs text-slate-400">{project.university}</div>
              </div>
            </div>
            {project.members && project.members.length > 0 && (
              <div className="text-xs text-slate-300">
                Members: {project.members.join(', ')}
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Objectives + Required Components BOM */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        <section className="lg:col-span-5 glass-panel rounded-3xl p-6 space-y-4">
          <h2 className="font-display text-xl font-bold text-white flex items-center gap-2">
            <Target className="w-5 h-5 text-cyan-400" />
            Project Objectives
          </h2>
          <ul className="space-y-3">
            {objectives.map((obj, idx) => (
              <li
                key={idx}
                className="flex items-start gap-3 p-3 rounded-xl bg-navy-950/70 border border-slate-800/80 text-sm text-slate-200"
              >
                <span className="w-6 h-6 rounded-lg bg-cyan-500/20 border border-cyan-400/40 text-cyan-300 font-mono text-xs font-bold flex items-center justify-center shrink-0">
                  {idx + 1}
                </span>
                <span>{obj}</span>
              </li>
            ))}
          </ul>
        </section>

        <section className="lg:col-span-7 glass-panel rounded-3xl p-6 space-y-4">
          <div className="flex items-center justify-between gap-3">
            <h2 className="font-display text-xl font-bold text-white flex items-center gap-2">
              <Cpu className="w-5 h-5 text-cyan-400" />
              Required Components &amp; Quantities
            </h2>
            <span className="text-xs font-mono text-cyan-300 bg-cyan-500/15 border border-cyan-400/30 px-2.5 py-1 rounded-lg">
              {requiredComponents.length} Line Items
            </span>
          </div>

          <div className="overflow-x-auto rounded-2xl border border-slate-800">
            <table className="w-full text-left text-sm">
              <thead className="bg-navy-950 text-xs font-mono uppercase text-slate-400 border-b border-slate-800">
                <tr>
                  <th className="p-3.5">Component</th>
                  <th className="p-3.5">Qty</th>
                  <th className="p-3.5">Engineering Role</th>
                </tr>
              </thead>
              <tbody>
                {requiredComponents.map((comp, idx) => (
                  <tr key={idx} className="border-t border-slate-800/70 bg-navy-950/40">
                    <td className="p-3.5 font-medium text-white">{comp.name}</td>
                    <td className="p-3.5 font-mono text-cyan-300 whitespace-nowrap">
                      {comp.quantity || '1x'}
                    </td>
                    <td className="p-3.5 text-xs text-slate-400">{comp.notes || 'System module'}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>
      </div>

      {/* Step-by-Step Construction Guide */}
      {steps.length > 0 && (
        <section className="glass-panel rounded-3xl p-6 sm:p-8 space-y-5">
          <div>
            <span className="text-xs font-mono uppercase tracking-widest text-cyan-400">
              Hardware Assembly Protocol
            </span>
            <h2 className="font-display text-2xl font-bold text-white flex items-center gap-2 mt-1">
              <Wrench className="w-5 h-5 text-cyan-400" />
              Step-by-Step Construction Guide
            </h2>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {steps.map((st, idx) => (
              <div
                key={idx}
                className="rounded-2xl bg-navy-950/80 border border-slate-800 hover:border-cyan-500/40 p-5 transition flex flex-col"
              >
                <div className="flex items-center gap-2.5 mb-2.5">
                  <span className="px-2.5 py-1 rounded-lg bg-electric-500/20 border border-electric-400/40 text-cyan-300 font-mono text-xs font-bold">
                    STEP {st.step || idx + 1}
                  </span>
                  <h3 className="font-display font-semibold text-white text-sm">{st.title}</h3>
                </div>
                <p className="text-xs text-slate-300 leading-relaxed">{st.description}</p>
              </div>
            ))}
          </div>
        </section>
      )}

      {/* Circuit Diagram & Wiring Explanation */}
      <section className="glass-panel rounded-3xl p-6 sm:p-8 space-y-5 border border-cyan-500/20">
        <div>
          <span className="text-xs font-mono uppercase tracking-widest text-cyan-400">
            Electrical Schematic &amp; Pinout
          </span>
          <h2 className="font-display text-2xl font-bold text-white flex items-center gap-2 mt-1">
            <Cable className="w-5 h-5 text-cyan-400" />
            Circuit Diagram &amp; Wiring Explanation
          </h2>
        </div>

        {project.circuit_explanation && (
          <p className="text-sm text-slate-300 leading-relaxed bg-navy-950/60 border border-slate-800 rounded-2xl p-4">
            {project.circuit_explanation}
          </p>
        )}

        <CircuitBlockDiagram project={project} />

        {connections.length > 0 && (
          <div className="overflow-x-auto rounded-2xl border border-slate-800">
            <table className="w-full text-left text-xs sm:text-sm">
              <thead className="bg-navy-950 text-xs font-mono uppercase text-slate-400 border-b border-slate-800">
                <tr>
                  <th className="p-3.5">Source Module / Pin</th>
                  <th className="p-3.5">Target Pin</th>
                  <th className="p-3.5">Signal / Bus</th>
                  <th className="p-3.5">Purpose</th>
                </tr>
              </thead>
              <tbody>
                {connections.map((conn, idx) => (
                  <tr key={idx} className="border-t border-slate-800/70 bg-navy-950/40">
                    <td className="p-3.5 font-medium text-white">{conn.source}</td>
                    <td className="p-3.5 font-mono text-cyan-300">{conn.target}</td>
                    <td className="p-3.5 font-mono text-electric-400">{conn.pin}</td>
                    <td className="p-3.5 text-slate-300">{conn.purpose}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>

      {/* Source Code Section */}
      {project.source_code && (
        <section className="glass-panel rounded-3xl p-6 sm:p-8 space-y-4 border border-cyan-500/25">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <span className="text-xs font-mono uppercase tracking-widest text-cyan-400">
                Firmware &amp; Control Script
              </span>
              <h2 className="font-display text-2xl font-bold text-white flex items-center gap-2 mt-1">
                <Code2 className="w-5 h-5 text-cyan-400" />
                Source Code ({project.code_language || 'Arduino C++'})
              </h2>
            </div>

            <button
              type="button"
              onClick={handleCopyCode}
              className="px-4 py-2 rounded-xl bg-navy-900 hover:bg-navy-800 border border-cyan-500/35 text-cyan-300 text-xs font-semibold inline-flex items-center gap-1.5 transition"
            >
              {copied ? <Check className="w-4 h-4 text-emerald-400" /> : <Copy className="w-4 h-4" />}
              {copied ? 'Copied to Clipboard' : 'Copy Code'}
            </button>
          </div>

          <pre className="rounded-2xl bg-[#030611] border border-slate-800 p-5 overflow-x-auto text-xs sm:text-sm font-mono text-cyan-100 leading-relaxed">
            <code>{project.source_code}</code>
          </pre>
        </section>
      )}

      {/* Applications + Advantages & Limitations */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <section className="glass-panel rounded-3xl p-6 space-y-3">
          <h2 className="font-display text-lg font-bold text-white flex items-center gap-2">
            <Briefcase className="w-5 h-5 text-cyan-400" />
            Real-World Applications
          </h2>
          <ul className="space-y-2.5 text-sm text-slate-300">
            {applications.map((app, i) => (
              <li key={i} className="flex items-start gap-2">
                <span className="w-1.5 h-1.5 rounded-full bg-cyan-400 mt-2 shrink-0" />
                <span>{app}</span>
              </li>
            ))}
          </ul>
        </section>

        <section className="glass-panel rounded-3xl p-6 space-y-3 border border-emerald-500/20">
          <h2 className="font-display text-lg font-bold text-emerald-300 flex items-center gap-2">
            <ThumbsUp className="w-5 h-5" />
            Advantages
          </h2>
          <ul className="space-y-2.5 text-sm text-slate-300">
            {advantages.map((adv, i) => (
              <li key={i} className="flex items-start gap-2">
                <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 mt-2 shrink-0" />
                <span>{adv}</span>
              </li>
            ))}
          </ul>
        </section>

        <section className="glass-panel rounded-3xl p-6 space-y-3 border border-amber-500/20">
          <h2 className="font-display text-lg font-bold text-amber-300 flex items-center gap-2">
            <AlertTriangle className="w-5 h-5" />
            Limitations &amp; Constraints
          </h2>
          <ul className="space-y-2.5 text-sm text-slate-300">
            {limitations.map((lim, i) => (
              <li key={i} className="flex items-start gap-2">
                <span className="w-1.5 h-1.5 rounded-full bg-amber-400 mt-2 shrink-0" />
                <span>{lim}</span>
              </li>
            ))}
          </ul>
        </section>
      </div>

      {/* Interactive Demo Walkthrough */}
      <section className="glass-panel rounded-3xl p-6 sm:p-8 border border-cyan-500/25">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-6">
          <div>
            <span className="text-xs font-mono uppercase tracking-widest text-cyan-400 flex items-center gap-1.5">
              <Video className="w-4 h-4" />
              Interactive Project Control Walkthrough
            </span>
            <h2 className="font-display text-2xl font-bold text-white mt-1">
              {project.title} — Operational Loop Simulation
            </h2>
          </div>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => setPlaying((p) => !p)}
              className="px-4 py-2 rounded-xl bg-cyan-400 hover:bg-cyan-300 text-navy-950 font-bold text-xs flex items-center gap-1.5 transition"
            >
              {playing ? <Pause className="w-4 h-4" /> : <Play className="w-4 h-4" />}
              {playing ? 'Pause Demo Loop' : 'Play Demo Walkthrough'}
            </button>
            <button
              type="button"
              onClick={() => {
                setPlaying(false);
                setSimStep(0);
              }}
              className="p-2 rounded-xl bg-navy-800 border border-slate-700 text-slate-300 hover:text-white"
              title="Reset walkthrough"
            >
              <RotateCcw className="w-4 h-4" />
            </button>
          </div>
        </div>

        <div className="rounded-2xl bg-navy-950 border border-slate-800 p-6 grid grid-cols-1 md:grid-cols-12 gap-6 items-center">
          <div className="md:col-span-5 rounded-xl overflow-hidden aspect-video border border-cyan-500/20 relative">
            <ImageWithFallback
              src={project.image_url}
              alt={project.title}
              className={`w-full h-full object-cover transition duration-700 ${
                playing ? 'scale-105 brightness-110' : ''
              }`}
            />
            <div className="absolute bottom-2 left-2 px-2.5 py-1 rounded bg-navy-950/90 border border-cyan-400/40 text-[11px] font-mono text-cyan-300">
              {playing ? 'LIVE DEMO LOOP ACTIVE' : 'DEMO READY — PRESS PLAY'}
            </div>
          </div>

          <div className="md:col-span-7 grid grid-cols-1 sm:grid-cols-2 gap-3">
            {simStages.map((st, idx) => (
              <button
                key={st.label}
                type="button"
                onClick={() => setSimStep(idx)}
                className={`text-left p-4 rounded-xl border transition ${
                  simStep === idx
                    ? 'bg-cyan-500/15 border-cyan-400 text-white'
                    : 'bg-navy-900/70 border-slate-800 text-slate-400 hover:border-slate-600'
                }`}
              >
                <div className="text-xs font-mono font-bold text-cyan-300 mb-1">{st.label}</div>
                <div className="text-xs leading-relaxed">{st.detail}</div>
              </button>
            ))}
          </div>
        </div>
      </section>

      {/* Related Robotics Projects */}
      {related.length > 0 && (
        <section className="space-y-6">
          <div className="flex items-end justify-between gap-4">
            <div>
              <span className="text-xs font-mono uppercase tracking-widest text-cyan-400">
                Continue Exploring
              </span>
              <h2 className="font-display text-2xl font-bold text-white mt-1">
                Related Robotics Projects
              </h2>
            </div>
            <Link
              to="/student-projects"
              className="text-sm text-cyan-300 hover:text-cyan-200 font-medium"
            >
              Browse All Projects &rarr;
            </Link>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {related.map((relProj) => (
              <ProjectCard key={relProj.id} project={relProj} />
            ))}
          </div>
        </section>
      )}
    </div>
  );
}
