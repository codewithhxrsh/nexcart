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
  LayoutDashboard,
  TrendingUp,
  DollarSign,
  ShoppingBag,
  Users,
  Sparkles,
  Package,
  Plus,
  Edit2,
  Trash2,
  X,
  Search,
  Tag,
  Clock,
  RotateCcw,
  CheckCircle2,
  XCircle,
  Building2,
} from 'lucide-react';

interface Coupon {
  id: string;
  code: string;
  discountPercent: number;
  status: 'ACTIVE' | 'EXPIRED';
  usedCount: number;
}

export default function AdminDashboardPage() {
  const [mounted, setMounted] = useState(false);
  const [activeTab, setActiveTab] = useState<'analytics' | 'products' | 'wholesellers' | 'coupons'>('analytics');
  const [isAiOpen, setIsAiOpen] = useState<boolean>(false);
  const [searchQuery, setSearchQuery] = useState<string>('');

  useEffect(() => {
    setMounted(true);
  }, []);

  const { products, addProduct, updateProduct, deleteProduct, approveProduct, rejectProduct, resetToDefault } = useProductStore();

  const productList = mounted ? products : [];

  // Wholeseller Pending Requests Filter
  const pendingWholesellerRequests = productList.filter((p) => p.approvalStatus === 'PENDING');

  // Modals state
  const [isProductModalOpen, setIsProductModalOpen] = useState<boolean>(false);
  const [editingProduct, setEditingProduct] = useState<Product | null>(null);

  // Form State
  const [formData, setFormData] = useState({
    title: '',
    brand: '',
    category: 'Audio & Sound',
    price: '',
    discountPrice: '',
    stock: '',
    image: '',
    aiSummary: '',
  });

  // Coupons State
  const [coupons, setCoupons] = useState<Coupon[]>([
    { id: '1', code: 'NEXAI10', discountPercent: 10, status: 'ACTIVE', usedCount: 142 },
    { id: '2', code: 'SUMMER20', discountPercent: 20, status: 'ACTIVE', usedCount: 88 },
    { id: '3', code: 'WELCOME5', discountPercent: 5, status: 'EXPIRED', usedCount: 310 },
  ]);
  const [newCouponCode, setNewCouponCode] = useState('');
  const [newCouponDiscount, setNewCouponDiscount] = useState('15');

  // Filtered Products
  const filteredProducts = productList.filter(
    (p) =>
      p.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
      p.brand.toLowerCase().includes(searchQuery.toLowerCase()) ||
      p.category.toLowerCase().includes(searchQuery.toLowerCase())
  );

  // Handle Open Create Modal
  const handleOpenCreateModal = () => {
    setEditingProduct(null);
    setFormData({
      title: '',
      brand: '',
      category: 'Audio & Sound',
      price: '199.99',
      discountPrice: '149.99',
      stock: '25',
      image: 'https://images.unsplash.com/photo-1505740420928-5e560c06d30e?w=800&auto=format&fit=crop&q=80',
      aiSummary: 'Ultra-high clarity audio with active noise cancellation',
    });
    setIsProductModalOpen(true);
  };

  // Handle Open Edit Modal
  const handleOpenEditModal = (prod: Product) => {
    setEditingProduct(prod);
    setFormData({
      title: prod.title,
      brand: prod.brand,
      category: prod.category,
      price: prod.price.toString(),
      discountPrice: prod.discountPrice ? prod.discountPrice.toString() : '',
      stock: prod.stock.toString(),
      image: prod.images[0] || '',
      aiSummary: prod.aiSummary || '',
    });
    setIsProductModalOpen(true);
  };

  // Handle Save Product (Create or Edit)
  const handleSaveProduct = (e: React.FormEvent) => {
    e.preventDefault();
    if (!formData.title || !formData.price) {
      alert('Please enter product title and price');
      return;
    }

    const priceNum = parseFloat(formData.price);
    const discountNum = formData.discountPrice ? parseFloat(formData.discountPrice) : undefined;
    const stockNum = parseInt(formData.stock) || 10;
    const imageUrl = formData.image || 'https://images.unsplash.com/photo-1505740420928-5e560c06d30e?w=800&auto=format&fit=crop&q=80';

    if (editingProduct) {
      updateProduct(editingProduct.id, {
        title: formData.title,
        brand: formData.brand || 'NexCart',
        category: formData.category,
        price: priceNum,
        discountPrice: discountNum,
        stock: stockNum,
        images: [imageUrl, imageUrl],
        aiSummary: formData.aiSummary,
      });
      alert(`Product "${formData.title}" updated successfully!`);
    } else {
      const newProd: Product = {
        id: `prod-${Date.now()}`,
        title: formData.title,
        slug: formData.title.toLowerCase().replace(/[^a-z0-9]+/g, '-'),
        description: 'High performance gadget with smart AI highlights.',
        price: priceNum,
        discountPrice: discountNum,
        category: formData.category,
        brand: formData.brand || 'NexCart',
        stock: stockNum,
        rating: 4.8,
        reviewCount: 1,
        images: [imageUrl, imageUrl],
        isFeatured: true,
        aiSummary: formData.aiSummary || 'Smart AI enhanced features',
        aiPros: ['High Quality Build', 'Long Battery', 'Fast USB-C'],
        aiCons: ['Limited Color Options'],
        specifications: { Warranty: '1 Year', Origin: 'USA' },
        approvalStatus: 'APPROVED',
      };
      addProduct(newProd);
      alert(`Product "${formData.title}" added to catalog!`);
    }

    setIsProductModalOpen(false);
  };

  // Handle Delete Product
  const handleDeleteProduct = (id: string, title: string) => {
    if (confirm(`Are you sure you want to delete "${title}"?`)) {
      deleteProduct(id);
    }
  };

  // Handle Approve Wholeseller Request
  const handleApproveWholesellerRequest = (id: string, title: string) => {
    approveProduct(id);
    alert(`Wholesale request for "${title}" APPROVED! It is now live on the public Homepage and Product Catalog.`);
  };

  // Handle Reject Wholeseller Request
  const handleRejectWholesellerRequest = (id: string, title: string) => {
    rejectProduct(id);
    alert(`Wholesale request for "${title}" REJECTED.`);
  };

  // Handle Add Coupon
  const handleAddCoupon = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newCouponCode) return;
    const coupon: Coupon = {
      id: Date.now().toString(),
      code: newCouponCode.toUpperCase(),
      discountPercent: parseInt(newCouponDiscount) || 10,
      status: 'ACTIVE',
      usedCount: 0,
    };
    setCoupons([coupon, ...coupons]);
    setNewCouponCode('');
  };

  // Handle Delete Coupon
  const handleDeleteCoupon = (id: string) => {
    setCoupons(coupons.filter((c) => c.id !== id));
  };

  return (
    <div className="min-h-screen bg-background text-foreground flex flex-col">
      <Navbar onOpenAiAssistant={() => setIsAiOpen(true)} />
      <AiAssistantWidget isOpen={isAiOpen} onClose={() => setIsAiOpen(false)} />

      <main className="flex-1 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 w-full">
        {/* Admin Header */}
        <FadeIn direction="down">
          <div className="mb-8 flex flex-col md:flex-row items-start md:items-center justify-between gap-4 glass-panel p-6 rounded-3xl border border-surface-border shadow-2xl">
            <div>
              <div className="inline-flex items-center gap-2 px-3.5 py-1 rounded-full bg-brand-600/20 text-brand-300 text-xs font-semibold mb-2 border border-brand-500/30">
                <Sparkles className="w-3.5 h-3.5 text-accent-cyan animate-pulse" />
                <span>Executive RBAC Management System</span>
              </div>
              <h1 className="text-2xl sm:text-3xl font-extrabold text-white flex items-center gap-3">
                <LayoutDashboard className="w-7 h-7 text-brand-500" /> Admin Command Center
              </h1>
            </div>

            <div className="flex items-center gap-2">
              <button
                onClick={resetToDefault}
                className="px-4 py-3 rounded-2xl glass-card hover:bg-slate-800 text-slate-300 text-xs font-semibold transition flex items-center gap-1.5"
                title="Reset to default mock products"
              >
                <RotateCcw className="w-3.5 h-3.5" /> Reset Catalog
              </button>
              <button
                onClick={handleOpenCreateModal}
                className="px-5 py-3 rounded-2xl bg-gradient-to-r from-brand-600 to-accent-violet text-white text-xs font-extrabold shadow-xl shadow-brand-500/30 hover:opacity-95 transition flex items-center gap-2"
              >
                <Plus className="w-4 h-4" /> Add New SKU Product
              </button>
            </div>
          </div>
        </FadeIn>

        {/* Metric Cards */}
        <FadeIn delay={0.1}>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
            <div className="p-5 rounded-2xl glass-card border border-white/10 relative overflow-hidden">
              <div className="flex items-center justify-between text-slate-400 mb-3">
                <span className="text-xs font-bold uppercase tracking-wider">Total Gross Revenue</span>
                <DollarSign className="w-5 h-5 text-emerald-400" />
              </div>
              <div className="text-2xl font-black text-white">{formatPrice(124850)}</div>
              <div className="mt-2 text-[11px] text-emerald-400 flex items-center gap-1 font-semibold">
                <TrendingUp className="w-3.5 h-3.5" /> +18.4% monthly growth
              </div>
            </div>

            <div className="p-5 rounded-2xl glass-card border border-white/10">
              <div className="flex items-center justify-between text-slate-400 mb-3">
                <span className="text-xs font-bold uppercase tracking-wider">Completed Orders</span>
                <ShoppingBag className="w-5 h-5 text-brand-500" />
              </div>
              <div className="text-2xl font-black text-white">1,420</div>
              <div className="mt-2 text-[11px] text-emerald-400 flex items-center gap-1 font-semibold">
                <TrendingUp className="w-3.5 h-3.5" /> +12.1% order volume
              </div>
            </div>

            <div className="p-5 rounded-2xl glass-card border border-white/10">
              <div className="flex items-center justify-between text-slate-400 mb-3">
                <span className="text-xs font-bold uppercase tracking-wider">Wholeseller Requests</span>
                <Building2 className="w-5 h-5 text-amber-400" />
              </div>
              <div className="text-2xl font-black text-amber-400">{pendingWholesellerRequests.length} Pending</div>
              <div className="mt-2 text-[11px] text-amber-400 font-semibold">Awaiting admin review</div>
            </div>

            <div className="p-5 rounded-2xl glass-card border border-white/10">
              <div className="flex items-center justify-between text-slate-400 mb-3">
                <span className="text-xs font-bold uppercase tracking-wider">Active SKUs</span>
                <Package className="w-5 h-5 text-accent-cyan" />
              </div>
              <div className="text-2xl font-black text-white">{productList.length} Items</div>
              <div className="mt-2 text-[11px] text-accent-cyan font-semibold">Live inventory items</div>
            </div>
          </div>
        </FadeIn>

        {/* Tab Navigation */}
        <div className="flex items-center gap-2 border-b border-white/10 pb-4 mb-6">
          <button
            onClick={() => setActiveTab('analytics')}
            className={`px-4 py-2 rounded-xl text-xs font-bold transition flex items-center gap-2 ${
              activeTab === 'analytics'
                ? 'bg-brand-600 text-white shadow-lg shadow-brand-500/20'
                : 'glass-card text-slate-400 hover:text-white'
            }`}
          >
            <TrendingUp className="w-4 h-4" /> Overview Analytics
          </button>

          <button
            onClick={() => setActiveTab('products')}
            className={`px-4 py-2 rounded-xl text-xs font-bold transition flex items-center gap-2 ${
              activeTab === 'products'
                ? 'bg-brand-600 text-white shadow-lg shadow-brand-500/20'
                : 'glass-card text-slate-400 hover:text-white'
            }`}
          >
            <Package className="w-4 h-4" /> Catalog Items ({productList.length})
          </button>

          <button
            onClick={() => setActiveTab('wholesellers')}
            className={`px-4 py-2 rounded-xl text-xs font-bold transition flex items-center gap-2 ${
              activeTab === 'wholesellers'
                ? 'bg-brand-600 text-white shadow-lg shadow-brand-500/20'
                : 'glass-card text-slate-400 hover:text-white'
            }`}
          >
            <Building2 className="w-4 h-4" /> Wholeseller Requests ({pendingWholesellerRequests.length})
          </button>

          <button
            onClick={() => setActiveTab('coupons')}
            className={`px-4 py-2 rounded-xl text-xs font-bold transition flex items-center gap-2 ${
              activeTab === 'coupons'
                ? 'bg-brand-600 text-white shadow-lg shadow-brand-500/20'
                : 'glass-card text-slate-400 hover:text-white'
            }`}
          >
            <Tag className="w-4 h-4" /> Promo Coupons ({coupons.length})
          </button>
        </div>

        {/* Tab 1: Overview Analytics */}
        {activeTab === 'analytics' && (
          <FadeIn>
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-8 mb-8">
              <div className="lg:col-span-2 glass-panel p-6 rounded-3xl border border-surface-border space-y-4">
                <h3 className="text-base font-bold text-white flex items-center gap-2">
                  <TrendingUp className="w-5 h-5 text-brand-500" /> Revenue Distribution by Category
                </h3>
                <div className="space-y-3 pt-2">
                  <div>
                    <div className="flex justify-between text-xs text-slate-300 mb-1">
                      <span>Audio & Sound</span>
                      <span className="font-bold text-white">$54,200 (43%)</span>
                    </div>
                    <div className="w-full h-3 rounded-full bg-slate-800 overflow-hidden">
                      <div className="h-full bg-gradient-to-r from-brand-500 to-accent-violet w-[43%]" />
                    </div>
                  </div>

                  <div>
                    <div className="flex justify-between text-xs text-slate-300 mb-1">
                      <span>Computing & Gaming</span>
                      <span className="font-bold text-white">$38,400 (31%)</span>
                    </div>
                    <div className="w-full h-3 rounded-full bg-slate-800 overflow-hidden">
                      <div className="h-full bg-accent-cyan w-[31%]" />
                    </div>
                  </div>

                  <div>
                    <div className="flex justify-between text-xs text-slate-300 mb-1">
                      <span>Wearables</span>
                      <span className="font-bold text-white">$22,100 (18%)</span>
                    </div>
                    <div className="w-full h-3 rounded-full bg-slate-800 overflow-hidden">
                      <div className="h-full bg-emerald-400 w-[18%]" />
                    </div>
                  </div>
                </div>
              </div>

              <div className="glass-panel p-6 rounded-3xl border border-surface-border space-y-4">
                <h3 className="text-base font-bold text-white flex items-center gap-2">
                  <Clock className="w-5 h-5 text-accent-cyan" /> Recent Activity
                </h3>
                <div className="space-y-3 text-xs">
                  <div className="p-3 rounded-2xl glass-card border border-white/5 flex items-center justify-between">
                    <div>
                      <div className="font-bold text-white">Order #ORD-9482</div>
                      <div className="text-slate-400 text-[11px]">Alex Rivers • AuraSound Pro</div>
                    </div>
                    <span className="text-emerald-400 font-bold">$299.99</span>
                  </div>

                  <div className="p-3 rounded-2xl glass-card border border-white/5 flex items-center justify-between">
                    <div>
                      <div className="font-bold text-white">Order #ORD-9481</div>
                      <div className="text-slate-400 text-[11px]">Sarah Chen • PulseFit Ultra</div>
                    </div>
                    <span className="text-emerald-400 font-bold">$199.99</span>
                  </div>
                </div>
              </div>
            </div>
          </FadeIn>
        )}

        {/* Tab 2: Products Catalog Management */}
        {activeTab === 'products' && (
          <FadeIn>
            <div className="glass-panel rounded-3xl p-6 border border-surface-border mb-8 space-y-6">
              <div className="flex flex-col sm:flex-row items-center justify-between gap-4">
                <div className="relative w-full sm:w-80">
                  <input
                    type="text"
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    placeholder="Search SKU by name, category..."
                    className="w-full pl-9 pr-4 py-2 rounded-xl glass-panel text-xs text-white placeholder-slate-400 focus:outline-none focus:ring-1 focus:ring-brand-500"
                  />
                  <Search className="w-4 h-4 text-slate-400 absolute left-3 top-2.5" />
                </div>

                <div className="text-xs text-slate-400">
                  Showing <strong className="text-white">{filteredProducts.length}</strong> SKUs
                </div>
              </div>

              <div className="overflow-x-auto">
                <table className="w-full text-left text-xs text-slate-300">
                  <thead className="bg-slate-900/60 text-slate-400 font-semibold uppercase tracking-wider border-b border-white/10">
                    <tr>
                      <th className="p-3">Product Name</th>
                      <th className="p-3">Brand</th>
                      <th className="p-3">Category</th>
                      <th className="p-3">Price</th>
                      <th className="p-3">Status</th>
                      <th className="p-3 text-right">Actions</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-white/5">
                    {filteredProducts.map((prod) => (
                      <tr key={prod.id} className="hover:bg-slate-800/40 transition">
                        <td className="p-3 font-semibold text-white truncate max-w-xs">{prod.title}</td>
                        <td className="p-3 text-brand-400 font-medium">{prod.brand}</td>
                        <td className="p-3">{prod.category}</td>
                        <td className="p-3 font-bold text-white">{formatPrice(prod.discountPrice || prod.price)}</td>
                        <td className="p-3">
                          <span
                            className={`px-2.5 py-0.5 rounded-full text-[10px] font-bold ${
                              !prod.approvalStatus || prod.approvalStatus === 'APPROVED'
                                ? 'bg-emerald-500/20 text-emerald-400 border border-emerald-500/30'
                                : prod.approvalStatus === 'PENDING'
                                ? 'bg-amber-500/20 text-amber-300 border border-amber-500/30'
                                : 'bg-rose-500/20 text-rose-400 border border-rose-500/30'
                            }`}
                          >
                            {prod.approvalStatus || 'APPROVED'}
                          </span>
                        </td>
                        <td className="p-3 text-right space-x-2">
                          <button
                            onClick={() => handleOpenEditModal(prod)}
                            className="px-3 py-1 rounded-lg glass-card hover:bg-slate-800 text-slate-200 font-semibold transition inline-flex items-center gap-1"
                          >
                            <Edit2 className="w-3 h-3 text-brand-400" /> Edit
                          </button>
                          <button
                            onClick={() => handleDeleteProduct(prod.id, prod.title)}
                            className="px-3 py-1 rounded-lg bg-rose-500/20 text-rose-400 hover:bg-rose-500/30 font-semibold transition inline-flex items-center gap-1"
                          >
                            <Trash2 className="w-3 h-3" /> Delete
                          </button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          </FadeIn>
        )}

        {/* Tab 3: Wholeseller Pending Approval Requests */}
        {activeTab === 'wholesellers' && (
          <FadeIn>
            <div className="glass-panel rounded-3xl p-6 border border-surface-border mb-8 space-y-6">
              <div>
                <h3 className="text-lg font-bold text-white flex items-center gap-2">
                  <Building2 className="w-5 h-5 text-amber-400" /> Pending Wholeseller Approval Requests
                </h3>
                <p className="text-xs text-slate-400 mt-1">Review B2B vendor submissions. Accepting a request immediately publishes the product to the store.</p>
              </div>

              {pendingWholesellerRequests.length > 0 ? (
                <div className="overflow-x-auto">
                  <table className="w-full text-left text-xs text-slate-300">
                    <thead className="bg-slate-900/60 text-slate-400 font-semibold uppercase tracking-wider border-b border-white/10">
                      <tr>
                        <th className="p-3">Wholeseller / Vendor</th>
                        <th className="p-3">Product Title</th>
                        <th className="p-3">Category</th>
                        <th className="p-3">Wholesale Price</th>
                        <th className="p-3">Suggested Retail</th>
                        <th className="p-3 text-right">Admin Decision</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-white/5">
                      {pendingWholesellerRequests.map((prod) => (
                        <tr key={prod.id} className="hover:bg-slate-800/40 transition">
                          <td className="p-3 font-bold text-accent-cyan flex items-center gap-1.5">
                            <Building2 className="w-3.5 h-3.5 text-brand-400" />
                            {prod.wholesellerName || prod.brand}
                          </td>
                          <td className="p-3 font-semibold text-white truncate max-w-xs">{prod.title}</td>
                          <td className="p-3">{prod.category}</td>
                          <td className="p-3 font-bold text-emerald-400">{formatPrice(prod.price)}</td>
                          <td className="p-3 text-slate-400">{prod.discountPrice ? formatPrice(prod.discountPrice) : '-'}</td>
                          <td className="p-3 text-right space-x-2">
                            <button
                              onClick={() => handleApproveWholesellerRequest(prod.id, prod.title)}
                              className="px-3 py-1.5 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white font-bold transition inline-flex items-center gap-1 shadow-lg shadow-emerald-500/20"
                            >
                              <CheckCircle2 className="w-3.5 h-3.5" /> Accept & Publish
                            </button>
                            <button
                              onClick={() => handleRejectWholesellerRequest(prod.id, prod.title)}
                              className="px-3 py-1.5 rounded-xl bg-rose-600/30 hover:bg-rose-600/50 text-rose-300 font-bold transition inline-flex items-center gap-1 border border-rose-500/30"
                            >
                              <XCircle className="w-3.5 h-3.5" /> Deny / Reject
                            </button>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              ) : (
                <div className="py-12 text-center text-slate-400 text-xs flex flex-col items-center">
                  <CheckCircle2 className="w-10 h-10 text-emerald-400 mb-2" />
                  <span className="font-bold text-white">No Pending Wholeseller Requests</span>
                  <span>All submitted B2B products have been reviewed.</span>
                </div>
              )}
            </div>
          </FadeIn>
        )}

        {/* Tab 4: Coupons & Promo Management */}
        {activeTab === 'coupons' && (
          <FadeIn>
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-8 mb-8">
              <div className="lg:col-span-1 glass-panel p-6 rounded-3xl border border-surface-border space-y-4">
                <h3 className="text-base font-bold text-white flex items-center gap-2">
                  <Tag className="w-5 h-5 text-brand-500" /> Create New Promo Coupon
                </h3>
                <form onSubmit={handleAddCoupon} className="space-y-4 text-xs">
                  <div>
                    <label className="block text-slate-400 mb-1">Coupon Code</label>
                    <input
                      type="text"
                      value={newCouponCode}
                      onChange={(e) => setNewCouponCode(e.target.value)}
                      placeholder="e.g. AUTUMN15"
                      className="w-full px-3 py-2 rounded-xl glass-card text-white border border-white/10 uppercase"
                      required
                    />
                  </div>
                  <div>
                    <label className="block text-slate-400 mb-1">Discount Percentage (%)</label>
                    <input
                      type="number"
                      value={newCouponDiscount}
                      onChange={(e) => setNewCouponDiscount(e.target.value)}
                      placeholder="15"
                      className="w-full px-3 py-2 rounded-xl glass-card text-white border border-white/10"
                      required
                    />
                  </div>
                  <button
                    type="submit"
                    className="w-full py-2.5 rounded-xl bg-brand-600 hover:bg-brand-500 text-white font-bold transition"
                  >
                    + Generate Promo Code
                  </button>
                </form>
              </div>

              <div className="lg:col-span-2 glass-panel p-6 rounded-3xl border border-surface-border space-y-4">
                <h3 className="text-base font-bold text-white">Active Promo Coupons</h3>
                <div className="space-y-3 text-xs">
                  {coupons.map((c) => (
                    <div
                      key={c.id}
                      className="p-4 rounded-2xl glass-card border border-white/10 flex items-center justify-between"
                    >
                      <div className="flex items-center gap-3">
                        <span className="px-3 py-1 rounded-xl bg-brand-500/20 text-brand-300 font-extrabold tracking-wider uppercase border border-brand-500/30">
                          {c.code}
                        </span>
                        <div>
                          <div className="font-bold text-white">{c.discountPercent}% OFF Entire Cart</div>
                          <div className="text-[11px] text-slate-400">Used {c.usedCount} times</div>
                        </div>
                      </div>

                      <div className="flex items-center gap-3">
                        <span
                          className={`px-2.5 py-0.5 rounded-full text-[10px] font-bold ${
                            c.status === 'ACTIVE'
                              ? 'bg-emerald-500/20 text-emerald-400'
                              : 'bg-rose-500/20 text-rose-400'
                          }`}
                        >
                          {c.status}
                        </span>
                        <button
                          onClick={() => handleDeleteCoupon(c.id)}
                          className="p-1.5 rounded-lg text-slate-400 hover:text-rose-400 transition"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </FadeIn>
        )}

        {/* Product Create/Edit Modal */}
        {isProductModalOpen && (
          <div className="fixed inset-0 z-50 bg-black/70 backdrop-blur-md flex items-center justify-center p-4">
            <div className="w-full max-w-xl glass-panel rounded-3xl border border-brand-500/30 p-6 space-y-5 shadow-2xl relative max-h-[90vh] overflow-y-auto">
              <div className="flex items-center justify-between border-b border-white/10 pb-4">
                <h3 className="text-lg font-bold text-white flex items-center gap-2">
                  <Package className="w-5 h-5 text-brand-500" />
                  {editingProduct ? 'Edit SKU Product' : 'Create New SKU Product'}
                </h3>
                <button
                  onClick={() => setIsProductModalOpen(false)}
                  className="p-1 rounded-lg text-slate-400 hover:text-white"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>

              <form onSubmit={handleSaveProduct} className="space-y-4 text-xs">
                <div>
                  <label className="block text-slate-300 font-semibold mb-1">Product Title</label>
                  <input
                    type="text"
                    value={formData.title}
                    onChange={(e) => setFormData({ ...formData, title: e.target.value })}
                    placeholder="e.g. AuraSound Pro ANC"
                    className="w-full px-3 py-2 rounded-xl glass-card text-white border border-white/10"
                    required
                  />
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="block text-slate-300 font-semibold mb-1">Brand</label>
                    <input
                      type="text"
                      value={formData.brand}
                      onChange={(e) => setFormData({ ...formData, brand: e.target.value })}
                      placeholder="e.g. AuraSound"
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
                    <label className="block text-slate-300 font-semibold mb-1">Price ($)</label>
                    <input
                      type="number"
                      step="0.01"
                      value={formData.price}
                      onChange={(e) => setFormData({ ...formData, price: e.target.value })}
                      placeholder="299.99"
                      className="w-full px-3 py-2 rounded-xl glass-card text-white border border-white/10"
                      required
                    />
                  </div>

                  <div>
                    <label className="block text-slate-300 font-semibold mb-1">Discount Price ($)</label>
                    <input
                      type="number"
                      step="0.01"
                      value={formData.discountPrice}
                      onChange={(e) => setFormData({ ...formData, discountPrice: e.target.value })}
                      placeholder="249.99"
                      className="w-full px-3 py-2 rounded-xl glass-card text-white border border-white/10"
                    />
                  </div>

                  <div>
                    <label className="block text-slate-300 font-semibold mb-1">Stock Units</label>
                    <input
                      type="number"
                      value={formData.stock}
                      onChange={(e) => setFormData({ ...formData, stock: e.target.value })}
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
                    placeholder="e.g. Ultra-high clarity audio with active noise cancellation"
                    className="w-full px-3 py-2 rounded-xl glass-card text-white border border-white/10"
                  />
                </div>

                <div className="pt-3 flex justify-end gap-3 border-t border-white/10">
                  <button
                    type="button"
                    onClick={() => setIsProductModalOpen(false)}
                    className="px-4 py-2 rounded-xl glass-card text-slate-300 hover:text-white"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    className="px-5 py-2 rounded-xl bg-gradient-to-r from-brand-600 to-accent-violet text-white font-bold shadow-lg"
                  >
                    {editingProduct ? 'Save Product Changes' : 'Create Product SKU'}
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
