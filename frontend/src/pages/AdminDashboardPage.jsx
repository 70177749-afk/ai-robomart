import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  ShieldCheck,
  Package,
  FolderKanban,
  GraduationCap,
  Mail,
  Users,
  Plus,
  Pencil,
  Trash2,
  Check,
  X,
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
} from 'recharts';
import { api, resolveAssetUrl } from '../api/client';
import { useAuth } from '../context/AuthContext';
import { formatPKR, slugify } from '../utils/format';
import LoadingSpinner from '../components/LoadingSpinner';
import AdminProjectModal from '../components/AdminProjectModal';

const emptyProductForm = {
  name: '',
  category_id: '',
  product_type: 'robot',
  price_pkr: 15000,
  discount_percent: 0,
  stock_count: 12,
  short_description: '',
  description: '',
  availability: 'Demo In Stock',
  difficulty_level: 'Intermediate',
  microcontroller: '',
  motors: '',
  sensors: '',
  power_requirements: '',
  features_text: '',
  applications_text: '',
  tags_text: '',
  image_url: '/assets/images/robot-obstacle-1.jpg',
  is_featured: false,
  is_bestseller: false,
};

export default function AdminDashboardPage() {
  const { user: currentUser, isAdmin, loading: authLoading } = useAuth();
  const [tab, setTab] = useState('overview');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const [stats, setStats] = useState(null);
  const [products, setProducts] = useState([]);
  const [categories, setCategories] = useState([]);
  const [projects, setProjects] = useState([]);
  const [inquiries, setInquiries] = useState([]);
  const [users, setUsers] = useState([]);

  const [productModalOpen, setProductModalOpen] = useState(false);
  const [editingId, setEditingId] = useState(null);
  const [productForm, setProductForm] = useState(emptyProductForm);

  const [catForm, setCatForm] = useState({
    name: '',
    section: 'robotics',
    description: '',
  });
  const [editingCatId, setEditingCatId] = useState(null);

  const [projectModalOpen, setProjectModalOpen] = useState(false);
  const [editingProject, setEditingProject] = useState(null);

  const loadAll = async () => {
    setLoading(true);
    setError('');
    try {
      const [s, p, c, pr, inq, usr] = await Promise.all([
        api.adminStats(),
        api.getProducts({ limit: 200 }),
        api.getCategories(),
        api.adminGetProjects(),
        api.adminGetInquiries(),
        api.adminGetUsers(),
      ]);
      setStats(s);
      setProducts(p || []);
      setCategories(c || []);
      setProjects(pr || []);
      setInquiries(inq || []);
      setUsers(usr || []);
    } catch (err) {
      setError(err.message || 'Failed to load admin data');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (isAdmin) {
      loadAll();
    } else if (!authLoading) {
      setLoading(false);
    }
  }, [isAdmin, authLoading]);

  const openCreateProduct = () => {
    setEditingId(null);
    setProductForm({
      ...emptyProductForm,
      category_id: categories[0]?.id || '',
    });
    setProductModalOpen(true);
  };

  const openEditProduct = (prod) => {
    setEditingId(prod.id);
    setProductForm({
      name: prod.name,
      category_id: prod.category_id,
      product_type: prod.product_type,
      price_pkr: prod.price_pkr,
      discount_percent: prod.discount_percent || 0,
      stock_count: prod.stock_count ?? 12,
      short_description: prod.short_description,
      description: prod.description,
      availability: prod.availability,
      difficulty_level: prod.difficulty_level,
      microcontroller: prod.microcontroller || '',
      motors: prod.motors || '',
      sensors: prod.sensors || '',
      power_requirements: prod.power_requirements || '',
      features_text: (prod.features || []).join(', '),
      applications_text: (prod.applications || []).join(', '),
      tags_text: (prod.tags || []).join(', '),
      image_url: prod.image_url || '/assets/images/robot-obstacle-1.jpg',
      is_featured: Boolean(prod.is_featured),
      is_bestseller: Boolean(prod.is_bestseller),
    });
    setProductModalOpen(true);
  };

  const handleSaveProduct = async (e) => {
    e.preventDefault();
    try {
      const payload = {
        name: productForm.name,
        category_id: Number(productForm.category_id),
        product_type: productForm.product_type,
        price_pkr: Number(productForm.price_pkr),
        discount_percent: Number(productForm.discount_percent || 0),
        stock_count: Number(productForm.stock_count || 0),
        short_description: productForm.short_description,
        description: productForm.description || productForm.short_description,
        availability: productForm.availability,
        difficulty_level: productForm.difficulty_level,
        microcontroller: productForm.microcontroller,
        motors: productForm.motors,
        sensors: productForm.sensors,
        power_requirements: productForm.power_requirements,
        features: productForm.features_text
          .split(',')
          .map((s) => s.trim())
          .filter(Boolean),
        applications: productForm.applications_text
          .split(',')
          .map((s) => s.trim())
          .filter(Boolean),
        tags: productForm.tags_text
          .split(',')
          .map((s) => s.trim())
          .filter(Boolean),
        image_url: productForm.image_url,
        gallery_images: [productForm.image_url],
        is_featured: productForm.is_featured,
        is_bestseller: productForm.is_bestseller,
      };
      if (editingId) {
        await api.adminUpdateProduct(editingId, payload);
      } else {
        await api.adminCreateProduct(payload);
      }
      setProductModalOpen(false);
      await loadAll();
    } catch (err) {
      alert(err.message || 'Could not save product');
    }
  };

  const handleDeleteProduct = async (id) => {
    if (!window.confirm('Delete this demo product?')) return;
    await api.adminDeleteProduct(id);
    await loadAll();
  };

  const handleSaveCategory = async (e) => {
    e.preventDefault();
    try {
      const payload = {
        name: catForm.name,
        slug: slugify(catForm.name),
        section: catForm.section,
        description: catForm.description,
      };
      if (editingCatId) {
        await api.adminUpdateCategory(editingCatId, payload);
      } else {
        await api.adminCreateCategory(payload);
      }
      setEditingCatId(null);
      setCatForm({ name: '', section: 'robotics', description: '' });
      await loadAll();
    } catch (err) {
      alert(err.message || 'Could not save category');
    }
  };

  const openEditCategory = (cat) => {
    setEditingCatId(cat.id);
    setCatForm({
      name: cat.name,
      section: cat.section,
      description: cat.description || '',
    });
  };

  const handleDeleteCategory = async (id) => {
    if (!window.confirm('Delete this category?')) return;
    try {
      await api.adminDeleteCategory(id);
      await loadAll();
    } catch (err) {
      alert(err.message);
    }
  };

  const handleProjectStatus = async (id, status) => {
    await api.adminReviewProject(id, status);
    await loadAll();
  };

  const handleDeleteProject = async (id) => {
    if (!window.confirm('Delete this student project?')) return;
    await api.adminDeleteProject(id);
    await loadAll();
  };

  const handleInquiryStatus = async (id, status) => {
    await api.adminUpdateInquiryStatus(id, status);
    await loadAll();
  };

  const handleUserRoleChange = async (id, role) => {
    try {
      await api.adminUpdateUserRole(id, role);
      await loadAll();
    } catch (err) {
      alert(err.message);
    }
  };

  const handleDeleteUser = async (id) => {
    if (!window.confirm('Delete this user account?')) return;
    try {
      await api.adminDeleteUser(id);
      await loadAll();
    } catch (err) {
      alert(err.message);
    }
  };

  if (authLoading || loading) return <LoadingSpinner label="Loading Admin Control Center..." />;

  if (!isAdmin) {
    return (
      <div className="max-w-lg mx-auto px-4 py-16 text-center">
        <div className="glass-panel rounded-3xl p-8 border border-amber-400/30">
          <ShieldCheck className="w-12 h-12 text-amber-400 mx-auto mb-3" />
          <h1 className="font-display text-2xl font-bold text-white mb-2">
            Administrator Access Required
          </h1>
          <p className="text-sm text-slate-400 mb-6">
            This dashboard is protected by role-based authorization. Sign in with an admin account
            to manage products, categories, projects, inquiries, and users.
          </p>
          <Link
            to="/auth"
            className="px-6 py-2.5 rounded-xl bg-amber-500 text-navy-950 font-semibold text-sm"
          >
            Go to Sign In
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 py-10">
      <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-4 mb-8">
        <div>
          <span className="text-xs font-mono uppercase tracking-widest text-amber-400 flex items-center gap-1.5">
            <ShieldCheck className="w-4 h-4" />
            Role-Protected Management Console
          </span>
          <h1 className="font-display text-3xl font-bold text-white mt-1">Admin Dashboard</h1>
        </div>

        <div className="flex flex-wrap gap-2">
          {[
            { id: 'overview', label: 'Overview', icon: BarChart3 },
            { id: 'products', label: `Products (${products.length})`, icon: Package },
            { id: 'categories', label: `Categories (${categories.length})`, icon: FolderKanban },
            { id: 'projects', label: `Projects (${projects.length})`, icon: GraduationCap },
            { id: 'inquiries', label: `Inquiries (${inquiries.length})`, icon: Mail },
            { id: 'users', label: `Users (${users.length})`, icon: Users },
          ].map((t) => (
            <button
              key={t.id}
              type="button"
              onClick={() => setTab(t.id)}
              className={`px-3.5 py-2 rounded-xl text-xs font-semibold flex items-center gap-1.5 border transition ${
                tab === t.id
                  ? 'bg-cyan-500/20 border-cyan-400 text-cyan-200'
                  : 'bg-navy-900 border-slate-800 text-slate-300 hover:border-slate-600'
              }`}
            >
              <t.icon className="w-3.5 h-3.5" />
              {t.label}
            </button>
          ))}
        </div>
      </div>

      {error && (
        <div className="mb-6 p-4 rounded-xl bg-rose-500/15 border border-rose-400/35 text-rose-200 text-sm">
          {error}
        </div>
      )}

      {/* Overview Tab */}
      {tab === 'overview' && stats && (
        <div className="space-y-8">
          <div className="grid grid-cols-2 lg:grid-cols-6 gap-4">
            {[
              { label: 'Total Products', val: stats.total_products },
              { label: 'Categories', val: stats.total_categories },
              { label: 'Student Projects', val: stats.total_projects },
              { label: 'Inquiries', val: stats.total_inquiries },
              { label: 'Users', val: stats.total_users },
              { label: 'Subscribers', val: stats.total_subscribers ?? 0 },
            ].map((s) => (
              <div key={s.label} className="glass-panel rounded-2xl p-5">
                <span className="text-[11px] font-mono text-slate-400 uppercase">{s.label}</span>
                <div className="font-display text-3xl font-bold text-cyan-300 mt-1">{s.val}</div>
              </div>
            ))}
          </div>

          <div className="glass-panel rounded-3xl p-6">
            <h2 className="font-display font-semibold text-white mb-4">
              Catalog Distribution by Category
            </h2>
            <div className="h-72 w-full">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={stats.products_by_category || []}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#1e293b" />
                  <XAxis dataKey="category" stroke="#94a3b8" fontSize={11} />
                  <YAxis allowDecimals={false} stroke="#94a3b8" fontSize={11} />
                  <Tooltip
                    contentStyle={{
                      backgroundColor: '#070d1f',
                      borderColor: '#22d3ee',
                      borderRadius: '12px',
                    }}
                  />
                  <Bar dataKey="count" fill="#22d3ee" radius={[6, 6, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </div>
        </div>
      )}

      {/* Products Tab */}
      {tab === 'products' && (
        <div className="space-y-4">
          <div className="flex justify-end">
            <button
              type="button"
              onClick={openCreateProduct}
              className="px-4 py-2.5 rounded-xl bg-cyan-400 hover:bg-cyan-300 text-navy-950 text-xs font-bold flex items-center gap-1.5"
            >
              <Plus className="w-4 h-4" />
              Add New Product
            </button>
          </div>

          <div className="glass-panel rounded-2xl overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead className="border-b border-slate-800 text-xs font-mono uppercase text-slate-400">
                <tr>
                  <th className="p-4">Product</th>
                  <th className="p-4">Category</th>
                  <th className="p-4">Price</th>
                  <th className="p-4">Discount</th>
                  <th className="p-4">Stock</th>
                  <th className="p-4 text-right">Actions</th>
                </tr>
              </thead>
              <tbody>
                {products.map((p) => (
                  <tr key={p.id} className="border-t border-slate-800/80 hover:bg-navy-900/40">
                    <td className="p-4 font-medium text-white">{p.name}</td>
                    <td className="p-4 text-slate-300">{p.category_name}</td>
                    <td className="p-4 font-mono text-cyan-300">{formatPKR(p.price_pkr)}</td>
                    <td className="p-4 text-xs text-rose-300">
                      {p.discount_percent ? `${p.discount_percent}%` : '—'}
                    </td>
                    <td className="p-4 text-slate-300">{p.stock_count}</td>
                    <td className="p-4 text-right space-x-2">
                      <button
                        type="button"
                        onClick={() => openEditProduct(p)}
                        className="p-1.5 rounded-lg bg-navy-800 text-cyan-300 hover:bg-navy-700"
                      >
                        <Pencil className="w-4 h-4" />
                      </button>
                      <button
                        type="button"
                        onClick={() => handleDeleteProduct(p.id)}
                        className="p-1.5 rounded-lg bg-rose-500/15 text-rose-300 hover:bg-rose-500/25"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* Categories Tab */}
      {tab === 'categories' && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          <form
            onSubmit={handleSaveCategory}
            className="lg:col-span-4 glass-panel rounded-2xl p-5 space-y-4 h-fit"
          >
            <div className="flex items-center justify-between">
              <h3 className="font-display font-semibold text-white">
                {editingCatId ? 'Edit Category' : 'Add Category'}
              </h3>
              {editingCatId && (
                <button
                  type="button"
                  onClick={() => {
                    setEditingCatId(null);
                    setCatForm({ name: '', section: 'robotics', description: '' });
                  }}
                  className="text-xs text-slate-400 hover:text-white"
                >
                  Cancel
                </button>
              )}
            </div>
            <input
              type="text"
              required
              placeholder="Category Name"
              value={catForm.name}
              onChange={(e) => setCatForm({ ...catForm, name: e.target.value })}
              className="w-full px-3.5 py-2 rounded-xl bg-navy-950 border border-slate-700 text-sm text-white"
            />
            <select
              value={catForm.section}
              onChange={(e) => setCatForm({ ...catForm, section: e.target.value })}
              className="w-full px-3.5 py-2 rounded-xl bg-navy-950 border border-slate-700 text-sm text-white"
            >
              <option value="robotics">Robotics Store</option>
              <option value="components">Components Store</option>
              <option value="projects">Projects Library</option>
            </select>
            <textarea
              rows={2}
              placeholder="Short description..."
              value={catForm.description}
              onChange={(e) => setCatForm({ ...catForm, description: e.target.value })}
              className="w-full px-3.5 py-2 rounded-xl bg-navy-950 border border-slate-700 text-sm text-white"
            />
            <button
              type="submit"
              className="w-full py-2.5 rounded-xl bg-electric-500 text-white text-sm font-semibold"
            >
              {editingCatId ? 'Save Category' : 'Create Category'}
            </button>
          </form>

          <div className="lg:col-span-8 grid grid-cols-1 sm:grid-cols-2 gap-4">
            {categories.map((c) => (
              <div
                key={c.id}
                className="glass-panel rounded-2xl p-4 flex items-start justify-between gap-3"
              >
                <div>
                  <span className="text-[10px] font-mono uppercase text-cyan-400">{c.section}</span>
                  <h4 className="font-display font-semibold text-white">{c.name}</h4>
                  <p className="text-xs text-slate-400 mt-1">{c.description}</p>
                </div>
                <div className="flex items-center gap-1.5 shrink-0">
                  <button
                    type="button"
                    onClick={() => openEditCategory(c)}
                    className="p-1.5 rounded-lg bg-navy-800 text-cyan-300 hover:bg-navy-700"
                    title="Edit category"
                  >
                    <Pencil className="w-4 h-4" />
                  </button>
                  <button
                    type="button"
                    onClick={() => handleDeleteCategory(c.id)}
                    className="p-1.5 rounded-lg bg-rose-500/15 text-rose-300"
                    title="Delete category"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Projects Management Tab */}
      {tab === 'projects' && (
        <div className="space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <p className="text-xs text-slate-400">
              Manage all {projects.length} Robotics Library projects, upload images, edit blueprints, or review student submissions.
            </p>
            <button
              type="button"
              onClick={() => {
                setEditingProject(null);
                setProjectModalOpen(true);
              }}
              className="px-4 py-2.5 rounded-xl bg-cyan-400 hover:bg-cyan-300 text-navy-950 text-xs font-bold flex items-center gap-1.5"
            >
              <Plus className="w-4 h-4" />
              Add New Project
            </button>
          </div>

          {projects.map((proj) => (
            <div
              key={proj.id}
              className="glass-panel rounded-2xl p-5 flex flex-col md:flex-row md:items-center justify-between gap-4"
            >
              <div className="flex items-start gap-4">
                <img
                  src={resolveAssetUrl(proj.image_url)}
                  alt={proj.title}
                  className="w-20 h-16 rounded-xl object-cover bg-navy-950 border border-slate-800 shrink-0"
                />
                <div>
                  <div className="flex flex-wrap items-center gap-2 mb-1">
                    <span className="px-2.5 py-0.5 rounded-full text-xs font-mono bg-cyan-500/15 text-cyan-300">
                      {proj.status}
                    </span>
                    <span className="text-xs text-slate-400">
                      {proj.team_name} &bull; {proj.difficulty_level} &bull;{' '}
                      <span className="text-cyan-300 font-mono">
                        {formatPKR(proj.estimated_budget_pkr || 15000)}
                      </span>
                    </span>
                  </div>
                  <h3 className="font-display font-semibold text-lg text-white">{proj.title}</h3>
                  <p className="text-xs text-slate-400 mt-1 line-clamp-2">
                    {proj.short_description || proj.description}
                  </p>
                </div>
              </div>
              <div className="flex flex-wrap items-center gap-2 shrink-0">
                <button
                  type="button"
                  onClick={() => {
                    setEditingProject(proj);
                    setProjectModalOpen(true);
                  }}
                  className="px-3 py-1.5 rounded-xl bg-navy-800 border border-cyan-500/35 text-cyan-300 text-xs font-semibold flex items-center gap-1"
                >
                  <Pencil className="w-3.5 h-3.5" /> Edit
                </button>
                <button
                  type="button"
                  onClick={() => handleProjectStatus(proj.id, 'Approved')}
                  className="px-3 py-1.5 rounded-xl bg-emerald-500/20 border border-emerald-400/35 text-emerald-300 text-xs font-semibold flex items-center gap-1"
                >
                  <Check className="w-3.5 h-3.5" /> Approve
                </button>
                <button
                  type="button"
                  onClick={() => handleProjectStatus(proj.id, 'Rejected')}
                  className="px-3 py-1.5 rounded-xl bg-amber-500/20 border border-amber-400/35 text-amber-300 text-xs font-semibold flex items-center gap-1"
                >
                  <X className="w-3.5 h-3.5" /> Reject
                </button>
                <button
                  type="button"
                  onClick={() => handleDeleteProject(proj.id)}
                  className="p-1.5 rounded-xl bg-rose-500/15 text-rose-300"
                  title="Delete project"
                >
                  <Trash2 className="w-4 h-4" />
                </button>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Inquiries Tab */}
      {tab === 'inquiries' && (
        <div className="space-y-4">
          {inquiries.map((inq) => (
            <div key={inq.id} className="glass-panel rounded-2xl p-5 space-y-3">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div>
                  <span className="font-mono text-xs text-cyan-400">Inquiry #{inq.id}</span>
                  <h3 className="font-semibold text-white">
                    {inq.contact_name}{' '}
                    <span className="text-xs text-slate-400 font-normal">
                      ({inq.contact_email})
                    </span>
                  </h3>
                </div>
                <div className="flex items-center gap-2">
                  <span className="font-mono text-sm text-cyan-300 font-bold">
                    {formatPKR(inq.total_pkr)}
                  </span>
                  <select
                    value={inq.status}
                    onChange={(e) => handleInquiryStatus(inq.id, e.target.value)}
                    className="px-3 py-1.5 rounded-xl bg-navy-950 border border-slate-700 text-xs text-white"
                  >
                    <option value="Pending">Pending</option>
                    <option value="Reviewed">Reviewed</option>
                    <option value="Responded">Responded</option>
                  </select>
                </div>
              </div>
              <p className="text-sm text-slate-300">{inq.message}</p>
              {inq.items && inq.items.length > 0 && (
                <div className="flex flex-wrap gap-2">
                  {inq.items.map((it, idx) => (
                    <span
                      key={idx}
                      className="px-2.5 py-1 rounded-lg bg-navy-950 border border-slate-800 text-xs text-slate-300"
                    >
                      {it.product_name} &times; {it.quantity}
                    </span>
                  ))}
                </div>
              )}
            </div>
          ))}
        </div>
      )}

      {/* Manage Users Tab */}
      {tab === 'users' && (
        <div className="glass-panel rounded-2xl overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead className="border-b border-slate-800 text-xs font-mono uppercase text-slate-400">
              <tr>
                <th className="p-4">Name</th>
                <th className="p-4">Email</th>
                <th className="p-4">University</th>
                <th className="p-4">Level</th>
                <th className="p-4">Role</th>
                <th className="p-4 text-right">Action</th>
              </tr>
            </thead>
            <tbody>
              {users.map((u) => (
                <tr key={u.id} className="border-t border-slate-800/80">
                  <td className="p-4 font-medium text-white">{u.full_name}</td>
                  <td className="p-4 text-slate-300">{u.email}</td>
                  <td className="p-4 text-slate-400 text-xs">{u.university}</td>
                  <td className="p-4 text-slate-300 text-xs">{u.experience_level}</td>
                  <td className="p-4">
                    <select
                      value={u.role}
                      disabled={currentUser?.id === u.id}
                      onChange={(e) => handleUserRoleChange(u.id, e.target.value)}
                      className="px-2.5 py-1 rounded-lg bg-navy-950 border border-slate-700 text-xs text-cyan-300 disabled:opacity-60"
                    >
                      <option value="student">student</option>
                      <option value="admin">admin</option>
                    </select>
                  </td>
                  <td className="p-4 text-right">
                    <button
                      type="button"
                      disabled={currentUser?.id === u.id}
                      onClick={() => handleDeleteUser(u.id)}
                      className="p-1.5 rounded-lg bg-rose-500/15 text-rose-300 disabled:opacity-30"
                      title="Delete user"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {/* Product Create/Edit Modal */}
      {productModalOpen && (
        <div
          className="fixed inset-0 z-50 bg-black/75 backdrop-blur-sm flex items-center justify-center p-4"
          onClick={() => setProductModalOpen(false)}
        >
          <form
            onSubmit={handleSaveProduct}
            onClick={(e) => e.stopPropagation()}
            className="glass-panel rounded-3xl max-w-2xl w-full max-h-[90vh] overflow-y-auto p-6 space-y-4 border border-cyan-400/30"
          >
            <div className="flex items-center justify-between">
              <h3 className="font-display text-xl font-bold text-white">
                {editingId ? 'Edit Product' : 'Create New Product'}
              </h3>
              <button
                type="button"
                onClick={() => setProductModalOpen(false)}
                className="p-1.5 rounded-lg text-slate-400 hover:text-white"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <input
                type="text"
                required
                placeholder="Product Name *"
                value={productForm.name}
                onChange={(e) => setProductForm({ ...productForm, name: e.target.value })}
                className="px-3.5 py-2 rounded-xl bg-navy-950 border border-slate-700 text-sm text-white"
              />
              <input
                type="number"
                required
                placeholder="Price (PKR) *"
                value={productForm.price_pkr}
                onChange={(e) => setProductForm({ ...productForm, price_pkr: e.target.value })}
                className="px-3.5 py-2 rounded-xl bg-navy-950 border border-slate-700 text-sm text-white"
              />
              <input
                type="number"
                min={0}
                max={80}
                placeholder="Discount % (0-80)"
                value={productForm.discount_percent}
                onChange={(e) =>
                  setProductForm({ ...productForm, discount_percent: e.target.value })
                }
                className="px-3.5 py-2 rounded-xl bg-navy-950 border border-slate-700 text-sm text-white"
              />
              <input
                type="number"
                min={0}
                placeholder="Stock Count"
                value={productForm.stock_count}
                onChange={(e) => setProductForm({ ...productForm, stock_count: e.target.value })}
                className="px-3.5 py-2 rounded-xl bg-navy-950 border border-slate-700 text-sm text-white"
              />
              <select
                value={productForm.product_type}
                onChange={(e) => setProductForm({ ...productForm, product_type: e.target.value })}
                className="px-3.5 py-2 rounded-xl bg-navy-950 border border-slate-700 text-sm text-white"
              >
                <option value="robot">Complete Robot</option>
                <option value="component">Electronic Component</option>
              </select>
              <select
                value={productForm.category_id}
                onChange={(e) => setProductForm({ ...productForm, category_id: e.target.value })}
                className="px-3.5 py-2 rounded-xl bg-navy-950 border border-slate-700 text-sm text-white"
              >
                {categories.map((c) => (
                  <option key={c.id} value={c.id}>
                    {c.name} ({c.section})
                  </option>
                ))}
              </select>
              <select
                value={productForm.difficulty_level}
                onChange={(e) =>
                  setProductForm({ ...productForm, difficulty_level: e.target.value })
                }
                className="px-3.5 py-2 rounded-xl bg-navy-950 border border-slate-700 text-sm text-white"
              >
                <option value="Beginner">Beginner</option>
                <option value="Intermediate">Intermediate</option>
                <option value="Advanced">Advanced</option>
              </select>
              <input
                type="text"
                placeholder="Microcontroller (e.g., ESP32)"
                value={productForm.microcontroller}
                onChange={(e) =>
                  setProductForm({ ...productForm, microcontroller: e.target.value })
                }
                className="px-3.5 py-2 rounded-xl bg-navy-950 border border-slate-700 text-sm text-white"
              />
              <input
                type="text"
                placeholder="Motors"
                value={productForm.motors}
                onChange={(e) => setProductForm({ ...productForm, motors: e.target.value })}
                className="px-3.5 py-2 rounded-xl bg-navy-950 border border-slate-700 text-sm text-white"
              />
              <input
                type="text"
                placeholder="Sensors"
                value={productForm.sensors}
                onChange={(e) => setProductForm({ ...productForm, sensors: e.target.value })}
                className="px-3.5 py-2 rounded-xl bg-navy-950 border border-slate-700 text-sm text-white"
              />
              <input
                type="text"
                placeholder="Power Requirements"
                value={productForm.power_requirements}
                onChange={(e) =>
                  setProductForm({ ...productForm, power_requirements: e.target.value })
                }
                className="px-3.5 py-2 rounded-xl bg-navy-950 border border-slate-700 text-sm text-white"
              />
              <input
                type="text"
                placeholder="Image URL"
                value={productForm.image_url}
                onChange={(e) => setProductForm({ ...productForm, image_url: e.target.value })}
                className="px-3.5 py-2 rounded-xl bg-navy-950 border border-slate-700 text-sm text-white"
              />
            </div>

            <input
              type="text"
              required
              placeholder="Short Description *"
              value={productForm.short_description}
              onChange={(e) =>
                setProductForm({ ...productForm, short_description: e.target.value })
              }
              className="w-full px-3.5 py-2 rounded-xl bg-navy-950 border border-slate-700 text-sm text-white"
            />
            <textarea
              rows={2}
              placeholder="Full Technical Description"
              value={productForm.description}
              onChange={(e) => setProductForm({ ...productForm, description: e.target.value })}
              className="w-full px-3.5 py-2 rounded-xl bg-navy-950 border border-slate-700 text-sm text-white"
            />
            <input
              type="text"
              placeholder="Features (comma separated)"
              value={productForm.features_text}
              onChange={(e) => setProductForm({ ...productForm, features_text: e.target.value })}
              className="w-full px-3.5 py-2 rounded-xl bg-navy-950 border border-slate-700 text-sm text-white"
            />
            <input
              type="text"
              placeholder="Applications (comma separated)"
              value={productForm.applications_text}
              onChange={(e) =>
                setProductForm({ ...productForm, applications_text: e.target.value })
              }
              className="w-full px-3.5 py-2 rounded-xl bg-navy-950 border border-slate-700 text-sm text-white"
            />

            <div className="flex flex-wrap gap-6">
              <label className="inline-flex items-center gap-2 text-xs text-slate-300">
                <input
                  type="checkbox"
                  checked={productForm.is_featured}
                  onChange={(e) =>
                    setProductForm({ ...productForm, is_featured: e.target.checked })
                  }
                  className="accent-cyan-400"
                />
                Feature on Home Page
              </label>
              <label className="inline-flex items-center gap-2 text-xs text-slate-300">
                <input
                  type="checkbox"
                  checked={productForm.is_bestseller}
                  onChange={(e) =>
                    setProductForm({ ...productForm, is_bestseller: e.target.checked })
                  }
                  className="accent-amber-400"
                />
                Mark as Best Seller
              </label>
            </div>

            <div className="flex justify-end gap-2 pt-2">
              <button
                type="button"
                onClick={() => setProductModalOpen(false)}
                className="px-4 py-2 rounded-xl bg-navy-800 text-slate-300 text-sm"
              >
                Cancel
              </button>
              <button
                type="submit"
                className="px-5 py-2 rounded-xl bg-electric-500 text-white text-sm font-semibold"
              >
                {editingId ? 'Save Changes' : 'Create Product'}
              </button>
            </div>
          </form>
        </div>
      )}
      <AdminProjectModal
        open={projectModalOpen}
        project={editingProject}
        projectCategories={categories.filter((c) => c.section === 'projects')}
        onClose={() => setProjectModalOpen(false)}
        onSaved={loadAll}
      />
    </div>
  );
}
