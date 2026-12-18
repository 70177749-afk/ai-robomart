import { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  Search,
  Sparkles,
  ArrowRight,
  Cpu,
  Bot,
  GraduationCap,
  ChevronRight,
  Award,
  Quote,
  Mail,
  CheckCircle2,
  Building2,
  CircuitBoard,
} from 'lucide-react';
import { api, resolveAssetUrl } from '../api/client';
import ProductCard from '../components/ProductCard';
import ProjectCard from '../components/ProjectCard';
import LoadingSpinner from '../components/LoadingSpinner';

const TECH_PARTNERS = [
  { name: 'Arduino Ecosystem', role: 'Microcontrollers & Shields' },
  { name: 'Espressif ESP32', role: 'Wi-Fi / BLE IoT Core' },
  { name: 'Raspberry Pi', role: 'Edge Vision & Linux SBC' },
  { name: 'scikit-learn AI', role: 'TF-IDF Recommendation Engine' },
  { name: 'Groq AI Mentor', role: 'Real-Time Robotics Tutor' },
  { name: 'OpenCV & YOLO', role: 'Real-Time Computer Vision' },
];

const DEMO_TESTIMONIALS = [
  {
    name: 'Hamza Tariq (Demo Student)',
    dept: 'Mechatronics Engineering',
    quote:
      'AI Robot Finder matched our PKR 40,000 budget directly to the GeckoVac Climber and explained every sensor requirement clearly.',
  },
  {
    name: 'Ayesha Siddiqui (Demo Student)',
    dept: 'Artificial Intelligence Dept',
    quote:
      'Comparing 3 rovers side-by-side saved our lab team hours before ordering our semester prototype kit.',
  },
  {
    name: 'Dr. Tariq Mahmood (Demo Faculty)',
    dept: 'Robotics Research Supervisor',
    quote:
      'An ideal academic showcase—transparent scikit-learn scoring, clean technical specifications, and real student project documentation.',
  },
];

