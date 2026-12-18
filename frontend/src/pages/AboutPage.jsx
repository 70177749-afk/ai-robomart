import { Link } from 'react-router-dom';
import { Bot, Brain, GraduationCap, ShieldAlert, Cpu, ArrowRight, Sparkles } from 'lucide-react';

export default function AboutPage() {
  return (
    <div className="max-w-6xl mx-auto px-4 sm:px-6 py-12 space-y-10">
      <div className="glass-panel cyber-panel-circuit rounded-3xl p-8 sm:p-10 text-center border border-[#00E5F0]/25">
        <span className="text-xs font-mono uppercase tracking-widest text-[#00E5F0]">
          Cyber Robotics &amp; AI Engineering Portal
        </span>
        <h1 className="font-display text-3xl sm:text-5xl font-bold text-[#F4FFFF] mt-2 mb-4">
          About RoboMart &ndash; AI &amp; Robotics Hub
        </h1>
        <p className="text-[#A5BEC3] leading-relaxed max-w-3xl mx-auto">
          RoboMart is a university-grade full-stack robotics engineering platform uniting autonomous
          hardware catalogs, 20+ step-by-step robotics blueprints, real-time Groq AI mentoring, and
          transparent <code className="text-[#00E5F0]">scikit-learn</code> product recommendations.
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        {[
          {
            icon: Brain,
            title: 'Dual AI Intelligence',
            desc: 'Combines live Groq AI Assistant tutoring (English, Urdu, Roman Urdu) with scikit-learn TF-IDF cosine similarity & MinMaxScaler scoring.',
          },
          {
            icon: Cpu,
            title: 'Full-Stack Architecture',
            desc: 'React + Vite + Tailwind CSS cyber-circuit UI backed by FastAPI, SQLAlchemy ORM, SQLite database, and Recharts telemetry visuals.',
          },
          {
            icon: GraduationCap,
            title: '20+ Robotics Blueprints',
            desc: 'Students can inspect BOMs, PKR budgets, wiring schematics, Arduino/Python source code, compare builds, and submit new prototypes.',
          },
        ].map((card) => (
          <div key={card.title} className="glass-card rounded-2xl p-6">
            <div className="w-11 h-11 rounded-xl bg-[#061116] border border-[#00E5F0]/40 flex items-center justify-center mb-4">
              <card.icon className="w-5 h-5 text-[#00E5F0]" />
            </div>
            <h2 className="font-display font-semibold text-lg text-[#F4FFFF] mb-2">{card.title}</h2>
            <p className="text-sm text-[#A5BEC3] leading-relaxed">{card.desc}</p>
          </div>
        ))}
      </div>

      <div className="glass-panel rounded-3xl p-6 sm:p-8 border border-[#00BFA6]/35 flex flex-col sm:flex-row items-start sm:items-center gap-4">
        <ShieldAlert className="w-8 h-8 text-[#00E5F0] shrink-0" />
        <div className="flex-1">
          <h3 className="font-display font-semibold text-[#F4FFFF]">Academic Demonstration Notice</h3>
          <p className="text-sm text-[#A5BEC3] mt-1">
            All hardware listings, PKR prices, availability tags, and student team profiles on
            RoboMart are academic demonstration data. No real commercial payment processing occurs.
          </p>
        </div>
        <div className="flex flex-wrap gap-2.5 shrink-0">
          <Link
            to="/ai-assistant"
            className="px-5 py-2.5 rounded-xl cyber-btn-primary text-sm inline-flex items-center gap-1.5"
          >
            <Sparkles className="w-4 h-4" />
            AI Assistant
          </Link>
          <Link
            to="/ai-recommender"
            className="px-5 py-2.5 rounded-xl cyber-btn-outline text-sm font-semibold inline-flex items-center gap-1.5"
          >
            AI Finder <ArrowRight className="w-4 h-4" />
          </Link>
        </div>
      </div>
    </div>
  );
}
