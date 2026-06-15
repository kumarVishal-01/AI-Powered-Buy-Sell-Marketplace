import { useState, useEffect, useCallback } from 'react';
import { useNavigate } from 'react-router-dom';
import axios from 'axios';
import { toast } from 'react-hot-toast';
import { Upload, X, Package, DollarSign, MapPin, List, Info, Sparkles, Tag, Loader } from 'lucide-react';
import { motion } from 'framer-motion';
import FraudWarning from '../components/FraudWarning';
import PriceRecommendation from '../components/PriceRecommendation';

const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:5000/api';

const CATEGORIES = ['Electronics', 'Furniture', 'Clothing', 'Books', 'Sports', 'Vehicles', 'Others'];
const CONDITIONS = ['New', 'Used - Like New', 'Used - Good', 'Used - Fair'];

const CreateProduct = () => {
  const [formData, setFormData] = useState({
    title: '',
    description: '',
    price: '',
    category: 'Others',
    condition: 'New',
    location: '',
    brand: '',
    sellerNotes: ''
  });
  const [images, setImages] = useState([]);
  const [previews, setPreviews] = useState([]);
  const [loading, setLoading] = useState(false);

  // AI states
  const [aiLoading, setAiLoading] = useState(false);
  const [aiTags, setAiTags] = useState([]);
  const [priceRec, setPriceRec] = useState(null);
  const [priceLoading, setPriceLoading] = useState(false);
  const [fraudWarning, setFraudWarning] = useState(null);
  const [pendingSubmitData, setPendingSubmitData] = useState(null);

  const navigate = useNavigate();

  // Auto-fetch price recommendation when category or condition changes
  useEffect(() => {
    if (!formData.category || !formData.condition) return;
    const timer = setTimeout(() => fetchPriceRecommendation(), 800);
    return () => clearTimeout(timer);
  }, [formData.category, formData.condition, formData.brand]);

  const fetchPriceRecommendation = async () => {
    if (!formData.category || !formData.condition) return;
    setPriceLoading(true);
    try {
      const res = await axios.post(`${API_URL}/ai/recommend-price`, {
        category: formData.category,
        brand: formData.brand,
        ageMonths: 12,
        condition: formData.condition
      });
      setPriceRec(res.data.data);
    } catch {
      // Silent fail — price rec is optional
    } finally {
      setPriceLoading(false);
    }
  };

  const handleAIGenerate = async () => {
    if (!formData.condition) return toast.error('Please select a condition first');
    setAiLoading(true);
    try {
      const res = await axios.post(`${API_URL}/ai/generate-listing`, {
        condition: formData.condition,
        notes: formData.sellerNotes,
        category: formData.category
      });
      const ai = res.data.data;
      setFormData(prev => ({
        ...prev,
        title: ai.title || prev.title,
        description: ai.description || prev.description,
        category: ai.category || prev.category
      }));
      setAiTags(ai.tags || []);
      toast.success('✨ AI listing generated! Review and edit before publishing.');
    } catch (err) {
      toast.error('AI generation failed. Please try again.');
    } finally {
      setAiLoading(false);
    }
  };

  const handleFileChange = (e) => {
    const files = Array.from(e.target.files);
    if (images.length + files.length > 5) {
      return toast.error('Maximum 5 images allowed');
    }
    setImages([...images, ...files]);
    const newPreviews = files.map(file => URL.createObjectURL(file));
    setPreviews([...previews, ...newPreviews]);
  };

  const removeImage = (index) => {
    const newImages = [...images];
    newImages.splice(index, 1);
    setImages(newImages);
    const newPreviews = [...previews];
    newPreviews.splice(index, 1);
    setPreviews(newPreviews);
  };

  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (images.length === 0) return toast.error('Please upload at least one image');
    setLoading(true);

    const data = new FormData();
    Object.keys(formData).forEach(key => {
      if (key !== 'sellerNotes') data.append(key, formData[key]);
    });
    if (aiTags.length > 0) data.append('aiTags', JSON.stringify(aiTags));
    images.forEach(img => data.append('images', img));

    try {
      const res = await axios.post(`${API_URL}/products`, data, {
        headers: { 'Content-Type': 'multipart/form-data' }
      });

      // Store data for after fraud warning resolution
      setPendingSubmitData(res.data.data);

      // Fetch fraud analysis (product was created; now check its fraud score)
      // Give the async fraud detection a moment to complete
      await new Promise(r => setTimeout(r, 3000));
      const productRes = await axios.get(`${API_URL}/products/${res.data.data._id}`);
      const product = productRes.data.data;

      if (product.fraudLevel === 'Medium' || product.fraudLevel === 'High') {
        setFraudWarning({
          score: product.fraudScore,
          level: product.fraudLevel,
          reasons: product.fraudReasons
        });
      } else {
        toast.success('Product listed successfully!');
        navigate('/dashboard');
      }
    } catch (err) {
      toast.error(err.response?.data?.message || 'Error creating product');
    } finally {
      setLoading(false);
    }
  };

  const handlePublishAnyway = () => {
    setFraudWarning(null);
    toast.success('Product published!');
    navigate('/dashboard');
  };

  const handleEditListing = () => {
    setFraudWarning(null);
  };

  return (
    <div className="max-w-4xl mx-auto px-4 py-12">
      {/* Fraud Warning Modal */}
      {fraudWarning && (
        <FraudWarning
          fraud={fraudWarning}
          onContinue={handlePublishAnyway}
          onEdit={handleEditListing}
        />
      )}

      <div className="bg-white rounded-3xl border border-slate-100 shadow-xl overflow-hidden">
        {/* Header */}
        <div className="bg-gradient-to-r from-violet-600 to-purple-600 p-8 text-white">
          <div className="flex items-center gap-4">
            <div className="w-12 h-12 bg-white/20 rounded-2xl flex items-center justify-center">
              <Package className="w-6 h-6 text-white" />
            </div>
            <div>
              <h1 className="text-3xl font-bold">List a Product</h1>
              <p className="text-violet-200 mt-1">Use AI to generate your listing instantly</p>
            </div>
          </div>
        </div>

        <div className="p-8">
          <form onSubmit={handleSubmit} className="space-y-8">
            {/* AI Generate Panel */}
            <div className="bg-gradient-to-r from-violet-50 to-purple-50 border border-violet-100 rounded-2xl p-6">
              <div className="flex items-center justify-between flex-wrap gap-4">
                <div>
                  <h3 className="font-bold text-slate-900 flex items-center gap-2">
                    <Sparkles className="w-5 h-5 text-violet-600" />
                    AI Listing Generator
                  </h3>
                  <p className="text-sm text-slate-500 mt-1">Add seller notes below and let AI write your title & description</p>
                </div>
                <motion.button
                  type="button"
                  onClick={handleAIGenerate}
                  disabled={aiLoading}
                  whileTap={{ scale: 0.97 }}
                  className="flex items-center gap-2 bg-violet-600 hover:bg-violet-700 text-white font-bold px-6 py-3 rounded-xl shadow-lg shadow-violet-200 transition-all disabled:opacity-60"
                >
                  {aiLoading ? (
                    <>
                      <Loader className="w-4 h-4 animate-spin" />
                      Generating...
                    </>
                  ) : (
                    <>
                      <Sparkles className="w-4 h-4" />
                      Generate with AI
                    </>
                  )}
                </motion.button>
              </div>

              {/* Seller Notes */}
              <div className="mt-4">
                <label className="text-xs font-bold text-slate-600 uppercase tracking-wider block mb-1">
                  Seller Notes (optional — helps AI generate better content)
                </label>
                <textarea
                  name="sellerNotes"
                  rows={2}
                  value={formData.sellerNotes}
                  onChange={handleChange}
                  className="w-full bg-white border border-violet-200 rounded-xl px-4 py-2.5 focus:ring-2 focus:ring-violet-400 outline-none transition-all text-sm"
                  placeholder="e.g. iPhone 13, 64GB, blue color, minor scratch on back, battery health 88%..."
                />
              </div>

              {/* AI Generated Tags */}
              {aiTags.length > 0 && (
                <div className="mt-3 flex flex-wrap gap-2">
                  <span className="text-xs font-bold text-violet-600 flex items-center gap-1">
                    <Tag className="w-3 h-3" /> AI Tags:
                  </span>
                  {aiTags.map((tag, i) => (
                    <span key={i} className="text-xs bg-violet-100 text-violet-700 px-2 py-1 rounded-full font-medium">
                      #{tag}
                    </span>
                  ))}
                </div>
              )}
            </div>

            {/* Image Upload */}
            <div className="space-y-4">
              <label className="text-sm font-bold text-slate-700 block uppercase tracking-wider">
                Product Images (Max 5)
              </label>
              <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-5 gap-4">
                {previews.map((preview, i) => (
                  <div key={i} className="relative aspect-square rounded-2xl overflow-hidden border-2 border-violet-100 shadow-sm group">
                    <img src={preview} alt="" className="w-full h-full object-cover" />
                    <button
                      type="button"
                      onClick={() => removeImage(i)}
                      className="absolute top-1 right-1 p-1 bg-red-500 text-white rounded-full opacity-0 group-hover:opacity-100 transition-opacity"
                    >
                      <X className="w-4 h-4" />
                    </button>
                  </div>
                ))}
                {images.length < 5 && (
                  <label className="aspect-square rounded-2xl border-2 border-dashed border-slate-200 hover:border-violet-400 hover:bg-violet-50 transition-all cursor-pointer flex flex-col items-center justify-center space-y-2 text-slate-400 hover:text-violet-600">
                    <Upload className="w-8 h-8" />
                    <span className="text-xs font-bold">Add Photo</span>
                    <input type="file" multiple accept="image/*" className="hidden" onChange={handleFileChange} />
                  </label>
                )}
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
              <div className="space-y-6">
                {/* Title */}
                <div className="space-y-2">
                  <label className="text-sm font-bold text-slate-700 block uppercase tracking-wider">Product Title</label>
                  <div className="relative">
                    <Package className="absolute left-3 top-3 text-slate-400 w-5 h-5" />
                    <input
                      name="title"
                      required
                      value={formData.title}
                      onChange={handleChange}
                      className="w-full pl-10 pr-4 py-2.5 bg-slate-50 border border-slate-200 rounded-xl focus:ring-2 focus:ring-violet-500 transition-all outline-none"
                      placeholder="e.g. iPhone 15 Pro Max"
                    />
                  </div>
                </div>

                {/* Brand */}
                <div className="space-y-2">
                  <label className="text-sm font-bold text-slate-700 block uppercase tracking-wider">Brand (optional)</label>
                  <input
                    name="brand"
                    value={formData.brand}
                    onChange={handleChange}
                    className="w-full px-4 py-2.5 bg-slate-50 border border-slate-200 rounded-xl focus:ring-2 focus:ring-violet-500 transition-all outline-none"
                    placeholder="e.g. Apple, Samsung, Sony..."
                  />
                </div>

                {/* Price */}
                <div className="space-y-2">
                  <label className="text-sm font-bold text-slate-700 block uppercase tracking-wider">Price (INR)</label>
                  <div className="relative">
                    <DollarSign className="absolute left-3 top-3 text-slate-400 w-5 h-5" />
                    <input
                      name="price"
                      type="number"
                      required
                      value={formData.price}
                      onChange={handleChange}
                      className="w-full pl-10 pr-4 py-2.5 bg-slate-50 border border-slate-200 rounded-xl focus:ring-2 focus:ring-violet-500 transition-all outline-none"
                      placeholder="25000"
                    />
                  </div>
                  {/* Price Recommendation Widget */}
                  <PriceRecommendation recommendation={priceRec} loading={priceLoading} />
                </div>

                {/* Location */}
                <div className="space-y-2">
                  <label className="text-sm font-bold text-slate-700 block uppercase tracking-wider">Location</label>
                  <div className="relative">
                    <MapPin className="absolute left-3 top-3 text-slate-400 w-5 h-5" />
                    <input
                      name="location"
                      required
                      value={formData.location}
                      onChange={handleChange}
                      className="w-full pl-10 pr-4 py-2.5 bg-slate-50 border border-slate-200 rounded-xl focus:ring-2 focus:ring-violet-500 transition-all outline-none"
                      placeholder="e.g. Mumbai, India"
                    />
                  </div>
                </div>
              </div>

              <div className="space-y-6">
                {/* Category */}
                <div className="space-y-2">
                  <label className="text-sm font-bold text-slate-700 block uppercase tracking-wider">Category</label>
                  <div className="relative">
                    <List className="absolute left-3 top-3 text-slate-400 w-5 h-5" />
                    <select
                      name="category"
                      value={formData.category}
                      onChange={handleChange}
                      className="w-full pl-10 pr-4 py-2.5 bg-slate-50 border border-slate-200 rounded-xl focus:ring-2 focus:ring-violet-500 transition-all outline-none appearance-none"
                    >
                      {CATEGORIES.map(cat => (
                        <option key={cat} value={cat}>{cat}</option>
                      ))}
                    </select>
                  </div>
                </div>

                {/* Condition */}
                <div className="space-y-2">
                  <label className="text-sm font-bold text-slate-700 block uppercase tracking-wider">Condition</label>
                  <div className="grid grid-cols-2 gap-3">
                    {CONDITIONS.map(cond => (
                      <button
                        key={cond}
                        type="button"
                        onClick={() => setFormData({ ...formData, condition: cond })}
                        className={`py-2 px-3 rounded-xl border-2 transition-all text-xs font-bold ${
                          formData.condition === cond
                            ? 'border-violet-600 bg-violet-50 text-violet-600'
                            : 'border-slate-100 text-slate-500 hover:bg-slate-50'
                        }`}
                      >
                        {cond}
                      </button>
                    ))}
                  </div>
                </div>
              </div>
            </div>

            {/* Description */}
            <div className="space-y-2">
              <label className="text-sm font-bold text-slate-700 block uppercase tracking-wider">Description</label>
              <div className="relative">
                <Info className="absolute left-3 top-3 text-slate-400 w-5 h-5" />
                <textarea
                  name="description"
                  required
                  rows={4}
                  value={formData.description}
                  onChange={handleChange}
                  className="w-full pl-10 pr-4 py-2.5 bg-slate-50 border border-slate-200 rounded-xl focus:ring-2 focus:ring-violet-500 transition-all outline-none"
                  placeholder="Describe your product in detail..."
                />
              </div>
            </div>

            <motion.button
              type="submit"
              disabled={loading}
              whileTap={{ scale: 0.98 }}
              className="w-full bg-gradient-to-r from-violet-600 to-purple-600 hover:from-violet-700 hover:to-purple-700 text-white font-bold py-4 rounded-2xl shadow-xl shadow-violet-200 transition-all flex items-center justify-center space-x-2 disabled:opacity-50"
            >
              {loading ? (
                <>
                  <div className="w-5 h-5 border-2 border-white border-t-transparent rounded-full animate-spin"></div>
                  <span>Submitting & Running AI Analysis...</span>
                </>
              ) : (
                <>
                  <Package className="w-5 h-5" />
                  <span>List Product Now</span>
                </>
              )}
            </motion.button>
          </form>
        </div>
      </div>
    </div>
  );
};

export default CreateProduct;
