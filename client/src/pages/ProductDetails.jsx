import { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import axios from 'axios';
import { useAuth } from '../context/AuthContext';
import { toast } from 'react-hot-toast';
import { MapPin, Calendar, Tag, Shield, MessageCircle, CreditCard, ChevronLeft, ChevronRight, Phone, Sparkles, AlertTriangle, Clock, X } from 'lucide-react';
import ProductCard from '../components/ProductCard';

const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:5000/api';

const getAvatarUrl = (avatar, name) => {
  if (!avatar || avatar.includes('cloudinary.com/demo/image/upload') || avatar.includes('sample.jpg')) {
    return `https://ui-avatars.com/api/?name=${encodeURIComponent(name || 'Seller')}&background=8B5CF6&color=fff&size=128&bold=true`;
  }
  return avatar;
};

const ProductDetails = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const { user } = useAuth();

  const [product, setProduct] = useState(null);
  const [loading, setLoading] = useState(true);
  const [currentImage, setCurrentImage] = useState(0);
  const [buyLoading, setBuyLoading] = useState(false);

  const [isRequestModalOpen, setIsRequestModalOpen] = useState(false);
  const [offerAmount, setOfferAmount] = useState(0);
  const [deliveryAddress, setDeliveryAddress] = useState('');

  const [similarProducts, setSimilarProducts] = useState([]);
  const [similarLoading, setSimilarLoading] = useState(true);

  useEffect(() => {
    const fetchSimilarProducts = async () => {
      try {
        const res = await axios.get(`${API_URL}/products/${id}/similar`);
        setSimilarProducts(res.data.data);
      } catch (err) {
        console.error('Failed to load similar products', err);
      } finally {
        setSimilarLoading(false);
      }
    };
    if (id) {
      fetchSimilarProducts();
    }
  }, [id]);

  useEffect(() => {
    if (product) {
      setOfferAmount(product.price);
    }
  }, [product]);

  useEffect(() => {
    if (user) {
      setDeliveryAddress(user.address || '');
    }
  }, [user]);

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

  useEffect(() => {
    window.scrollTo(0, 0);
  }, [id]);

  const handleContactSeller = async () => {
    if (!user) {
      toast.error('Please login to contact the seller');
      return navigate('/login');
    }
    try {
      if (product.seller && (user.id === product.seller._id || user._id === product.seller._id)) {
        return toast.error('This is your own product');
      }
      if (!product.seller) {
        return toast.error('Seller profile no longer exists');
      }
      const res = await axios.post(`${API_URL}/chat`, { receiverId: product.seller._id });
      navigate(`/chat/${res.data.data._id}`);
    } catch (err) {
      toast.error(err.response?.data?.message || 'Error starting chat');
    }
  };

  const handleBuyNowClick = () => {
    if (!user) {
      toast.error('Please login to make a purchase');
      return navigate('/login');
    }
    setIsRequestModalOpen(true);
  };

  const handleBuyNow = async (e) => {
    e.preventDefault();
    if (!deliveryAddress.trim()) {
      return toast.error('Delivery address is required');
    }
    if (!offerAmount || offerAmount <= 0) {
      return toast.error('Please enter a valid offer amount');
    }
    setBuyLoading(true);
    try {
      const res = await axios.post(`${API_URL}/orders/create`, {
        productId: product._id,
        amount: offerAmount,
        address: deliveryAddress.trim()
      });
      toast.success('Purchase request sent to seller! 🎉');
      setIsRequestModalOpen(false);
      navigate('/orders');
    } catch (err) {
      toast.error(err.response?.data?.message || 'Error creating purchase request');
    } finally {
      setBuyLoading(false);
    }
  };

  const parseTags = (tags) => {
    if (!tags) return [];
    if (Array.isArray(tags)) {
      if (tags.length === 1 && typeof tags[0] === 'string' && tags[0].startsWith('[')) {
        try {
          return JSON.parse(tags[0]);
        } catch {
          return tags;
        }
      }
      return tags;
    }
    if (typeof tags === 'string') {
      try {
        return JSON.parse(tags);
      } catch {
        return [tags];
      }
    }
    return [];
  };

  const parsedTags = parseTags(product?.aiTags);

  if (loading) return (
    <div className="flex items-center justify-center min-h-screen">
      <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-violet-600"></div>
    </div>
  );

  return (
    <div className="max-w-7xl mx-auto px-4 py-12">
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-12">
        {/* Image Gallery */}
        <div className="space-y-4">
          <div className="relative aspect-square rounded-3xl overflow-hidden bg-slate-100 border border-slate-100">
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

            {/* AI Badge overlay */}
            {product.aiGenerated && (
              <div className="absolute top-3 left-3 flex items-center gap-1 bg-violet-600 text-white text-xs font-bold px-2 py-1 rounded-full shadow-lg">
                <Sparkles className="w-3 h-3" />
                AI Generated
              </div>
            )}
          </div>

          <div className="flex gap-4 overflow-x-auto pb-2">
            {product.images.map((img, i) => (
              <button
                key={i}
                onClick={() => setCurrentImage(i)}
                className={`w-20 h-20 rounded-xl overflow-hidden border-2 transition-all flex-shrink-0 ${currentImage === i ? 'border-violet-600' : 'border-transparent'}`}
              >
                <img src={img} alt="" className="w-full h-full object-cover" />
              </button>
            ))}
          </div>
        </div>

        {/* Product Info */}
        <div className="space-y-6">
          <div className="space-y-4">
            <div className="flex flex-wrap items-center gap-2">
              <span className="px-3 py-1 bg-violet-100 text-violet-600 rounded-full text-xs font-bold uppercase tracking-wider">
                {product.category}
              </span>
              <span className="px-3 py-1 bg-slate-100 text-slate-600 rounded-full text-xs font-bold uppercase tracking-wider">
                {product.condition}
              </span>
              {product.aiGenerated && (
                <span className="px-3 py-1 bg-violet-50 text-violet-600 border border-violet-200 rounded-full text-xs font-bold flex items-center gap-1">
                  <Sparkles className="w-3 h-3" /> AI Listed
                </span>
              )}
              {product.fraudLevel === 'High' && (
                <span className="px-3 py-1 bg-red-50 text-red-600 border border-red-200 rounded-full text-xs font-bold flex items-center gap-1">
                  <AlertTriangle className="w-3 h-3" /> Flagged
                </span>
              )}
              {product.isReserved && (
                <span className="px-3 py-1 bg-yellow-50 text-yellow-700 border border-yellow-200 rounded-full text-xs font-bold flex items-center gap-1 animate-pulse">
                  <Clock className="w-3 h-3" /> Reserved
                </span>
              )}
            </div>

            <h1 className="text-4xl font-extrabold text-slate-900 leading-tight">
              {product.title}
            </h1>
            <div className="text-3xl font-black text-violet-600">
              ₹{product.price.toLocaleString()}
            </div>

            {/* Suggested Price */}
            {product.suggestedPriceMin && (
              <div className="text-sm text-slate-500 bg-violet-50 border border-violet-100 rounded-xl px-4 py-2">
                💡 AI suggests ₹{product.suggestedPriceMin?.toLocaleString()} – ₹{product.suggestedPriceMax?.toLocaleString()}
              </div>
            )}
          </div>

          {/* Tags */}
          {parsedTags.length > 0 && (
            <div className="flex flex-wrap gap-2">
              {parsedTags.map((tag, i) => (
                <span key={i} className="text-xs bg-slate-100 text-slate-600 px-2 py-1 rounded-full">
                  #{tag}
                </span>
              ))}
            </div>
          )}

          <div className="p-5 bg-slate-50 rounded-2xl border border-slate-100 grid grid-cols-2 gap-4">
            <div className="flex items-center space-x-3 text-slate-600">
              <MapPin className="w-5 h-5 text-violet-500" />
              <span className="text-sm font-medium">{product.location}</span>
            </div>
            <div className="flex items-center space-x-3 text-slate-600">
              <Calendar className="w-5 h-5 text-violet-500" />
              <span className="text-sm font-medium">Listed {new Date(product.createdAt).toLocaleDateString()}</span>
            </div>
          </div>

          <div className="space-y-3">
            <h3 className="text-lg font-bold text-slate-900">Description</h3>
            <p className="text-slate-600 leading-relaxed whitespace-pre-line">
              {product.description}
            </p>
          </div>

          {/* Seller Card */}
          <div className="p-5 border-2 border-slate-100 rounded-2xl flex items-center justify-between">
            <div className="flex items-center space-x-4">
              <div className="w-12 h-12 rounded-full overflow-hidden border-2 border-violet-100">
                <img src={getAvatarUrl(product.seller?.avatar, product.seller?.name)} alt={product.seller?.name || 'Seller'} className="w-full h-full object-cover" />
              </div>
              <div>
                <p className="text-xs text-slate-400 font-bold uppercase tracking-widest">Seller</p>
                <p className="font-bold text-slate-900">{product.seller?.name || 'Unknown Seller'}</p>
                {product.seller?.contactNumber && (
                  <div className="flex items-center text-sm text-slate-500 mt-1 space-x-1">
                    <Phone className="w-3 h-3" />
                    <span>{product.seller.contactNumber}</span>
                  </div>
                )}
              </div>
            </div>
            <div className="flex items-center text-green-600 text-xs font-bold bg-green-50 px-2 py-1 rounded">
              <Shield className="w-3 h-3 mr-1" />
              Verified
            </div>
          </div>

          {/* Actions */}
          <div className="flex flex-col sm:flex-row gap-4">
            <button
              onClick={handleContactSeller}
              className="flex-1 px-8 py-4 bg-white border-2 border-violet-600 text-violet-600 font-bold rounded-xl hover:bg-violet-50 transition-all flex items-center justify-center space-x-2"
            >
              <MessageCircle className="w-5 h-5" />
              <span>Message</span>
            </button>

             <button
              onClick={handleBuyNowClick}
              disabled={product.isSold || product.isReserved || buyLoading}
              className="flex-1 px-8 py-4 bg-gradient-to-r from-violet-600 to-purple-600 text-white font-bold rounded-xl hover:from-violet-700 hover:to-purple-700 transition-all flex items-center justify-center space-x-2 shadow-xl shadow-violet-200 disabled:opacity-50 disabled:bg-slate-400 disabled:shadow-none"
            >
              {buyLoading ? (
                <div className="w-5 h-5 border-2 border-white border-t-transparent rounded-full animate-spin"></div>
              ) : (
                <>
                  <CreditCard className="w-5 h-5" />
                  <span>
                    {product.isSold ? 'Already Sold' : product.isReserved ? 'Reserved (Pending Completion)' : 'Buy Now'}
                  </span>
                </>
              )}
            </button>
          </div>
        </div>

      {/* Similar Listings Section */}
      <div className="mt-20 border-t border-slate-100 pt-16">
        <h2 className="text-2xl font-black text-slate-900 mb-2">Similar Listings You Might Like</h2>
        <p className="text-slate-500 text-sm mb-8">Handpicked recommendations based on category, brand, and condition.</p>
        
        {similarLoading ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6 animate-pulse">
            {[1, 2, 3, 4].map(i => (
              <div key={i} className="h-72 bg-slate-100 rounded-3xl"></div>
            ))}
          </div>
        ) : similarProducts.length === 0 ? (
          <p className="text-slate-400 text-sm italic">No similar listings found at this time.</p>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {similarProducts.map(prod => (
              <ProductCard key={prod._id} product={prod} />
            ))}
          </div>
        )}
      </div>
    </div>

      {/* Request Purchase Modal */}
      {isRequestModalOpen && (
        <div className="fixed inset-0 bg-black/60 backdrop-blur-sm flex items-center justify-center p-4 z-50">
          <div className="bg-white rounded-3xl p-6 max-w-md w-full border border-slate-100 shadow-2xl relative">
            <button
              onClick={() => setIsRequestModalOpen(false)}
              className="absolute top-4 right-4 p-2 text-slate-400 hover:text-slate-600 rounded-full hover:bg-slate-100 transition-all"
            >
              <X className="w-5 h-5" />
            </button>

            <h3 className="text-xl font-bold text-slate-900 mb-2">Send Purchase Request</h3>
            <p className="text-slate-500 text-sm mb-6">
              Enter your shipping address and propose a price. The seller must verify and accept your request before you can pay.
            </p>

            <form onSubmit={handleBuyNow} className="space-y-4">
              <div>
                <label className="block text-xs font-bold text-slate-400 uppercase tracking-wider mb-2">
                  Agreed / Propose Price (₹)
                </label>
                <input
                  type="number"
                  required
                  min="1"
                  value={offerAmount}
                  onChange={(e) => setOfferAmount(Number(e.target.value))}
                  className="w-full px-4 py-3 bg-slate-50 border border-slate-200 rounded-xl focus:ring-2 focus:ring-violet-500 transition-all outline-none font-bold text-slate-900"
                />
                <p className="text-[10px] text-slate-400 mt-1">Listed Price: ₹{product.price.toLocaleString()}</p>
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-400 uppercase tracking-wider mb-2">
                  Delivery Address
                </label>
                <textarea
                  required
                  rows="3"
                  value={deliveryAddress}
                  onChange={(e) => setDeliveryAddress(e.target.value)}
                  placeholder="Enter your complete delivery address"
                  className="w-full px-4 py-3 bg-slate-50 border border-slate-200 rounded-xl focus:ring-2 focus:ring-violet-500 transition-all outline-none text-slate-900 text-sm"
                />
              </div>

              <div className="flex gap-3 pt-2">
                <button
                  type="button"
                  onClick={() => setIsRequestModalOpen(false)}
                  className="flex-1 py-3 border-2 border-slate-200 text-slate-600 font-bold rounded-xl hover:bg-slate-50 transition-all"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={buyLoading}
                  className="flex-1 py-3 bg-gradient-to-r from-violet-600 to-purple-600 text-white font-bold rounded-xl hover:from-violet-700 hover:to-purple-700 transition-all shadow-xl shadow-violet-200 flex items-center justify-center gap-2 disabled:opacity-50"
                >
                  {buyLoading ? (
                    <div className="w-5 h-5 border-2 border-white border-t-transparent rounded-full animate-spin"></div>
                  ) : (
                    <>
                      <CreditCard className="w-4 h-4" />
                      <span>Send Request</span>
                    </>
                  )}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default ProductDetails;
