import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import axios from 'axios';
import { ArrowRight, Zap, Shield, Clock, TrendingUp } from 'lucide-react';
import ProductCard from '../components/ProductCard';

const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:5000/api';

const Home = () => {
  const [latestProducts, setLatestProducts] = useState([]);
  const [loading, setLoading] = useState(true);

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

  return (
    <div className="space-y-20 pb-20">
      {/* Hero Section */}
      <section className="relative overflow-hidden pt-20 pb-32 bg-slate-900 text-white">
        <div className="absolute inset-0 bg-gradient-to-br from-primary-900/20 to-blue-900/20 z-0"></div>
        <div className="max-w-7xl mx-auto px-4 relative z-10 grid grid-cols-1 lg:grid-cols-2 gap-12 items-center">
          <div className="space-y-8">
            <h1 className="text-5xl lg:text-7xl font-extrabold leading-tight">
              Buy & Sell with <span className="text-primary-400">Confidence</span>
            </h1>
            <p className="text-xl text-slate-300 max-w-lg">
              Join thousands of users in our modern marketplace. Find unique products or start your own shop in minutes.
            </p>
            <div className="flex flex-col sm:flex-row gap-4">
              <Link to="/shop" className="px-8 py-4 bg-primary-600 hover:bg-primary-700 text-white font-bold rounded-xl transition-all flex items-center justify-center space-x-2 shadow-xl shadow-primary-900/40">
                <span>Browse Marketplace</span>
                <ArrowRight className="w-5 h-5" />
              </Link>
              <Link to="/register" className="px-8 py-4 bg-white/10 hover:bg-white/20 text-white font-bold rounded-xl transition-all backdrop-blur-sm border border-white/10">
                Start Selling
              </Link>
            </div>
          </div>
          
          <div className="hidden lg:block relative">
            <div className="absolute -inset-4 bg-primary-500/20 blur-3xl rounded-full"></div>
            <img 
              src="https://images.unsplash.com/photo-1607082348824-0a96f2a4b9da?auto=format&fit=crop&q=80&w=2070" 
              alt="Marketplace Hero" 
              className="rounded-3xl shadow-2xl relative z-10 border border-white/10"
            />
          </div>
        </div>
      </section>

      {/* Features Section */}
      <section className="max-w-7xl mx-auto px-4 grid grid-cols-1 md:grid-cols-3 gap-8">
        {[
          { icon: Zap, title: 'Instant Messaging', desc: 'Chat directly with buyers and sellers in real-time.' },
          { icon: Shield, title: 'Secure Payments', desc: 'Safe transactions powered by Razorpay integration.' },
          { icon: Clock, title: 'Fast Listing', desc: 'List your products in less than 60 seconds.' }
        ].map((feature, i) => (
          <div key={i} className="glass p-8 rounded-3xl space-y-4 hover:shadow-lg transition-all border-slate-100">
            <div className="w-14 h-14 bg-primary-100 rounded-2xl flex items-center justify-center text-primary-600">
              <feature.icon className="w-8 h-8" />
            </div>
            <h3 className="text-xl font-bold text-slate-900">{feature.title}</h3>
            <p className="text-slate-600 leading-relaxed">{feature.desc}</p>
          </div>
        ))}
      </section>

      {/* Latest Products */}
      <section className="max-w-7xl mx-auto px-4">
        <div className="flex items-center justify-between mb-10">
          <div>
            <h2 className="text-3xl font-bold text-slate-900 flex items-center space-x-2">
              <TrendingUp className="text-primary-600" />
              <span>Newly Listed</span>
            </h2>
            <p className="text-slate-500 mt-1">Discover what's fresh in the market</p>
          </div>
          <Link to="/shop" className="text-primary-600 font-bold flex items-center hover:underline">
            View All <ArrowRight className="w-4 h-4 ml-1" />
          </Link>
        </div>

        {loading ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-8">
            {[1, 2, 3, 4].map(i => (
              <div key={i} className="animate-pulse space-y-4">
                <div className="bg-slate-200 aspect-square rounded-2xl"></div>
                <div className="h-6 bg-slate-200 rounded w-3/4"></div>
                <div className="h-4 bg-slate-200 rounded w-1/2"></div>
              </div>
            ))}
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-8">
            {latestProducts.map(product => (
              <ProductCard key={product._id} product={product} />
            ))}
          </div>
        )}
      </section>
    </div>
  );
};

export default Home;
