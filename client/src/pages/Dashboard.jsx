import { useState, useEffect } from 'react';
import axios from 'axios';
import { useAuth } from '../context/AuthContext';
import { toast } from 'react-hot-toast';
import { Package, Trash2, Edit3, ShoppingCart, User as UserIcon, Settings, Plus, LayoutGrid } from 'lucide-react';
import { Link } from 'react-router-dom';

const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:5000/api';

const Dashboard = () => {
  const { user } = useAuth();
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState('products');

  useEffect(() => {
    if (user) {
      fetchMyProducts();
    }
  }, [user]);

  const fetchMyProducts = async () => {
    try {
      const res = await axios.get(`${API_URL}/products/user/me`);
      setProducts(res.data.data);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const handleDelete = async (id) => {
    if (!window.confirm('Are you sure you want to delete this product?')) return;
    try {
      await axios.delete(`${API_URL}/products/${id}`);
      toast.success('Product deleted');
      setProducts(products.filter(p => p._id !== id));
    } catch (err) {
      toast.error('Error deleting product');
    }
  };

  if (loading) return (
    <div className="flex items-center justify-center min-h-screen">
      <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary-600"></div>
    </div>
  );

  return (
    <div className="max-w-7xl mx-auto px-4 py-12">
      <div className="grid grid-cols-1 lg:grid-cols-4 gap-8">
        {/* Sidebar */}
        <div className="lg:col-span-1 space-y-6">
          <div className="glass p-6 rounded-3xl text-center space-y-4 border-slate-100">
            <div className="w-24 h-24 mx-auto rounded-full overflow-hidden border-4 border-primary-100">
              <img src={user.avatar} alt={user.name} className="w-full h-full object-cover" />
            </div>
            <div>
              <h2 className="text-xl font-bold text-slate-900">{user.name}</h2>
              <p className="text-sm text-slate-500 capitalize">{user.role}</p>
            </div>
            <button className="w-full py-2 bg-slate-50 hover:bg-slate-100 text-slate-600 rounded-xl font-bold transition-all flex items-center justify-center space-x-2 border border-slate-200">
              <Settings className="w-4 h-4" />
              <span>Edit Profile</span>
            </button>
          </div>

          <div className="glass p-2 rounded-2xl border-slate-100 flex flex-col">
            {[
              { id: 'products', label: 'My Listings', icon: LayoutGrid },
              { id: 'orders', label: 'My Purchases', icon: ShoppingCart },
              { id: 'settings', label: 'Account Settings', icon: UserIcon }
            ].map(tab => (
              <button
                key={tab.id}
                onClick={() => setActiveTab(tab.id)}
                className={`flex items-center space-x-3 px-4 py-3 rounded-xl font-bold transition-all ${
                  activeTab === tab.id ? 'bg-primary-600 text-white' : 'text-slate-500 hover:bg-slate-50'
                }`}
              >
                <tab.icon className="w-5 h-5" />
                <span>{tab.label}</span>
              </button>
            ))}
          </div>
        </div>

        {/* Main Content */}
        <div className="lg:col-span-3 space-y-8">
          {activeTab === 'products' && (
            <div className="space-y-6">
              <div className="flex items-center justify-between">
                <h2 className="text-2xl font-bold text-slate-900">Manage Listings</h2>
                <Link to="/create-product" className="px-4 py-2 bg-primary-600 text-white rounded-xl font-bold hover:bg-primary-700 transition-all flex items-center space-x-2 shadow-lg shadow-primary-200">
                  <Plus className="w-5 h-5" />
                  <span>Add New</span>
                </Link>
              </div>

              {products.length > 0 ? (
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  {products.map(product => (
                    <div key={product._id} className="glass rounded-2xl overflow-hidden flex border-slate-100 group">
                      <div className="w-32 h-32 flex-shrink-0">
                        <img src={product.images[0]} alt="" className="w-full h-full object-cover" />
                      </div>
                      <div className="p-4 flex-grow flex flex-col justify-between">
                        <div>
                          <h3 className="font-bold text-slate-900 line-clamp-1">{product.title}</h3>
                          <p className="text-primary-600 font-bold text-sm">₹{product.price.toLocaleString()}</p>
                          <span className={`text-[10px] uppercase font-bold px-2 py-0.5 rounded ${product.isSold ? 'bg-red-100 text-red-600' : 'bg-green-100 text-green-600'}`}>
                            {product.isSold ? 'Sold' : 'Active'}
                          </span>
                        </div>
                        <div className="flex items-center space-x-2 pt-2 border-t border-slate-50">
                          <button className="p-2 text-slate-400 hover:text-primary-600 transition-colors">
                            <Edit3 className="w-4 h-4" />
                          </button>
                          <button onClick={() => handleDelete(product._id)} className="p-2 text-slate-400 hover:text-red-600 transition-colors">
                            <Trash2 className="w-4 h-4" />
                          </button>
                          <Link to={`/product/${product._id}`} className="text-[10px] font-bold text-primary-600 hover:underline flex-grow text-right uppercase tracking-wider">
                            View Page
                          </Link>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              ) : (
                <div className="text-center py-20 bg-slate-50 rounded-3xl border-2 border-dashed border-slate-200">
                  <Package className="w-16 h-16 text-slate-300 mx-auto mb-4" />
                  <h3 className="text-xl font-bold text-slate-900">No products yet</h3>
                  <p className="text-slate-500 mt-2">Start your selling journey today!</p>
                </div>
              )}
            </div>
          )}

          {activeTab === 'orders' && (
            <div className="text-center py-20 bg-slate-50 rounded-3xl border-2 border-dashed border-slate-200">
              <ShoppingCart className="w-16 h-16 text-slate-300 mx-auto mb-4" />
              <h3 className="text-xl font-bold text-slate-900">No purchases found</h3>
              <p className="text-slate-500 mt-2">Go find something you love!</p>
              <Link to="/shop" className="inline-block mt-6 px-8 py-3 bg-primary-600 text-white rounded-xl font-bold hover:bg-primary-700 transition-all shadow-xl shadow-primary-200">
                Explore Shop
              </Link>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default Dashboard;
