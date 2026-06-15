import { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import axios from 'axios';
import { ArrowRight, Zap, Shield, Bot, Sparkles, TrendingUp, Search } from 'lucide-react';
import { motion } from 'framer-motion';
import ProductCard from '../components/ProductCard';

const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:5000/api';

const Home = () => {
  const [latestProducts, setLatestProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState('');
  const navigate = useNavigate();

  useEffect(() => {
    const fetchProducts = async () => {
      try {
        const res = await axios.get(`${API_URL}/products?limit=8`);
        setLatestProducts(res.data.data);
      } catch (err) {
        console.error(err);
      } finally {
        setLoading(false);
      }
    };
    fetchProducts();
  }, []);

  const handleSearch = (e) => {
    e.preventDefault();
    if (!searchQuery.trim()) return;
    navigate(`/search?q=${encodeURIComponent(searchQuery.trim())}`);
  };

  return (
    <div className="space-y-20 pb-20">
      {/* Hero Section */}
      <section className="relative overflow-hidden pt-16 pb-28 bg-gradient-to-br from-slate-900 via-violet-950 to-slate-900 text-white">
        <div className="absolute inset-0 overflow-hidden">
          <div className="absolute -top-40 -right-40 w-96 h-96 bg-violet-600/20 rounded-full blur-3xl"></div>
          <div className="absolute -bottom-40 -left-40 w-96 h-96 bg-purple-600/20 rounded-full blur-3xl"></div>
        </div>

        <div className="max-w-7xl mx-auto px-4 relative z-10">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-12 items-center">
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.6 }}
              className="space-y-8"
            >
              {/* AI Badge */}
              <div className="inline-flex items-center gap-2 bg-violet-500/20 border border-violet-500/30 text-violet-300 px-4 py-2 rounded-full text-sm font-medium">
                <Sparkles className="w-4 h-4" />
                Powered by Google Gemini AI
              </div>

              <h1 className="text-5xl lg:text-7xl font-extrabold leading-tight">
                Buy & Sell with <span className="bg-gradient-to-r from-violet-400 to-purple-400 bg-clip-text text-transparent">AI Power</span>
              </h1>

              <p className="text-xl text-slate-300 max-w-lg">
                The smartest marketplace — AI writes your listings, detects fraud, recommends prices, and finds exactly what you need.
              </p>

              {/* AI Search Bar */}
              <form onSubmit={handleSearch} className="flex gap-2 max-w-lg">
                <div className="relative flex-1">
                  <Sparkles className="absolute left-4 top-1/2 -translate-y-1/2 text-violet-400 w-5 h-5" />
                  <input
                    value={searchQuery}
                    onChange={e => setSearchQuery(e.target.value)}
                    placeholder="Try: 'iPhone under ₹30k' or 'gaming laptop'"
                    className="w-full pl-12 pr-4 py-4 bg-white/10 backdrop-blur border border-white/20 rounded-2xl text-white placeholder-white/40 focus:outline-none focus:border-violet-400 focus:bg-white/15 transition-all"
                  />
                </div>
                <button
                  type="submit"
                  className="px-6 py-4 bg-violet-600 hover:bg-violet-500 text-white font-bold rounded-2xl transition-all shadow-lg shadow-violet-900/50 flex items-center gap-2"
                >
                  <Search className="w-5 h-5" />
                </button>
              </form>

              <div className="flex flex-col sm:flex-row gap-4">
                <Link to="/shop" className="px-8 py-4 bg-white text-slate-900 font-bold rounded-xl transition-all flex items-center justify-center gap-2 shadow-xl hover:bg-slate-100">
                  Browse Marketplace
                  <ArrowRight className="w-5 h-5" />
                </Link>
                <Link to="/ai-assistant" className="px-8 py-4 bg-violet-600/30 hover:bg-violet-600/40 text-white font-bold rounded-xl transition-all border border-violet-500/40 flex items-center gap-2 justify-center">
                  <Bot className="w-5 h-5" />
                  Ask AI Assistant
                </Link>
              </div>
            </motion.div>

            <motion.div
              initial={{ opacity: 0, scale: 0.9 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ duration: 0.7, delay: 0.2 }}
              className="hidden lg:block relative"
            >
              <div className="absolute -inset-4 bg-violet-500/20 blur-3xl rounded-full"></div>
              <img
                src="https://images.unsplash.com/photo-1607082348824-0a96f2a4b9da?auto=format&fit=crop&q=80&w=2070"
                alt="AI Marketplace"
                className="rounded-3xl shadow-2xl relative z-10 border border-white/10"
              />
              {/* Floating AI Cards */}
              <div className="absolute -bottom-4 -left-4 bg-white rounded-2xl p-3 shadow-xl z-20">
                <div className="flex items-center gap-2">
                  <div className="w-8 h-8 bg-violet-100 rounded-lg flex items-center justify-center">
                    <Sparkles className="w-4 h-4 text-violet-600" />
                  </div>
                  <div>
                    <p className="text-xs font-bold text-slate-900">AI Generated</p>
                    <p className="text-xs text-slate-500">Title & Description</p>
                  </div>
                </div>
              </div>
              <div className="absolute -top-4 -right-4 bg-white rounded-2xl p-3 shadow-xl z-20">
                <div className="flex items-center gap-2">
                  <div className="w-8 h-8 bg-green-100 rounded-lg flex items-center justify-center">
                    <Shield className="w-4 h-4 text-green-600" />
                  </div>
                  <div>
                    <p className="text-xs font-bold text-slate-900">Fraud Score: 3/100</p>
                    <p className="text-xs text-green-500">Low Risk ✓</p>
                  </div>
                </div>
              </div>
            </motion.div>
          </div>
        </div>
      </section>

      {/* AI Features Section */}
      <section className="max-w-7xl mx-auto px-4">
        <div className="text-center mb-12">
          <h2 className="text-3xl font-extrabold text-slate-900 mb-3">Powered by Artificial Intelligence</h2>
          <p className="text-slate-500 max-w-xl mx-auto">Every step of your marketplace journey is enhanced by AI</p>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
          {[
            {
              icon: Sparkles,
              title: 'AI Listing Generator',
              desc: 'Upload photos and let AI write your title, description, and tags automatically.',
              color: 'bg-violet-100 text-violet-600',
              gradient: 'from-violet-50 to-purple-50'
            },
            {
              icon: TrendingUp,
              title: 'Price Recommendation',
              desc: 'Get AI-powered price suggestions based on category, brand, age and condition.',
              color: 'bg-blue-100 text-blue-600',
              gradient: 'from-blue-50 to-cyan-50'
            },
            {
              icon: Shield,
              title: 'Fraud Detection',
              desc: 'Every listing is analyzed by AI for suspicious patterns before publishing.',
              color: 'bg-green-100 text-green-600',
              gradient: 'from-green-50 to-emerald-50'
            },
            {
              icon: Bot,
              title: 'AI Buyer Assistant',
              desc: 'Chat naturally — "Show me laptops under 40k" — and get instant results.',
              color: 'bg-orange-100 text-orange-600',
              gradient: 'from-orange-50 to-amber-50'
            }
          ].map((feature, i) => (
            <motion.div
              key={i}
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              transition={{ delay: i * 0.1 }}
              viewport={{ once: true }}
              className={`bg-gradient-to-br ${feature.gradient} p-6 rounded-2xl border border-white shadow-sm hover:shadow-md transition-all`}
            >
              <div className={`w-12 h-12 ${feature.color} rounded-xl flex items-center justify-center mb-4`}>
                <feature.icon className="w-6 h-6" />
              </div>
              <h3 className="font-bold text-slate-900 mb-2">{feature.title}</h3>
              <p className="text-slate-500 text-sm leading-relaxed">{feature.desc}</p>
            </motion.div>
          ))}
        </div>
      </section>

      {/* Latest Products */}
      <section className="max-w-7xl mx-auto px-4">
        <div className="flex items-center justify-between mb-10">
          <div>
            <h2 className="text-3xl font-bold text-slate-900 flex items-center gap-2">
              <TrendingUp className="text-violet-600" />
              Newly Listed
            </h2>
            <p className="text-slate-500 mt-1">Discover what's fresh in the market</p>
          </div>
          <Link to="/shop" className="text-violet-600 font-bold flex items-center hover:underline">
            View All <ArrowRight className="w-4 h-4 ml-1" />
          </Link>
        </div>

        {loading ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {[1, 2, 3, 4].map(i => (
              <div key={i} className="animate-pulse space-y-4">
                <div className="bg-slate-200 aspect-square rounded-2xl"></div>
                <div className="h-5 bg-slate-200 rounded w-3/4"></div>
                <div className="h-4 bg-slate-200 rounded w-1/2"></div>
              </div>
            ))}
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {latestProducts.map(product => (
              <ProductCard key={product._id} product={product} />
            ))}
          </div>
        )}
      </section>

      {/* AI Assistant CTA */}
      <section className="max-w-7xl mx-auto px-4">
        <div className="bg-gradient-to-r from-violet-600 to-purple-600 rounded-3xl p-10 text-white text-center">
          <Bot className="w-14 h-14 mx-auto mb-4 opacity-90" />
          <h2 className="text-3xl font-extrabold mb-3">Can't find what you're looking for?</h2>
          <p className="text-violet-200 mb-6 max-w-md mx-auto">
            Ask our AI assistant in plain English. It understands what you need and searches the marketplace for you.
          </p>
          <Link
            to="/ai-assistant"
            className="inline-flex items-center gap-2 bg-white text-violet-600 font-bold px-8 py-4 rounded-xl hover:bg-violet-50 transition-all shadow-lg"
          >
            <Sparkles className="w-5 h-5" />
            Try AI Assistant
          </Link>
        </div>
      </section>
    </div>
  );
};

export default Home;
