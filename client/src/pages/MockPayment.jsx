import { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import axios from 'axios';
import { useAuth } from '../context/AuthContext';
import { toast } from 'react-hot-toast';
import { motion } from 'framer-motion';
import {
  CreditCard, Lock, ArrowLeft, CheckCircle,
  Smartphone, Building2, Wallet, MapPin
} from 'lucide-react';

const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:5000/api';

const MockPayment = () => {
  const { orderId } = useParams();
  const navigate = useNavigate();
  const { user, updateProfile } = useAuth();

  const [order, setOrder] = useState(null);
  const [loading, setLoading] = useState(true);
  const [paying, setPaying] = useState(false);
  const [paymentMethod, setPaymentMethod] = useState('card');
  const [cardData, setCardData] = useState({
    number: '',
    name: '',
    expiry: '',
    cvv: ''
  });

  const [isEditingAddress, setIsEditingAddress] = useState(false);
  const [addressInput, setAddressInput] = useState(user?.address || '');
  const [savingAddress, setSavingAddress] = useState(false);

  useEffect(() => {
    if (order) {
      setAddressInput(order.address || user?.address || '');
    } else if (user) {
      setAddressInput(user.address || '');
    }
  }, [order, user]);

  const handleSaveAddress = async () => {
    setSavingAddress(true);
    try {
      const data = new FormData();
      data.append('address', addressInput.trim());
      await updateProfile(data);

      await axios.put(`${API_URL}/orders/${orderId}/status`, {
        status: order.status,
        address: addressInput.trim()
      });

      setOrder(prev => ({ ...prev, address: addressInput.trim() }));
      toast.success('Delivery address updated!');
      setIsEditingAddress(false);
    } catch (err) {
      toast.error('Failed to update address');
    } finally {
      setSavingAddress(false);
    }
  };

  useEffect(() => {
    const fetchOrder = async () => {
      try {
        const res = await axios.get(`${API_URL}/orders/${orderId}`);
        setOrder(res.data.data);
      } catch (err) {
        toast.error('Order not found');
        navigate('/shop');
      } finally {
        setLoading(false);
      }
    };
    fetchOrder();
  }, [orderId]);

  const formatCard = (value) => {
    return value.replace(/\D/g, '').replace(/(\d{4})(?=\d)/g, '$1 ').slice(0, 19);
  };

  const formatExpiry = (value) => {
    return value.replace(/\D/g, '').replace(/(\d{2})(?=\d)/, '$1/').slice(0, 5);
  };

  const handlePay = async () => {
    setPaying(true);
    try {
      // Simulate a 2 second payment processing delay
      await new Promise(resolve => setTimeout(resolve, 2000));
      const res = await axios.post(`${API_URL}/orders/${orderId}/pay`);
      toast.success('Payment successful! 🎉');
      navigate(`/order-confirmed/${orderId}`);
    } catch (err) {
      toast.error(err.response?.data?.message || 'Payment failed');
      setPaying(false);
    }
  };

  if (loading) return (
    <div className="flex items-center justify-center min-h-screen">
      <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-violet-600"></div>
    </div>
  );

  const product = order?.productId;

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-900 via-violet-950 to-slate-900 flex items-center justify-center p-4">
      <motion.div
        initial={{ opacity: 0, scale: 0.95 }}
        animate={{ opacity: 1, scale: 1 }}
        className="w-full max-w-4xl grid grid-cols-1 lg:grid-cols-5 gap-0 rounded-3xl overflow-hidden shadow-2xl"
      >
        {/* Left: Order Summary */}
        <div className="lg:col-span-2 bg-violet-900/80 backdrop-blur p-8 flex flex-col justify-between">
          <div>
            <button
              onClick={() => navigate(-1)}
              className="flex items-center text-violet-300 hover:text-white mb-8 transition-colors"
            >
              <ArrowLeft className="w-4 h-4 mr-2" />
              Back
            </button>

            <div className="mb-8">
              <div className="w-12 h-12 bg-violet-600 rounded-2xl flex items-center justify-center mb-4">
                <Lock className="w-6 h-6 text-white" />
              </div>
              <h2 className="text-white text-2xl font-bold mb-1">Secure Checkout</h2>
              <p className="text-violet-300 text-sm">Your payment is protected</p>
            </div>

            {product && (
              <div className="bg-white/10 rounded-2xl p-4 mb-6">
                <img
                  src={product.images?.[0]}
                  alt={product.title}
                  className="w-full h-40 object-cover rounded-xl mb-3"
                />
                <p className="text-white font-semibold text-sm line-clamp-2">{product.title}</p>
                <p className="text-violet-300 text-xs mt-1">{product.category}</p>
              </div>
            )}
          </div>

          <div className="border-t border-violet-700/50 pt-6">
            <div className="flex justify-between text-violet-200 mb-2">
              <span>Subtotal</span>
              <span>₹{order?.amount?.toLocaleString()}</span>
            </div>
            <div className="flex justify-between text-violet-200 mb-2">
              <span>Platform fee</span>
              <span className="text-green-400">Free</span>
            </div>
            <div className="flex justify-between text-white font-bold text-lg pt-3 border-t border-violet-700/50">
              <span>Total</span>
              <span>₹{order?.amount?.toLocaleString()}</span>
            </div>
          </div>
        </div>

        {/* Right: Payment Form */}
        <div className="lg:col-span-3 bg-white p-8">
          <h3 className="text-2xl font-bold text-slate-900 mb-2">Payment Details</h3>
          <p className="text-slate-500 text-sm mb-6">This is a simulated payment — no real money involved</p>

          {/* Delivery Address Section */}
          <div className="bg-slate-50 p-5 rounded-2xl border border-slate-100 mb-6">
            <div className="flex items-center justify-between mb-3">
              <h4 className="text-xs font-bold text-slate-900 uppercase tracking-wider flex items-center gap-1.5">
                <MapPin className="w-4 h-4 text-violet-600" />
                Delivery Address
              </h4>
              <button
                onClick={() => setIsEditingAddress(!isEditingAddress)}
                className="text-xs font-bold text-violet-600 hover:text-violet-700 transition-colors"
              >
                {isEditingAddress ? 'Cancel' : user?.address ? 'Edit Address' : 'Add Address'}
              </button>
            </div>

            {isEditingAddress ? (
              <div className="space-y-3">
                <textarea
                  value={addressInput}
                  onChange={(e) => setAddressInput(e.target.value)}
                  placeholder="Enter your shipping/delivery address..."
                  className="w-full border-2 border-slate-200 rounded-xl px-3 py-2 text-sm focus:border-violet-500 outline-none transition-colors"
                  rows={2}
                />
                <button
                  onClick={handleSaveAddress}
                  disabled={savingAddress}
                  className="bg-violet-600 hover:bg-violet-700 text-white text-xs font-bold px-3 py-1.5 rounded-lg transition-all disabled:opacity-50"
                >
                  {savingAddress ? 'Saving...' : 'Save Address'}
                </button>
              </div>
            ) : (
              <p className="text-sm text-slate-600 leading-relaxed">
                {user?.address ? user.address : 'No address provided. Please add an address to proceed.'}
              </p>
            )}
          </div>

          {/* Payment Method Selector */}
          <div className="grid grid-cols-3 gap-3 mb-8">
            {[
              { id: 'card', icon: CreditCard, label: 'Card' },
              { id: 'upi', icon: Smartphone, label: 'UPI' },
              { id: 'netbanking', icon: Building2, label: 'Net Banking' }
            ].map(method => (
              <button
                key={method.id}
                onClick={() => setPaymentMethod(method.id)}
                className={`p-3 rounded-xl border-2 flex flex-col items-center gap-1 transition-all ${
                  paymentMethod === method.id
                    ? 'border-violet-600 bg-violet-50 text-violet-600'
                    : 'border-slate-200 text-slate-500 hover:border-violet-200'
                }`}
              >
                <method.icon className="w-5 h-5" />
                <span className="text-xs font-semibold">{method.label}</span>
              </button>
            ))}
          </div>

          {paymentMethod === 'card' && (
            <div className="space-y-4">
              <div>
                <label className="text-xs font-bold text-slate-600 uppercase tracking-wider block mb-1">Card Number</label>
                <input
                  value={cardData.number}
                  onChange={e => setCardData({ ...cardData, number: formatCard(e.target.value) })}
                  placeholder="1234 5678 9012 3456"
                  className="w-full border-2 border-slate-200 rounded-xl px-4 py-3 focus:border-violet-500 outline-none transition-colors font-mono"
                  maxLength={19}
                />
              </div>
              <div>
                <label className="text-xs font-bold text-slate-600 uppercase tracking-wider block mb-1">Cardholder Name</label>
                <input
                  value={cardData.name}
                  onChange={e => setCardData({ ...cardData, name: e.target.value })}
                  placeholder="John Doe"
                  className="w-full border-2 border-slate-200 rounded-xl px-4 py-3 focus:border-violet-500 outline-none transition-colors"
                />
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="text-xs font-bold text-slate-600 uppercase tracking-wider block mb-1">Expiry</label>
                  <input
                    value={cardData.expiry}
                    onChange={e => setCardData({ ...cardData, expiry: formatExpiry(e.target.value) })}
                    placeholder="MM/YY"
                    className="w-full border-2 border-slate-200 rounded-xl px-4 py-3 focus:border-violet-500 outline-none transition-colors font-mono"
                    maxLength={5}
                  />
                </div>
                <div>
                  <label className="text-xs font-bold text-slate-600 uppercase tracking-wider block mb-1">CVV</label>
                  <input
                    value={cardData.cvv}
                    onChange={e => setCardData({ ...cardData, cvv: e.target.value.replace(/\D/g, '').slice(0, 3) })}
                    placeholder="•••"
                    type="password"
                    className="w-full border-2 border-slate-200 rounded-xl px-4 py-3 focus:border-violet-500 outline-none transition-colors font-mono"
                    maxLength={3}
                  />
                </div>
              </div>
            </div>
          )}

          {paymentMethod === 'upi' && (
            <div>
              <label className="text-xs font-bold text-slate-600 uppercase tracking-wider block mb-1">UPI ID</label>
              <input
                placeholder="yourname@upi"
                className="w-full border-2 border-slate-200 rounded-xl px-4 py-3 focus:border-violet-500 outline-none transition-colors"
              />
              <p className="text-xs text-slate-400 mt-2">e.g., name@okaxis, name@paytm</p>
            </div>
          )}

          {paymentMethod === 'netbanking' && (
            <div>
              <label className="text-xs font-bold text-slate-600 uppercase tracking-wider block mb-1">Select Bank</label>
              <select className="w-full border-2 border-slate-200 rounded-xl px-4 py-3 focus:border-violet-500 outline-none transition-colors appearance-none bg-white">
                <option>State Bank of India</option>
                <option>HDFC Bank</option>
                <option>ICICI Bank</option>
                <option>Axis Bank</option>
                <option>Kotak Mahindra Bank</option>
              </select>
            </div>
          )}

          <motion.button
            onClick={handlePay}
            disabled={paying}
            whileTap={{ scale: 0.97 }}
            className="w-full mt-8 bg-gradient-to-r from-violet-600 to-purple-600 hover:from-violet-700 hover:to-purple-700 text-white font-bold py-4 rounded-2xl shadow-xl shadow-violet-200 transition-all flex items-center justify-center gap-3 disabled:opacity-70"
          >
            {paying ? (
              <>
                <div className="w-5 h-5 border-2 border-white border-t-transparent rounded-full animate-spin"></div>
                <span>Processing Payment...</span>
              </>
            ) : (
              <>
                <Lock className="w-5 h-5" />
                <span>Pay ₹{order?.amount?.toLocaleString()}</span>
              </>
            )}
          </motion.button>

          <div className="flex items-center justify-center gap-6 mt-6">
            <img src="https://upload.wikimedia.org/wikipedia/commons/thumb/2/2a/Mastercard-logo.svg/200px-Mastercard-logo.svg.png" alt="Mastercard" className="h-6 opacity-40" />
            <img src="https://upload.wikimedia.org/wikipedia/commons/thumb/5/5e/Visa_Inc._logo.svg/200px-Visa_Inc._logo.svg.png" alt="Visa" className="h-5 opacity-40" />
            <img src="https://upload.wikimedia.org/wikipedia/commons/thumb/e/e1/UPI-Logo-vector.svg/200px-UPI-Logo-vector.svg.png" alt="UPI" className="h-5 opacity-40" />
          </div>

          <p className="text-center text-xs text-slate-400 mt-4">
            🔒 256-bit SSL encrypted • Simulated payment only
          </p>
        </div>
      </motion.div>
    </div>
  );
};

export default MockPayment;
