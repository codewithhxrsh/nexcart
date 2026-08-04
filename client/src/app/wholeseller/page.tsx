'use client';

import { useState, useEffect } from 'react';
import Link from 'next/link';
import Navbar from '../../components/Navbar';
import Footer from '../../components/Footer';
import AiAssistantWidget from '../../components/AiAssistantWidget';
import FadeIn from '../../components/animations/FadeIn';
import { Product } from '../../types';
import { formatPrice } from '../../lib/utils';
import { useProductStore } from '../../store/useProductStore';
import { useAuthStore } from '../../store/useAuthStore';
import { useWholesellerStore } from '../../store/useWholesellerStore';
import { isAdminUser } from '../../lib/admin';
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
  Send,
  Lock,
  UserCheck,
  Briefcase,
  ShieldCheck,
  ArrowRight,
} from 'lucide-react';

export default function WholesellerPortalPage() {
  const [mounted, setMounted] = useState(false);
  const [isAiOpen, setIsAiOpen] = useState(false);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');

  const user = useAuthStore((s) => s.user);
  const isAdmin = isAdminUser(user);
  const {
    submitApplication,
    isApprovedWholeseller,
    getApplicationForEmail,
  } = useWholesellerStore();

  const isApproved = user && (user.role === 'WHOLESELLER' || isAdmin || isApprovedWholeseller(user.email));
  const existingApp = user ? getApplicationForEmail(user.email) : undefined;

  // Partner Application Form State
  const [appForm, setAppForm] = useState({
    companyName: '',
    taxId: '',
    phone: '',
    category: 'Audio & Sound Equipment',
    pitch: '',
  });
  const [submittingApp, setSubmittingApp] = useState(false);
  const [appMsg, setAppMsg] = useState<{ ok: boolean; text: string } | null>(null);

  useEffect(() => {
    setMounted(true);
    if (user?.companyName) {
      setAppForm((f) => ({ ...f, companyName: user.companyName || '' }));
    }
  }, [user]);

  const { products, addProduct } = useProductStore();
  const productList = mounted ? products : [];

  // Filter Wholeseller's products
  const wholesellerProducts = productList.filter(
    (p) => p.wholesellerId === 'ws-101' || p.brand.toLowerCase().includes('wholeseller') || p.approvalStatus === 'PENDING'
  );

  // Form State for new B2B product submission
  const [formData, setFormData] = useState({
    title: '',
    brand: user?.companyName || 'TechCorp Wholesalers',
    category: 'Audio & Sound',
    price: '120.00',
    discountPrice: '199.99',
    wholesaleMinQty: '25',
    stock: '500',
    image: 'https://images.unsplash.com/photo-1505740420928-5e560c06d30e?w=800&auto=format&fit=crop&q=80',
    description: 'Bulk wholesale batch of high quality audio gear.',
    aiSummary: 'B2B Wholesale grade acoustics batch',
  });

  const handleOpenModal = () => {
    setFormData({
      title: '',
      brand: user?.companyName || 'Wholesale Partner',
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

  const handleSubmitApplication = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!user) return;
    if (!appForm.companyName || !appForm.taxId || !appForm.phone) {
      setAppMsg({ ok: false, text: 'Please fill in Company Name, Tax ID, and Phone number.' });
      return;
    }

    setSubmittingApp(true);
    const res = await submitApplication({
      userId: user.id,
      userName: user.name,
      userEmail: user.email,
      companyName: appForm.companyName,
      taxId: appForm.taxId,
      phone: appForm.phone,
      category: appForm.category,
      pitch: appForm.pitch || 'Interested in distributing products on NexCart B2B platform.',
    });

    setSubmittingApp(false);
    if (!res.success) {
      setAppMsg({ ok: false, text: res.error || 'Failed to submit application.' });
    } else {
      setAppMsg({ ok: true, text: 'Application submitted successfully! Admin will review your request shortly.' });
    }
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
      aiSummary: formData.aiSummary,
      approvalStatus: 'PENDING',
      wholesellerId: user?.id || 'ws-101',
      wholesellerName: user?.companyName || user?.name || 'Partner Wholeseller',
    };

    addProduct(newWholesaleProd);
    setIsModalOpen(false);
    alert('Wholesale Product submitted successfully! Admin will review and publish your SKU.');
  };

  const filteredWholesaleProducts = wholesellerProducts.filter((p) =>
    p.title.toLowerCase().includes(searchQuery.toLowerCase())
  );

  return (
    <div className="noise relative min-h-screen bg-background flex flex-col text-foreground">
      <Navbar onOpenAiAssistant={() => setIsAiOpen(true)} />
      <AiAssistantWidget isOpen={isAiOpen} onClose={() => setIsAiOpen(false)} />

      <main className="flex-1 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 w-full">
        {/* Header Hero Banner */}
        <FadeIn direction="down">
          <div className="mb-8 p-8 rounded-3xl glass-panel border border-surface-border shadow-2xl relative overflow-hidden bg-gradient-to-r from-slate-900 via-brand-950/60 to-slate-900">
            <div className="absolute top-0 right-0 w-96 h-96 bg-brand-500/10 rounded-full blur-3xl -z-10" />
            <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-6">
              <div>
                <div className="inline-flex items-center gap-2 px-3.5 py-1 rounded-full bg-accent-cyan/15 text-accent-cyan text-xs font-bold mb-3 border border-accent-cyan/30">
                  <Building2 className="w-4 h-4" /> NexCart B2B Wholeseller & Partner Program
                </div>
                <h1 className="text-2xl sm:text-4xl font-extrabold text-white tracking-tight">
                  Wholeseller Partner <span className="text-gradient">Portal</span>
                </h1>
                <p className="text-xs sm:text-sm text-slate-300 mt-2 max-w-2xl leading-relaxed">
                  Distribute bulk products, set wholesale pricing, manage minimum order quantities (MOQ), and reach retail customers worldwide.
                </p>
              </div>

              {isApproved && (
                <button
                  onClick={handleOpenModal}
                  className="px-6 py-3.5 rounded-2xl bg-gradient-to-r from-brand-600 via-accent-violet to-brand-500 text-white font-extrabold text-xs shadow-xl shadow-brand-500/25 hover:shadow-glow-brand hover:scale-[1.02] transition flex items-center gap-2 shrink-0"
                >
                  <Plus className="w-4 h-4" /> Upload Wholesale SKU
                </button>
              )}
            </div>
          </div>
        </FadeIn>

        {/* CONDITION A: NOT SIGNED IN */}
        {mounted && !user && (
          <FadeIn>
            <div className="max-w-xl mx-auto p-8 rounded-3xl glass-panel border border-white/15 text-center space-y-5 bg-slate-900/90 shadow-2xl">
              <div className="w-16 h-16 rounded-3xl bg-brand-600/20 text-brand-400 border border-brand-500/30 flex items-center justify-center mx-auto shadow-lg">
                <Briefcase className="w-8 h-8" />
              </div>
              <h2 className="text-xl font-bold text-white">Sign In to Apply for Wholeseller Access</h2>
              <p className="text-xs text-slate-300 leading-relaxed">
                Join our B2B Wholeseller Partner Network. Signed-up users can apply for wholesaler approval. Once approved by Admin, you can list bulk SKUs directly in our store catalog.
              </p>
              <div className="flex items-center justify-center gap-3 pt-2">
                <Link
                  href="/login"
                  className="px-6 py-3 rounded-2xl bg-gradient-to-r from-brand-600 to-accent-violet text-white text-xs font-bold shadow-lg hover:shadow-glow-brand transition"
                >
                  Sign In to Account
                </Link>
                <Link
                  href="/signup"
                  className="px-6 py-3 rounded-2xl glass-card border border-white/15 text-white text-xs font-bold hover:bg-white/10 transition"
                >
                  Create New Account
                </Link>
              </div>
            </div>
          </FadeIn>
        )}

        {/* CONDITION B: SIGNED IN BUT NOT YET APPROVED WHOLESELLER */}
        {mounted && user && !isApproved && (
          <FadeIn className="max-w-2xl mx-auto space-y-6">
            {existingApp?.status === 'PENDING' ? (
              <div className="p-8 rounded-3xl glass-panel border border-accent-cyan/40 bg-accent-cyan/10 space-y-5 text-center shadow-2xl">
                <div className="w-16 h-16 rounded-3xl bg-accent-cyan/20 text-accent-cyan border border-accent-cyan/40 flex items-center justify-center mx-auto animate-pulse">
                  <Clock className="w-8 h-8" />
                </div>
                <div>
                  <span className="px-3 py-1 rounded-full bg-accent-cyan/20 text-accent-cyan text-xs font-mono font-bold uppercase tracking-wider border border-accent-cyan/40">
                    Application Under Admin Review
                  </span>
                  <h2 className="text-xl font-bold text-white mt-3">Partner Application Submitted</h2>
                  <p className="text-xs text-slate-300 mt-2 max-w-md mx-auto leading-relaxed">
                    Thank you for applying to become a NexCart Wholeseller! Our Admin team (<strong className="text-white">1233dynoop@gmail.com</strong> & <strong className="text-white">vinaybeluga@gmail.com</strong>) is reviewing your application details.
                  </p>
                </div>

                <div className="p-4 rounded-2xl bg-black/40 border border-white/10 text-left space-y-2 text-xs">
                  <div className="flex justify-between border-b border-white/10 pb-2">
                    <span className="text-slate-400">Company Name:</span>
                    <strong className="text-white">{existingApp.companyName}</strong>
                  </div>
                  <div className="flex justify-between border-b border-white/10 pb-2">
                    <span className="text-slate-400">Tax / Business ID:</span>
                    <strong className="text-white">{existingApp.taxId}</strong>
                  </div>
                  <div className="flex justify-between border-b border-white/10 pb-2">
                    <span className="text-slate-400">Category:</span>
                    <strong className="text-accent-cyan">{existingApp.category}</strong>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-slate-400">Phone Contact:</span>
                    <strong className="text-white">{existingApp.phone}</strong>
                  </div>
                </div>

                <p className="text-[11px] text-slate-400 italic">
                  Once an administrator approves your account, your Partner Portal and Upload options will be unlocked automatically!
                </p>
              </div>
            ) : (
              <div className="p-8 rounded-3xl glass-panel border border-white/15 bg-slate-900/90 shadow-2xl space-y-6">
                <div className="flex items-center gap-3 border-b border-white/10 pb-4">
                  <div className="w-12 h-12 rounded-2xl bg-gradient-to-tr from-brand-600 via-accent-violet to-accent-cyan flex items-center justify-center shrink-0 shadow-lg">
                    <Building2 className="w-6 h-6 text-white" />
                  </div>
                  <div>
                    <h2 className="text-lg font-extrabold text-white">Apply for Wholeseller Partner Account</h2>
                    <p className="text-xs text-slate-400">Fill out your business details below to get approved by Admin</p>
                  </div>
                </div>

                {appMsg && (
                  <div className={`p-4 rounded-2xl text-xs font-bold flex items-center gap-2 ${appMsg.ok ? 'bg-emerald-500/20 text-emerald-400 border border-emerald-500/30' : 'bg-rose-500/20 text-rose-400 border border-rose-500/30'}`}>
                    {appMsg.ok ? <CheckCircle2 className="w-4 h-4 shrink-0" /> : <AlertCircle className="w-4 h-4 shrink-0" />}
                    {appMsg.text}
                  </div>
                )}

                <form onSubmit={handleSubmitApplication} className="space-y-4 text-xs">
                  <div>
                    <label className="block text-slate-300 font-bold mb-1">Company / Business Name *</label>
                    <input
                      type="text"
                      required
                      value={appForm.companyName}
                      onChange={(e) => setAppForm({ ...appForm, companyName: e.target.value })}
                      placeholder="e.g. Vance Electronics Solutions LLC"
                      className="w-full px-4 py-3 rounded-xl glass-card text-xs text-white placeholder-slate-500 focus:outline-none focus:ring-1 focus:ring-brand-500 border border-white/10"
                    />
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div>
                      <label className="block text-slate-300 font-bold mb-1">Tax / GST / Business ID *</label>
                      <input
                        type="text"
                        required
                        value={appForm.taxId}
                        onChange={(e) => setAppForm({ ...appForm, taxId: e.target.value })}
                        placeholder="e.g. US-TAX-998124"
                        className="w-full px-4 py-3 rounded-xl glass-card text-xs text-white placeholder-slate-500 focus:outline-none focus:ring-1 focus:ring-brand-500 border border-white/10"
                      />
                    </div>
                    <div>
                      <label className="block text-slate-300 font-bold mb-1">Phone Contact *</label>
                      <input
                        type="tel"
                        required
                        value={appForm.phone}
                        onChange={(e) => setAppForm({ ...appForm, phone: e.target.value })}
                        placeholder="e.g. +1 (415) 889-1029"
                        className="w-full px-4 py-3 rounded-xl glass-card text-xs text-white placeholder-slate-500 focus:outline-none focus:ring-1 focus:ring-brand-500 border border-white/10"
                      />
                    </div>
                  </div>

                  <div>
                    <label className="block text-slate-300 font-bold mb-1">Wholesale Business Category *</label>
                    <select
                      value={appForm.category}
                      onChange={(e) => setAppForm({ ...appForm, category: e.target.value })}
                      className="w-full px-4 py-3 rounded-xl bg-slate-900 text-xs text-white focus:outline-none focus:ring-1 focus:ring-brand-500 border border-white/10"
                    >
                      <option value="Audio & Sound Equipment">Audio & Sound Equipment</option>
                      <option value="Computing & Gaming">Computing & Gaming</option>
                      <option value="Wearables & Fitness">Wearables & Fitness</option>
                      <option value="Smart Electronics">Smart Electronics</option>
                    </select>
                  </div>

                  <div>
                    <label className="block text-slate-300 font-bold mb-1">Company Pitch & Distribution Volume</label>
                    <textarea
                      rows={3}
                      value={appForm.pitch}
                      onChange={(e) => setAppForm({ ...appForm, pitch: e.target.value })}
                      placeholder="Describe products you plan to sell and expected bulk volume..."
                      className="w-full px-4 py-3 rounded-xl glass-card text-xs text-white placeholder-slate-500 focus:outline-none focus:ring-1 focus:ring-brand-500 border border-white/10"
                    />
                  </div>

                  <button
                    type="submit"
                    disabled={submittingApp}
                    className="w-full py-3.5 rounded-2xl bg-gradient-to-r from-brand-600 via-accent-violet to-brand-500 text-white font-extrabold text-xs shadow-xl shadow-brand-500/25 hover:shadow-glow-brand disabled:opacity-50 transition flex items-center justify-center gap-2"
                  >
                    {submittingApp ? 'Submitting Application...' : 'Submit Wholeseller Application for Admin Approval'} <Send className="w-4 h-4" />
                  </button>
                </form>
              </div>
            )}
          </FadeIn>
        )}

        {/* CONDITION C: APPROVED WHOLESELLER DASHBOARD */}
        {mounted && user && isApproved && (
          <>
            {/* Wholeseller Metric Cards */}
            <FadeIn delay={0.1}>
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
                <div className="p-5 rounded-2xl glass-card border border-white/10">
                  <div className="flex items-center justify-between text-slate-400 mb-3">
                    <span className="text-xs font-bold uppercase tracking-wider">Wholesale SKUs</span>
                    <Package className="w-5 h-5 text-accent-cyan" />
                  </div>
                  <div className="text-2xl font-black text-white">{wholesellerProducts.length} Items</div>
                  <div className="mt-2 text-[11px] text-emerald-400 flex items-center gap-1 font-semibold">
                    <CheckCircle2 className="w-3.5 h-3.5" /> Verified Partner Catalog
                  </div>
                </div>

                <div className="p-5 rounded-2xl glass-card border border-white/10">
                  <div className="flex items-center justify-between text-slate-400 mb-3">
                    <span className="text-xs font-bold uppercase tracking-wider">Pending Approvals</span>
                    <Clock className="w-5 h-5 text-amber-400" />
                  </div>
                  <div className="text-2xl font-black text-white">
                    {wholesellerProducts.filter((p) => p.approvalStatus === 'PENDING').length} Pending
                  </div>
                  <div className="mt-2 text-[11px] text-amber-400 flex items-center gap-1 font-semibold">
                    <AlertCircle className="w-3.5 h-3.5" /> Admin review queue
                  </div>
                </div>

                <div className="p-5 rounded-2xl glass-card border border-white/10">
                  <div className="flex items-center justify-between text-slate-400 mb-3">
                    <span className="text-xs font-bold uppercase tracking-wider">Gross Wholesale Volume</span>
                    <DollarSign className="w-5 h-5 text-emerald-400" />
                  </div>
                  <div className="text-2xl font-black text-white">{formatPrice(48500)}</div>
                  <div className="mt-2 text-[11px] text-emerald-400 flex items-center gap-1 font-semibold">
                    <TrendingUp className="w-3.5 h-3.5" /> B2B Batch Sales
                  </div>
                </div>

                <div className="p-5 rounded-2xl glass-card border border-white/10">
                  <div className="flex items-center justify-between text-slate-400 mb-3">
                    <span className="text-xs font-bold uppercase tracking-wider">Partner Status</span>
                    <FileCheck className="w-5 h-5 text-brand-400" />
                  </div>
                  <div className="text-sm font-extrabold text-emerald-400 flex items-center gap-1">
                    <ShieldCheck className="w-4 h-4" /> APPROVED WHOLESELLER
                  </div>
                  <div className="mt-2 text-[11px] text-slate-400 font-medium">
                    Verified B2B Supplier
                  </div>
                </div>
              </div>
            </FadeIn>

            {/* Wholeseller Product List */}
            <FadeIn delay={0.2}>
              <div className="glass-panel rounded-3xl p-6 border border-surface-border space-y-6">
                <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 border-b border-white/10 pb-4">
                  <h3 className="text-base font-bold text-white flex items-center gap-2">
                    <Package className="w-5 h-5 text-brand-400" /> Your Wholesale Product Catalog
                  </h3>

                  <div className="relative w-full sm:w-64">
                    <input
                      type="text"
                      value={searchQuery}
                      onChange={(e) => setSearchQuery(e.target.value)}
                      placeholder="Search SKUs..."
                      className="w-full pl-9 pr-4 py-2 rounded-xl glass-card text-xs text-white placeholder-slate-400 focus:outline-none border border-white/10"
                    />
                    <Search className="w-3.5 h-3.5 text-slate-400 absolute left-3 top-3" />
                  </div>
                </div>

                {filteredWholesaleProducts.length === 0 ? (
                  <div className="p-12 text-center glass-card rounded-2xl text-slate-400 text-xs space-y-3">
                    <Package className="w-10 h-10 text-slate-500 mx-auto" />
                    <p className="text-white font-bold">No wholesale products uploaded yet</p>
                    <p>Click "Upload Wholesale SKU" above to add your first B2B batch for Admin review.</p>
                  </div>
                ) : (
                  <div className="overflow-x-auto">
                    <table className="w-full text-left text-xs text-slate-300">
                      <thead className="bg-slate-900/60 text-slate-400 font-semibold uppercase tracking-wider border-b border-white/10">
                        <tr>
                          <th className="p-3">Product Title</th>
                          <th className="p-3">Category</th>
                          <th className="p-3">Wholesale Price</th>
                          <th className="p-3">Min Order Qty (MOQ)</th>
                          <th className="p-3">Stock Batch</th>
                          <th className="p-3">Status</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-white/5">
                        {filteredWholesaleProducts.map((p) => (
                          <tr key={p.id} className="hover:bg-slate-800/40 transition">
                            <td className="p-3 font-semibold text-white truncate max-w-xs">{p.title}</td>
                            <td className="p-3 text-slate-400">{p.category}</td>
                            <td className="p-3 font-bold text-accent-cyan">{formatPrice(p.price)}</td>
                            <td className="p-3 font-bold text-brand-300">{p.wholesaleMinQty || 20} units</td>
                            <td className="p-3 font-medium text-white">{p.stock} units</td>
                            <td className="p-3">
                              <span
                                className={`px-2.5 py-1 rounded-full text-[10px] font-bold ${
                                  p.approvalStatus === 'APPROVED'
                                    ? 'bg-emerald-500/10 text-emerald-400 border border-emerald-500/20'
                                    : p.approvalStatus === 'REJECTED'
                                    ? 'bg-rose-500/10 text-rose-400 border border-rose-500/20'
                                    : 'bg-amber-500/10 text-amber-400 border border-amber-500/20'
                                }`}
                              >
                                {p.approvalStatus || 'APPROVED'}
                              </span>
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                )}
              </div>
            </FadeIn>
          </>
        )}
      </main>

      {/* Wholesale Product Submission Modal */}
      {isModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-md animate-fade-in">
          <div className="relative w-full max-w-lg glass-panel border border-white/20 rounded-3xl p-6 shadow-2xl space-y-4 bg-slate-900/95 max-h-[90vh] overflow-y-auto">
            <div className="flex items-center justify-between border-b border-white/10 pb-3">
              <h3 className="text-sm font-bold text-white flex items-center gap-2">
                <Plus className="w-4 h-4 text-brand-400" /> Submit New Wholesale SKU
              </h3>
              <button onClick={() => setIsModalOpen(false)} className="p-1.5 text-slate-400 hover:text-white glass-card rounded-lg transition">
                <X className="w-4 h-4" />
              </button>
            </div>

            <form onSubmit={handleSubmitRequest} className="space-y-3 text-xs">
              <div>
                <label className="block text-slate-300 font-semibold mb-1">Product Title *</label>
                <input
                  type="text"
                  required
                  value={formData.title}
                  onChange={(e) => setFormData({ ...formData, title: e.target.value })}
                  placeholder="e.g. Pro Studio Wireless Headphones (Batch 50)"
                  className="w-full px-3 py-2 rounded-xl glass-card text-xs text-white placeholder-slate-500 focus:outline-none focus:ring-1 focus:ring-brand-500 border border-white/10"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-slate-300 font-semibold mb-1">Brand Name</label>
                  <input
                    type="text"
                    value={formData.brand}
                    onChange={(e) => setFormData({ ...formData, brand: e.target.value })}
                    className="w-full px-3 py-2 rounded-xl glass-card text-xs text-white focus:outline-none border border-white/10"
                  />
                </div>
                <div>
                  <label className="block text-slate-300 font-semibold mb-1">Category</label>
                  <select
                    value={formData.category}
                    onChange={(e) => setFormData({ ...formData, category: e.target.value })}
                    className="w-full px-3 py-2 rounded-xl bg-slate-900 text-xs text-white focus:outline-none border border-white/10"
                  >
                    <option value="Audio & Sound">Audio & Sound</option>
                    <option value="Computing & Gaming">Computing & Gaming</option>
                    <option value="Wearables & Fitness">Wearables & Fitness</option>
                    <option value="Smart Electronics">Smart Electronics</option>
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-3 gap-3">
                <div>
                  <label className="block text-slate-300 font-semibold mb-1">Wholesale Price ($) *</label>
                  <input
                    type="number"
                    step="0.01"
                    required
                    value={formData.price}
                    onChange={(e) => setFormData({ ...formData, price: e.target.value })}
                    className="w-full px-3 py-2 rounded-xl glass-card text-xs text-white focus:outline-none border border-white/10"
                  />
                </div>
                <div>
                  <label className="block text-slate-300 font-semibold mb-1">Min Order Qty (MOQ)</label>
                  <input
                    type="number"
                    value={formData.wholesaleMinQty}
                    onChange={(e) => setFormData({ ...formData, wholesaleMinQty: e.target.value })}
                    className="w-full px-3 py-2 rounded-xl glass-card text-xs text-white focus:outline-none border border-white/10"
                  />
                </div>
                <div>
                  <label className="block text-slate-300 font-semibold mb-1">Total Stock</label>
                  <input
                    type="number"
                    value={formData.stock}
                    onChange={(e) => setFormData({ ...formData, stock: e.target.value })}
                    className="w-full px-3 py-2 rounded-xl glass-card text-xs text-white focus:outline-none border border-white/10"
                  />
                </div>
              </div>

              <div>
                <label className="block text-slate-300 font-semibold mb-1">Image URL</label>
                <input
                  type="url"
                  value={formData.image}
                  onChange={(e) => setFormData({ ...formData, image: e.target.value })}
                  className="w-full px-3 py-2 rounded-xl glass-card text-xs text-white focus:outline-none border border-white/10"
                />
              </div>

              <button
                type="submit"
                className="w-full py-3 rounded-xl bg-gradient-to-r from-brand-600 to-accent-violet text-white font-bold text-xs shadow-lg hover:shadow-glow-brand transition"
              >
                Submit Wholesale SKU for Admin Approval
              </button>
            </form>
          </div>
        </div>
      )}

      <Footer />
    </div>
  );
}
