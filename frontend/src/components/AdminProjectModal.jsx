import { useEffect, useState } from 'react';
import { Upload, X, Image as ImageIcon } from 'lucide-react';
import { api, resolveAssetUrl } from '../api/client';

const toLines = (arr) => (Array.isArray(arr) ? arr.join('\n') : '');
const fromLines = (text) =>
  String(text || '')
    .split('\n')
    .map((s) => s.trim())
    .filter(Boolean);

const componentsToLines = (reqComps, compUsed) => {
  if (Array.isArray(reqComps) && reqComps.length > 0) {
    return reqComps
      .map((c) => `${c.name || ''} | ${c.quantity || '1x'} | ${c.notes || ''}`.trim())
      .join('\n');
  }
  return Array.isArray(compUsed) ? compUsed.map((c) => `${c} | 1x | Hardware`).join('\n') : '';
};

const linesToComponents = (text) =>
  fromLines(text).map((line) => {
    const [name = '', quantity = '1x', notes = ''] = line.split('|').map((p) => p.trim());
    return { name, quantity: quantity || '1x', notes };
  });

const stepsToLines = (steps) =>
  Array.isArray(steps)
    ? steps.map((s) => `${s.title || 'Step'} | ${s.description || ''}`).join('\n')
    : '';

const linesToSteps = (text) =>
  fromLines(text).map((line, idx) => {
    const parts = line.split('|').map((p) => p.trim());
    return {
      step: idx + 1,
      title: parts[0] || `Step ${idx + 1}`,
      description: parts[1] || parts[0] || '',
    };
  });

const connectionsToLines = (conns) =>
  Array.isArray(conns)
    ? conns
        .map((c) => `${c.source || ''} | ${c.target || ''} | ${c.pin || ''} | ${c.purpose || ''}`)
        .join('\n')
    : '';

const linesToConnections = (text) =>
  fromLines(text).map((line) => {
    const [source = '', target = '', pin = '', purpose = ''] = line
      .split('|')
      .map((p) => p.trim());
    return { source, target, pin, purpose };
  });

