import { Link } from 'react-router-dom';
import { MapPin, Tag } from 'lucide-react';

const ProductCard = ({ product }) => {
  return (
    <Link 
      to={`/product/${product._id}`} 
      className="group glass rounded-3xl overflow-hidden card-hover block border-slate-100"
    >
      <div className="relative aspect-square overflow-hidden">
        <img 
          src={product.images[0]} 
          alt={product.title} 
          className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-500"
        />
        <div className="absolute top-4 left-4">
          <span className="bg-white/90 backdrop-blur px-3 py-1 rounded-full text-xs font-bold text-primary-600 shadow-sm">
            {product.category}
          </span>
        </div>
      </div>
      
      <div className="p-5 space-y-3">
        <div className="flex justify-between items-start">
          <h3 className="font-bold text-slate-800 line-clamp-1 group-hover:text-primary-600 transition-colors">
            {product.title}
          </h3>
          <span className="text-sm font-medium text-slate-400">
            {product.condition}
          </span>
        </div>
        
        <div className="flex items-center text-slate-500 text-xs space-x-4">
          <div className="flex items-center">
            <MapPin className="w-3 h-3 mr-1" />
            <span>{product.location}</span>
          </div>
          <div className="flex items-center">
            <Tag className="w-3 h-3 mr-1" />
            <span>{product.seller?.name?.split(' ')[0]}</span>
          </div>
        </div>

        <div className="flex items-center justify-between pt-2 border-t border-slate-50">
          <span className="text-xl font-extrabold text-slate-900">
            ₹{product.price.toLocaleString()}
          </span>
          <button className="text-sm font-bold text-primary-600 bg-primary-50 px-3 py-1 rounded-lg group-hover:bg-primary-600 group-hover:text-white transition-all">
            View Details
          </button>
        </div>
      </div>
    </Link>
  );
};

export default ProductCard;
