import { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import axios from 'axios';
import {
  ArrowRight, Shield, Bot, Sparkles, TrendingUp, Search,
  Leaf, BadgePercent, HeartHandshake, Laptop, Package, Car,
  BookOpen, Tag, ShoppingBag
} from 'lucide-react';
import { motion } from 'framer-motion';
import ProductCard from '../components/ProductCard';
import { useAuth } from '../context/AuthContext';

const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:5000/api';

const Home = () => {
  const { user } = useAuth();
  const [latestProducts, setLatestProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState('');
  const navigate = useNavigate();

  const [aiPicks, setAiPicks] = useState([]);
  const [historyProducts, setHistoryProducts] = useState([]);
  const [aiLoading, setAiLoading] = useState(true);
  const [historyLoading, setHistoryLoading] = useState(false);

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

  useEffect(() => {
    const fetchHistoryRecs = async () => {
      if (!user) {
        setHistoryProducts([]);
        return;
      }
      try {
        setHistoryLoading(true);
        const res = await axios.get(`${API_URL}/products/recommendations/previous-purchases`);
        setHistoryProducts(res.data.data || []);
      } catch (err) {
        console.error('Failed to load history recommendations', err);
      } finally {
        setHistoryLoading(false);
      }
    };
    fetchHistoryRecs();
  }, [user]);

  const handleSearch = (e) => {
    e.preventDefault();
    if (!searchQuery.trim()) return;
    navigate(`/search?q=${encodeURIComponent(searchQuery.trim())}`);
  };

  return (
    <div className="space-y-24 pb-24 bg-slate-50/50">
      {/* Hero Section */}
      <section className="relative overflow-hidden pt-20 pb-32 bg-gradient-to-br from-slate-900 via-violet-950 to-slate-900 text-white">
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
                <Sparkles className="w-4 h-4 animate-pulse" />
                AI-Powered Second-Hand Marketplace
              </div>

              <h1 className="text-5xl lg:text-7xl font-extrabold leading-tight tracking-tight">
                Buy & Sell <span className="bg-gradient-to-r from-violet-400 to-purple-400 bg-clip-text text-transparent">Pre-Owned</span> Items
              </h1>

              <p className="text-xl text-slate-300 max-w-lg leading-relaxed">
                Give used goods a second life. List items in seconds with AI descriptions, check condition ratings, and bargain with our smart chat assistant.
              </p>

              {/* AI Search Bar */}
              <form onSubmit={handleSearch} className="flex gap-2 max-w-lg">
                <div className="relative flex-1">
                  <Sparkles className="absolute left-4 top-1/2 -translate-y-1/2 text-violet-400 w-5 h-5" />
                  <input
                    value={searchQuery}
                    onChange={e => setSearchQuery(e.target.value)}
                    placeholder="Try: 'used iPhone 13', 'thrift jacket', or 'study table'"
                    className="w-full pl-12 pr-4 py-4 bg-white/10 backdrop-blur border border-white/20 rounded-2xl text-white placeholder-white/40 focus:outline-none focus:border-violet-400 focus:bg-white/15 transition-all shadow-inner"
                  />
                </div>
                <button
                  type="submit"
                  className="px-6 py-4 bg-violet-600 hover:bg-violet-500 text-white font-bold rounded-2xl transition-all shadow-lg shadow-violet-900/50 flex items-center gap-2 cursor-pointer"
                >
                  <Search className="w-5 h-5" />
                </button>
              </form>

              <div className="flex flex-col sm:flex-row gap-4 pt-2">
                <Link to="/shop" className="px-8 py-4 bg-white text-slate-900 font-extrabold rounded-xl transition-all flex items-center justify-center gap-2 shadow-xl hover:bg-slate-100">
                  Explore Pre-Loved Goods
                  <ArrowRight className="w-5 h-5" />
                </Link>
                <Link to="/create-product" className="px-8 py-4 bg-violet-600 hover:bg-violet-500 text-white font-extrabold rounded-xl transition-all flex items-center gap-2 justify-center shadow-lg shadow-violet-900/50 border border-violet-500/40">
                  <Tag className="w-5 h-5" />
                  Sell an Item
                </Link>
              </div>
            </motion.div>

            <motion.div
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ duration: 0.7, delay: 0.2 }}
              className="hidden lg:block relative"
            >
              <div className="absolute -inset-4 bg-violet-500/20 blur-3xl rounded-full"></div>
              <img
                src="https://images.unsplash.com/photo-1523275335684-37898b6baf30?q=80&w=2070&auto=format&fit=crop"
                alt="Pre-owned watch"
                className="rounded-3xl shadow-2xl relative z-10 border border-white/10 object-cover w-full h-[450px]"
              />
              {/* Floating AI Cards */}
              <div className="absolute -bottom-4 -left-4 bg-white rounded-2xl p-4 shadow-xl z-20 border border-slate-100">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 bg-violet-100 rounded-xl flex items-center justify-center">
                    <Sparkles className="w-5 h-5 text-violet-600" />
                  </div>
                  <div>
                    <p className="text-sm font-black text-slate-900">AI Valuation Check</p>
                    <p className="text-xs text-slate-500">Suggested price based on age & wear</p>
                  </div>
                </div>
              </div>
              <div className="absolute -top-4 -right-4 bg-white rounded-2xl p-4 shadow-xl z-20 border border-slate-100">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 bg-emerald-100 rounded-xl flex items-center justify-center">
                    <Shield className="w-5 h-5 text-emerald-600" />
                  </div>
                  <div>
                    <p className="text-sm font-black text-slate-900">Condition Verified</p>
                    <p className="text-xs text-emerald-600 font-semibold">Gently Used - Excellent ✓</p>
                  </div>
                </div>
              </div>
            </motion.div>
          </div>
        </div>
      </section>

      {/* Pre-Owned Categories */}
      <section className="max-w-7xl mx-auto px-4">
        <div className="text-center mb-12">
          <h2 className="text-3xl font-extrabold text-slate-900 mb-3">
            Browse Popular Pre-Owned Categories
          </h2>
          <p className="text-slate-500 max-w-xl mx-auto">
            Find high-quality second-hand items across our most popular categories at unbeatable prices.
          </p>
        </div>
        <div className="grid grid-cols-2 md:grid-cols-5 gap-6">
          {[
            { name: 'Electronics', icon: Laptop, color: 'from-blue-500 to-cyan-500', count: 'Phones, Laptops, Gadgets' },
            { name: 'Furniture', icon: Package, color: 'from-amber-500 to-orange-500', count: 'Desks, Chairs, Tables' },
            { name: 'Vehicles', icon: Car, color: 'from-emerald-500 to-teal-500', count: 'Cars, Bikes, Scooters' },
            { name: 'Books', icon: BookOpen, color: 'from-violet-500 to-purple-500', count: 'Textbooks, Novels, Comics' },
            { name: 'Others', icon: Sparkles, color: 'from-pink-500 to-rose-500', count: 'Sports, Hobbies, Gear' },
          ].map((cat, i) => (
            <Link
              key={i}
              to={`/shop?category=${cat.name}`}
              className="group bg-white p-6 rounded-3xl border border-slate-100 shadow-sm hover:shadow-xl hover:-translate-y-1 transition-all text-center flex flex-col items-center justify-center cursor-pointer"
            >
              <div className={`w-14 h-14 rounded-2xl bg-gradient-to-br ${cat.color} text-white flex items-center justify-center mb-4 group-hover:scale-110 transition-all shadow-md`}>
                <cat.icon className="w-6 h-6" />
              </div>
              <h3 className="font-extrabold text-slate-800 text-lg mb-1 group-hover:text-violet-600 transition-colors">{cat.name}</h3>
              <p className="text-xs text-slate-400">{cat.count}</p>
            </Link>
          ))}
        </div>
      </section>

      {/* Why Second-Hand Section */}
      <section className="max-w-7xl mx-auto px-4">
        <div className="bg-slate-900 text-white rounded-3xl p-8 md:p-16 relative overflow-hidden">
          <div className="absolute inset-0 overflow-hidden opacity-30">
            <div className="absolute -top-40 -left-40 w-96 h-96 bg-emerald-600/20 rounded-full blur-3xl"></div>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-12 items-center relative z-10">
            <div className="space-y-6">
              <span className="inline-flex items-center gap-1.5 bg-emerald-500/20 text-emerald-300 border border-emerald-500/30 text-xs font-bold px-3 py-1.5 rounded-full">
                <Leaf className="w-3.5 h-3.5" />
                Go Green, Save Money
              </span>
              <h2 className="text-3xl md:text-5xl font-extrabold leading-tight">
                Why Choose Pre-Owned?
              </h2>
              <p className="text-slate-300 leading-relaxed text-lg">
                By choosing pre-loved items, you're not just saving up to 70% off original retail prices—you're also keeping quality products in use and reducing landfills and carbon emissions.
              </p>
              <div className="space-y-6 pt-4">
                <div className="flex gap-4">
                  <div className="mt-1 bg-emerald-500/10 text-emerald-400 p-2.5 rounded-xl h-fit border border-emerald-500/20">
                    <Leaf className="w-6 h-6" />
                  </div>
                  <div>
                    <h4 className="font-bold text-lg text-white">Eco-Friendly Shopping</h4>
                    <p className="text-sm text-slate-400">Reduce waste by participating in the circular economy, extending the lifespan of products.</p>
                  </div>
                </div>
                <div className="flex gap-4">
                  <div className="mt-1 bg-blue-500/10 text-blue-400 p-2.5 rounded-xl h-fit border border-blue-500/20">
                    <BadgePercent className="w-6 h-6" />
                  </div>
                  <div>
                    <h4 className="font-bold text-lg text-white">Great Bargains</h4>
                    <p className="text-sm text-slate-400">Find flagship and high-end brands at small-budget costs, fully tested by pre-listing audits.</p>
                  </div>
                </div>
                <div className="flex gap-4">
                  <div className="mt-1 bg-violet-500/10 text-violet-400 p-2.5 rounded-xl h-fit border border-violet-500/20">
                    <HeartHandshake className="w-6 h-6" />
                  </div>
                  <div>
                    <h4 className="font-bold text-lg text-white">AI-Audited Trust</h4>
                    <p className="text-sm text-slate-400">We check reviews, scan photos, and audit used descriptions to filter fake accounts and details.</p>
                  </div>
                </div>
              </div>
            </div>
            <div className="relative">
              <div className="absolute -inset-2 bg-gradient-to-tr from-emerald-500/20 to-violet-500/20 blur-2xl rounded-3xl"></div>
              <img
                src="https://images.unsplash.com/photo-1558981806-ec527fa84c39?auto=format&fit=crop&q=80&w=2070"
                alt="Pre-owned motorcycle vehicle"
                className="rounded-3xl shadow-2xl border border-slate-800 relative z-10 w-full h-[450px] object-cover"
              />
            </div>
          </div>
        </div>
      </section>

      {/* How it Works Section */}
      <section className="max-w-7xl mx-auto px-4">
        <div className="text-center mb-12">
          <h2 className="text-3xl font-extrabold text-slate-900 mb-3">How It Works</h2>
          <p className="text-slate-500 max-w-xl mx-auto">Buying and selling old products has never been this simple.</p>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
          {[
            {
              step: '01',
              title: 'Snap & List Pre-loved Items',
              desc: 'Upload a picture of your old item. Our Gemini AI analyzes the image to suggest a fair condition grade and write your listing copy instantly.',
              color: 'border-blue-100 hover:border-blue-200'
            },
            {
              step: '02',
              title: 'Set the Perfect Price',
              desc: 'AI recommends a optimal price range based on the items brand, age, and condition to help you get the best deal and sell faster.',
              color: 'border-violet-100 hover:border-violet-200'
            },
            {
              step: '03',
              title: 'Transact with Confidence',
              desc: 'Chat directly, make and accept offers, and secure the item using our reservation and purchase verification system.',
              color: 'border-emerald-100 hover:border-emerald-200'
            }
          ].map((item, idx) => (
            <div key={idx} className={`bg-white p-8 rounded-3xl border-2 ${item.color} shadow-sm relative overflow-hidden transition-all duration-300 hover:shadow-md`}>
              <span className="text-6xl font-black bg-gradient-to-br from-slate-100 to-slate-200 bg-clip-text text-transparent absolute right-4 top-4 select-none">
                {item.step}
              </span>
              <h3 className="font-extrabold text-slate-900 text-lg mb-3 relative z-10">{item.title}</h3>
              <p className="text-slate-500 text-sm leading-relaxed relative z-10">{item.desc}</p>
            </div>
          ))}
        </div>
      </section>

      {/* AI Smart Features Section */}
      <section className="max-w-7xl mx-auto px-4">
        <div className="text-center mb-12">
          <h2 className="text-3xl font-extrabold text-slate-900 mb-3">AI features built for Used Gear</h2>
          <p className="text-slate-500 max-w-xl mx-auto">Every step of your trading journey is guided and verified by Google Gemini AI</p>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
          {[
            {
              icon: Sparkles,
              title: 'AI Listing Generator',
              desc: 'Upload used item photos and let AI write descriptive titles, complete details, and search tags automatically.',
              color: 'bg-violet-100 text-violet-600',
              gradient: 'from-violet-50 to-purple-50'
            },
            {
              icon: TrendingUp,
              title: 'Fair Pricing Auditor',
              desc: 'Get smart used pricing recommendations based on brand, age, condition, and market depreciation.',
              color: 'bg-blue-100 text-blue-600',
              gradient: 'from-blue-50 to-cyan-50'
            },
            {
              icon: Shield,
              title: 'Anti-Fraud Scanner',
              desc: 'Every pre-owned listing is scanned by AI to cross-verify descriptions, identify suspicious images, and filter spammers.',
              color: 'bg-green-100 text-green-600',
              gradient: 'from-green-50 to-emerald-50'
            },
            {
              icon: Bot,
              title: 'AI Buying Assistant',
              desc: 'Search naturally: chat "find a clean used study desk under ₹2,000" and get instant recommendations.',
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
              className={`bg-gradient-to-br ${feature.gradient} p-6 rounded-3xl border border-white shadow-sm hover:shadow-md transition-all`}
            >
              <div className={`w-12 h-12 ${feature.color} rounded-2xl flex items-center justify-center mb-4`}>
                <feature.icon className="w-6 h-6" />
              </div>
              <h3 className="font-extrabold text-slate-900 mb-2">{feature.title}</h3>
              <p className="text-slate-500 text-sm leading-relaxed">{feature.desc}</p>
            </motion.div>
          ))}
        </div>
      </section>

      {/* Based on Your Purchase History */}
      {historyProducts.length > 0 && (
        <section className="max-w-7xl mx-auto px-4">
          <div className="mb-10">
            <h2 className="text-3xl font-extrabold text-slate-900 flex items-center gap-2">
              <ShoppingBag className="text-violet-600" />
              Similar to Your Previous Purchases
            </h2>
            <p className="text-slate-500 mt-1">Products recommended based on your buying history</p>
          </div>
          {historyLoading ? (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6 animate-pulse">
              {[1, 2, 3, 4].map(i => (
                <div key={i} className="h-72 bg-slate-100 rounded-3xl"></div>
              ))}
            </div>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
              {historyProducts.map(product => (
                <ProductCard key={product._id} product={product} />
              ))}
            </div>
          )}
        </section>
      )}

      {/* AI Picks for You */}
      {(aiPicks.length > 0 || aiLoading) && (
        <section className="max-w-7xl mx-auto px-4">
          <div className="mb-10">
            <h2 className="text-3xl font-extrabold text-slate-900 flex items-center gap-2">
              <Sparkles className="text-violet-600 animate-pulse" />
              AI Top Picks For You
            </h2>
            <p className="text-slate-500 mt-1 flex items-center gap-1">
              <Sparkles className="w-3.5 h-3.5 text-violet-500" /> Handpicked value finds powered by Gemini AI, custom-selected for your profile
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
              {aiPicks.map(product => (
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
        </section>
      )}

      {/* Latest Products */}
      <section className="max-w-7xl mx-auto px-4">
        <div className="flex items-center justify-between mb-10">
          <div>
            <h2 className="text-3xl font-bold text-slate-900 flex items-center gap-2">
              <TrendingUp className="text-violet-600" />
              Curated Pre-Owned Listings
            </h2>
            <p className="text-slate-500 mt-1">Discover recently added second-hand products in your area</p>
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
        <div className="bg-gradient-to-r from-violet-600 to-purple-600 rounded-3xl p-10 text-white text-center relative overflow-hidden">
          <div className="absolute -right-20 -bottom-20 w-80 h-80 bg-white/5 rounded-full blur-2xl"></div>
          <Bot className="w-14 h-14 mx-auto mb-4 opacity-90" />
          <h2 className="text-3xl font-extrabold mb-3">Can't find the right used gear?</h2>
          <p className="text-violet-200 mb-6 max-w-md mx-auto">
            Ask our AI assistant in natural language. It searches the entire pre-owned catalog and matches conditions, models, and budgets for you.
          </p>
          <Link
            to="/ai-assistant"
            className="inline-flex items-center gap-2 bg-white text-violet-600 font-bold px-8 py-4 rounded-xl hover:bg-violet-50 transition-all shadow-lg"
          >
            <Sparkles className="w-5 h-5" />
            Try AI Search Assistant
          </Link>
        </div>
      </section>
    </div>
  );
};

export default Home;