export default function AdminProjectModal({
  open,
  project,
  projectCategories,
  onClose,
  onSaved,
}) {
  const [form, setForm] = useState(null);
  const [uploading, setUploading] = useState(false);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    if (!open) return;
    setError('');
    if (project) {
      setForm({
        title: project.title || '',
        short_description: project.short_description || '',
        description: project.description || '',
        categories: Array.isArray(project.categories) && project.categories.length
          ? project.categories
          : ['Arduino Projects'],
        difficulty_level: project.difficulty_level || 'Intermediate',
        estimated_budget_pkr: project.estimated_budget_pkr || 15000,
        popularity_score: project.popularity_score ?? 85,
        status: project.status || 'Approved',
        ai_technology: project.ai_technology || '',
        team_name: project.team_name || 'RoboMart Lab Team',
        university: project.university || 'AI & Robotics Dept (Demo)',
        members_text: (project.members || []).join(', '),
        image_url: project.image_url || '/assets/images/project-custom.svg',
        objectives_text: toLines(project.objectives),
        components_text: componentsToLines(project.required_components, project.components_used),
        working_principle: project.working_principle || '',
        steps_text: stepsToLines(project.construction_steps),
        circuit_explanation: project.circuit_explanation || '',
        connections_text: connectionsToLines(project.circuit_connections),
        code_language: project.code_language || 'Arduino C++',
        source_code: project.source_code || '',
        applications_text: toLines(project.applications),
        advantages_text: toLines(project.advantages),
        limitations_text: toLines(project.limitations),
      });
    } else {
      setForm({
        title: '',
        short_description: '',
        description: '',
        categories: projectCategories[0]?.name ? [projectCategories[0].name] : ['Arduino Projects'],
        difficulty_level: 'Intermediate',
        estimated_budget_pkr: 15000,
        popularity_score: 85,
        status: 'Approved',
        ai_technology: 'Embedded Sensor Fusion & Control',
        team_name: 'RoboMart Lab Team',
        university: 'AI & Robotics Dept (Demo)',
        members_text: '',
        image_url: '/assets/images/project-custom.svg',
        objectives_text: '',
        components_text: 'Arduino Uno R3 | 1x | Main MCU\nHC-SR04 Ultrasonic | 1x | Distance sensing',
        working_principle: '',
        steps_text: 'Assemble Frame | Mount chassis, motors, and controller.\nWire & Upload | Connect sensors and flash firmware.',
        circuit_explanation: '',
        connections_text: 'Ultrasonic Sensor | Arduino D10/D11 | Digital | Measure distance',
        code_language: 'Arduino C++',
        source_code: '',
        applications_text: '',
        advantages_text: '',
        limitations_text: '',
      });
    }
  }, [open, project, projectCategories]);

  if (!open || !form) return null;

  const toggleCategory = (name) => {
    setForm((prev) => {
      const exists = prev.categories.includes(name);
      const next = exists
        ? prev.categories.filter((c) => c !== name)
        : [...prev.categories, name];
      return { ...prev, categories: next.length ? next : [name] };
    });
  };

  const handleImageUpload = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setError('');
    setUploading(true);
    try {
      const dataUrl = await new Promise((resolve, reject) => {
        const reader = new FileReader();
        reader.onload = () => resolve(reader.result);
        reader.onerror = () => reject(new Error('Could not read selected image file.'));
        reader.readAsDataURL(file);
      });
      const res = await api.adminUploadProjectImage(file.name, dataUrl);
      setForm((prev) => ({ ...prev, image_url: res.image_url }));
    } catch (err) {
      setError(err.message || 'Image upload failed');
    } finally {
      setUploading(false);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setSaving(true);
    try {
      const reqComps = linesToComponents(form.components_text);
      if (reqComps.length === 0) {
        throw new Error('Please provide at least one component.');
      }
      const payload = {
        title: form.title,
        short_description: form.short_description,
        description: form.description,
        categories: form.categories,
        difficulty_level: form.difficulty_level,
        estimated_budget_pkr: Number(form.estimated_budget_pkr || 15000),
        popularity_score: Number(form.popularity_score || 85),
        status: form.status,
        ai_technology: form.ai_technology,
        team_name: form.team_name,
        university: form.university,
        members: form.members_text.split(',').map((s) => s.trim()).filter(Boolean),
        image_url: form.image_url,
        gallery_images: [form.image_url],
        objectives: fromLines(form.objectives_text),
        required_components: reqComps,
        components_used: reqComps.map((c) => `${c.quantity} ${c.name}`.trim()),
        working_principle: form.working_principle,
        construction_steps: linesToSteps(form.steps_text),
        circuit_explanation: form.circuit_explanation,
        circuit_connections: linesToConnections(form.connections_text),
        code_language: form.code_language,
        source_code: form.source_code,
        applications: fromLines(form.applications_text),
        advantages: fromLines(form.advantages_text),
        limitations: fromLines(form.limitations_text),
      };

      if (project) {
        await api.adminUpdateProject(project.id, payload);
      } else {
        await api.adminCreateProject(payload);
      }
      onSaved();
      onClose();
    } catch (err) {
      setError(err.message || 'Could not save robotics project');
    } finally {
      setSaving(false);
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 bg-black/80 backdrop-blur-sm flex items-center justify-center p-4"
      onClick={onClose}
    >
      <form
        onSubmit={handleSubmit}
        onClick={(e) => e.stopPropagation()}
        className="glass-panel rounded-3xl max-w-4xl w-full max-h-[92vh] overflow-y-auto p-6 space-y-4 border border-cyan-400/35"
      >
        <div className="flex items-center justify-between border-b border-slate-800 pb-3">
          <h3 className="font-display text-xl font-bold text-white">
            {project ? `Edit Project: ${project.title}` : 'Add New Robotics Project'}
          </h3>
          <button type="button" onClick={onClose} className="p-1.5 rounded-lg text-slate-400 hover:text-white">
            <X className="w-5 h-5" />
          </button>
        </div>

        {error && (
          <div className="p-3 rounded-xl bg-rose-500/15 border border-rose-400/40 text-rose-200 text-xs">
            {error}
          </div>
        )}

        {/* Basic Info */}
        <div className="grid grid-cols-1 sm:grid-cols-4 gap-3">
          <div className="sm:col-span-2">
            <label className="block text-[11px] font-mono text-slate-400 mb-1">Title *</label>
            <input
              type="text"
              required
              value={form.title}
              onChange={(e) => setForm({ ...form, title: e.target.value })}
              className="w-full px-3.5 py-2 rounded-xl bg-navy-950 border border-slate-700 text-sm text-white"
            />
          </div>
          <div>
            <label className="block text-[11px] font-mono text-slate-400 mb-1">Difficulty *</label>
            <select
              value={form.difficulty_level}
              onChange={(e) => setForm({ ...form, difficulty_level: e.target.value })}
              className="w-full px-3.5 py-2 rounded-xl bg-navy-950 border border-slate-700 text-sm text-white"
            >
              <option value="Beginner">Beginner</option>
              <option value="Intermediate">Intermediate</option>
              <option value="Advanced">Advanced</option>
            </select>
          </div>
          <div>
            <label className="block text-[11px] font-mono text-slate-400 mb-1">Budget (PKR) *</label>
            <input
              type="number"
              min={500}
              required
              value={form.estimated_budget_pkr}
              onChange={(e) => setForm({ ...form, estimated_budget_pkr: e.target.value })}
              className="w-full px-3.5 py-2 rounded-xl bg-navy-950 border border-slate-700 text-sm text-white"
            />
          </div>
        </div>

        {/* Categories */}
        <div>
          <label className="block text-[11px] font-mono text-slate-400 mb-1.5">Categories</label>
          <div className="flex flex-wrap gap-2">
            {projectCategories.map((c) => {
              const active = form.categories.includes(c.name);
              return (
                <button
                  key={c.id}
                  type="button"
                  onClick={() => toggleCategory(c.name)}
                  className={`px-3 py-1 rounded-full text-xs border transition ${
                    active
                      ? 'bg-cyan-500/20 border-cyan-400 text-cyan-200'
                      : 'bg-navy-950 border-slate-700 text-slate-400'
                  }`}
                >
                  {c.name}
                </button>
              );
            })}
          </div>
        </div>

        {/* Image Upload & Preview */}
        <div className="grid grid-cols-1 sm:grid-cols-12 gap-3 items-center p-3.5 rounded-2xl bg-navy-950/70 border border-slate-800">
          <div className="sm:col-span-3 h-24 rounded-xl overflow-hidden bg-navy-900 border border-slate-700 flex items-center justify-center">
            {form.image_url ? (
              <img src={resolveAssetUrl(form.image_url)} alt="Preview" className="w-full h-full object-cover" />
            ) : (
              <ImageIcon className="w-6 h-6 text-slate-500" />
            )}
          </div>
          <div className="sm:col-span-9 space-y-2">
            <div className="flex flex-wrap items-center gap-2">
              <label className="px-3.5 py-2 rounded-xl bg-cyan-500/20 hover:bg-cyan-500/30 border border-cyan-400/40 text-cyan-200 text-xs font-semibold cursor-pointer inline-flex items-center gap-1.5">
                <Upload className="w-3.5 h-3.5" />
                {uploading ? 'Uploading...' : 'Upload Project Image'}
                <input
                  type="file"
                  accept="image/png,image/jpeg,image/webp,image/svg+xml"
                  onChange={handleImageUpload}
                  className="hidden"
                />
              </label>
              <span className="text-[11px] text-slate-400">PNG, JPG, WEBP, SVG (max 5MB)</span>
            </div>
            <input
              type="text"
              placeholder="Or enter Image URL (/assets/images/...)"
              value={form.image_url}
              onChange={(e) => setForm({ ...form, image_url: e.target.value })}
              className="w-full px-3 py-1.5 rounded-lg bg-navy-900 border border-slate-700 text-xs text-slate-200 font-mono"
            />
          </div>
        </div>

        {/* Descriptions & Working Principle */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          <div>
            <label className="block text-[11px] font-mono text-slate-400 mb-1">Short Description</label>
            <input
              type="text"
              value={form.short_description}
              onChange={(e) => setForm({ ...form, short_description: e.target.value })}
              className="w-full px-3.5 py-2 rounded-xl bg-navy-950 border border-slate-700 text-sm text-white"
            />
          </div>
          <div>
            <label className="block text-[11px] font-mono text-slate-400 mb-1">AI / Control Technology</label>
            <input
              type="text"
              value={form.ai_technology}
              onChange={(e) => setForm({ ...form, ai_technology: e.target.value })}
              className="w-full px-3.5 py-2 rounded-xl bg-navy-950 border border-slate-700 text-sm text-white"
            />
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          <div>
            <label className="block text-[11px] font-mono text-slate-400 mb-1">Full Description *</label>
            <textarea
              rows={3}
              required
              value={form.description}
              onChange={(e) => setForm({ ...form, description: e.target.value })}
              className="w-full px-3.5 py-2 rounded-xl bg-navy-950 border border-slate-700 text-sm text-white"
            />
          </div>
          <div>
            <label className="block text-[11px] font-mono text-slate-400 mb-1">Working Principle *</label>
            <textarea
              rows={3}
              required
              value={form.working_principle}
              onChange={(e) => setForm({ ...form, working_principle: e.target.value })}
              className="w-full px-3.5 py-2 rounded-xl bg-navy-950 border border-slate-700 text-sm text-white"
            />
          </div>
        </div>

        {/* Objectives & Components */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          <div>
            <label className="block text-[11px] font-mono text-slate-400 mb-1">
              Objectives (one per line)
            </label>
            <textarea
              rows={3}
              value={form.objectives_text}
              onChange={(e) => setForm({ ...form, objectives_text: e.target.value })}
              className="w-full px-3.5 py-2 rounded-xl bg-navy-950 border border-slate-700 text-xs text-white"
            />
          </div>
          <div>
            <label className="block text-[11px] font-mono text-slate-400 mb-1">
              Components (Name | Qty | Notes, one per line) *
            </label>
            <textarea
              rows={3}
              required
              value={form.components_text}
              onChange={(e) => setForm({ ...form, components_text: e.target.value })}
              className="w-full px-3.5 py-2 rounded-xl bg-navy-950 border border-slate-700 text-xs text-white font-mono"
            />
          </div>
        </div>

        {/* Steps & Circuit */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          <div>
            <label className="block text-[11px] font-mono text-slate-400 mb-1">
              Construction Steps (Title | Detail, one per line)
            </label>
            <textarea
              rows={3}
              value={form.steps_text}
              onChange={(e) => setForm({ ...form, steps_text: e.target.value })}
              className="w-full px-3.5 py-2 rounded-xl bg-navy-950 border border-slate-700 text-xs text-white"
            />
          </div>
          <div>
            <label className="block text-[11px] font-mono text-slate-400 mb-1">
              Circuit Connections (Source | Target | Pin | Purpose)
            </label>
            <textarea
              rows={3}
              value={form.connections_text}
              onChange={(e) => setForm({ ...form, connections_text: e.target.value })}
              className="w-full px-3.5 py-2 rounded-xl bg-navy-950 border border-slate-700 text-xs text-white font-mono"
            />
          </div>
        </div>

        <div>
          <label className="block text-[11px] font-mono text-slate-400 mb-1">Circuit Explanation</label>
          <textarea
            rows={2}
            value={form.circuit_explanation}
            onChange={(e) => setForm({ ...form, circuit_explanation: e.target.value })}
            className="w-full px-3.5 py-2 rounded-xl bg-navy-950 border border-slate-700 text-xs text-white"
          />
        </div>

        {/* Code */}
        <div className="grid grid-cols-1 sm:grid-cols-4 gap-3">
          <div>
            <label className="block text-[11px] font-mono text-slate-400 mb-1">Code Language</label>
            <select
              value={form.code_language}
              onChange={(e) => setForm({ ...form, code_language: e.target.value })}
              className="w-full px-3.5 py-2 rounded-xl bg-navy-950 border border-slate-700 text-xs text-white"
            >
              <option value="Arduino C++">Arduino C++</option>
              <option value="Python">Python</option>
              <option value="Python + OpenCV">Python + OpenCV</option>
              <option value="C/C++">C/C++</option>
            </select>
          </div>
          <div>
            <label className="block text-[11px] font-mono text-slate-400 mb-1">Popularity (0-100)</label>
            <input
              type="number"
              min={0}
              max={100}
              value={form.popularity_score}
              onChange={(e) => setForm({ ...form, popularity_score: e.target.value })}
              className="w-full px-3.5 py-2 rounded-xl bg-navy-950 border border-slate-700 text-xs text-white"
            />
          </div>
          <div>
            <label className="block text-[11px] font-mono text-slate-400 mb-1">Status</label>
            <select
              value={form.status}
              onChange={(e) => setForm({ ...form, status: e.target.value })}
              className="w-full px-3.5 py-2 rounded-xl bg-navy-950 border border-slate-700 text-xs text-white"
            >
              <option value="Approved">Approved</option>
              <option value="Pending">Pending</option>
              <option value="Rejected">Rejected</option>
            </select>
          </div>
          <div>
            <label className="block text-[11px] font-mono text-slate-400 mb-1">Team Name</label>
            <input
              type="text"
              required
              value={form.team_name}
              onChange={(e) => setForm({ ...form, team_name: e.target.value })}
              className="w-full px-3.5 py-2 rounded-xl bg-navy-950 border border-slate-700 text-xs text-white"
            />
          </div>
        </div>

        <div>
          <label className="block text-[11px] font-mono text-slate-400 mb-1">Source Code</label>
          <textarea
            rows={4}
            value={form.source_code}
            onChange={(e) => setForm({ ...form, source_code: e.target.value })}
            placeholder="// Paste Arduino C++ or Python code..."
            className="w-full px-3.5 py-2 rounded-xl bg-[#030611] border border-slate-700 text-xs text-cyan-100 font-mono"
          />
        </div>

        {/* Applications, Advantages, Limitations */}
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
          <div>
            <label className="block text-[11px] font-mono text-slate-400 mb-1">Applications (1/line)</label>
            <textarea
              rows={2}
              value={form.applications_text}
              onChange={(e) => setForm({ ...form, applications_text: e.target.value })}
              className="w-full px-3 py-2 rounded-xl bg-navy-950 border border-slate-700 text-xs text-white"
            />
          </div>
          <div>
            <label className="block text-[11px] font-mono text-slate-400 mb-1">Advantages (1/line)</label>
            <textarea
              rows={2}
              value={form.advantages_text}
              onChange={(e) => setForm({ ...form, advantages_text: e.target.value })}
              className="w-full px-3 py-2 rounded-xl bg-navy-950 border border-slate-700 text-xs text-white"
            />
          </div>
          <div>
            <label className="block text-[11px] font-mono text-slate-400 mb-1">Limitations (1/line)</label>
            <textarea
              rows={2}
              value={form.limitations_text}
              onChange={(e) => setForm({ ...form, limitations_text: e.target.value })}
              className="w-full px-3 py-2 rounded-xl bg-navy-950 border border-slate-700 text-xs text-white"
            />
          </div>
        </div>

        <div className="flex justify-end gap-2 pt-2 border-t border-slate-800">
          <button
            type="button"
            onClick={onClose}
            className="px-4 py-2 rounded-xl bg-navy-800 text-slate-300 text-sm"
          >
            Cancel
          </button>
          <button
            type="submit"
            disabled={saving}
            className="px-5 py-2 rounded-xl bg-cyan-400 hover:bg-cyan-300 text-navy-950 text-sm font-bold disabled:opacity-50"
          >
            {saving ? 'Saving...' : project ? 'Save Project Changes' : 'Create Robotics Project'}
          </button>
        </div>
      </form>
    </div>
  );
}
