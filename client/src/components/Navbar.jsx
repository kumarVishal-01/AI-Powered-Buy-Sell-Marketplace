import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { ShoppingBag, MessageSquare, LogOut, PlusCircle, Bot, Package, Shield, Sparkles } from 'lucide-react';

const getAvatarUrl = (u) => {
  if (!u) return '';
  if (!u.avatar || u.avatar.includes('cloudinary.com/demo/image/upload') || u.avatar.includes('sample.jpg')) {
    return `https://ui-avatars.com/api/?name=${encodeURIComponent(u.name)}&background=8B5CF6&color=fff&size=128&bold=true`;
  }
  return u.avatar;
};

const Navbar = () => {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const [search, setSearch] = useState('');

  const handleLogout = async () => {
    await logout();
    navigate('/login');
  };

  const handleSearch = (e) => {
    e.preventDefault();
    if (!search.trim()) return;
    navigate(`/search?q=${encodeURIComponent(search.trim())}`);
    setSearch('');
  };

  return (
    <nav className="glass sticky top-0 z-50 px-4 py-3 border-b">
      <div className="max-w-7xl mx-auto flex items-center justify-between gap-4">
        {/* Logo */}
        <Link to="/" className="text-2xl font-bold bg-gradient-to-r from-violet-600 to-purple-600 bg-clip-text text-transparent flex-shrink-0">
          MarketAI
        </Link>

        {/* AI Search Bar */}
        <form onSubmit={handleSearch} className="hidden md:flex items-center flex-grow max-w-lg mx-4">
          <div className="relative w-full">
            <Sparkles className="absolute left-3 top-2.5 text-violet-400 w-5 h-5" />
            <input
              type="text"
              value={search}
              onChange={e => setSearch(e.target.value)}
              placeholder="AI Search: 'Samsung phone under ₹20k'..."
              className="w-full pl-10 pr-4 py-2 rounded-full bg-slate-100 border-2 border-transparent focus:border-violet-300 focus:ring-0 transition-all text-sm outline-none"
            />
          </div>
        </form>

        {/* Nav Links */}
        <div className="flex items-center gap-1">
          <Link to="/shop" className="p-2 hover:bg-slate-100 rounded-full transition-colors" title="Shop">
            <ShoppingBag className="w-5 h-5 text-slate-600" />
          </Link>

          <Link to="/ai-assistant" className="p-2 hover:bg-violet-50 rounded-full transition-colors" title="AI Assistant">
            <Bot className="w-5 h-5 text-violet-600" />
          </Link>

          {user ? (
            <>
              <Link to="/chat" className="p-2 hover:bg-slate-100 rounded-full transition-colors" title="Messages">
                <MessageSquare className="w-5 h-5 text-slate-600" />
              </Link>

              <Link to="/orders" className="p-2 hover:bg-slate-100 rounded-full transition-colors" title="My Orders">
                <Package className="w-5 h-5 text-slate-600" />
              </Link>

              <Link to="/create-product" className="p-2 hover:bg-slate-100 rounded-full transition-colors" title="Sell Product">
                <PlusCircle className="w-5 h-5 text-slate-600" />
              </Link>

              <Link to="/dashboard" className="p-1 hover:bg-slate-100 rounded-full transition-colors" title="Profile">
                <div className="w-8 h-8 rounded-full overflow-hidden border-2 border-violet-400">
                  <img src={getAvatarUrl(user)} alt={user.name} className="w-full h-full object-cover" />
                </div>
              </Link>

              <button
                onClick={handleLogout}
                className="p-2 hover:bg-red-50 rounded-full transition-colors text-red-500"
                title="Logout"
              >
                <LogOut className="w-5 h-5" />
              </button>
            </>
          ) : (
            <div className="flex items-center gap-2 ml-2">
              <Link to="/login" className="px-4 py-2 text-violet-600 font-medium hover:bg-violet-50 rounded-lg transition-colors text-sm">
                Login
              </Link>
              <Link to="/register" className="px-4 py-2 bg-violet-600 text-white font-medium rounded-lg hover:bg-violet-700 transition-colors text-sm">
                Register
              </Link>
            </div>
          )}
        </div>
      </div>
    </nav>
  );
};

export default Navbar;
