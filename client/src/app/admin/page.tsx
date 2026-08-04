'use client';

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import Navbar from '../../components/Navbar';
import Footer from '../../components/Footer';
import AiAssistantWidget from '../../components/AiAssistantWidget';
import FadeIn from '../../components/animations/FadeIn';
import { Product, Order } from '../../types';
import { formatPrice } from '../../lib/utils';
import { useProductStore } from '../../store/useProductStore';
import { useOrderStore } from '../../store/useOrderStore';
import { useCouponStore } from '../../store/useCouponStore';
import { useAuthStore } from '../../store/useAuthStore';
import { useWholesellerStore } from '../../store/useWholesellerStore';
import { isAdminUser } from '../../lib/admin';
import { parseShippingAddress, formatOrderDate } from '../../lib/orderStatus';
import {
  LayoutDashboard,
  TrendingUp,
  DollarSign,
  ShoppingBag,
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
  Eye,
  Truck,
  MapPin,
  Mail,
  User,
  ShieldCheck,
  Check,
  Lock,
} from 'lucide-react';

interface Coupon {
  id: string;
  code: string;
  discountPercent: number;
  status: 'ACTIVE' | 'EXPIRED';
  usedCount: number;
}

export default function AdminDashboardPage() {
  const router = useRouter();
  const [mounted, setMounted] = useState(false);
  const [activeTab, setActiveTab] = useState<'analytics' | 'orders' | 'products' | 'wholesellers' | 'coupons'>('analytics');
  const [isAiOpen, setIsAiOpen] = useState<boolean>(false);
  const [searchQuery, setSearchQuery] = useState<string>('');

  const user = useAuthStore((s) => s.user);
  const isAdmin = isAdminUser(user);
  const { applications: wholesellerApps, approveApplication, rejectApplication } = useWholesellerStore();

  const { products, addProduct, updateProduct, deleteProduct, approveProduct, rejectProduct, resetToDefault } = useProductStore();
  const { orders, fetchAllOrdersAdmin, updateOrderStatusAdmin, updateOrderDetailsAdmin, deleteOrderAdmin } = useOrderStore();
  const { coupons: storeCoupons, fetchCoupons, addCoupon, deleteCoupon } = useCouponStore();

  useEffect(() => {
    setMounted(true);
    fetchAllOrdersAdmin();
    fetchCoupons();
  }, [fetchAllOrdersAdmin, fetchCoupons]);

  if (mounted && !isAdmin) {
    return (
      <div className="noise relative min-h-screen bg-background flex flex-col">
        <Navbar onOpenAiAssistant={() => setIsAiOpen(true)} />
        <main className="flex-1 flex items-center justify-center p-6">
          <div className="max-w-md w-full glass-panel border border-rose-500/30 rounded-3xl p-8 text-center space-y-4 bg-slate-900/90 shadow-2xl">
            <div className="w-16 h-16 rounded-3xl bg-rose-500/20 text-rose-400 flex items-center justify-center mx-auto border border-rose-500/30 shadow-lg shadow-rose-500/20">
              <Lock className="w-8 h-8" />
            </div>
            <h2 className="text-xl font-extrabold text-white tracking-tight">Admin Access Restricted</h2>
            <p className="text-xs text-slate-300 leading-relaxed">
              Only authorized administrator accounts (<strong className="text-white">1233dynoop@gmail.com</strong> & <strong className="text-white">vinaybeluga@gmail.com</strong>) have management permissions to access this control center.
            </p>
            <button onClick={() => router.push('/')} className="w-full py-3 rounded-2xl bg-gradient-to-r from-brand-600 to-accent-violet text-white text-xs font-bold shadow-lg shadow-brand-500/25 hover:shadow-glow-brand transition">
              Return to Homepage
            </button>
          </div>
        </main>
        <Footer />
      </div>
    );
  }

  const productList = mounted ? products : [];
  const orderList = mounted ? orders : [];
  const couponList = mounted ? storeCoupons : [];

  // Wholeseller Pending Requests Filter
  const pendingWholesellerRequests = productList.filter((p) => p.approvalStatus === 'PENDING');

  // Product Modals state
  const [isProductModalOpen, setIsProductModalOpen] = useState<boolean>(false);
  const [editingProduct, setEditingProduct] = useState<Product | null>(null);

  // Form State for Product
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
  const [newCouponCode, setNewCouponCode] = useState('');
  const [newCouponDiscount, setNewCouponDiscount] = useState('15');

  // Orders Management State
  const [orderSearchQuery, setOrderSearchQuery] = useState('');
  const [orderStatusFilter, setOrderStatusFilter] = useState<'ALL' | 'PROCESSING' | 'SHIPPED' | 'DELIVERED' | 'CANCELLED'>('ALL');
  const [viewingOrder, setViewingOrder] = useState<Order | null>(null);
  const [editingOrder, setEditingOrder] = useState<Order | null>(null);
  const [shippingFormData, setShippingFormData] = useState({
    orderStatus: 'PROCESSING',
    paymentStatus: 'PAID',
    fullName: '',
    email: '',
    address: '',
    city: '',
    postalCode: '',
    country: '',
  });

  // Filtered Products
  const filteredProducts = productList.filter(
    (p) =>
      p.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
      p.brand.toLowerCase().includes(searchQuery.toLowerCase()) ||
      p.category.toLowerCase().includes(searchQuery.toLowerCase())
  );

  // Filtered Orders
  const filteredOrders = orderList.filter((o) => {
    const ship = parseShippingAddress(o);
    const matchesSearch =
      o.order_number.toLowerCase().includes(orderSearchQuery.toLowerCase()) ||
      (ship.fullName && ship.fullName.toLowerCase().includes(orderSearchQuery.toLowerCase())) ||
      (ship.email && ship.email.toLowerCase().includes(orderSearchQuery.toLowerCase())) ||
      (o.order_items && o.order_items.some((item) => item.products?.title.toLowerCase().includes(orderSearchQuery.toLowerCase())));

    const matchesStatus =
      orderStatusFilter === 'ALL' || o.status?.toUpperCase() === orderStatusFilter;

    return matchesSearch && matchesStatus;
  });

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
  const handleAddCoupon = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newCouponCode) return;
    const discount = parseInt(newCouponDiscount) || 10;
    const res = await addCoupon(newCouponCode, discount);
    if (res.success) {
      alert(`Promo code "${newCouponCode.toUpperCase()}" (${discount}% OFF) created successfully!`);
      setNewCouponCode('');
    }
  };

  // Handle Delete Coupon
  const handleDeleteCoupon = async (id: string, code: string) => {
    if (confirm(`Are you sure you want to delete promo code "${code}"?`)) {
      await deleteCoupon(id);
    }
  };

  // Order Handlers
  const handleOpenEditOrderModal = (order: Order) => {
    setEditingOrder(order);
    const ship = parseShippingAddress(order);
    setShippingFormData({
      orderStatus: order.status || 'PROCESSING',
      paymentStatus: order.payment_status || 'PAID',
      fullName: ship.fullName || '',
      email: ship.email || '',
      address: ship.address || '',
      city: ship.city || '',
      postalCode: ship.postalCode || '',
      country: ship.country || '',
    });
  };

  const handleSaveOrderShipping = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingOrder) return;
    await updateOrderDetailsAdmin(editingOrder.id, {
      status: shippingFormData.orderStatus,
      paymentStatus: shippingFormData.paymentStatus,
      shippingAddress: {
        fullName: shippingFormData.fullName,
        email: shippingFormData.email,
        address: shippingFormData.address,
        city: shippingFormData.city,
        postalCode: shippingFormData.postalCode,
        country: shippingFormData.country,
      },
    });
    alert(`Order ${editingOrder.order_number} updated successfully!`);
    setEditingOrder(null);
  };

  const handleStatusChange = async (orderId: string, newStatus: string) => {
    await updateOrderStatusAdmin(orderId, newStatus);
  };

  const handleDeleteOrder = async (orderId: string, orderNumber: string) => {
    if (confirm(`Are you sure you want to delete Order ${orderNumber}?`)) {
      await deleteOrderAdmin(orderId);
    }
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
                <span className="text-xs font-bold uppercase tracking-wider">Total System Orders</span>
                <ShoppingBag className="w-5 h-5 text-brand-500" />
              </div>
              <div className="text-2xl font-black text-white">{orderList.length} Orders</div>
              <div className="mt-2 text-[11px] text-emerald-400 flex items-center gap-1 font-semibold">
                <TrendingUp className="w-3.5 h-3.5" /> Live tracked orders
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
        <div className="flex items-center gap-2 border-b border-white/10 pb-4 mb-6 overflow-x-auto">
          <button
            onClick={() => setActiveTab('analytics')}
            className={`px-4 py-2 rounded-xl text-xs font-bold transition flex items-center gap-2 shrink-0 ${
              activeTab === 'analytics'
                ? 'bg-brand-600 text-white shadow-lg shadow-brand-500/20'
                : 'glass-card text-slate-400 hover:text-white'
            }`}
          >
            <TrendingUp className="w-4 h-4" /> Overview Analytics
          </button>

          <button
            onClick={() => setActiveTab('orders')}
            className={`px-4 py-2 rounded-xl text-xs font-bold transition flex items-center gap-2 shrink-0 ${
              activeTab === 'orders'
                ? 'bg-brand-600 text-white shadow-lg shadow-brand-500/20'
                : 'glass-card text-slate-400 hover:text-white'
            }`}
          >
            <ShoppingBag className="w-4 h-4" /> Orders System ({orderList.length})
          </button>

          <button
            onClick={() => setActiveTab('products')}
            className={`px-4 py-2 rounded-xl text-xs font-bold transition flex items-center gap-2 shrink-0 ${
              activeTab === 'products'
                ? 'bg-brand-600 text-white shadow-lg shadow-brand-500/20'
                : 'glass-card text-slate-400 hover:text-white'
            }`}
          >
            <Package className="w-4 h-4" /> Catalog Items ({productList.length})
          </button>

          <button
            onClick={() => setActiveTab('wholesellers')}
            className={`px-4 py-2 rounded-xl text-xs font-bold transition flex items-center gap-2 shrink-0 ${
              activeTab === 'wholesellers'
                ? 'bg-brand-600 text-white shadow-lg shadow-brand-500/20'
                : 'glass-card text-slate-400 hover:text-white'
            }`}
          >
            <Building2 className="w-4 h-4" /> Wholeseller Requests ({pendingWholesellerRequests.length})
          </button>

          <button
            onClick={() => setActiveTab('coupons')}
            className={`px-4 py-2 rounded-xl text-xs font-bold transition flex items-center gap-2 shrink-0 ${
              activeTab === 'coupons'
                ? 'bg-brand-600 text-white shadow-lg shadow-brand-500/20'
                : 'glass-card text-slate-400 hover:text-white'
            }`}
          >
            <Tag className="w-4 h-4" /> Promo Coupons ({couponList.length})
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
                  <Clock className="w-5 h-5 text-accent-cyan" /> Recent Live Orders
                </h3>
                <div className="space-y-3 text-xs">
                  {orderList.slice(0, 4).map((ord) => {
                    const ship = parseShippingAddress(ord);
                    return (
                      <div key={ord.id} className="p-3 rounded-2xl glass-card border border-white/5 flex items-center justify-between">
                        <div>
                          <div className="font-bold text-white">{ord.order_number}</div>
                          <div className="text-slate-400 text-[11px]">{ship.fullName || 'Customer'} • {ord.status}</div>
                        </div>
                        <span className="text-emerald-400 font-bold">{formatPrice(ord.total_amount)}</span>
                      </div>
                    );
                  })}
                </div>
              </div>
            </div>
          </FadeIn>
        )}

        {/* Tab 2: Orders System Management */}
        {activeTab === 'orders' && (
          <FadeIn>
            <div className="glass-panel rounded-3xl p-6 border border-surface-border mb-8 space-y-6">
              {/* Orders Filter Toolbar */}
              <div className="flex flex-col md:flex-row items-center justify-between gap-4">
                <div className="relative w-full md:w-80">
                  <input
                    type="text"
                    value={orderSearchQuery}
                    onChange={(e) => setOrderSearchQuery(e.target.value)}
                    placeholder="Search by order #, customer name, email..."
                    className="w-full pl-9 pr-4 py-2.5 rounded-xl glass-panel text-xs text-white placeholder-slate-400 focus:outline-none focus:ring-1 focus:ring-brand-500"
                  />
                  <Search className="w-4 h-4 text-slate-400 absolute left-3 top-3" />
                </div>

                {/* Status Filter Pills */}
                <div className="flex items-center gap-1.5 overflow-x-auto w-full md:w-auto pb-1 md:pb-0">
                  {(['ALL', 'PROCESSING', 'SHIPPED', 'DELIVERED', 'CANCELLED'] as const).map((st) => (
                    <button
                      key={st}
                      onClick={() => setOrderStatusFilter(st)}
                      className={`px-3.5 py-1.5 rounded-xl text-[11px] font-bold transition ${
                        orderStatusFilter === st
                          ? 'bg-brand-600 text-white shadow-lg shadow-brand-500/30'
                          : 'glass-card text-slate-400 hover:text-white'
                      }`}
                    >
                      {st}
                    </button>
                  ))}
                </div>
              </div>

              {/* Orders Table */}
              <div className="overflow-x-auto">
                <table className="w-full text-left text-xs text-slate-300">
                  <thead className="bg-slate-900/60 text-slate-400 font-semibold uppercase tracking-wider border-b border-white/10">
                    <tr>
                      <th className="p-3">Order #</th>
                      <th className="p-3">Customer</th>
                      <th className="p-3">Items</th>
                      <th className="p-3">Total Amount</th>
                      <th className="p-3">Order Status</th>
                      <th className="p-3 text-right">Actions</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-white/5">
                    {filteredOrders.length === 0 ? (
                      <tr>
                        <td colSpan={6} className="p-8 text-center text-slate-400">
                          No orders found matching your search.
                        </td>
                      </tr>
                    ) : (
                      filteredOrders.map((ord) => {
                        const ship = parseShippingAddress(ord);
                        return (
                          <tr key={ord.id} className="hover:bg-slate-800/40 transition">
                            <td className="p-3">
                              <div className="font-bold text-white">{ord.order_number}</div>
                              <div className="text-[10px] text-slate-500">{formatOrderDate(ord.created_at)}</div>
                            </td>

                            <td className="p-3">
                              <div className="font-semibold text-white">{ship.fullName || 'Guest Customer'}</div>
                              <div className="text-[11px] text-slate-400">{ship.email || 'N/A'}</div>
                            </td>

                            <td className="p-3">
                              <div className="flex items-center gap-2">
                                {ord.order_items && ord.order_items.length > 0 ? (
                                  <>
                                    <div className="flex -space-x-2">
                                      {ord.order_items.slice(0, 3).map((item, idx) => (
                                        // eslint-disable-next-line @next/next/no-img-element
                                        <img
                                          key={idx}
                                          src={item.products?.images?.[0] || 'https://images.unsplash.com/photo-1505740420928-5e560c06d30e?w=800'}
                                          alt={item.products?.title || 'Product'}
                                          className="w-7 h-7 rounded-lg object-cover border border-white/10"
                                        />
                                      ))}
                                    </div>
                                    <span className="text-[11px] text-slate-400">
                                      {ord.order_items.reduce((a, b) => a + b.quantity, 0)} item(s)
                                    </span>
                                  </>
                                ) : (
                                  <span className="text-[11px] text-slate-500">1 item</span>
                                )}
                              </div>
                            </td>

                            <td className="p-3">
                              <div className="font-bold text-white">{formatPrice(ord.total_amount)}</div>
                              <span className="inline-block px-2 py-0.5 rounded text-[10px] bg-emerald-500/10 text-emerald-400 font-semibold border border-emerald-500/20">
                                {ord.payment_status || 'PAID'}
                              </span>
                            </td>

                            <td className="p-3">
                              <select
                                value={ord.status || 'PROCESSING'}
                                onChange={(e) => handleStatusChange(ord.id, e.target.value)}
                                className={`px-2.5 py-1 rounded-lg text-[11px] font-bold border focus:outline-none transition ${
                                  ord.status === 'DELIVERED'
                                    ? 'bg-emerald-500/10 text-emerald-400 border-emerald-500/30'
                                    : ord.status === 'SHIPPED'
                                    ? 'bg-sky-500/10 text-sky-400 border-sky-500/30'
                                    : ord.status === 'CANCELLED'
                                    ? 'bg-rose-500/10 text-rose-400 border-rose-500/30'
                                    : 'bg-amber-500/10 text-amber-400 border-amber-500/30'
                                }`}
                              >
                                <option value="PROCESSING" className="bg-slate-900 text-amber-400">PROCESSING</option>
                                <option value="SHIPPED" className="bg-slate-900 text-sky-400">SHIPPED</option>
                                <option value="DELIVERED" className="bg-slate-900 text-emerald-400">DELIVERED</option>
                                <option value="CANCELLED" className="bg-slate-900 text-rose-400">CANCELLED</option>
                              </select>
                            </td>

                            <td className="p-3 text-right">
                              <div className="flex items-center justify-end gap-2">
                                <button
                                  onClick={() => setViewingOrder(ord)}
                                  className="p-2 rounded-lg glass-card hover:bg-slate-700 text-brand-300 transition"
                                  title="View Order Details & Receipt"
                                >
                                  <Eye className="w-3.5 h-3.5" />
                                </button>

                                <button
                                  onClick={() => handleOpenEditOrderModal(ord)}
                                  className="p-2 rounded-lg glass-card hover:bg-slate-700 text-slate-300 transition"
                                  title="Edit Shipping Address"
                                >
                                  <Edit2 className="w-3.5 h-3.5" />
                                </button>

                                <button
                                  onClick={() => handleDeleteOrder(ord.id, ord.order_number)}
                                  className="p-2 rounded-lg glass-card hover:bg-rose-500/20 text-rose-400 transition"
                                  title="Delete Order"
                                >
                                  <Trash2 className="w-3.5 h-3.5" />
                                </button>
                              </div>
                            </td>
                          </tr>
                        );
                      })
                    )}
                  </tbody>
                </table>
              </div>
            </div>
          </FadeIn>
        )}

        {/* Tab 3: Products Catalog Management */}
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
                            className={`px-2.5 py-1 rounded-full text-[10px] font-bold ${
                              prod.approvalStatus === 'APPROVED'
                                ? 'bg-emerald-500/10 text-emerald-400 border border-emerald-500/20'
                                : prod.approvalStatus === 'REJECTED'
                                ? 'bg-rose-500/10 text-rose-400 border border-rose-500/20'
                                : 'bg-amber-500/10 text-amber-400 border border-amber-500/20'
                            }`}
                          >
                            {prod.approvalStatus || 'APPROVED'}
                          </span>
                        </td>
                        <td className="p-3 text-right">
                          <div className="flex items-center justify-end gap-2">
                            <button
                              onClick={() => handleOpenEditModal(prod)}
                              className="p-2 rounded-lg glass-card hover:bg-slate-700 text-slate-300 transition"
                              title="Edit Product"
                            >
                              <Edit2 className="w-3.5 h-3.5" />
                            </button>
                            <button
                              onClick={() => handleDeleteProduct(prod.id, prod.title)}
                              className="p-2 rounded-lg glass-card hover:bg-rose-500/20 text-rose-400 transition"
                              title="Delete Product"
                            >
                              <Trash2 className="w-3.5 h-3.5" />
                            </button>
                          </div>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          </FadeIn>
        )}

        {/* Tab 4: Wholeseller Applications & Requests Management */}
        {activeTab === 'wholesellers' && (
          <FadeIn className="space-y-8">
            {/* Wholeseller Partner Applications */}
            <div className="glass-panel rounded-3xl p-6 border border-surface-border space-y-5">
              <div className="flex items-center justify-between border-b border-white/10 pb-4">
                <div>
                  <h3 className="text-base font-bold text-white flex items-center gap-2">
                    <Building2 className="w-5 h-5 text-accent-cyan" /> Wholeseller Partner Applications
                  </h3>
                  <p className="text-xs text-slate-400 mt-0.5">Review and approve non-admin users to become verified Wholesellers</p>
                </div>
                <span className="px-3 py-1 rounded-full bg-accent-cyan/15 text-accent-cyan text-xs font-bold border border-accent-cyan/30">
                  {wholesellerApps.filter((a) => a.status === 'PENDING').length} Pending Review
                </span>
              </div>

              {wholesellerApps.length === 0 ? (
                <div className="p-8 text-center glass-card rounded-2xl text-slate-400 text-xs">
                  No wholesaler partner applications submitted yet.
                </div>
              ) : (
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  {wholesellerApps.map((app) => (
                    <div
                      key={app.id}
                      className={`p-5 rounded-2xl glass-card border space-y-3 transition ${
                        app.status === 'PENDING'
                          ? 'border-accent-cyan/40 bg-accent-cyan/5 shadow-lg'
                          : app.status === 'APPROVED'
                          ? 'border-emerald-500/30 bg-emerald-500/5'
                          : 'border-rose-500/20 opacity-60'
                      }`}
                    >
                      <div className="flex items-start justify-between">
                        <div>
                          <h4 className="font-extrabold text-white text-sm flex items-center gap-2">
                            {app.companyName}
                            <span className="text-[10px] font-normal text-slate-400">({app.category})</span>
                          </h4>
                          <p className="text-xs text-slate-300">{app.userName} · <span className="text-accent-cyan">{app.userEmail}</span></p>
                        </div>
                        <span
                          className={`px-2.5 py-0.5 rounded-full text-[10px] font-bold ${
                            app.status === 'APPROVED'
                              ? 'bg-emerald-500/20 text-emerald-400 border border-emerald-500/40'
                              : app.status === 'REJECTED'
                              ? 'bg-rose-500/20 text-rose-400 border border-rose-500/40'
                              : 'bg-accent-cyan/20 text-accent-cyan border border-accent-cyan/40 animate-pulse'
                          }`}
                        >
                          {app.status}
                        </span>
                      </div>

                      <div className="text-xs text-slate-300 bg-black/30 p-3 rounded-xl border border-white/5 space-y-1">
                        <div><strong className="text-slate-400">Tax ID:</strong> {app.taxId} | <strong className="text-slate-400">Phone:</strong> {app.phone}</div>
                        <p className="text-slate-300 text-[11px] mt-1">"{app.pitch}"</p>
                      </div>

                      {app.status === 'PENDING' && (
                        <div className="pt-2 flex items-center gap-2">
                          <button
                            onClick={() => {
                              approveApplication(app.id);
                              alert(`Approved ${app.companyName} (${app.userEmail}) as a Wholeseller Partner!`);
                            }}
                            className="flex-1 py-2 rounded-xl bg-gradient-to-r from-emerald-600 to-teal-500 text-white text-xs font-bold shadow-lg transition flex items-center justify-center gap-1.5"
                          >
                            <CheckCircle2 className="w-4 h-4" /> Approve Partner Access
                          </button>
                          <button
                            onClick={() => rejectApplication(app.id)}
                            className="px-4 py-2 rounded-xl glass-card hover:bg-rose-500/20 text-rose-400 text-xs font-bold transition flex items-center justify-center gap-1"
                          >
                            <XCircle className="w-4 h-4" /> Reject
                          </button>
                        </div>
                      )}
                    </div>
                  ))}
                </div>
              )}
            </div>

            {/* Pending Wholeseller Product Submissions */}
            <div className="glass-panel rounded-3xl p-6 border border-surface-border mb-8 space-y-6">
              <div className="flex items-center justify-between">
                <h3 className="text-base font-bold text-white flex items-center gap-2">
                  <Building2 className="w-5 h-5 text-amber-400" /> Pending Wholeseller Listings
                </h3>
                <span className="text-xs text-slate-400">
                  Total Pending: <strong className="text-amber-400">{pendingWholesellerRequests.length}</strong>
                </span>
              </div>

              {pendingWholesellerRequests.length === 0 ? (
                <div className="p-8 text-center glass-card rounded-2xl text-slate-400 text-xs">
                  No pending wholeseller product submissions at this time. All submissions have been reviewed!
                </div>
              ) : (
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  {pendingWholesellerRequests.map((prod) => (
                    <div key={prod.id} className="p-5 rounded-2xl glass-card border border-amber-500/30 space-y-3">
                      <div className="flex items-center justify-between">
                        <div className="font-bold text-white text-sm">{prod.title}</div>
                        <span className="px-2.5 py-0.5 rounded-full text-[10px] bg-amber-500/20 text-amber-300 font-bold border border-amber-500/40">
                          PENDING
                        </span>
                      </div>
                      <div className="text-xs text-slate-300 space-y-1">
                        <div>
                          <strong>Brand:</strong> {prod.brand} | <strong>Category:</strong> {prod.category}
                        </div>
                        <div>
                          <strong>Requested Price:</strong> {formatPrice(prod.price)} | <strong>Stock:</strong> {prod.stock}
                        </div>
                        <p className="text-slate-400 text-[11px] italic mt-1">{prod.aiSummary}</p>
                      </div>
                      <div className="pt-2 flex items-center gap-3">
                        <button
                          onClick={() => handleApproveWholesellerRequest(prod.id, prod.title)}
                          className="flex-1 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-bold transition flex items-center justify-center gap-1"
                        >
                          <CheckCircle2 className="w-3.5 h-3.5" /> Approve & Publish
                        </button>
                        <button
                          onClick={() => handleRejectWholesellerRequest(prod.id, prod.title)}
                          className="px-4 py-2 rounded-xl glass-card hover:bg-rose-500/20 text-rose-400 text-xs font-bold transition flex items-center justify-center gap-1"
                        >
                          <XCircle className="w-3.5 h-3.5" /> Reject
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </FadeIn>
        )}

        {/* Tab 5: Promo Coupons Management */}
        {activeTab === 'coupons' && (
          <FadeIn>
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-8 mb-8">
              <div className="lg:col-span-2 glass-panel p-6 rounded-3xl border border-surface-border space-y-4">
                <h3 className="text-base font-bold text-white flex items-center gap-2">
                  <Tag className="w-5 h-5 text-brand-400" /> Active Promotional Coupons
                </h3>

                <div className="overflow-x-auto">
                  <table className="w-full text-left text-xs text-slate-300">
                    <thead className="bg-slate-900/60 text-slate-400 font-semibold uppercase tracking-wider border-b border-white/10">
                      <tr>
                        <th className="p-3">Coupon Code</th>
                        <th className="p-3">Discount</th>
                        <th className="p-3">Status</th>
                        <th className="p-3">Times Used</th>
                        <th className="p-3 text-right">Action</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-white/5">
                      {couponList.map((c) => (
                        <tr key={c.id} className="hover:bg-slate-800/40 transition">
                          <td className="p-3 font-mono font-bold text-brand-300">{c.code}</td>
                          <td className="p-3 font-bold text-white">{c.discountPercent}% OFF</td>
                          <td className="p-3">
                            <span
                              className={`px-2.5 py-0.5 rounded-full text-[10px] font-bold ${
                                c.status === 'ACTIVE'
                                  ? 'bg-emerald-500/10 text-emerald-400 border border-emerald-500/20'
                                  : 'bg-rose-500/10 text-rose-400 border border-rose-500/20'
                              }`}
                            >
                              {c.status}
                            </span>
                          </td>
                          <td className="p-3">{c.usedCount} times</td>
                          <td className="p-3 text-right">
                            <button
                              onClick={() => handleDeleteCoupon(c.id, c.code)}
                              className="p-1.5 rounded-lg glass-card hover:bg-rose-500/20 text-rose-400 transition"
                            >
                              <Trash2 className="w-3.5 h-3.5" />
                            </button>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>

              {/* Add Coupon Form */}
              <div className="glass-panel p-6 rounded-3xl border border-surface-border space-y-4">
                <h3 className="text-base font-bold text-white flex items-center gap-2">
                  <Plus className="w-5 h-5 text-accent-violet" /> Create New Promo Code
                </h3>
                <form onSubmit={handleAddCoupon} className="space-y-4 text-xs">
                  <div>
                    <label className="block text-slate-300 font-semibold mb-1">Coupon Code</label>
                    <input
                      type="text"
                      value={newCouponCode}
                      onChange={(e) => setNewCouponCode(e.target.value.toUpperCase())}
                      placeholder="e.g. FLASH25"
                      className="w-full px-3 py-2 rounded-xl glass-card text-white placeholder-slate-500 font-mono uppercase focus:outline-none focus:ring-1 focus:ring-brand-500"
                      required
                    />
                  </div>

                  <div>
                    <label className="block text-slate-300 font-semibold mb-1">Discount Percentage (%)</label>
                    <input
                      type="number"
                      value={newCouponDiscount}
                      onChange={(e) => setNewCouponDiscount(e.target.value)}
                      placeholder="15"
                      min="1"
                      max="100"
                      className="w-full px-3 py-2 rounded-xl glass-card text-white placeholder-slate-500 focus:outline-none focus:ring-1 focus:ring-brand-500"
                      required
                    />
                  </div>

                  <button
                    type="submit"
                    className="w-full py-3 rounded-xl bg-gradient-to-r from-brand-600 to-accent-violet text-white font-bold shadow-lg hover:opacity-95 transition"
                  >
                    Add Coupon Code
                  </button>
                </form>
              </div>
            </div>
          </FadeIn>
        )}

        {/* Modal: Viewing Order Details */}
        {viewingOrder && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/70 backdrop-blur-md">
            <div className="relative w-full max-w-2xl bg-slate-900 border border-white/15 rounded-3xl p-6 shadow-2xl space-y-6 max-h-[90vh] overflow-y-auto">
              <div className="flex items-center justify-between border-b border-white/10 pb-4">
                <div>
                  <h3 className="text-lg font-bold text-white flex items-center gap-2">
                    <ShoppingBag className="w-5 h-5 text-brand-400" /> {viewingOrder.order_number}
                  </h3>
                  <p className="text-xs text-slate-400 mt-0.5">Placed on {formatOrderDate(viewingOrder.created_at)}</p>
                </div>
                <button onClick={() => setViewingOrder(null)} className="p-2 text-slate-400 hover:text-white rounded-xl">
                  <X className="w-5 h-5" />
                </button>
              </div>

              {/* Order Status & Info */}
              <div className="grid grid-cols-2 sm:grid-cols-3 gap-4 text-xs">
                <div className="p-3 rounded-2xl glass-card border border-white/5">
                  <span className="text-[10px] uppercase text-slate-500 font-bold block mb-1">Status</span>
                  <span className="font-bold text-brand-300">{viewingOrder.status}</span>
                </div>
                <div className="p-3 rounded-2xl glass-card border border-white/5">
                  <span className="text-[10px] uppercase text-slate-500 font-bold block mb-1">Payment</span>
                  <span className="font-bold text-emerald-400">{viewingOrder.payment_status || 'PAID'}</span>
                </div>
                <div className="p-3 rounded-2xl glass-card border border-white/5">
                  <span className="text-[10px] uppercase text-slate-500 font-bold block mb-1">Total Paid</span>
                  <span className="font-bold text-white">{formatPrice(viewingOrder.total_amount)}</span>
                </div>
              </div>

              {/* Shipping Address Details */}
              {(() => {
                const ship = parseShippingAddress(viewingOrder);
                return (
                  <div className="p-4 rounded-2xl glass-card border border-white/10 space-y-2 text-xs">
                    <h4 className="font-bold text-white flex items-center gap-1.5">
                      <Truck className="w-4 h-4 text-brand-400" /> Shipping & Customer Details
                    </h4>
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 text-slate-300">
                      <div><strong>Customer:</strong> {ship.fullName || 'N/A'}</div>
                      <div><strong>Email:</strong> {ship.email || 'N/A'}</div>
                      <div><strong>Address:</strong> {ship.address || 'N/A'}</div>
                      <div><strong>City/Zip:</strong> {ship.city} {ship.postalCode}</div>
                      <div><strong>Country:</strong> {ship.country || 'N/A'}</div>
                      <div><strong>Method:</strong> {ship.shippingMethod || 'Standard'}</div>
                    </div>
                  </div>
                );
              })()}

              {/* Order Items */}
              <div className="space-y-3">
                <h4 className="font-bold text-white text-xs">Line Items</h4>
                <div className="space-y-2">
                  {viewingOrder.order_items && viewingOrder.order_items.length > 0 ? (
                    viewingOrder.order_items.map((item) => (
                      <div key={item.id} className="p-3 rounded-xl glass-card border border-white/5 flex items-center justify-between text-xs">
                        <div className="flex items-center gap-3">
                          {/* eslint-disable-next-line @next/next/no-img-element */}
                          <img
                            src={item.products?.images?.[0] || 'https://images.unsplash.com/photo-1505740420928-5e560c06d30e?w=800'}
                            alt={item.products?.title || 'Product'}
                            className="w-10 h-10 rounded-lg object-cover"
                          />
                          <div>
                            <div className="font-semibold text-white">{item.products?.title || 'Product Item'}</div>
                            <div className="text-[11px] text-slate-400">Qty: {item.quantity} × {formatPrice(item.price)}</div>
                          </div>
                        </div>
                        <span className="font-bold text-white">{formatPrice(Number(item.price) * item.quantity)}</span>
                      </div>
                    ))
                  ) : (
                    <div className="text-slate-400 text-xs p-3 glass-card rounded-xl">No items listed.</div>
                  )}
                </div>
              </div>
            </div>
          </div>
        )}

        {/* Modal: Edit Order Shipping Address */}
        {editingOrder && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/70 backdrop-blur-md">
            <div className="relative w-full max-w-lg bg-slate-900 border border-white/15 rounded-3xl p-6 shadow-2xl space-y-6">
              <div className="flex items-center justify-between border-b border-white/10 pb-4">
                <h3 className="text-lg font-bold text-white flex items-center gap-2">
                  <Edit2 className="w-5 h-5 text-brand-400" /> Edit Order {editingOrder.order_number}
                </h3>
                <button onClick={() => setEditingOrder(null)} className="p-2 text-slate-400 hover:text-white rounded-xl">
                  <X className="w-5 h-5" />
                </button>
              </div>

              <form onSubmit={handleSaveOrderShipping} className="space-y-4 text-xs">
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div>
                    <label className="block text-slate-300 font-semibold mb-1">Order Status</label>
                    <select
                      value={shippingFormData.orderStatus}
                      onChange={(e) => setShippingFormData({ ...shippingFormData, orderStatus: e.target.value })}
                      className="w-full px-3 py-2 rounded-xl glass-card text-white border border-white/10 bg-slate-900 font-bold"
                    >
                      <option value="PROCESSING" className="bg-slate-900 text-amber-400">PROCESSING</option>
                      <option value="SHIPPED" className="bg-slate-900 text-sky-400">SHIPPED</option>
                      <option value="DELIVERED" className="bg-slate-900 text-emerald-400">DELIVERED</option>
                      <option value="CANCELLED" className="bg-slate-900 text-rose-400">CANCELLED</option>
                    </select>
                  </div>
                  <div>
                    <label className="block text-slate-300 font-semibold mb-1">Payment Status</label>
                    <select
                      value={shippingFormData.paymentStatus}
                      onChange={(e) => setShippingFormData({ ...shippingFormData, paymentStatus: e.target.value })}
                      className="w-full px-3 py-2 rounded-xl glass-card text-white border border-white/10 bg-slate-900 font-bold"
                    >
                      <option value="PAID" className="bg-slate-900 text-emerald-400">PAID</option>
                      <option value="PENDING" className="bg-slate-900 text-amber-400">PENDING</option>
                      <option value="REFUNDED" className="bg-slate-900 text-rose-400">REFUNDED</option>
                    </select>
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div>
                    <label className="block text-slate-300 font-semibold mb-1">Customer Full Name</label>
                    <input
                      type="text"
                      value={shippingFormData.fullName}
                      onChange={(e) => setShippingFormData({ ...shippingFormData, fullName: e.target.value })}
                      className="w-full px-3 py-2 rounded-xl glass-card text-white border border-white/10"
                      required
                    />
                  </div>
                  <div>
                    <label className="block text-slate-300 font-semibold mb-1">Email Address</label>
                    <input
                      type="email"
                      value={shippingFormData.email}
                      onChange={(e) => setShippingFormData({ ...shippingFormData, email: e.target.value })}
                      className="w-full px-3 py-2 rounded-xl glass-card text-white border border-white/10"
                      required
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-slate-300 font-semibold mb-1">Street Address</label>
                  <input
                    type="text"
                    value={shippingFormData.address}
                    onChange={(e) => setShippingFormData({ ...shippingFormData, address: e.target.value })}
                    className="w-full px-3 py-2 rounded-xl glass-card text-white border border-white/10"
                    required
                  />
                </div>

                <div className="grid grid-cols-3 gap-3">
                  <div>
                    <label className="block text-slate-300 font-semibold mb-1">City</label>
                    <input
                      type="text"
                      value={shippingFormData.city}
                      onChange={(e) => setShippingFormData({ ...shippingFormData, city: e.target.value })}
                      className="w-full px-3 py-2 rounded-xl glass-card text-white border border-white/10"
                      required
                    />
                  </div>
                  <div>
                    <label className="block text-slate-300 font-semibold mb-1">Postal Code</label>
                    <input
                      type="text"
                      value={shippingFormData.postalCode}
                      onChange={(e) => setShippingFormData({ ...shippingFormData, postalCode: e.target.value })}
                      className="w-full px-3 py-2 rounded-xl glass-card text-white border border-white/10"
                      required
                    />
                  </div>
                  <div>
                    <label className="block text-slate-300 font-semibold mb-1">Country</label>
                    <input
                      type="text"
                      value={shippingFormData.country}
                      onChange={(e) => setShippingFormData({ ...shippingFormData, country: e.target.value })}
                      className="w-full px-3 py-2 rounded-xl glass-card text-white border border-white/10"
                      required
                    />
                  </div>
                </div>

                <div className="pt-3 flex justify-end gap-3 border-t border-white/10">
                  <button
                    type="button"
                    onClick={() => setEditingOrder(null)}
                    className="px-4 py-2 rounded-xl glass-card text-slate-300 hover:text-white"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    className="px-5 py-2 rounded-xl bg-gradient-to-r from-brand-600 to-accent-violet text-white font-bold shadow-lg"
                  >
                    Save Shipping Details
                  </button>
                </div>
              </form>
            </div>
          </div>
        )}

        {/* Modal: Create or Edit Product */}
        {isProductModalOpen && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/70 backdrop-blur-md">
            <div className="relative w-full max-w-xl bg-slate-900 border border-white/15 rounded-3xl p-6 shadow-2xl space-y-6 max-h-[90vh] overflow-y-auto">
              <div className="flex items-center justify-between border-b border-white/10 pb-4">
                <h3 className="text-lg font-bold text-white flex items-center gap-2">
                  <Package className="w-5 h-5 text-brand-500" />
                  {editingProduct ? 'Edit SKU Product' : 'Create New SKU Product'}
                </h3>
                <button
                  onClick={() => setIsProductModalOpen(false)}
                  className="p-2 text-slate-400 hover:text-white rounded-xl"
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
                    placeholder="e.g. AuraSound Pro Headphones"
                    className="w-full px-3 py-2 rounded-xl glass-card text-white border border-white/10"
                    required
                  />
                </div>

                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="block text-slate-300 font-semibold mb-1">Brand</label>
                    <input
                      type="text"
                      value={formData.brand}
                      onChange={(e) => setFormData({ ...formData, brand: e.target.value })}
                      placeholder="e.g. Sony, NexCart"
                      className="w-full px-3 py-2 rounded-xl glass-card text-white border border-white/10"
                    />
                  </div>

                  <div>
                    <label className="block text-slate-300 font-semibold mb-1">Category</label>
                    <select
                      value={formData.category}
                      onChange={(e) => setFormData({ ...formData, category: e.target.value })}
                      className="w-full px-3 py-2 rounded-xl glass-card text-white border border-white/10 bg-slate-900"
                    >
                      <option value="Audio & Sound">Audio & Sound</option>
                      <option value="Wearables">Wearables</option>
                      <option value="Computing & Gaming">Computing & Gaming</option>
                      <option value="Smart Home">Smart Home</option>
                      <option value="Photography">Photography</option>
                      <option value="Accessories">Accessories</option>
                    </select>
                  </div>
                </div>

                <div className="grid grid-cols-3 gap-3">
                  <div>
                    <label className="block text-slate-300 font-semibold mb-1">Regular Price ($)</label>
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
