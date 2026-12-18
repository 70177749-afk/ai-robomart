import { Link } from 'react-router-dom';
import { Heart, Trash2, ShoppingCart, Eye, GraduationCap } from 'lucide-react';
import { useWishlist } from '../context/WishlistContext';
import { useCart } from '../context/CartContext';
import { formatPKR } from '../utils/format';
import ImageWithFallback from '../components/ImageWithFallback';
import EmptyState from '../components/EmptyState';

export default function WishlistPage() {
  const {
    wishlist,
    removeFromWishlist,
    favoriteProjects,
    removeFavoriteProject,
  } = useWishlist();
  const { addItem } = useCart();

  const totalSaved = wishlist.length + favoriteProjects.length;

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 py-10 space-y-12">
      <div>
        <span className="text-xs font-mono uppercase tracking-widest text-rose-400 flex items-center gap-1.5">
          <Heart className="w-3.5 h-3.5" />
          Saved Hardware &amp; Project Blueprints
        </span>
        <h1 className="font-display text-3xl font-bold text-white mt-1">
          My Wishlist &amp; Favourites ({totalSaved})
        </h1>
      </div>

      {totalSaved === 0 ? (
        <EmptyState
          icon={Heart}
          title="Your wishlist & favourites are empty"
          description="Save robots, components, or robotics projects while browsing to revisit or compare them later."
          action={
            <div className="flex flex-wrap justify-center gap-3">
              <Link
                to="/student-projects"
                className="px-5 py-2.5 rounded-xl bg-cyan-400 text-navy-950 text-sm font-bold"
              >
                Explore Projects Library
              </Link>
              <Link
                to="/robotics-store"
                className="px-5 py-2.5 rounded-xl bg-electric-500 text-white text-sm font-semibold"
              >
                Browse Robotics Store
              </Link>
            </div>
          }
        />
      ) : (
        <>
          {/* Favourite Projects */}
          <section className="space-y-4">
            <h2 className="font-display text-xl font-bold text-white flex items-center gap-2">
              <GraduationCap className="w-5 h-5 text-cyan-400" />
              Favourite Robotics Projects ({favoriteProjects.length})
            </h2>

            {favoriteProjects.length === 0 ? (
              <p className="text-sm text-slate-400 glass-panel rounded-2xl p-5">
                No favourite robotics projects yet. Visit the{' '}
                <Link to="/student-projects" className="text-cyan-300 underline">
                  Projects Library
                </Link>{' '}
                to bookmark blueprints.
              </p>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                {favoriteProjects.map((project) => (
                  <div
                    key={project.id}
                    className="glass-card rounded-2xl overflow-hidden flex flex-col"
                  >
                    <Link
                      to={`/student-projects/${project.id}`}
                      className="h-44 bg-navy-950 block"
                    >
                      <ImageWithFallback
                        src={project.image_url}
                        alt={project.title}
                        className="w-full h-full object-cover"
                      />
                    </Link>
                    <div className="p-5 flex-1 flex flex-col">
                      <span className="text-[11px] font-mono text-cyan-400 mb-1">
                        {project.difficulty_level} &bull;{' '}
                        {formatPKR(project.estimated_budget_pkr || 15000)}
                      </span>
                      <Link
                        to={`/student-projects/${project.id}`}
                        className="font-display font-semibold text-lg text-white hover:text-cyan-300 mb-3"
                      >
                        {project.title}
                      </Link>
                      <div className="mt-auto flex items-center gap-2">
                        <Link
                          to={`/student-projects/${project.id}`}
                          className="flex-1 py-2 rounded-xl bg-cyan-500/20 border border-cyan-400/35 text-cyan-200 text-xs font-semibold flex items-center justify-center gap-1.5"
                        >
                          <Eye className="w-3.5 h-3.5" />
                          View Blueprint
                        </Link>
                        <button
                          type="button"
                          onClick={() => removeFavoriteProject(project.id)}
                          className="p-2 rounded-xl bg-rose-500/15 border border-rose-400/30 text-rose-300 hover:bg-rose-500/25"
                          title="Remove from Favourites"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </section>

          {/* Saved Products */}
          <section className="space-y-4">
            <h2 className="font-display text-xl font-bold text-white">
              Saved Hardware Products ({wishlist.length})
            </h2>

            {wishlist.length === 0 ? (
              <p className="text-sm text-slate-400 glass-panel rounded-2xl p-5">
                No saved hardware products yet.
              </p>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                {wishlist.map((product) => (
                  <div
                    key={product.id}
                    className="glass-card rounded-2xl overflow-hidden flex flex-col"
                  >
                    <Link to={`/products/${product.id}`} className="h-44 bg-navy-950 block">
                      <ImageWithFallback
                        src={product.image_url}
                        alt={product.name}
                        className="w-full h-full object-cover"
                      />
                    </Link>
                    <div className="p-5 flex-1 flex flex-col">
                      <Link
                        to={`/products/${product.id}`}
                        className="font-display font-semibold text-lg text-white hover:text-cyan-300"
                      >
                        {product.name}
                      </Link>
                      <span className="text-cyan-300 font-bold mt-1 mb-4">
                        {formatPKR(product.price_pkr)}
                      </span>
                      <div className="mt-auto flex items-center gap-2">
                        <button
                          type="button"
                          onClick={() => addItem(product, 1)}
                          className="flex-1 py-2 rounded-xl bg-electric-500 text-white text-xs font-semibold flex items-center justify-center gap-1.5"
                        >
                          <ShoppingCart className="w-3.5 h-3.5" />
                          Move to Cart
                        </button>
                        <button
                          type="button"
                          onClick={() => removeFromWishlist(product.id)}
                          className="p-2 rounded-xl bg-rose-500/15 border border-rose-400/30 text-rose-300 hover:bg-rose-500/25"
                          title="Remove"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </section>
        </>
      )}
    </div>
  );
}
