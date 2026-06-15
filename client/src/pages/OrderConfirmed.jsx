import { useState, useEffect } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import axios from 'axios';
import { motion } from 'framer-motion';
import { CheckCircle, Package, ArrowRight, Copy, ShoppingBag } from 'lucide-react';
import { toast } from 'react-hot-toast';

const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:5000/api';

const OrderConfirmed = () => {
  const { orderId } = useParams();
  const navigate = useNavigate();
  const [order, setOrder] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchOrder = async () => {
      try {
        const res = await axios.get(`${API_URL}/orders/${orderId}`);
        setOrder(res.data.data);
      } catch {
        navigate('/shop');
      } finally {
        setLoading(false);
      }
    };
    fetchOrder();
  }, [orderId]);

  const copyTxn = () => {
    navigator.clipboard.writeText(order.transactionId);
    toast.success('Transaction ID copied!');
  };

  if (loading) return (
    <div className="flex items-center justify-center min-h-screen">
      <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-green-500"></div>
    </div>
  );

  return (
    <div className="min-h-screen bg-gradient-to-br from-green-50 via-white to-emerald-50 flex items-center justify-center p-4">
      <motion.div
        initial={{ opacity: 0, y: 30 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.6 }}
        className="max-w-lg w-full"
      >
        {/* Success Animation */}
        <div className="text-center mb-8">
          <motion.div
            initial={{ scale: 0 }}
            animate={{ scale: 1 }}
            transition={{ type: 'spring', stiffness: 200, delay: 0.2 }}
            className="inline-flex items-center justify-center w-24 h-24 bg-green-100 rounded-full mb-6"
          >
            <CheckCircle className="w-14 h-14 text-green-500" />
          </motion.div>
          <motion.h1
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 0.4 }}
            className="text-3xl font-extrabold text-slate-900 mb-2"
          >
            Payment Successful! 🎉
          </motion.h1>
          <p className="text-slate-500">Your order has been confirmed</p>
        </div>

        {/* Order Card */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.5 }}
          className="bg-white rounded-3xl shadow-xl border border-slate-100 overflow-hidden mb-6"
        >
          {/* Product */}
          {order?.productId && (
            <div className="flex items-center gap-4 p-6 border-b border-slate-100">
              <img
                src={order.productId.images?.[0]}
                alt={order.productId.title}
                className="w-16 h-16 rounded-xl object-cover"
              />
              <div>
                <p className="font-semibold text-slate-900 line-clamp-1">{order.productId.title}</p>
                <p className="text-sm text-slate-500">{order.productId.category}</p>
              </div>
              <div className="ml-auto font-bold text-slate-900">₹{order.amount?.toLocaleString()}</div>
            </div>
          )}

          {/* Details */}
          <div className="p-6 space-y-4">
            <div className="flex justify-between">
              <span className="text-slate-500 text-sm">Order ID</span>
              <span className="font-mono text-xs text-slate-700 bg-slate-100 px-2 py-1 rounded">
                #{String(order?._id).slice(-8).toUpperCase()}
              </span>
            </div>
            <div className="flex justify-between items-center">
              <span className="text-slate-500 text-sm">Transaction ID</span>
              <div className="flex items-center gap-2">
                <span className="font-mono text-xs text-violet-700 bg-violet-50 px-2 py-1 rounded">
                  {order?.transactionId}
                </span>
                <button onClick={copyTxn} className="text-slate-400 hover:text-slate-600">
                  <Copy className="w-3 h-3" />
                </button>
              </div>
            </div>
            <div className="flex justify-between">
              <span className="text-slate-500 text-sm">Payment Status</span>
              <span className="text-xs font-bold bg-green-100 text-green-700 px-3 py-1 rounded-full">
                ✓ Paid
              </span>
            </div>
            <div className="flex justify-between">
              <span className="text-slate-500 text-sm">Order Status</span>
              <span className="text-xs font-bold bg-blue-100 text-blue-700 px-3 py-1 rounded-full">
                Confirmed
              </span>
            </div>
            <div className="flex justify-between">
              <span className="text-slate-500 text-sm">Seller notified</span>
              <span className="text-green-600 text-sm font-medium">✓ Yes</span>
            </div>
          </div>

          {/* Total */}
          <div className="bg-slate-50 px-6 py-4 flex justify-between items-center">
            <span className="font-bold text-slate-700">Amount Paid</span>
            <span className="text-2xl font-black text-slate-900">₹{order?.amount?.toLocaleString()}</span>
          </div>
        </motion.div>

        {/* Actions */}
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.7 }}
          className="flex gap-4"
        >
          <Link
            to="/orders"
            className="flex-1 flex items-center justify-center gap-2 bg-slate-900 text-white font-bold py-4 rounded-2xl hover:bg-slate-800 transition-all"
          >
            <Package className="w-5 h-5" />
            My Orders
          </Link>
          <Link
            to="/shop"
            className="flex-1 flex items-center justify-center gap-2 bg-white border-2 border-slate-200 text-slate-700 font-bold py-4 rounded-2xl hover:bg-slate-50 transition-all"
          >
            <ShoppingBag className="w-5 h-5" />
            Shop More
          </Link>
        </motion.div>
      </motion.div>
    </div>
  );
};

export default OrderConfirmed;
