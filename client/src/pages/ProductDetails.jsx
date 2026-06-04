import { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import axios from 'axios';
import { useAuth } from '../context/AuthContext';
import { toast } from 'react-hot-toast';
import { MapPin, Calendar, Tag, Shield, MessageCircle, CreditCard, ChevronLeft, ChevronRight, Phone } from 'lucide-react';

const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:5000/api';

const ProductDetails = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const { user } = useAuth();
  
  const [product, setProduct] = useState(null);
  const [loading, setLoading] = useState(true);
  const [currentImage, setCurrentImage] = useState(0);

  useEffect(() => {
    const fetchProduct = async () => {
      try {
        const res = await axios.get(`${API_URL}/products/${id}`);
        setProduct(res.data.data);
      } catch (err) {
        toast.error('Product not found');
        navigate('/shop');
      } finally {
        setLoading(false);
      }
    };
    fetchProduct();
  }, [id]);

  const handleContactSeller = async () => {
    if (!user) {
      toast.error('Please login to contact the seller');
      return navigate('/login');
    }
    
    try {
      if (user.id === product.seller._id || user._id === product.seller._id) {
        return toast.error('This is your own product');
      }
      const res = await axios.post(`${API_URL}/chat`, { receiverId: product.seller._id });
      navigate(`/chat/${res.data.data._id}`);
    } catch (err) {
      console.error('Chat error:', err);
      toast.error(err.response?.data?.message || 'Error starting chat');
    }
  };

  const handleBuyNow = async () => {
    if (!user) {
      toast.error('Please login to make a purchase');
      return navigate('/login');
    }

    try {
      const res = await axios.post(`${API_URL}/payment/create-order`, { productId: product._id });
      const { order } = res.data;

      const options = {
        key: import.meta.env.VITE_RAZORPAY_KEY_ID,
        amount: order.amount,
        currency: order.currency,
        name: "MarketPlace",
        description: `Purchase of ${product.title}`,
        order_id: order.id,
        handler: async (response) => {
          try {
            await axios.post(`${API_URL}/payment/verify`, response);
            toast.success('Payment Successful!');
            navigate('/dashboard');
          } catch (err) {
            toast.error('Payment verification failed');
          }
        },
        prefill: {
          name: user.name,
          email: user.email,
        },
        theme: {
          color: "#0ea5e9",
        },
      };

      const rzp = new window.Razorpay(options);
      rzp.open();
    } catch (err) {
      toast.error(err.response?.data?.message || 'Error initializing payment');
    }
  };

  if (loading) return (
    <div className="flex items-center justify-center min-h-screen">
      <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary-600"></div>
    </div>
  );

  return (
    <div className="max-w-7xl mx-auto px-4 py-12">
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-12">
        {/* Image Gallery */}
        <div className="space-y-4">
          <div className="relative aspect-square rounded-3xl overflow-hidden glass border-slate-100">
            <img 
              src={product.images[currentImage]} 
              alt={product.title} 
              className="w-full h-full object-cover"
            />
            {product.images.length > 1 && (
              <>
                <button 
                  onClick={() => setCurrentImage((prev) => (prev === 0 ? product.images.length - 1 : prev - 1))}
                  className="absolute left-4 top-1/2 -translate-y-1/2 p-2 bg-white/80 rounded-full hover:bg-white transition-all shadow-lg"
                >
                  <ChevronLeft className="w-6 h-6 text-slate-800" />
                </button>
                <button 
                  onClick={() => setCurrentImage((prev) => (prev === product.images.length - 1 ? 0 : prev + 1))}
                  className="absolute right-4 top-1/2 -translate-y-1/2 p-2 bg-white/80 rounded-full hover:bg-white transition-all shadow-lg"
                >
                  <ChevronRight className="w-6 h-6 text-slate-800" />
                </button>
              </>
            )}
          </div>
          <div className="flex gap-4 overflow-x-auto pb-2">
            {product.images.map((img, i) => (
              <button 
                key={i} 
                onClick={() => setCurrentImage(i)}
                className={`w-20 h-20 rounded-xl overflow-hidden border-2 transition-all flex-shrink-0 ${currentImage === i ? 'border-primary-600' : 'border-transparent'}`}
              >
                <img src={img} alt="" className="w-full h-full object-cover" />
              </button>
            ))}
          </div>
        </div>

        {/* Product Info */}
        <div className="space-y-8">
          <div className="space-y-4">
            <div className="flex items-center space-x-2">
              <span className="px-3 py-1 bg-primary-100 text-primary-600 rounded-full text-xs font-bold uppercase tracking-wider">
                {product.category}
              </span>
              <span className="px-3 py-1 bg-slate-100 text-slate-600 rounded-full text-xs font-bold uppercase tracking-wider">
                {product.condition}
              </span>
            </div>
            <h1 className="text-4xl font-extrabold text-slate-900 leading-tight">
              {product.title}
            </h1>
            <div className="text-3xl font-black text-primary-600">
              ₹{product.price.toLocaleString()}
            </div>
          </div>

          <div className="p-6 bg-slate-50 rounded-2xl border border-slate-100 grid grid-cols-2 gap-6">
            <div className="flex items-center space-x-3 text-slate-600">
              <MapPin className="w-5 h-5 text-primary-500" />
              <span className="text-sm font-medium">{product.location}</span>
            </div>
            <div className="flex items-center space-x-3 text-slate-600">
              <Calendar className="w-5 h-5 text-primary-500" />
              <span className="text-sm font-medium">Listed {new Date(product.createdAt).toLocaleDateString()}</span>
            </div>
          </div>

          <div className="space-y-4">
            <h3 className="text-lg font-bold text-slate-900">Description</h3>
            <p className="text-slate-600 leading-relaxed whitespace-pre-line">
              {product.description}
            </p>
          </div>

          <div className="p-6 border-2 border-primary-50 rounded-2xl flex items-center justify-between">
            <div className="flex items-center space-x-4">
              <div className="w-12 h-12 rounded-full overflow-hidden border-2 border-primary-100">
                <img src={product.seller.avatar} alt={product.seller.name} className="w-full h-full object-cover" />
              </div>
              <div>
                <p className="text-xs text-slate-400 font-bold uppercase tracking-widest">Seller</p>
                <p className="font-bold text-slate-900">{product.seller.name}</p>
                {product.seller.contactNumber && (
                  <div className="flex items-center text-sm text-slate-500 mt-1 space-x-1">
                    <Phone className="w-3 h-3" />
                    <span>{product.seller.contactNumber}</span>
                  </div>
                )}
              </div>
            </div>
            <div className="flex items-center text-green-600 text-xs font-bold bg-green-50 px-2 py-1 rounded">
              <Shield className="w-3 h-3 mr-1" />
              <span>Verified Seller</span>
            </div>
          </div>

          <div className="flex flex-col sm:flex-row flex-wrap gap-4 pt-4">
            <button 
              onClick={handleContactSeller}
              className="flex-1 px-8 py-4 bg-white border-2 border-primary-600 text-primary-600 font-bold rounded-xl hover:bg-primary-50 transition-all flex items-center justify-center space-x-2"
            >
              <MessageCircle className="w-5 h-5" />
              <span>Message</span>
            </button>

            <button 
              onClick={handleBuyNow}
              disabled={product.isSold}
              className="flex-1 px-8 py-4 bg-primary-600 text-white font-bold rounded-xl hover:bg-primary-700 transition-all flex items-center justify-center space-x-2 shadow-xl shadow-primary-200 disabled:opacity-50 disabled:bg-slate-400"
            >
              <CreditCard className="w-5 h-5" />
              <span>{product.isSold ? 'Already Sold' : 'Buy Now'}</span>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default ProductDetails;
