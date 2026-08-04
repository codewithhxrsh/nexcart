'use client';

import { useState, useEffect } from 'react';
import Navbar from '../../components/Navbar';
import Footer from '../../components/Footer';
import AiAssistantWidget from '../../components/AiAssistantWidget';
import FadeIn from '../../components/animations/FadeIn';
import { Product } from '../../types';
import { formatPrice } from '../../lib/utils';
import { useProductStore } from '../../store/useProductStore';
import {
  Building2,
  Package,
  Plus,
  Clock,
  CheckCircle2,
  XCircle,
  Sparkles,
  DollarSign,
  TrendingUp,
  X,
  Search,
  AlertCircle,
  FileCheck,
} from 'lucide-react';

export default function WholesellerPortalPage() {
  const [mounted, setMounted] = useState(false);
  const [isAiOpen, setIsAiOpen] = useState(false);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');

  useEffect(() => {
    setMounted(true);
  }, []);

  const { products, addProduct } = useProductStore();
  const productList = mounted ? products : [];

  // Filter Wholeseller's products (matching wholesellerId or submitted items)
  const wholesellerProducts = productList.filter(
    (p) => p.wholesellerId === 'ws-101' || p.brand.toLowerCase().includes('wholeseller') || p.approvalStatus === 'PENDING'
  );

  // Form State for new B2B product submission
  const [formData, setFormData] = useState({
    title: '',
    brand: 'TechCorp Wholesalers',
    category: 'Audio & Sound',
    price: '120.00', // Wholesale B2B price
    discountPrice: '199.99', // Suggested retail price
    wholesaleMinQty: '25',
    stock: '500',
    image: 'https://images.unsplash.com/photo-1505740420928-5e560c06d30e?w=800&auto=format&fit=crop&q=80',
    description: 'Bulk wholesale batch of high quality audio gear.',
    aiSummary: 'B2B Wholesale grade acoustics batch',
  });

  const handleOpenModal = () => {
    setFormData({
      title: '',
      brand: 'TechCorp Wholesalers',
      category: 'Audio & Sound',
      price: '120.00',
      discountPrice: '199.99',
      wholesaleMinQty: '25',
      stock: '500',
      image: 'https://images.unsplash.com/photo-1505740420928-5e560c06d30e?w=800&auto=format&fit=crop&q=80',
      description: 'Bulk wholesale batch of high quality audio gear.',
      aiSummary: 'B2B Wholesale grade acoustics batch',
    });
    setIsModalOpen(true);
  };

  const handleSubmitRequest = (e: React.FormEvent) => {
    e.preventDefault();
    if (!formData.title || !formData.price) {
      alert('Please enter product title and wholesale price');
      return;
    }

    const priceNum = parseFloat(formData.price);
    const discountNum = formData.discountPrice ? parseFloat(formData.discountPrice) : undefined;
    const stockNum = parseInt(formData.stock) || 100;
    const minQtyNum = parseInt(formData.wholesaleMinQty) || 20;

    const newWholesaleProd: Product = {
      id: `ws-prod-${Date.now()}`,
      title: formData.title,
      slug: formData.title.toLowerCase().replace(/[^a-z0-9]+/g, '-'),
      description: formData.description,
      price: priceNum,
      discountPrice: discountNum,
      stock: stockNum,
      wholesaleMinQty: minQtyNum,
      brand: formData.brand,
      category: formData.category,
      rating: 5.0,
      reviewCount: 0,
      images: [formData.image, formData.image],
      isFeatured: true,
      aiSummary: formData.aiSummary,
      aiPros: ['Bulk Wholesale Discount', 'Verified Supplier Quality', 'Express B2B Freight'],
      aiCons: ['Requires Minimum Bulk Order'],
      specifications: { 'B2B Batch': '2026-Q3', 'MOQ': `${minQtyNum} units` },
      
      // Approval Status set to PENDING for Admin Review
      approvalStatus: 'PENDING',
      wholesellerId: 'ws-101',
      wholesellerName: 'TechCorp Wholesalers Ltd',
    };

    addProduct(newWholesaleProd);
    alert(`Wholesale request for "${formData.title}" submitted successfully!\nStatus: PENDING ADMIN REVIEW.`);
    setIsModalOpen(false);
  };

  const pendingCount = wholesellerProducts.filter((p) => p.approvalStatus === 'PENDING').length;
  const approvedCount = wholesellerProducts.filter((p) => p.approvalStatus === 'APPROVED').length;

  return (
    <div className="min-h-screen bg-background text-foreground flex flex-col">
      <Navbar onOpenAiAssistant={() => setIsAiOpen(true)} />
      <AiAssistantWidget isOpen={isAiOpen} onClose={() => setIsAiOpen(false)} />

      <main className="flex-1 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 w-full">
        {/* Banner Header */}
        <FadeIn direction="down">
          <div className="mb-8 p-8 rounded-3xl glass-panel border border-brand-500/20 bg-hero-gradient relative overflow-hidden flex flex-col md:flex-row items-start md:items-center justify-between gap-6 shadow-2xl">
            <div>
              <div className="inline-flex items-center gap-2 px-3.5 py-1 rounded-full bg-brand-600/20 border border-brand-500/30 text-xs font-semibold text-brand-300 mb-3">
                <Building2 className="w-3.5 h-3.5 text-accent-cyan" />
                <span>Verified B2B Vendor Account</span>
              </div>
              <h1 className="text-3xl font-extrabold text-white tracking-tight flex items-center gap-3">
                TechCorp Wholesalers Portal
              </h1>
              <p className="mt-2 text-xs sm:text-sm text-slate-300 max-w-xl leading-relaxed">
                Submit bulk catalog items for admin approval. Once accepted by the store admin, your products go live on the homepage & product catalog.
              </p>
            </div>

            <button
              onClick={handleOpenModal}
              className="px-6 py-3.5 rounded-2xl bg-gradient-to-r from-brand-600 to-accent-violet text-white text-xs font-extrabold shadow-xl shadow-brand-500/30 hover:opacity-95 transition flex items-center gap-2 shrink-0"
            >
              <Plus className="w-4 h-4" /> Submit Product for Approval
            </button>
          </div>
        </FadeIn>

        {/* Metrics Grid */}
        <FadeIn delay={0.1}>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
            <div className="p-5 rounded-2xl glass-card border border-white/10">
              <div className="flex items-center justify-between text-slate-400 mb-3">
                <span className="text-xs font-bold uppercase tracking-wider">Total Submitted SKUs</span>
                <Package className="w-5 h-5 text-brand-500" />
              </div>
              <div className="text-2xl font-black text-white">{wholesellerProducts.length} Batches</div>
              <div className="mt-2 text-[11px] text-slate-400">Total B2B listing submissions</div>
            </div>

            <div className="p-5 rounded-2xl glass-card border border-white/10">
              <div className="flex items-center justify-between text-slate-400 mb-3">
                <span className="text-xs font-bold uppercase tracking-wider">Pending Admin Review</span>
                <Clock className="w-5 h-5 text-amber-400" />
              </div>
              <div className="text-2xl font-black text-amber-400">{pendingCount} Requests</div>
              <div className="mt-2 text-[11px] text-amber-400 font-semibold">Awaiting admin acceptance</div>
            </div>

            <div className="p-5 rounded-2xl glass-card border border-white/10">
              <div className="flex items-center justify-between text-slate-400 mb-3">
                <span className="text-xs font-bold uppercase tracking-wider">Approved & Live</span>
                <CheckCircle2 className="w-5 h-5 text-emerald-400" />
              </div>
              <div className="text-2xl font-black text-emerald-400">{approvedCount} Products</div>
              <div className="mt-2 text-[11px] text-emerald-400 font-semibold">Visible to store shoppers</div>
            </div>

            <div className="p-5 rounded-2xl glass-card border border-white/10">
              <div className="flex items-center justify-between text-slate-400 mb-3">
                <span className="text-xs font-bold uppercase tracking-wider">B2B Volume Sales</span>
                <DollarSign className="w-5 h-5 text-accent-cyan" />
              </div>
              <div className="text-2xl font-black text-white">{formatPrice(48500)}</div>
              <div className="mt-2 text-[11px] text-accent-cyan font-semibold">+24.5% quarterly volume</div>
            </div>
          </div>
        </FadeIn>

        {/* Submissions Table */}
        <FadeIn delay={0.15}>
          <div className="glass-panel rounded-3xl p-6 border border-surface-border mb-8 space-y-6">
            <div className="flex flex-col sm:flex-row items-center justify-between gap-4">
              <div>
                <h3 className="text-lg font-bold text-white flex items-center gap-2">
                  <FileCheck className="w-5 h-5 text-brand-500" /> Submitted Wholesale Batches
                </h3>
                <p className="text-xs text-slate-400 mt-1">Track approval status from store administration</p>
              </div>

              <div className="relative w-full sm:w-72">
                <input
                  type="text"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="Filter submissions..."
                  className="w-full pl-9 pr-4 py-2 rounded-xl glass-panel text-xs text-white placeholder-slate-400 focus:outline-none focus:ring-1 focus:ring-brand-500"
                />
                <Search className="w-4 h-4 text-slate-400 absolute left-3 top-2.5" />
              </div>
            </div>

            {wholesellerProducts.length > 0 ? (
              <div className="overflow-x-auto">
                <table className="w-full text-left text-xs text-slate-300">
                  <thead className="bg-slate-900/60 text-slate-400 font-semibold uppercase tracking-wider border-b border-white/10">
                    <tr>
                      <th className="p-3">Batch / Product Title</th>
                      <th className="p-3">Category</th>
                      <th className="p-3">Wholesale Price</th>
                      <th className="p-3">Suggested Retail</th>
                      <th className="p-3">Min Order Qty (MOQ)</th>
                      <th className="p-3">Approval Status</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-white/5">
                    {wholesellerProducts.map((prod) => (
                      <tr key={prod.id} className="hover:bg-slate-800/40 transition">
                        <td className="p-3 font-semibold text-white truncate max-w-xs">{prod.title}</td>
                        <td className="p-3">{prod.category}</td>
                        <td className="p-3 font-bold text-emerald-400">{formatPrice(prod.price)}</td>
                        <td className="p-3 text-slate-400">{prod.discountPrice ? formatPrice(prod.discountPrice) : '-'}</td>
                        <td className="p-3 font-semibold text-accent-cyan">{prod.wholesaleMinQty || 20} units</td>
                        <td className="p-3">
                          {prod.approvalStatus === 'PENDING' ? (
                            <span className="px-3 py-1 rounded-full bg-amber-500/20 text-amber-300 border border-amber-500/30 text-[10px] font-bold inline-flex items-center gap-1">
                              <Clock className="w-3 h-3 animate-spin" /> Pending Admin Review
                            </span>
                          ) : prod.approvalStatus === 'APPROVED' ? (
                            <span className="px-3 py-1 rounded-full bg-emerald-500/20 text-emerald-400 border border-emerald-500/30 text-[10px] font-bold inline-flex items-center gap-1">
                              <CheckCircle2 className="w-3 h-3" /> Approved & Live on Store
                            </span>
                          ) : (
                            <span className="px-3 py-1 rounded-full bg-rose-500/20 text-rose-400 border border-rose-500/30 text-[10px] font-bold inline-flex items-center gap-1">
                              <XCircle className="w-3 h-3" /> Rejected by Admin
                            </span>
                          )}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            ) : (
              <div className="py-12 text-center text-slate-400 text-xs">
                No wholesale submissions found. Click &quot;Submit Product for Approval&quot; to send your first B2B batch to store admins!
              </div>
            )}
          </div>
        </FadeIn>

        {/* Modal Form for Wholeseller Submission */}
        {isModalOpen && (
          <div className="fixed inset-0 z-50 bg-black/70 backdrop-blur-md flex items-center justify-center p-4">
            <div className="w-full max-w-xl glass-panel rounded-3xl border border-brand-500/30 p-6 space-y-5 shadow-2xl relative max-h-[90vh] overflow-y-auto">
              <div className="flex items-center justify-between border-b border-white/10 pb-4">
                <div>
                  <h3 className="text-lg font-bold text-white flex items-center gap-2">
                    <Building2 className="w-5 h-5 text-brand-500" /> Submit Wholesale Product
                  </h3>
                  <p className="text-xs text-slate-400">Request store admin to review and publish your SKU</p>
                </div>
                <button onClick={() => setIsModalOpen(false)} className="p-1 text-slate-400 hover:text-white">
                  <X className="w-5 h-5" />
                </button>
              </div>

              <form onSubmit={handleSubmitRequest} className="space-y-4 text-xs">
                <div>
                  <label className="block text-slate-300 font-semibold mb-1">Product / Batch Title</label>
                  <input
                    type="text"
                    value={formData.title}
                    onChange={(e) => setFormData({ ...formData, title: e.target.value })}
                    placeholder="e.g. Premium Beryllium Driver Headphones (Bulk 50x)"
                    className="w-full px-3 py-2 rounded-xl glass-card text-white border border-white/10"
                    required
                  />
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="block text-slate-300 font-semibold mb-1">Brand / Company Name</label>
                    <input
                      type="text"
                      value={formData.brand}
                      onChange={(e) => setFormData({ ...formData, brand: e.target.value })}
                      className="w-full px-3 py-2 rounded-xl glass-card text-white border border-white/10"
                    />
                  </div>

                  <div>
                    <label className="block text-slate-300 font-semibold mb-1">Category</label>
                    <select
                      value={formData.category}
                      onChange={(e) => setFormData({ ...formData, category: e.target.value })}
                      className="w-full px-3 py-2 rounded-xl bg-slate-900 text-white border border-white/10"
                    >
                      <option value="Audio & Sound">Audio & Sound</option>
                      <option value="Wearables">Wearables</option>
                      <option value="Computing & Gaming">Computing & Gaming</option>
                      <option value="Smart Home">Smart Home</option>
                      <option value="Camera & Vision">Camera & Vision</option>
                    </select>
                  </div>
                </div>

                <div className="grid grid-cols-3 gap-4">
                  <div>
                    <label className="block text-slate-300 font-semibold mb-1">Wholesale Price ($)</label>
                    <input
                      type="number"
                      step="0.01"
                      value={formData.price}
                      onChange={(e) => setFormData({ ...formData, price: e.target.value })}
                      placeholder="120.00"
                      className="w-full px-3 py-2 rounded-xl glass-card text-white border border-white/10"
                      required
                    />
                  </div>

                  <div>
                    <label className="block text-slate-300 font-semibold mb-1">Suggested Retail ($)</label>
                    <input
                      type="number"
                      step="0.01"
                      value={formData.discountPrice}
                      onChange={(e) => setFormData({ ...formData, discountPrice: e.target.value })}
                      placeholder="199.99"
                      className="w-full px-3 py-2 rounded-xl glass-card text-white border border-white/10"
                    />
                  </div>

                  <div>
                    <label className="block text-slate-300 font-semibold mb-1">Min Order Qty (MOQ)</label>
                    <input
                      type="number"
                      value={formData.wholesaleMinQty}
                      onChange={(e) => setFormData({ ...formData, wholesaleMinQty: e.target.value })}
                      placeholder="25"
                      className="w-full px-3 py-2 rounded-xl glass-card text-white border border-white/10"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-slate-300 font-semibold mb-1">Product Image URL</label>
                  <input
                    type="url"
                    value={formData.image}
                    onChange={(e) => setFormData({ ...formData, image: e.target.value })}
                    placeholder="https://images.unsplash.com/photo-..."
                    className="w-full px-3 py-2 rounded-xl glass-card text-white border border-white/10"
                  />
                </div>

                <div>
                  <label className="block text-slate-300 font-semibold mb-1">AI Highlights Summary</label>
                  <input
                    type="text"
                    value={formData.aiSummary}
                    onChange={(e) => setFormData({ ...formData, aiSummary: e.target.value })}
                    placeholder="e.g. B2B Wholesale grade acoustics batch"
                    className="w-full px-3 py-2 rounded-xl glass-card text-white border border-white/10"
                  />
                </div>

                <div className="pt-3 flex justify-end gap-3 border-t border-white/10">
                  <button
                    type="button"
                    onClick={() => setIsModalOpen(false)}
                    className="px-4 py-2 rounded-xl glass-card text-slate-300 hover:text-white"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    className="px-5 py-2 rounded-xl bg-gradient-to-r from-brand-600 to-accent-violet text-white font-bold shadow-lg"
                  >
                    Submit Request to Admin
                  </button>
                </div>
              </form>
            </div>
          </div>
        )}
      </main>

      <Footer />
    </div>
  );
}
