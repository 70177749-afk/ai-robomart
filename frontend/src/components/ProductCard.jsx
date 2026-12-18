import { useState } from 'react';
import { Link } from 'react-router-dom';
import {
  Heart,
  GitCompare,
  ShoppingCart,
  Star,
  Eye,
  Check,
} from 'lucide-react';
import { formatPKR, truncate } from '../utils/format';
import { useCart } from '../context/CartContext';
import { useWishlist } from '../context/WishlistContext';
import { useCompare } from '../context/CompareContext';
import ImageWithFallback from './ImageWithFallback';

export default function ProductCard({ product }) {
  const { addItem } = useCart();
  const { toggleWishlist, isInWishlist } = useWishlist();
  const { toggleCompare, isInCompare } = useCompare();
  const [added, setAdded] = useState(false);

  const wishlisted = isInWishlist(product.id);
  const compared = isInCompare(product.id);
  const hasDiscount = Number(product.discount_percent || 0) > 0;
  const effectivePrice = product.discounted_price_pkr || product.price_pkr;

  const handleAdd = async () => {
    await addItem(product, 1);
    setAdded(true);
    setTimeout(() => setAdded(false), 1400);
  };

  return (
    <div className="glass-card rounded-2xl overflow-hidden flex flex-col h-full group">
      <div className="relative h-52 bg-[#061116] overflow-hidden border-b border-[#00E5F0]/15">
        <Link to={`/products/${product.id}`} className="block w-full h-full">
          <ImageWithFallback
            src={product.image_url}
            alt={product.name}
            fallbackLabel={product.category_name || 'Robotics'}
            className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
          />
        </Link>

        {/* Top Left Badges */}
        <div className="absolute top-3 left-3 flex flex-wrap gap-1.5 max-w-[75%]">
          {hasDiscount && (
            <span className="px-2.5 py-0.5 rounded-full text-[11px] font-mono font-bold bg-rose-500 text-white shadow">
              -{product.discount_percent}% OFF
            </span>
          )}
          {product.is_bestseller && (
            <span className="px-2.5 py-0.5 rounded-full text-[11px] font-semibold bg-[#00E5F0] text-[#061116]">
              Best Seller
            </span>
          )}
          <span
            className={`px-2.5 py-0.5 rounded-full text-[11px] font-medium backdrop-blur border ${
              product.availability === 'Demo In Stock'
                ? 'bg-[#071C24]/85 border-[#00BFA6]/50 text-[#00E5F0]'
                : 'bg-amber-500/20 border-amber-400/35 text-amber-200'
            }`}
          >
            {product.availability}
          </span>
        </div>

        {/* Wishlist & Compare floating controls */}
        <div className="absolute top-3 right-3 flex flex-col gap-2">
          <button
            type="button"
            onClick={() => toggleWishlist(product)}
            title={wishlisted ? 'Remove from wishlist' : 'Add to wishlist'}
            aria-label="Toggle wishlist"
            className={`p-2 rounded-xl border backdrop-blur transition ${
              wishlisted
                ? 'bg-rose-500/25 border-rose-400/60 text-rose-200'
                : 'bg-[#061116]/85 border-[#0A3039] text-[#A5BEC3] hover:text-rose-300 hover:border-rose-400/40'
            }`}
          >
            <Heart className={`w-4 h-4 ${wishlisted ? 'fill-current' : ''}`} />
          </button>
          <button
            type="button"
            onClick={() => toggleCompare(product)}
            title={compared ? 'Remove from comparison' : 'Compare product'}
            aria-label="Toggle compare"
            className={`p-2 rounded-xl border backdrop-blur transition ${
              compared
                ? 'bg-[#0A3039] border-[#00E5F0] text-[#00E5F0]'
                : 'bg-[#061116]/85 border-[#0A3039] text-[#A5BEC3] hover:text-[#00E5F0] hover:border-[#00E5F0]/50'
            }`}
          >
            <GitCompare className="w-4 h-4" />
          </button>
        </div>
      </div>

      <div className="p-5 flex-1 flex flex-col">
        <div className="flex items-center justify-between gap-2 mb-1.5">
          <span className="text-[11px] font-mono text-[#00E5F0] uppercase tracking-wider truncate">
            {product.category_name || product.product_type}
          </span>
          <div className="flex items-center gap-1 text-xs text-amber-300 shrink-0">
            <Star className="w-3.5 h-3.5 fill-amber-400 text-amber-400" />
            <span className="font-semibold">{Number(product.rating || 4.6).toFixed(1)}</span>
            <span className="text-[#A5BEC3]/60">({product.review_count || 12})</span>
          </div>
        </div>

        <Link
          to={`/products/${product.id}`}
          className="font-display font-semibold text-lg text-[#F4FFFF] hover:text-[#00E5F0] transition line-clamp-1 mb-1.5"
        >
          {product.name}
        </Link>

        <p className="text-sm text-[#A5BEC3] line-clamp-2 mb-3 flex-1">
          {truncate(product.short_description, 100)}
        </p>

        <div className="flex flex-wrap items-center gap-1.5 mb-4">
          <span className="px-2 py-0.5 rounded-md text-[11px] bg-[#061116]/80 border border-[#0A3039] text-[#F4FFFF]/90">
            {product.difficulty_level}
          </span>
          <span className="px-2 py-0.5 rounded-md text-[11px] bg-[#061116]/80 border border-[#0A3039] text-[#A5BEC3] font-mono">
            Demo Unit
          </span>
        </div>

        {/* Price Row */}
        <div className="pt-3 border-t border-[#0A3039] space-y-3">
          <div className="flex items-baseline justify-between gap-2">
            <div>
              <span className="text-lg font-display font-bold text-[#00E5F0]">
                {formatPKR(effectivePrice)}
              </span>
              {hasDiscount && (
                <span className="ml-2 text-xs text-[#A5BEC3]/60 line-through font-mono">
                  {formatPKR(product.price_pkr)}
                </span>
              )}
            </div>
            <span className="text-[11px] text-[#A5BEC3]">
              {product.stock_count} units
            </span>
          </div>

          <div className="grid grid-cols-2 gap-2">
            <Link
              to={`/products/${product.id}`}
              className="py-2 px-3 rounded-xl cyber-btn-outline text-xs font-semibold flex items-center justify-center gap-1.5"
            >
              <Eye className="w-3.5 h-3.5 text-[#00E5F0]" />
              View Details
            </Link>
            <button
              type="button"
              onClick={handleAdd}
              className={`py-2 px-3 rounded-xl text-xs font-semibold flex items-center justify-center gap-1.5 transition ${
                added
                  ? 'bg-[#00BFA6]/20 text-[#00E5F0] border border-[#00BFA6]/60'
                  : 'cyber-btn-primary'
              }`}
            >
              {added ? <Check className="w-3.5 h-3.5" /> : <ShoppingCart className="w-3.5 h-3.5" />}
              {added ? 'Added' : 'Add to Cart'}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
