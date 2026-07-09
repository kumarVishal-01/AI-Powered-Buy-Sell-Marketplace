import { useState, useEffect } from 'react';
import axios from 'axios';
import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { Package, Clock, CheckCircle, XCircle, Truck, ShoppingBag, X, MapPin } from 'lucide-react';
import { toast } from 'react-hot-toast';

const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:5000/api';

const statusConfig = {
  pending: { label: 'Awaiting Acceptance', color: 'bg-yellow-100 text-yellow-700', icon: Clock },
  accepted: { label: 'Request Accepted', color: 'bg-indigo-100 text-indigo-700', icon: CheckCircle },
  confirmed: { label: 'Confirmed (Paid)', color: 'bg-blue-100 text-blue-700', icon: CheckCircle },
  completed: { label: 'Completed', color: 'bg-green-100 text-green-700', icon: Truck },
  cancelled: { label: 'Cancelled', color: 'bg-red-100 text-red-700', icon: XCircle }
};

const paymentConfig = {
  pending: { label: 'Pending', color: 'bg-yellow-50 text-yellow-600' },
  paid: { label: 'Paid', color: 'bg-green-50 text-green-600' },
  failed: { label: 'Failed', color: 'bg-red-50 text-red-600' }
};

const Orders = () => {
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [tab, setTab] = useState('buying'); // 'buying' | 'selling'
  const [sellerOrders, setSellerOrders] = useState([]);
  const [updatingOrder, setUpdatingOrder] = useState(null);

  const [acceptingOrder, setAcceptingOrder] = useState(null);
  const [agreedPrice, setAgreedPrice] = useState('');

  useEffect(() => {
    fetchOrders();
  }, []);

  const fetchOrders = async () => {
    setLoading(true);
    try {
      const [buyRes, sellRes] = await Promise.all([
        axios.get(`${API_URL}/orders/my-orders`),
        axios.get(`${API_URL}/orders/seller-orders`)
      ]);
      setOrders(buyRes.data.data);
      setSellerOrders(sellRes.data.data);
    } catch (err) {
      toast.error('Failed to load orders');
    } finally {
      setLoading(false);
    }
  };

  const updateStatus = async (orderId, status, extraData = {}) => {
    setUpdatingOrder(orderId);
    try {
      await axios.put(`${API_URL}/orders/${orderId}/status`, { status, ...extraData });
      toast.success(`Order updated successfully`);
      fetchOrders();
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to update order');
    } finally {
      setUpdatingOrder(null);
    }
  };

  const handleAcceptSubmit = async (e) => {
    e.preventDefault();
    if (!agreedPrice || agreedPrice <= 0) {
      return toast.error('Please enter a valid agreed price');
    }
    await updateStatus(acceptingOrder._id, 'accepted', { amount: Number(agreedPrice) });
    setAcceptingOrder(null);
  };

  const displayOrders = tab === 'buying' ? orders : sellerOrders;

  const OrderCard = ({ order, isSeller }) => {
    const product = order.productId;
    const statusInfo = statusConfig[order.status] || statusConfig.pending;
    const StatusIcon = statusInfo.icon;
    const payInfo = paymentConfig[order.paymentStatus] || paymentConfig.pending;

    return (
      <motion.div
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        className="bg-white rounded-2xl border border-slate-100 shadow-sm overflow-hidden hover:shadow-md transition-shadow"
      >
        <div className="flex items-start gap-4 p-5">
          {/* Product Image */}
          {product?.images?.[0] ? (
            <img
              src={product.images[0]}
              alt={product?.title}
              className="w-20 h-20 rounded-xl object-cover flex-shrink-0 border border-slate-100"
            />
          ) : (
            <div className="w-20 h-20 rounded-xl bg-slate-100 flex items-center justify-center flex-shrink-0">
              <Package className="w-8 h-8 text-slate-300" />
            </div>
          )}

          {/* Details */}
          <div className="flex-1 min-w-0">
            <h3 className="font-bold text-slate-900 truncate">{product?.title || 'Product Unavailable'}</h3>
            <p className="text-sm text-slate-500 mb-2">{product?.category}</p>

            <div className="flex flex-wrap gap-2 mb-3">
              <span className={`inline-flex items-center gap-1 text-xs font-bold px-3 py-1 rounded-full ${statusInfo.color}`}>
                <StatusIcon className="w-3 h-3" />
                {statusInfo.label}
              </span>
              <span className={`text-xs font-bold px-3 py-1 rounded-full ${payInfo.color}`}>
                {payInfo.label}
              </span>
            </div>

            <div className="text-xs text-slate-400 space-y-1">
              {order.transactionId && (
                <p>TXN: <span className="font-mono text-violet-600">{order.transactionId}</span></p>
              )}
              <p>{isSeller
                ? `Buyer: ${order.buyerId?.name || 'Unknown'}`
                : `Seller: ${order.sellerId?.name || 'Unknown'}`
              }</p>
              <p>Ordered: {new Date(order.createdAt).toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' })}</p>
            </div>

            {/* Order shipping address */}
            {order.address && (
              <div className="mt-2 text-xs text-slate-500 bg-slate-50 p-2 rounded-xl border border-slate-100 max-w-md flex items-start gap-1">
                <MapPin className="w-3.5 h-3.5 text-slate-400 mt-0.5 flex-shrink-0" />
                <div>
                  <span className="font-semibold text-slate-700">Delivery Address:</span>
                  <p className="mt-0.5 text-slate-600 break-words">{order.address}</p>
                </div>
              </div>
            )}

            {/* Verification Status Indicator */}
            {order.status === 'confirmed' && (
              <div className="mt-3 flex flex-wrap gap-x-4 gap-y-1 text-xs bg-slate-50 p-2.5 rounded-xl border border-slate-100 w-fit">
                <div className="flex items-center gap-1.5">
                  <span className={`w-2.5 h-2.5 rounded-full ${order.sellerCompleted ? 'bg-green-500 animate-pulse' : 'bg-slate-300'}`} />
                  <span className="text-slate-600 font-medium">Seller: {order.sellerCompleted ? 'Verified' : 'Pending'}</span>
                </div>
                <div className="flex items-center gap-1.5">
                  <span className={`w-2.5 h-2.5 rounded-full ${order.buyerCompleted ? 'bg-green-500 animate-pulse' : 'bg-slate-300'}`} />
                  <span className="text-slate-600 font-medium">Buyer: {order.buyerCompleted ? 'Verified' : 'Pending'}</span>
                </div>
              </div>
            )}
          </div>

          {/* Amount and Actions */}
          <div className="text-right flex-shrink-0 flex flex-col justify-between h-full min-h-[80px]">
            <p className="text-xl font-black text-slate-900">₹{order.amount?.toLocaleString()}</p>

            {/* Seller Actions */}
            {isSeller && (
              <div className="flex flex-col gap-1.5 mt-3">
                {order.status === 'pending' && (
                  <>
                    <button
                      onClick={() => {
                        setAcceptingOrder(order);
                        setAgreedPrice(order.amount);
                      }}
                      disabled={updatingOrder === order._id}
                      className="text-xs bg-violet-600 text-white px-3 py-1.5 rounded-lg hover:bg-violet-700 disabled:opacity-50 font-bold transition-all"
                    >
                      Verify & Accept
                    </button>
                    <button
                      onClick={() => updateStatus(order._id, 'cancelled')}
                      disabled={updatingOrder === order._id}
                      className="text-xs bg-red-100 text-red-600 px-3 py-1.5 rounded-lg hover:bg-red-200 disabled:opacity-50 font-bold transition-all"
                    >
                      Reject Request
                    </button>
                  </>
                )}

                {order.status === 'accepted' && (
                  <span className="text-xs font-bold text-slate-500 bg-slate-50 px-2 py-1 rounded-lg border border-slate-200 block text-center">
                    Awaiting Buyer Payment
                  </span>
                )}

                {order.status === 'confirmed' && (
                  <>
                    {!order.sellerCompleted ? (
                      <>
                        <button
                          onClick={() => updateStatus(order._id, 'completed')}
                          disabled={updatingOrder === order._id}
                          className="text-xs bg-green-600 text-white px-3 py-1.5 rounded-lg hover:bg-green-700 disabled:opacity-50 font-bold transition-all"
                        >
                          Mark Complete
                        </button>
                      </>
                    ) : (
                      <span className="text-xs font-bold text-yellow-600 bg-yellow-50 px-2 py-1 rounded-lg border border-yellow-200 block text-center">
                        Awaiting Buyer Confirm
                      </span>
                    )}
                  </>
                )}
              </div>
            )}

            {/* Buyer Actions */}
            {!isSeller && (
              <div className="flex flex-col gap-1.5 mt-3">
                {order.status === 'pending' && (
                  <span className="text-xs font-bold text-yellow-600 bg-yellow-50 px-2 py-1 rounded-lg border border-yellow-200 block text-center">
                    Awaiting Seller Acceptance
                  </span>
                )}

                {order.status === 'accepted' && (
                  <Link
                    to={`/mock-payment/${order._id}`}
                    className="text-xs bg-gradient-to-r from-violet-600 to-purple-600 text-white px-3 py-2 rounded-lg hover:from-violet-700 hover:to-purple-700 font-bold transition-all block text-center shadow-md shadow-violet-100"
                  >
                    Pay Now
                  </Link>
                )}

                {order.status === 'confirmed' && (
                  <>
                    {!order.buyerCompleted ? (
                      <button
                        onClick={() => updateStatus(order._id, 'completed')}
                        disabled={updatingOrder === order._id}
                        className="text-xs bg-green-600 text-white px-3 py-1.5 rounded-lg hover:bg-green-700 disabled:opacity-50 font-bold transition-all"
                      >
                        Confirm Receipt
                      </button>
                    ) : (
                      <span className="text-xs font-bold text-yellow-600 bg-yellow-50 px-2 py-1 rounded-lg border border-yellow-200 block text-center">
                        Awaiting Seller Confirm
                      </span>
                    )}
                  </>
                )}
              </div>
            )}
          </div>
        </div>
      </motion.div>
    );
  };

  return (
    <div className="max-w-4xl mx-auto px-4 py-12">
      {/* Header */}
      <div className="mb-8">
        <h1 className="text-3xl font-extrabold text-slate-900 flex items-center gap-3">
          <Package className="text-violet-600" />
          My Orders
        </h1>
        <p className="text-slate-500 mt-1">Track your purchases and sales</p>
      </div>

      {/* Tabs */}
      <div className="flex gap-1 bg-slate-100 p-1 rounded-xl mb-8 w-fit">
        {[
          { id: 'buying', label: `Buying (${orders.length})` },
          { id: 'selling', label: `Selling (${sellerOrders.length})` }
        ].map(t => (
          <button
            key={t.id}
            onClick={() => setTab(t.id)}
            className={`px-6 py-2 rounded-lg text-sm font-semibold transition-all ${
              tab === t.id ? 'bg-white text-slate-900 shadow-sm' : 'text-slate-500 hover:text-slate-700'
            }`}
          >
            {t.label}
          </button>
        ))}
      </div>

      {/* Orders List */}
      {loading ? (
        <div className="space-y-4">
          {[1, 2, 3].map(i => (
            <div key={i} className="animate-pulse bg-white rounded-2xl h-28 border border-slate-100"></div>
          ))}
        </div>
      ) : displayOrders.length === 0 ? (
        <div className="text-center py-24">
          <ShoppingBag className="w-16 h-16 text-slate-200 mx-auto mb-4" />
          <h3 className="text-xl font-bold text-slate-400 mb-2">
            {tab === 'buying' ? 'No purchases yet' : 'No sales yet'}
          </h3>
          <p className="text-slate-400 mb-6">
            {tab === 'buying' ? 'Browse the marketplace and make your first purchase!' : 'List a product to start selling!'}
          </p>
          <Link
            to={tab === 'buying' ? '/shop' : '/create-product'}
            className="inline-flex items-center gap-2 bg-violet-600 text-white px-6 py-3 rounded-xl font-bold hover:bg-violet-700 transition-all"
          >
            {tab === 'buying' ? 'Browse Shop' : 'List Product'}
            <ShoppingBag className="w-4 h-4" />
          </Link>
        </div>
      ) : (
        <div className="space-y-4">
          {displayOrders.map(order => (
            <OrderCard key={order._id} order={order} isSeller={tab === 'selling'} />
          ))}
        </div>
      )}

      {/* Verify & Accept Modal */}
      {acceptingOrder && (
        <div className="fixed inset-0 bg-black/60 backdrop-blur-sm flex items-center justify-center p-4 z-50">
          <div className="bg-white rounded-3xl p-6 max-w-md w-full border border-slate-100 shadow-2xl relative text-left">
            <button
              onClick={() => setAcceptingOrder(null)}
              className="absolute top-4 right-4 p-2 text-slate-400 hover:text-slate-600 rounded-full hover:bg-slate-100 transition-all"
            >
              <X className="w-5 h-5" />
            </button>

            <h3 className="text-xl font-bold text-slate-900 mb-2">Accept Purchase Request</h3>
            <p className="text-slate-500 text-sm mb-6">
              Verify the buyer's shipping address and finalize the agreed price. Once accepted, the buyer will be prompted to make the payment.
            </p>

            <div className="bg-slate-50 p-4 rounded-2xl mb-4 text-sm text-slate-600 border border-slate-100 space-y-2">
              <p><span className="font-bold text-slate-700">Product:</span> {acceptingOrder.productId?.title}</p>
              <p><span className="font-bold text-slate-700">Buyer:</span> {acceptingOrder.buyerId?.name}</p>
              <p className="break-words"><span className="font-bold text-slate-700">Delivery Address:</span> {acceptingOrder.address}</p>
              <p><span className="font-bold text-slate-700">Proposed Offer:</span> ₹{acceptingOrder.amount?.toLocaleString()}</p>
            </div>

            <form onSubmit={handleAcceptSubmit} className="space-y-4">
              <div>
                <label className="block text-xs font-bold text-slate-400 uppercase tracking-wider mb-2">
                  Final Agreed Price (₹)
                </label>
                <input
                  type="number"
                  required
                  min="1"
                  value={agreedPrice}
                  onChange={(e) => setAgreedPrice(e.target.value)}
                  className="w-full px-4 py-3 bg-slate-50 border border-slate-200 rounded-xl focus:ring-2 focus:ring-violet-500 transition-all outline-none font-bold text-slate-900"
                />
              </div>

              <div className="flex gap-3 pt-2">
                <button
                  type="button"
                  onClick={() => setAcceptingOrder(null)}
                  className="flex-1 py-3 border-2 border-slate-200 text-slate-600 font-bold rounded-xl hover:bg-slate-50 transition-all"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={updatingOrder !== null}
                  className="flex-1 py-3 bg-gradient-to-r from-violet-600 to-purple-600 text-white font-bold rounded-xl hover:from-violet-700 hover:to-purple-700 transition-all shadow-xl shadow-violet-200 flex items-center justify-center gap-2"
                >
                  Confirm & Accept
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default Orders;
