import { Link } from 'react-router-dom';
import { Bot, Cpu, Sparkles, Mail, ShieldAlert } from 'lucide-react';

export default function Footer() {
  return (
    <footer className="border-t border-[#00E5F0]/20 bg-[#061116]/95 mt-20 relative overflow-hidden">
      <div className="h-[1px] w-full bg-gradient-to-r from-transparent via-[#00BFA6]/50 to-transparent" />
      <div className="max-w-7xl mx-auto px-4 sm:px-6 py-12">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-8 mb-10">
          <div className="md:col-span-1">
            <Link to="/" className="flex items-center gap-2.5 mb-3">
              <div className="w-9 h-9 rounded-xl bg-[#071C24] border border-[#00E5F0]/50 flex items-center justify-center">
                <Bot className="w-5 h-5 text-[#00E5F0]" />
              </div>
              <span className="font-display font-bold text-lg text-[#F4FFFF]">
                Robo<span className="text-[#00E5F0]">Mart</span>
              </span>
            </Link>
            <p className="text-sm text-[#A5BEC3] leading-relaxed mb-3">
              Futuristic AI &amp; Robotics engineering hub for university researchers, makers, and
              students. Powered by scikit-learn &amp; live Groq AI mentoring.
            </p>
            <div className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-[#071C24] border border-[#00BFA6]/35 text-[11px] text-[#00E5F0]">
              <ShieldAlert className="w-3.5 h-3.5 shrink-0" />
              University AI Demo Platform
            </div>
          </div>

          <div>
            <h4 className="font-display font-semibold text-xs text-[#00E5F0] font-mono uppercase tracking-widest mb-3">
              Hardware Store
            </h4>
            <ul className="space-y-2 text-sm text-[#A5BEC3]">
              <li>
                <Link to="/robotics-store" className="hover:text-[#00E5F0] transition">
                  Robotics Products
                </Link>
              </li>
              <li>
                <Link to="/components-store" className="hover:text-[#00E5F0] transition">
                  Components Store
                </Link>
              </li>
              <li>
                <Link to="/compare" className="hover:text-[#00E5F0] transition">
                  Spec Comparison
                </Link>
              </li>
              <li>
                <Link to="/wishlist" className="hover:text-[#00E5F0] transition">
                  Wishlist &amp; Favourites
                </Link>
              </li>
            </ul>
          </div>

          <div>
            <h4 className="font-display font-semibold text-xs text-[#00E5F0] font-mono uppercase tracking-widest mb-3">
              AI &amp; Projects
            </h4>
            <ul className="space-y-2 text-sm text-[#A5BEC3]">
              <li>
                <Link to="/student-projects" className="hover:text-[#00E5F0] transition flex items-center gap-1.5">
                  <Cpu className="w-3.5 h-3.5 text-[#00BFA6]" />
                  Robotics Projects Library
                </Link>
              </li>
              <li>
                <Link to="/ai-assistant" className="hover:text-[#00E5F0] transition flex items-center gap-1.5">
                  <Bot className="w-3.5 h-3.5 text-[#00E5F0]" />
                  AI Robotics Assistant
                </Link>
              </li>
              <li>
                <Link to="/ai-robot-finder" className="hover:text-[#00E5F0] transition flex items-center gap-1.5">
                  <Sparkles className="w-3.5 h-3.5 text-[#00E5F0]" />
                  AI Robot Finder
                </Link>
              </li>
              <li>
                <Link to="/cart" className="hover:text-[#00E5F0] transition">
                  Inquiry Cart
                </Link>
              </li>
            </ul>
          </div>

          <div>
            <h4 className="font-display font-semibold text-xs text-[#00E5F0] font-mono uppercase tracking-widest mb-3">
              Platform
            </h4>
            <ul className="space-y-2 text-sm text-[#A5BEC3]">
              <li>
                <Link to="/about" className="hover:text-[#00E5F0] transition">
                  About Us
                </Link>
              </li>
              <li>
                <Link to="/contact" className="hover:text-[#00E5F0] transition flex items-center gap-1.5">
                  <Mail className="w-3.5 h-3.5 text-[#00E5F0]" />
                  Contact Us
                </Link>
              </li>
              <li>
                <Link to="/auth" className="hover:text-[#00E5F0] transition">
                  Login &amp; Registration
                </Link>
              </li>
            </ul>
          </div>
        </div>

        <div className="pt-6 border-t border-[#0A3039] flex flex-col sm:flex-row items-center justify-between gap-3 text-xs text-[#A5BEC3]/80">
          <p>
            &copy; {new Date().getFullYear()} RoboMart – AI &amp; Robotics Hub. Cyber Robotics &amp; AI
            Engineering Portal.
          </p>
          <p className="font-mono text-[#00BFA6]">
            All listings &amp; prices (PKR) are demonstration data only.
          </p>
        </div>
      </div>
    </footer>
  );
}
