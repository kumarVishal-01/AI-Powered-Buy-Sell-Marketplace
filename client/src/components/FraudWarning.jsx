import { motion, AnimatePresence } from 'framer-motion';
import { AlertTriangle, X, Shield, ChevronRight } from 'lucide-react';

const FraudWarning = ({ fraud, onContinue, onEdit }) => {
  const levelConfig = {
    Low: { color: 'text-green-600', bg: 'bg-green-50', border: 'border-green-200', badge: 'bg-green-100 text-green-700' },
    Medium: { color: 'text-yellow-600', bg: 'bg-yellow-50', border: 'border-yellow-200', badge: 'bg-yellow-100 text-yellow-700' },
    High: { color: 'text-red-600', bg: 'bg-red-50', border: 'border-red-200', badge: 'bg-red-100 text-red-700' }
  };

  const cfg = levelConfig[fraud?.level] || levelConfig.Low;

  return (
    <AnimatePresence>
      <div className="fixed inset-0 bg-black/50 backdrop-blur-sm z-50 flex items-center justify-center p-4">
        <motion.div
          initial={{ opacity: 0, scale: 0.9 }}
          animate={{ opacity: 1, scale: 1 }}
          exit={{ opacity: 0, scale: 0.9 }}
          className="bg-white rounded-3xl shadow-2xl max-w-md w-full overflow-hidden"
        >
          {/* Header */}
          <div className={`${cfg.bg} p-6 border-b ${cfg.border}`}>
            <div className="flex items-center gap-3">
              <div className={`w-12 h-12 rounded-2xl ${cfg.bg} border ${cfg.border} flex items-center justify-center`}>
                <AlertTriangle className={`w-6 h-6 ${cfg.color}`} />
              </div>
              <div>
                <h2 className="font-bold text-slate-900 text-lg">Listing Review Required</h2>
                <p className="text-slate-500 text-sm">Our AI flagged potential issues</p>
              </div>
            </div>
          </div>

          {/* Body */}
          <div className="p-6">
            {/* Risk Score */}
            <div className="flex items-center justify-between mb-4">
              <span className="text-slate-600 text-sm font-medium">Risk Score</span>
              <div className="flex items-center gap-3">
                <div className="w-24 h-2 bg-slate-100 rounded-full overflow-hidden">
                  <motion.div
                    initial={{ width: 0 }}
                    animate={{ width: `${fraud?.score || 0}%` }}
                    transition={{ duration: 0.8, delay: 0.2 }}
                    className={`h-full rounded-full ${
                      fraud?.level === 'High' ? 'bg-red-500' :
                      fraud?.level === 'Medium' ? 'bg-yellow-500' : 'bg-green-500'
                    }`}
                  />
                </div>
                <span className={`font-bold text-sm ${cfg.color}`}>{fraud?.score}/100</span>
              </div>
            </div>

            {/* Risk Level */}
            <div className="flex items-center justify-between mb-6">
              <span className="text-slate-600 text-sm font-medium">Risk Level</span>
              <span className={`text-sm font-bold px-3 py-1 rounded-full ${cfg.badge}`}>
                {fraud?.level}
              </span>
            </div>

            {/* Reasons */}
            {fraud?.reasons?.length > 0 && (
              <div className="mb-6">
                <p className="text-sm font-bold text-slate-700 mb-3">Issues Found:</p>
                <div className="space-y-2">
                  {fraud.reasons.map((reason, i) => (
                    <div key={i} className={`flex items-start gap-2 p-3 rounded-xl ${cfg.bg} border ${cfg.border}`}>
                      <ChevronRight className={`w-4 h-4 ${cfg.color} flex-shrink-0 mt-0.5`} />
                      <span className="text-sm text-slate-700">{reason}</span>
                    </div>
                  ))}
                </div>
              </div>
            )}

            <p className="text-xs text-slate-400 mb-6">
              You can still publish this listing. However, listings with high risk scores may be reviewed or removed by our admin team.
            </p>

            {/* Actions */}
            <div className="flex gap-3">
              <button
                onClick={onEdit}
                className="flex-1 px-4 py-3 border-2 border-slate-200 text-slate-700 font-bold rounded-xl hover:bg-slate-50 transition-all flex items-center justify-center gap-2"
              >
                <X className="w-4 h-4" />
                Edit Listing
              </button>
              <button
                onClick={onContinue}
                className={`flex-1 px-4 py-3 font-bold rounded-xl transition-all flex items-center justify-center gap-2 ${
                  fraud?.level === 'High'
                    ? 'bg-red-600 hover:bg-red-700 text-white'
                    : 'bg-yellow-500 hover:bg-yellow-600 text-white'
                }`}
              >
                <Shield className="w-4 h-4" />
                Publish Anyway
              </button>
            </div>
          </div>
        </motion.div>
      </div>
    </AnimatePresence>
  );
};

export default FraudWarning;