export default function HomePage() {
  const [searchQuery, setSearchQuery] = useState('');
  const [featuredRobots, setFeaturedRobots] = useState([]);
  const [bestsellers, setBestsellers] = useState([]);
  const [categories, setCategories] = useState([]);
  const [projects, setProjects] = useState([]);
  const [loading, setLoading] = useState(true);

  const [newsletterEmail, setNewsletterEmail] = useState('');
  const [newsletterStatus, setNewsletterStatus] = useState({ loading: false, msg: '', err: '' });

  const navigate = useNavigate();

  useEffect(() => {
    let active = true;
    async function load() {
      try {
        const [featData, bestData, catData, projData] = await Promise.all([
          api.getProducts({ featured: 'true', limit: 6 }),
          api.getProducts({ bestseller: 'true', limit: 4 }),
          api.getCategories('section=robotics'),
          api.getProjects({ limit: 4 }),
        ]);
        if (!active) return;
        setFeaturedRobots(featData || []);
        setBestsellers(bestData || []);
        setCategories(catData || []);
        setProjects((projData || []).slice(0, 3));
      } catch (err) {
        console.error('Home load error:', err);
      } finally {
        if (active) setLoading(false);
      }
    }
    load();
    return () => {
      active = false;
    };
  }, []);

  const handleHeroSearch = (e) => {
    e.preventDefault();
    if (!searchQuery.trim()) {
      navigate('/robotics-store');
      return;
    }
    navigate(`/robotics-store?q=${encodeURIComponent(searchQuery.trim())}`);
  };

  const handleNewsletter = async (e) => {
    e.preventDefault();
    setNewsletterStatus({ loading: true, msg: '', err: '' });
    try {
      const res = await api.subscribeNewsletter(newsletterEmail);
      setNewsletterStatus({ loading: false, msg: res.message, err: '' });
      setNewsletterEmail('');
    } catch (err) {
      setNewsletterStatus({ loading: false, msg: '', err: err.message });
    }
  };

  return (
    <div>
      {/* 1. Cyber Technology / Neon Circuit Hero Section */}
      <section className="relative overflow-hidden border-b border-[#00E5F0]/25 bg-[#061116]">
        <div className="absolute inset-0">
          <img
            src={resolveAssetUrl('/assets/images/hero-robotics.jpg')}
            alt="RoboMart Futuristic Cyber Robotics Lab"
            className="w-full h-full object-cover opacity-50"
          />
          <div className="absolute inset-0 bg-gradient-to-r from-[#061116] via-[#061116]/90 to-[#071C24]/55" />
          <div className="absolute inset-0 bg-gradient-to-t from-[#061116] via-transparent to-[#061116]/40" />
          <div className="absolute inset-0 cyber-grid opacity-80" />
        </div>

        <div className="max-w-7xl mx-auto px-4 sm:px-6 py-16 md:py-24 relative">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-center">
            <div className="lg:col-span-7">
              <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-[#071C24]/90 border border-[#00E5F0]/40 text-[#00E5F0] text-xs font-mono uppercase tracking-widest mb-4">
                <CircuitBoard className="w-3.5 h-3.5" />
                RoboMart &bull; Cyber Robotics &amp; AI Engineering Hub
              </div>

              <div className="font-display text-lg sm:text-xl font-bold tracking-wide text-[#00BFA6] uppercase mb-2">
                RoboMart – AI &amp; Robotics Hub
              </div>

              <h1 className="font-display text-4xl sm:text-5xl lg:text-6xl font-bold text-[#F4FFFF] tracking-tight leading-[1.06] mb-5">
                Explore the Future of{' '}
                <span className="text-[#00E5F0]">Robotics &amp; AI</span>
              </h1>

              <p className="text-base sm:text-lg text-[#A5BEC3] leading-relaxed mb-7 max-w-2xl">
                Build next-generation autonomous systems with industrial-grade{' '}
                <span className="text-[#F4FFFF] font-medium">robotics products</span>, 20+
                documented{' '}
                <span className="text-[#F4FFFF] font-medium">engineering projects</span>, and
                interactive <span className="text-[#00E5F0] font-medium">AI learning</span>{' '}
                powered by Groq AI Mentor and scikit-learn.
              </p>

              {/* Search Bar */}
              <form
                onSubmit={handleHeroSearch}
                className="flex flex-col sm:flex-row gap-2.5 max-w-2xl mb-7"
              >
                <div className="relative flex-1">
                  <Search className="w-5 h-5 text-[#A5BEC3] absolute left-4 top-1/2 -translate-y-1/2" />
                  <input
                    type="text"
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    placeholder="Search humanoid robots, Arduino, ESP32, Raspberry Pi, LiDAR..."
                    className="w-full pl-12 pr-4 py-3.5 rounded-xl bg-[#071C24]/95 border border-[#0A3039] focus:border-[#00E5F0] focus:outline-none text-[#F4FFFF] placeholder:text-[#A5BEC3]/60"
                  />
                </div>
                <button
                  type="submit"
                  className="px-6 py-3.5 rounded-xl cyber-btn-primary text-sm flex items-center justify-center gap-2 shrink-0"
                >
                  Search
                  <ArrowRight className="w-4 h-4" />
                </button>
              </form>

              {/* Required Primary CTAs */}
              <div className="flex flex-wrap items-center gap-3">
                <Link
                  to="/student-projects"
                  className="px-6 py-3 rounded-xl cyber-btn-primary text-sm flex items-center gap-2"
                >
                  <GraduationCap className="w-4 h-4" />
                  Explore Projects
                </Link>
                <Link
                  to="/robotics-store"
                  className="px-6 py-3 rounded-xl cyber-btn-outline text-sm font-semibold flex items-center gap-2"
                >
                  <Bot className="w-4 h-4 text-[#00E5F0]" />
                  Browse Products
                </Link>
                <Link
                  to="/ai-assistant"
                  className="px-5 py-3 rounded-xl bg-[#0A3039]/80 hover:bg-[#0A3039] border border-[#00BFA6]/45 text-[#00E5F0] font-semibold text-sm flex items-center gap-2 transition"
                >
                  <Sparkles className="w-4 h-4" />
                  Ask AI Assistant
                </Link>
              </div>
            </div>

            {/* Right Hardware Telemetry Panel */}
            <div className="lg:col-span-5 hidden lg:block">
              <div className="glass-panel cyber-panel-circuit rounded-2xl p-4 border border-[#00E5F0]/30">
                <div className="flex items-center justify-between text-[11px] font-mono text-[#00E5F0] mb-3 px-1">
                  <span>SYS // ROBOMART CORE v2.4</span>
                  <span className="inline-flex items-center gap-1.5 text-[#00BFA6]">
                    <span className="w-1.5 h-1.5 rounded-full bg-[#00E5F0]" />
                    ONLINE
                  </span>
                </div>
                <div className="rounded-xl overflow-hidden aspect-[4/3] bg-[#061116] border border-[#0A3039] mb-4">
                  <img
                    src={resolveAssetUrl('/assets/images/robot-arm-1.jpg')}
                    alt="Precision 6-DOF Robotic Arm"
                    className="w-full h-full object-cover"
                  />
                </div>
                <div className="grid grid-cols-3 gap-2.5 text-center">
                  <div className="rounded-xl bg-[#061116]/90 border border-[#0A3039] p-2.5">
                    <div className="font-display text-lg font-bold text-[#00E5F0]">30+</div>
                    <div className="text-[11px] text-[#A5BEC3]">Hardware Kits</div>
                  </div>
                  <div className="rounded-xl bg-[#061116]/90 border border-[#0A3039] p-2.5">
                    <div className="font-display text-lg font-bold text-[#00E5F0]">20+</div>
                    <div className="text-[11px] text-[#A5BEC3]">Project Guides</div>
                  </div>
                  <div className="rounded-xl bg-[#061116]/90 border border-[#0A3039] p-2.5">
                    <div className="font-display text-lg font-bold text-[#00BFA6]">AI</div>
                    <div className="text-[11px] text-[#A5BEC3]">Groq + ML Engine</div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 2. Popular Robotics Categories */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 py-14">
        <div className="flex items-end justify-between gap-4 mb-8">
          <div>
            <span className="text-xs font-mono uppercase tracking-widest text-[#00E5F0]">
              Browse By Platform
            </span>
            <h2 className="font-display text-2xl sm:text-3xl font-bold text-[#F4FFFF] mt-1">
              Popular Robotics Categories
            </h2>
          </div>
          <Link
            to="/components-store"
            className="text-sm text-[#00E5F0] hover:text-[#00BFA6] flex items-center gap-1 font-medium transition"
          >
            Components Store <ChevronRight className="w-4 h-4" />
          </Link>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-4">
          {categories.map((cat) => (
            <Link
              key={cat.id}
              to={`/robotics-store?category=${encodeURIComponent(cat.slug)}`}
              className="glass-card rounded-2xl p-5 flex flex-col justify-between group"
            >
              <div className="w-10 h-10 rounded-xl bg-[#061116] border border-[#00E5F0]/35 flex items-center justify-center mb-4 group-hover:border-[#00E5F0] transition">
                <Bot className="w-5 h-5 text-[#00E5F0]" />
              </div>
              <div>
                <h3 className="font-display font-semibold text-[#F4FFFF] group-hover:text-[#00E5F0] transition">
                  {cat.name}
                </h3>
                <p className="text-xs text-[#A5BEC3] mt-1 line-clamp-2">{cat.description}</p>
              </div>
            </Link>
          ))}
        </div>
      </section>

      {/* 3. Featured Robotics Products */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 py-10">
        <div className="flex items-end justify-between gap-4 mb-8">
          <div>
            <span className="text-xs font-mono uppercase tracking-widest text-[#00E5F0]">
              Flagship Engineering Hardware
            </span>
            <h2 className="font-display text-2xl sm:text-3xl font-bold text-[#F4FFFF] mt-1">
              Featured Robotics Products
            </h2>
          </div>
          <Link
            to="/robotics-store"
            className="text-sm text-[#00E5F0] hover:text-[#00BFA6] flex items-center gap-1 font-medium transition"
          >
            Browse All Products <ChevronRight className="w-4 h-4" />
          </Link>
        </div>

        {loading ? (
          <LoadingSpinner />
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {featuredRobots.map((product) => (
              <ProductCard key={product.id} product={product} />
            ))}
          </div>
        )}
      </section>

      {/* 4. Best-Selling Products */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 py-10">
        <div className="flex items-end justify-between gap-4 mb-8">
          <div>
            <span className="text-xs font-mono uppercase tracking-widest text-[#00BFA6] flex items-center gap-1.5">
              <Award className="w-3.5 h-3.5" />
              Top Student Choices
            </span>
            <h2 className="font-display text-2xl sm:text-3xl font-bold text-[#F4FFFF] mt-1">
              Best-Selling Robotics &amp; Modules
            </h2>
          </div>
          <Link
            to="/components-store"
            className="text-sm text-[#00E5F0] hover:text-[#00BFA6] flex items-center gap-1 font-medium transition"
          >
            Browse Parts <ChevronRight className="w-4 h-4" />
          </Link>
        </div>

        {!loading && (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
            {bestsellers.map((product) => (
              <ProductCard key={product.id} product={product} />
            ))}
          </div>
        )}
      </section>

      {/* 5. AI-Powered Recommendations & Mentor Banner */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 py-12">
        <div className="glass-panel cyber-panel-circuit rounded-3xl border border-[#00E5F0]/30 p-8 md:p-12">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
            <div className="lg:col-span-7">
              <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-[#061116]/90 border border-[#00E5F0]/35 text-[#00E5F0] text-xs font-mono mb-4">
                <Sparkles className="w-3.5 h-3.5" />
                DUAL AI ENGINE &mdash; GROQ MENTOR + SCIKIT-LEARN
              </div>
              <h2 className="font-display text-2xl sm:text-4xl font-bold text-[#F4FFFF] mb-4">
                AI-Powered Robotics Guidance &amp; Hardware Matching
              </h2>
              <p className="text-[#A5BEC3] text-sm sm:text-base leading-relaxed mb-6">
                Ask our live <span className="text-[#00E5F0] font-semibold">AI Assistant</span> in
                English, Urdu, or Roman Urdu for code, circuits, and project help—or use our Python{' '}
                <span className="text-[#00BFA6] font-semibold">scikit-learn</span> TF-IDF scoring
                engine to rank the best robots for your PKR budget.
              </p>
              <div className="flex flex-wrap gap-3">
                <Link
                  to="/ai-robot-finder"
                  className="px-6 py-3 rounded-xl cyber-btn-primary text-sm flex items-center gap-2"
                >
                  Open AI Robot Finder
                  <ArrowRight className="w-4 h-4" />
                </Link>
                <Link
                  to="/ai-assistant"
                  className="px-6 py-3 rounded-xl cyber-btn-outline text-sm font-semibold flex items-center gap-2"
                >
                  <Sparkles className="w-4 h-4 text-[#00E5F0]" />
                  Ask AI Robotics Mentor
                </Link>
                <Link
                  to="/compare"
                  className="px-6 py-3 rounded-xl bg-[#061116]/85 border border-[#0A3039] hover:border-[#00E5F0]/45 text-[#A5BEC3] hover:text-[#F4FFFF] font-semibold text-sm transition"
                >
                  Compare Specs
                </Link>
              </div>
            </div>

            <div className="lg:col-span-5 grid grid-cols-2 gap-3">
              {[
                { label: 'TF-IDF Engine', value: 'scikit-learn', sub: 'Unigram & bigram match' },
                { label: 'AI Chat Tutor', value: 'Groq Live', sub: 'EN / Urdu / Roman Urdu' },
                { label: 'Budget Fit', value: 'PKR Smart', sub: 'MinMaxScaler scoring' },
                { label: 'Catalog Sync', value: '50+ Items', sub: 'Live DB grounded' },
              ].map((stat) => (
                <div
                  key={stat.label}
                  className="rounded-2xl bg-[#061116]/90 border border-[#0A3039] hover:border-[#00E5F0]/35 p-4 transition"
                >
                  <span className="text-[11px] font-mono text-[#A5BEC3] uppercase">
                    {stat.label}
                  </span>
                  <div className="font-display text-xl font-bold text-[#00E5F0] mt-1">
                    {stat.value}
                  </div>
                  <div className="text-xs text-[#A5BEC3] mt-0.5">{stat.sub}</div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* 6. Featured Robotics Projects Library */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 py-12">
        <div className="flex items-end justify-between gap-4 mb-8">
          <div>
            <span className="text-xs font-mono uppercase tracking-widest text-[#00E5F0]">
              University Innovation Showcase
            </span>
            <h2 className="font-display text-2xl sm:text-3xl font-bold text-[#F4FFFF] mt-1">
              Featured Robotics Projects Library
            </h2>
          </div>
          <Link
            to="/student-projects"
            className="text-sm text-[#00E5F0] hover:text-[#00BFA6] flex items-center gap-1 font-medium transition"
          >
            Explore All 20+ Projects <ChevronRight className="w-4 h-4" />
          </Link>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {projects.map((proj) => (
            <ProjectCard key={proj.id} project={proj} />
          ))}
        </div>
      </section>

      {/* 7. Robotics Brands & Technology Ecosystems */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 py-10">
        <div className="glass-panel rounded-3xl p-8">
          <div className="text-center mb-7">
            <span className="text-xs font-mono uppercase tracking-widest text-[#00E5F0]">
              Supported Hardware &amp; AI Ecosystems
            </span>
            <h2 className="font-display text-2xl font-bold text-[#F4FFFF] mt-1">
              Robotics Platforms &amp; Technology Stack
            </h2>
          </div>
          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-4">
            {TECH_PARTNERS.map((partner) => (
              <div
                key={partner.name}
                className="rounded-2xl bg-[#061116]/90 border border-[#0A3039] p-4 text-center hover:border-[#00E5F0]/45 transition"
              >
                <Building2 className="w-6 h-6 text-[#00E5F0] mx-auto mb-2" />
                <div className="font-display font-semibold text-sm text-[#F4FFFF]">
                  {partner.name}
                </div>
                <div className="text-[11px] text-[#A5BEC3] mt-1">{partner.role}</div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* 8. Student & Faculty Testimonials */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 py-12">
        <div className="text-center max-w-2xl mx-auto mb-8">
          <span className="text-xs font-mono uppercase tracking-widest text-[#00E5F0]">
            Academic Feedback
          </span>
          <h2 className="font-display text-2xl sm:text-3xl font-bold text-[#F4FFFF] mt-1">
            Student &amp; Faculty Testimonials
          </h2>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {DEMO_TESTIMONIALS.map((t) => (
            <div key={t.name} className="glass-panel rounded-2xl p-6 flex flex-col justify-between">
              <div>
                <Quote className="w-6 h-6 text-[#00E5F0] mb-3" />
                <p className="text-sm text-[#A5BEC3] leading-relaxed mb-5">&ldquo;{t.quote}&rdquo;</p>
              </div>
              <div className="pt-4 border-t border-[#0A3039]">
                <div className="font-semibold text-sm text-[#F4FFFF]">{t.name}</div>
                <div className="text-xs text-[#00BFA6]">{t.dept}</div>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* 9. Newsletter Subscription */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 pt-4">
        <div className="glass-panel cyber-panel-circuit rounded-3xl p-8 md:p-10 border border-[#00E5F0]/25 flex flex-col lg:flex-row items-center justify-between gap-6">
          <div className="max-w-xl">
            <span className="text-xs font-mono uppercase tracking-widest text-[#00E5F0] flex items-center gap-1.5 mb-2">
              <Mail className="w-4 h-4" />
              Stay Updated
            </span>
            <h3 className="font-display text-2xl font-bold text-[#F4FFFF] mb-2">
              Subscribe to RoboMart Robotics &amp; AI Digest
            </h3>
            <p className="text-sm text-[#A5BEC3]">
              Receive updates on new robotic kits, student engineering blueprints, and AI lab tools.
            </p>
          </div>

          <div className="w-full lg:w-auto lg:min-w-[400px]">
            <form onSubmit={handleNewsletter} className="flex flex-col sm:flex-row gap-2.5">
              <input
                type="email"
                required
                value={newsletterEmail}
                onChange={(e) => setNewsletterEmail(e.target.value)}
                placeholder="Enter your university email..."
                className="flex-1 px-4 py-3 rounded-xl bg-[#061116] border border-[#0A3039] focus:border-[#00E5F0] focus:outline-none text-sm text-[#F4FFFF] placeholder:text-[#A5BEC3]/60"
              />
              <button
                type="submit"
                disabled={newsletterStatus.loading}
                className="px-5 py-3 rounded-xl cyber-btn-primary text-sm shrink-0 disabled:opacity-50"
              >
                {newsletterStatus.loading ? 'Subscribing...' : 'Subscribe'}
              </button>
            </form>
            {newsletterStatus.msg && (
              <p className="text-xs text-[#00BFA6] mt-2 flex items-center gap-1.5">
                <CheckCircle2 className="w-4 h-4" />
                {newsletterStatus.msg}
              </p>
            )}
            {newsletterStatus.err && (
              <p className="text-xs text-rose-300 mt-2">{newsletterStatus.err}</p>
            )}
          </div>
        </div>
      </section>
    </div>
  );
}
