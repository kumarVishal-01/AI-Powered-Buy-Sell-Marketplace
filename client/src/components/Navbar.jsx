import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { ShoppingBag, MessageSquare, User, LogOut, PlusCircle, Search } from 'lucide-react';

const Navbar = () => {
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  const handleLogout = async () => {
    await logout();
    navigate('/login');
  };

  return (
    <nav className="glass sticky top-0 z-50 px-4 py-3 border-b">
      <div className="max-w-7xl mx-auto flex items-center justify-between">
        <Link to="/" className="text-2xl font-bold bg-gradient-to-r from-primary-600 to-blue-600 bg-clip-text text-transparent">
          MarketPlace
        </Link>

        <div className="hidden md:flex items-center space-x-6 flex-grow max-w-md mx-8">
          <div className="relative w-full">
            <input
              type="text"
              placeholder="Search products..."
              className="w-full pl-10 pr-4 py-2 rounded-full bg-slate-100 border-none focus:ring-2 focus:ring-primary-500 transition-all"
            />
            <Search className="absolute left-3 top-2.5 text-slate-400 w-5 h-5" />
          </div>
        </div>

        <div className="flex items-center space-x-4">
          <Link to="/shop" className="p-2 hover:bg-slate-100 rounded-full transition-colors" title="Shop">
            <ShoppingBag className="w-6 h-6 text-slate-600" />
          </Link>
          
          {user ? (
            <>
              <Link to="/chat" className="p-2 hover:bg-slate-100 rounded-full transition-colors" title="Messages">
                <MessageSquare className="w-6 h-6 text-slate-600" />
              </Link>
              
              <Link to="/create-product" className="p-2 hover:bg-slate-100 rounded-full transition-colors" title="Sell Product">
                <PlusCircle className="w-6 h-6 text-slate-600" />
              </Link>

              <Link to="/dashboard" className="p-2 hover:bg-slate-100 rounded-full transition-colors" title="Profile">
                <div className="w-8 h-8 rounded-full overflow-hidden border-2 border-primary-500">
                  <img src={user.avatar} alt={user.name} className="w-full h-full object-cover" />
                </div>
              </Link>

              <button
                onClick={handleLogout}
                className="p-2 hover:bg-red-50 rounded-full transition-colors text-red-500"
                title="Logout"
              >
                <LogOut className="w-6 h-6" />
              </button>
            </>
          ) : (
            <div className="flex items-center space-x-2">
              <Link to="/login" className="px-4 py-2 text-primary-600 font-medium hover:bg-primary-50 rounded-lg transition-colors">
                Login
              </Link>
              <Link to="/register" className="px-4 py-2 bg-primary-600 text-white font-medium rounded-lg hover:bg-primary-700 transition-colors">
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
