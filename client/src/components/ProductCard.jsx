import { Link } from 'react-router-dom';
import { MapPin, Tag, Sparkles, AlertTriangle } from 'lucide-react';

const getAvatarUrl = (avatar, name) => {
  if (!avatar || avatar.includes('cloudinary.com/demo/image/upload') || avatar.includes('sample.jpg')) {
    return `https://ui-avatars.com/api/?name=${encodeURIComponent(name || 'Seller')}&background=8B5CF6&color=fff&size=128&bold=true`;
  }
  return avatar;
};

const ProductCard = ({ product, compact = false }) => {
  const fraudColor = {
    High: 'border-red-200',
    Medium: 'border-yellow-200',
    Low: 'border-slate-100'
  };

  const parseTags = (tags) => {
    if (!tags) return [];
    if (Array.isArray(tags)) {
      if (tags.length === 1 && typeof tags[0] === 'string' && tags[0].startsWith('[')) {
        try {
          return JSON.parse(tags[0]);
        } catch {
          return tags;
        }
      }
      return tags;
    }
    if (typeof tags === 'string') {
      try {
        return JSON.parse(tags);
      } catch {
        return [tags];
      }
    }
    return [];
  };

  const parsedTags = parseTags(product.aiTags);

  return (
    <Link
      to={`/product/${product._id}`}
      className={`group block bg-white rounded-2xl overflow-hidden border-2 shadow-sm hover:shadow-lg transition-all duration-300 hover:-translate-y-1 ${
        fraudColor[product.fraudLevel] || 'border-slate-100'
      }`}
    >
      {/* Image */}
      <div className={`relative overflow-hidden bg-slate-100 ${compact ? 'aspect-video' : 'aspect-square'}`}>
        <img
          src={product.images?.[0]}
          alt={product.title}
          className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
        />

        {/* Badges */}
        <div className="absolute top-2 left-2 flex flex-col gap-1">
          {product.aiGenerated && (
            <span className="flex items-center gap-1 bg-violet-600 text-white text-xs font-bold px-2 py-0.5 rounded-full shadow">
              <Sparkles className="w-3 h-3" />
              AI
            </span>
          )}
          {product.fraudLevel === 'High' && (
            <span className="flex items-center gap-1 bg-red-500 text-white text-xs font-bold px-2 py-0.5 rounded-full shadow">
              <AlertTriangle className="w-3 h-3" />
              Flagged
            </span>
          )}
          {product.fraudLevel === 'Medium' && (
            <span className="flex items-center gap-1 bg-yellow-500 text-white text-xs font-bold px-2 py-0.5 rounded-full shadow">
              <AlertTriangle className="w-3 h-3" />
              Review
            </span>
          )}
        </div>

        {/* Sold overlay */}
        {product.isSold && (
          <div className="absolute inset-0 bg-black/50 flex items-center justify-center">
            <span className="bg-white text-slate-900 font-black text-lg px-4 py-2 rounded-xl rotate-12 shadow-xl">
              SOLD
            </span>
          </div>
        )}

        {/* Reserved overlay */}
        {product.isReserved && !product.isSold && (
          <div className="absolute inset-0 bg-black/40 flex items-center justify-center">
            <span className="bg-yellow-500 text-white font-black text-sm px-4 py-2 rounded-xl shadow-xl">
              RESERVED
            </span>
          </div>
        )}
      </div>

      {/* Content */}
      <div className={`${compact ? 'p-3' : 'p-4'}`}>
        <div className="flex items-center gap-2 mb-2">
          <span className="text-xs text-violet-600 font-bold bg-violet-50 px-2 py-0.5 rounded-full">
            {product.category}
          </span>
          <span className="text-xs text-slate-400 truncate">{product.condition}</span>
        </div>

        <h3 className={`font-bold text-slate-900 line-clamp-2 mb-1 ${compact ? 'text-sm' : 'text-base'}`}>
          {product.title}
        </h3>

        {/* Tags */}
        {!compact && parsedTags.length > 0 && (
          <div className="flex flex-wrap gap-1 mb-2">
            {parsedTags.slice(0, 2).map((tag, i) => (
              <span key={i} className="text-xs text-slate-400">#{tag}</span>
            ))}
          </div>
        )}

        <div className="flex items-center justify-between mt-2">
          <span className={`font-black text-slate-900 ${compact ? 'text-base' : 'text-xl'}`}>
            ₹{product.price?.toLocaleString()}
          </span>
          {product.location && (
            <div className="flex items-center text-xs text-slate-400 gap-1">
              <MapPin className="w-3 h-3" />
              <span className="truncate max-w-[80px]">{product.location}</span>
            </div>
          )}
        </div>

        {/* Seller */}
        {!compact && product.seller && (
          <div className="flex items-center gap-2 mt-3 pt-3 border-t border-slate-50">
            <img
              src={getAvatarUrl(product.seller.avatar, product.seller.name)}
              alt={product.seller.name}
              className="w-5 h-5 rounded-full object-cover"
            />
            <span className="text-xs text-slate-500 truncate">{product.seller.name}</span>
          </div>
        )}
      </div>
    </Link>
  );
};

export default ProductCard;
