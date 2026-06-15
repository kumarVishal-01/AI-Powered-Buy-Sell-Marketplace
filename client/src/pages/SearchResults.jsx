import { useState, useEffect } from 'react';
import { useSearchParams, Link } from 'react-router-dom';
import axios from 'axios';
import { motion } from 'framer-motion';
import { Search, Sparkles, X, Filter, ShoppingBag } from 'lucide-react';
import ProductCard from '../components/ProductCard';

const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:5000/api';

const SearchResults = () => {
  const [searchParams] = useSearchParams();
  const query = searchParams.get('q') || '';

  const [results, setResults] = useState([]);
  const [filters, setFilters] = useState({});
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!query) return;
    setLoading(true);
    axios.post(`${API_URL}/ai/search`, { query })
      .then(res => {
        setResults(res.data.data);
        setFilters(res.data.filters);
      })
      .catch(() => setResults([]))
      .finally(() => setLoading(false));
  }, [query]);

  const activeFilters = Object.entries(filters).filter(([k, v]) => v && k !== 'keyword');

  return (
    <div className="max-w-7xl mx-auto px-4 py-10">
      {/* Header */}
      <div className="mb-8">
        <div className="flex items-center gap-3 mb-3">
          <div className="w-8 h-8 bg-violet-100 rounded-lg flex items-center justify-center">
            <Sparkles className="w-4 h-4 text-violet-600" />
          </div>
          <span className="text-xs font-bold text-violet-600 uppercase tracking-wider">AI-Powered Search</span>
        </div>
        <h1 className="text-3xl font-extrabold text-slate-900 mb-2">
          Results for <span className="text-violet-600">"{query}"</span>
        </h1>
        <p className="text-slate-500">
          {loading ? 'Analyzing your search...' : `Found ${results.length} matching products`}
        </p>
      </div>

      {/* AI Extracted Filters */}
      {!loading && activeFilters.length > 0 && (
        <motion.div
          initial={{ opacity: 0, y: -5 }}
          animate={{ opacity: 1, y: 0 }}
          className="flex flex-wrap gap-2 mb-6"
        >
          <span className="text-sm font-semibold text-slate-500 flex items-center gap-1">
            <Filter className="w-4 h-4" /> AI Extracted Filters:
          </span>
          {activeFilters.map(([key, value]) => (
            <span
              key={key}
              className="inline-flex items-center gap-1 bg-violet-100 text-violet-700 text-sm px-3 py-1 rounded-full font-medium"
            >
              <span className="text-violet-400 capitalize">{key}:</span>
              <span>{key === 'maxPrice' || key === 'minPrice' ? `₹${Number(value).toLocaleString()}` : value}</span>
            </span>
          ))}
        </motion.div>
      )}

      {/* Results */}
      {loading ? (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
          {[1, 2, 3, 4, 5, 6, 7, 8].map(i => (
            <div key={i} className="animate-pulse space-y-3">
              <div className="bg-slate-200 aspect-square rounded-2xl"></div>
              <div className="h-5 bg-slate-200 rounded w-3/4"></div>
              <div className="h-4 bg-slate-200 rounded w-1/2"></div>
            </div>
          ))}
        </div>
      ) : results.length === 0 ? (
        <div className="text-center py-24">
          <ShoppingBag className="w-16 h-16 text-slate-200 mx-auto mb-4" />
          <h3 className="text-xl font-bold text-slate-400 mb-2">No products found</h3>
          <p className="text-slate-400 mb-6">Try a different search or browse the marketplace</p>
          <Link
            to="/shop"
            className="inline-flex items-center gap-2 bg-violet-600 text-white px-6 py-3 rounded-xl font-bold hover:bg-violet-700 transition-all"
          >
            Browse All Products
          </Link>
        </div>
      ) : (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6"
        >
          {results.map(product => (
            <ProductCard key={product._id} product={product} />
          ))}
        </motion.div>
      )}
    </div>
  );
};

export default SearchResults;
