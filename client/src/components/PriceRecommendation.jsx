import { motion } from 'framer-motion';
import { TrendingUp, Info } from 'lucide-react';

const PriceRecommendation = ({ recommendation, loading }) => {
  if (loading) {
    return (
      <div className="mt-3 p-4 bg-violet-50 border border-violet-100 rounded-xl animate-pulse">
        <div className="flex items-center gap-2 mb-2">
          <div className="w-4 h-4 bg-violet-200 rounded"></div>
          <div className="h-3 bg-violet-200 rounded w-32"></div>
        </div>
        <div className="h-3 bg-violet-200 rounded w-48 mb-1"></div>
        <div className="h-2 bg-violet-200 rounded w-full"></div>
      </div>
    );
  }

  if (!recommendation || !recommendation.minPrice) return null;

  const { minPrice, maxPrice, confidence, reasoning } = recommendation;

  const confidenceColor =
    confidence >= 75 ? 'bg-green-500' :
    confidence >= 50 ? 'bg-yellow-500' : 'bg-slate-400';

  return (
    <motion.div
      initial={{ opacity: 0, y: -5 }}
      animate={{ opacity: 1, y: 0 }}
      className="mt-3 p-4 bg-gradient-to-br from-violet-50 to-purple-50 border border-violet-100 rounded-xl"
    >
      <div className="flex items-center gap-2 mb-3">
        <TrendingUp className="w-4 h-4 text-violet-600" />
        <span className="text-xs font-bold text-violet-700 uppercase tracking-wider">AI Price Recommendation</span>
      </div>

      <div className="flex items-baseline gap-2 mb-2">
        <span className="text-2xl font-black text-slate-900">
          ₹{minPrice?.toLocaleString()} – ₹{maxPrice?.toLocaleString()}
        </span>
      </div>

      {/* Confidence */}
      <div className="flex items-center gap-3 mb-3">
        <span className="text-xs text-slate-500">Confidence</span>
        <div className="flex-1 h-1.5 bg-slate-200 rounded-full overflow-hidden">
          <motion.div
            initial={{ width: 0 }}
            animate={{ width: `${confidence}%` }}
            transition={{ duration: 0.8 }}
            className={`h-full rounded-full ${confidenceColor}`}
          />
        </div>
        <span className="text-xs font-bold text-slate-700">{confidence}%</span>
      </div>

      {reasoning && (
        <div className="flex items-start gap-2">
          <Info className="w-3 h-3 text-violet-400 flex-shrink-0 mt-0.5" />
          <p className="text-xs text-slate-500 leading-relaxed">{reasoning}</p>
        </div>
      )}

      <p className="text-xs text-violet-400 mt-2">
        This is an AI suggestion — you're free to set your own price.
      </p>
    </motion.div>
  );
};

export default PriceRecommendation;
