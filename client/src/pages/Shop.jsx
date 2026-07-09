import { useState, useEffect } from 'react';
import { useSearchParams, Link } from 'react-router-dom';
import axios from 'axios';
import { Search, Filter, SlidersHorizontal, ChevronLeft, ChevronRight, Sparkles } from 'lucide-react';
import ProductCard from '../components/ProductCard';
import { useAuth } from '../context/AuthContext';

const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:5000/api';

const Shop = () => {
  const { user } = useAuth();
  const [searchParams] = useSearchParams();
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [filters, setFilters] = useState({
    search: searchParams.get('search') || searchParams.get('q') || '',
    category: searchParams.get('category') || '',
    minPrice: searchParams.get('minPrice') || '',
    maxPrice: searchParams.get('maxPrice') || '',
    sort: '-createdAt',
    page: 1
  });
  const [pagination, setPagination] = useState({ totalPages: 1, currentPage: 1 });
  const [showFilters, setShowFilters] = useState(false);
  const [aiPicks, setAiPicks] = useState([]);
  const [aiLoading, setAiLoading] = useState(true);

  useEffect(() => {
    setFilters({
      search: searchParams.get('search') || searchParams.get('q') || '',
      category: searchParams.get('category') || '',
      minPrice: searchParams.get('minPrice') || '',
      maxPrice: searchParams.get('maxPrice') || '',
      sort: '-createdAt',
      page: 1
    });
  }, [searchParams]);

  useEffect(() => {
    fetchProducts();
  }, [filters]);

  useEffect(() => {
    const fetchAiPicks = async () => {
      try {
        setAiLoading(true);
        const res = await axios.get(`${API_URL}/products/recommendations/ai-picks`);
        setAiPicks(res.data.data || []);
      } catch (err) {
        console.error('Failed to load AI Picks', err);
      } finally {
        setAiLoading(false);
      }
    };
    fetchAiPicks();
  }, [user]);

  const fetchProducts = async () => {
    setLoading(true);
    try {
      const { search, category, minPrice, maxPrice, sort, page } = filters;
      const res = await axios.get(`${API_URL}/products`, {
        params: { search, category, minPrice, maxPrice, sort, page }
      });
      setProducts(res.data.data);
      setPagination({
        totalPages: res.data.pagination.pages,
        currentPage: res.data.pagination.currentPage
      });
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const handleFilterChange = (e) => {
    setFilters({ ...filters, [e.target.name]: e.target.value, page: 1 });
  };

  const isDefaultView = !filters.search && !filters.category && !filters.minPrice && !filters.maxPrice && filters.page === 1;

  return (
    <div className="max-w-7xl mx-auto px-4 py-12">
      <div className="flex flex-col md:flex-row md:items-center justify-between mb-8 space-y-4 md:space-y-0">
        <h1 className="text-3xl font-bold text-slate-900">Explore Marketplace</h1>
        
        <div className="flex items-center space-x-4">
          <div className="relative">
            <Search className="absolute left-3 top-2.5 text-slate-400 w-5 h-5" />
            <input
              type="text"
              name="search"
              placeholder="Search anything..."
              value={filters.search}
              onChange={handleFilterChange}
              className="pl-10 pr-4 py-2 bg-white border border-slate-200 rounded-xl focus:ring-2 focus:ring-primary-500 outline-none w-full md:w-64"
            />
          </div>
          <button 
            onClick={() => setShowFilters(!showFilters)}
            className={`p-2 rounded-xl border transition-all ${showFilters ? 'bg-primary-600 text-white border-primary-600' : 'bg-white text-slate-600 border-slate-200'}`}
          >
            <SlidersHorizontal className="w-6 h-6" />
          </button>
        </div>
      </div>

      {showFilters && (
        <div className="glass p-6 rounded-2xl mb-8 grid grid-cols-1 md:grid-cols-4 gap-6 animate-in slide-in-from-top-4 duration-300">
          <div className="space-y-2">
            <label className="text-sm font-semibold text-slate-700">Category</label>
            <select
              name="category"
              value={filters.category}
              onChange={handleFilterChange}
              className="w-full p-2 bg-white border border-slate-200 rounded-lg outline-none focus:ring-1 focus:ring-primary-500"
            >
              <option value="">All Categories</option>
              <option value="Electronics">Electronics</option>
              <option value="Furniture">Furniture</option>
              <option value="Books">Books</option>
              <option value="Sports">Sports</option>
              <option value="Vehicles">Vehicles</option>
              <option value="Others">Others</option>
            </select>
          </div>

          <div className="space-y-2">
            <label className="text-sm font-semibold text-slate-700">Price Range</label>
            <div className="flex items-center space-x-2">
              <input
                type="number"
                name="minPrice"
                placeholder="Min"
                value={filters.minPrice}
                onChange={handleFilterChange}
                className="w-full p-2 bg-white border border-slate-200 rounded-lg outline-none"
              />
              <span className="text-slate-400">-</span>
              <input
                type="number"
                name="maxPrice"
                placeholder="Max"
                value={filters.maxPrice}
                onChange={handleFilterChange}
                className="w-full p-2 bg-white border border-slate-200 rounded-lg outline-none"
              />
            </div>
          </div>

          <div className="space-y-2">
            <label className="text-sm font-semibold text-slate-700">Sort By</label>
            <select
              name="sort"
              value={filters.sort}
              onChange={handleFilterChange}
              className="w-full p-2 bg-white border border-slate-200 rounded-lg outline-none"
            >
              <option value="-createdAt">Newest First</option>
              <option value="price">Price: Low to High</option>
              <option value="-price">Price: High to Low</option>
            </select>
          </div>

          <div className="flex items-end">
            <button 
              onClick={() => setFilters({ search: '', category: '', minPrice: '', maxPrice: '', sort: '-createdAt', page: 1 })}
              className="w-full py-2 text-primary-600 font-semibold hover:bg-primary-50 rounded-lg transition-colors"
            >
              Reset Filters
            </button>
          </div>
        </div>
      )}

      {/* AI Picks Section on Shop Page */}
      {isDefaultView && (aiPicks.length > 0 || aiLoading) && (
        <div className="mb-12">
          <div className="mb-6">
            <h2 className="text-2xl font-bold text-slate-900 flex items-center gap-2">
              <Sparkles className="text-violet-600 animate-pulse w-6 h-6" />
              AI Picks For You
            </h2>
            <p className="text-slate-500 text-sm mt-1">
              Personalized pre-owned recommendations powered by Gemini AI
            </p>
          </div>
          {aiLoading ? (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6 md:gap-8 animate-pulse">
              {[1, 2, 3].map(i => (
                <div key={i} className="h-80 sm:h-96 bg-slate-100 rounded-3xl"></div>
              ))}
            </div>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6 md:gap-8">
              {aiPicks.slice(0, 3).map(product => (
                <Link key={product._id} to={`/product/${product._id}`} className="block bg-white rounded-3xl border border-violet-100 shadow-md hover:shadow-xl hover:-translate-y-1 transition-all overflow-hidden flex flex-col h-full relative group">
                  <div className="h-48 sm:h-52 lg:h-48 xl:h-56 w-full relative overflow-hidden bg-slate-100">
                    <img src={product.images[0]} alt={product.title} className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500" />
                    <div className="absolute top-3 left-3 bg-gradient-to-r from-violet-600 to-indigo-600 text-white text-[10px] font-black px-2.5 py-1 rounded-full flex items-center gap-1 shadow-md">
                      <Sparkles className="w-3.5 h-3.5" />
                      AI RECOMMENDS
                    </div>
                  </div>
                  <div className="p-5 flex-1 flex flex-col justify-between">
                    <div className="space-y-2 mb-3">
                      <div className="flex items-center justify-between">
                        <span className="text-[10px] bg-slate-100 text-slate-500 font-bold uppercase tracking-wider px-2 py-0.5 rounded">
                          {product.category}
                        </span>
                        <span className="text-[10px] bg-violet-50 text-violet-600 font-bold px-2 py-0.5 rounded border border-violet-100">
                          {product.condition}
                        </span>
                      </div>
                      <h3 className="font-extrabold text-slate-800 line-clamp-1 group-hover:text-violet-600 transition-colors">
                        {product.title}
                      </h3>
                    </div>
                    <div className="text-lg font-black text-violet-600">
                      ₹{product.price.toLocaleString()}
                    </div>
                  </div>
                </Link>
              ))}
            </div>
          )}
          
          <div className="border-b border-slate-100 my-10"></div>
        </div>
      )}

      {loading ? (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-8">
          {[1, 2, 3, 4, 5, 6, 7, 8].map(i => (
            <div key={i} className="animate-pulse space-y-4">
              <div className="bg-slate-200 aspect-square rounded-2xl"></div>
              <div className="h-6 bg-slate-200 rounded w-3/4"></div>
              <div className="h-4 bg-slate-200 rounded w-1/2"></div>
            </div>
          ))}
        </div>
      ) : products.length > 0 ? (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-8">
          {products.map(product => (
            <ProductCard key={product._id} product={product} />
          ))}
        </div>
      ) : (
        <div className="text-center py-20 bg-slate-50 rounded-3xl border-2 border-dashed border-slate-200">
          <Filter className="w-16 h-16 text-slate-300 mx-auto mb-4" />
          <h3 className="text-xl font-bold text-slate-900">No products found</h3>
          <p className="text-slate-500 mt-2">Try adjusting your filters or search terms.</p>
        </div>
      )}

      {/* Pagination */}
      {pagination.totalPages > 1 && (
        <div className="flex justify-center items-center mt-12 space-x-4">
          <button
            disabled={filters.page === 1}
            onClick={() => setFilters({ ...filters, page: filters.page - 1 })}
            className="p-2 rounded-lg border border-slate-200 hover:bg-slate-50 disabled:opacity-50"
          >
            <ChevronLeft className="w-5 h-5" />
          </button>
          <span className="font-semibold text-slate-700">
            Page {filters.page} of {pagination.totalPages}
          </span>
          <button
            disabled={filters.page === pagination.totalPages}
            onClick={() => setFilters({ ...filters, page: filters.page + 1 })}
            className="p-2 rounded-lg border border-slate-200 hover:bg-slate-50 disabled:opacity-50"
          >
            <ChevronRight className="w-5 h-5" />
          </button>
        </div>
      )}
    </div>
  );
};

export default Shop;
