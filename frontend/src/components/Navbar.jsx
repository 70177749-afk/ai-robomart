import { useState } from 'react';
import { Link, NavLink, useNavigate } from 'react-router-dom';
import {
  Bot,
  Search,
  ShoppingCart,
  Heart,
  GitCompare,
  Sparkles,
  User,
  LogOut,
  ShieldCheck,
  Menu,
  X,
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { useCart } from '../context/CartContext';
import { useWishlist } from '../context/WishlistContext';
import { useCompare } from '../context/CompareContext';

const navLinks = [
  { to: '/', label: 'Home' },
  { to: '/robotics-store', label: 'Robotics Products' },
  { to: '/components-store', label: 'Components' },
  { to: '/student-projects', label: 'Student Projects' },
  { to: '/ai-robot-finder', label: 'AI Finder' },
  { to: '/ai-assistant', label: 'AI Assistant', highlight: true },
  { to: '/compare', label: 'Compare' },
];

export default function Navbar() {
  const { user, isAuthenticated, isAdmin, logout } = useAuth();
  const { totalCount } = useCart();
  const { wishlist, favoriteProjects } = useWishlist();
  const { compareItems, compareProjects } = useCompare();
  const totalWishlist = wishlist.length + favoriteProjects.length;
  const totalCompare = compareItems.length + compareProjects.length;
  const [query, setQuery] = useState('');
  const [mobileOpen, setMobileOpen] = useState(false);
  const navigate = useNavigate();

  const handleSearch = (e) => {
    e.preventDefault();
    const trimmed = query.trim();
    if (!trimmed) return;
    navigate(`/robotics-store?q=${encodeURIComponent(trimmed)}`);
    setMobileOpen(false);
  };

  return (
    <header className="sticky top-0 z-40 border-b border-[#00E5F0]/20 bg-[#061116]/92 backdrop-blur-xl">
      <div className="h-[2px] w-full bg-gradient-to-r from-transparent via-[#00E5F0]/60 to-transparent" />
      <div className="max-w-7xl mx-auto px-4 sm:px-6">
        <div className="flex items-center justify-between h-16 gap-3">
          {/* Logo */}
          <Link to="/" className="flex items-center gap-2.5 shrink-0 group">
            <div className="w-9 h-9 rounded-xl bg-[#071C24] border border-[#00E5F0]/50 flex items-center justify-center group-hover:border-[#00E5F0] group-hover:shadow-glow-cyan transition">
              <Bot className="w-5 h-5 text-[#00E5F0]" />
            </div>
            <div className="leading-tight">
              <span className="font-display font-bold text-lg text-[#F4FFFF] tracking-tight block">
                Robo<span className="text-[#00E5F0]">Mart</span>
              </span>
              <span className="text-[10px] font-mono uppercase tracking-widest text-[#A5BEC3] hidden sm:block">
                AI &amp; Robotics Hub
              </span>
            </div>
          </Link>

          {/* Desktop Navigation */}
          <nav className="hidden lg:flex items-center gap-1">
            {navLinks.map((link) => (
              <NavLink
                key={link.to}
                to={link.to}
                end={link.to === '/'}
                className={({ isActive }) =>
                  `px-3 py-1.5 rounded-lg text-[13px] font-medium transition flex items-center gap-1.5 border ${
                    isActive
                      ? 'bg-[#0A3039] text-[#00E5F0] border-[#00E5F0]/45'
                      : link.highlight
                      ? 'text-[#00E5F0] border-[#00E5F0]/25 bg-[#071C24]/70 hover:border-[#00E5F0]/60 hover:bg-[#0A3039]/80'
                      : 'text-[#A5BEC3] border-transparent hover:text-[#F4FFFF] hover:border-[#00E5F0]/25 hover:bg-[#071C24]/80'
                  }`
                }
              >
                {link.highlight && <Sparkles className="w-3.5 h-3.5 text-[#00E5F0]" />}
                {link.label}
              </NavLink>
            ))}
          </nav>

          {/* Global Search */}
          <form onSubmit={handleSearch} className="hidden xl:flex items-center relative w-52">
            <Search className="w-4 h-4 text-[#A5BEC3] absolute left-3 pointer-events-none" />
            <input
              type="text"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search robots, parts..."
              className="w-full pl-9 pr-3 py-1.5 rounded-lg bg-[#071C24] border border-[#0A3039] focus:border-[#00E5F0]/70 focus:outline-none text-sm text-[#F4FFFF] placeholder:text-[#A5BEC3]/60"
            />
          </form>

          {/* Right Action Icons */}
          <div className="flex items-center gap-1 sm:gap-1.5">
            <Link
              to="/compare"
              title="Compare Products & Projects"
              className="relative p-2 rounded-lg text-[#A5BEC3] hover:text-[#00E5F0] hover:bg-[#071C24] border border-transparent hover:border-[#00E5F0]/25 transition"
            >
              <GitCompare className="w-5 h-5" />
              {totalCompare > 0 && (
                <span className="absolute -top-0.5 -right-0.5 w-4 h-4 rounded-full bg-[#00E5F0] text-[#061116] text-[10px] font-bold flex items-center justify-center">
                  {totalCompare}
                </span>
              )}
            </Link>

            <Link
              to="/wishlist"
              title="Wishlist & Favourites"
              className="relative p-2 rounded-lg text-[#A5BEC3] hover:text-rose-300 hover:bg-[#071C24] border border-transparent hover:border-rose-400/30 transition"
            >
              <Heart className="w-5 h-5" />
              {totalWishlist > 0 && (
                <span className="absolute -top-0.5 -right-0.5 w-4 h-4 rounded-full bg-rose-400 text-[#061116] text-[10px] font-bold flex items-center justify-center">
                  {totalWishlist}
                </span>
              )}
            </Link>

            <Link
              to="/cart"
              title="Cart & Inquiry"
              className="relative p-2 rounded-lg text-[#A5BEC3] hover:text-[#00E5F0] hover:bg-[#071C24] border border-transparent hover:border-[#00E5F0]/25 transition"
            >
              <ShoppingCart className="w-5 h-5" />
              {totalCount > 0 && (
                <span className="absolute -top-0.5 -right-0.5 w-4 h-4 rounded-full bg-[#00BFA6] text-[#061116] text-[10px] font-bold flex items-center justify-center">
                  {totalCount}
                </span>
              )}
            </Link>

            {isAdmin && (
              <Link
                to="/admin"
                className="hidden sm:flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg bg-amber-500/15 border border-amber-400/35 text-amber-300 text-xs font-semibold hover:bg-amber-500/25 transition"
              >
                <ShieldCheck className="w-4 h-4" />
                Admin
              </Link>
            )}

            {isAuthenticated ? (
              <div className="hidden sm:flex items-center gap-1.5">
                <Link
                  to="/dashboard"
                  className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-[#071C24] hover:bg-[#0A3039] border border-[#00E5F0]/30 text-xs font-medium text-[#F4FFFF] transition"
                >
                  <User className="w-3.5 h-3.5 text-[#00E5F0]" />
                  <span className="max-w-[85px] truncate">{user.full_name.split(' ')[0]}</span>
                </Link>
                <button
                  type="button"
                  onClick={logout}
                  title="Logout"
                  className="p-2 rounded-lg text-[#A5BEC3] hover:text-rose-300 hover:bg-[#071C24] transition"
                >
                  <LogOut className="w-4 h-4" />
                </button>
              </div>
            ) : (
              <Link
                to="/auth"
                className="hidden sm:inline-flex items-center px-3.5 py-1.5 rounded-lg cyber-btn-primary text-xs"
              >
                Sign In
              </Link>
            )}

            <button
              type="button"
              onClick={() => setMobileOpen((v) => !v)}
              className="lg:hidden p-2 rounded-lg text-[#A5BEC3] hover:text-[#00E5F0] hover:bg-[#071C24] border border-[#0A3039]"
              aria-label="Toggle Menu"
            >
              {mobileOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
            </button>
          </div>
        </div>

        {/* Mobile Drawer */}
        {mobileOpen && (
          <div className="lg:hidden py-4 border-t border-[#0A3039] space-y-3">
            <form onSubmit={handleSearch} className="relative">
              <Search className="w-4 h-4 text-[#A5BEC3] absolute left-3 top-2.5" />
              <input
                type="text"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Search robots, Arduino, sensors..."
                className="w-full pl-9 pr-3 py-2 rounded-lg bg-[#071C24] border border-[#0A3039] focus:border-[#00E5F0] text-sm text-[#F4FFFF]"
              />
            </form>

            <div className="grid grid-cols-2 gap-2">
              {navLinks.map((link) => (
                <Link
                  key={link.to}
                  to={link.to}
                  onClick={() => setMobileOpen(false)}
                  className="px-3 py-2 rounded-lg bg-[#071C24] border border-[#0A3039] text-sm text-[#F4FFFF] hover:border-[#00E5F0]/50"
                >
                  {link.label}
                </Link>
              ))}
              <Link
                to="/about"
                onClick={() => setMobileOpen(false)}
                className="px-3 py-2 rounded-lg bg-[#071C24] border border-[#0A3039] text-sm text-[#F4FFFF] hover:border-[#00E5F0]/50"
              >
                About Us
              </Link>
              <Link
                to="/contact"
                onClick={() => setMobileOpen(false)}
                className="px-3 py-2 rounded-lg bg-[#071C24] border border-[#0A3039] text-sm text-[#F4FFFF] hover:border-[#00E5F0]/50"
              >
                Contact Us
              </Link>
            </div>

            <div className="flex items-center justify-between pt-2 border-t border-[#0A3039]">
              {isAuthenticated ? (
                <div className="flex items-center gap-2">
                  <Link
                    to="/dashboard"
                    onClick={() => setMobileOpen(false)}
                    className="px-3 py-1.5 rounded-lg bg-[#0A3039] text-xs text-[#00E5F0]"
                  >
                    Dashboard ({user.full_name.split(' ')[0]})
                  </Link>
                  {isAdmin && (
                    <Link
                      to="/admin"
                      onClick={() => setMobileOpen(false)}
                      className="px-3 py-1.5 rounded-lg bg-amber-500/20 text-xs text-amber-300"
                    >
                      Admin
                    </Link>
                  )}
                  <button
                    type="button"
                    onClick={() => {
                      logout();
                      setMobileOpen(false);
                    }}
                    className="px-3 py-1.5 rounded-lg bg-rose-500/15 text-xs text-rose-300"
                  >
                    Logout
                  </button>
                </div>
              ) : (
                <Link
                  to="/auth"
                  onClick={() => setMobileOpen(false)}
                  className="w-full text-center py-2 rounded-lg cyber-btn-primary text-sm"
                >
                  Sign In / Register
                </Link>
              )}
            </div>
          </div>
        )}
      </div>
    </header>
  );
}
