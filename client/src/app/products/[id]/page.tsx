'use client';

import { useState, useEffect } from 'react';
import Image from 'next/image';
import Link from 'next/link';
import Navbar from '../../../components/Navbar';
import Footer from '../../../components/Footer';
import ProductCard from '../../../components/ProductCard';
import AiAssistantWidget from '../../../components/AiAssistantWidget';
import ReviewSentiment from '../../../components/ReviewSentiment';
import AiBargainModal from '../../../components/AiBargainModal';
import FadeIn from '../../../components/animations/FadeIn';
import { formatPrice } from '../../../lib/utils';
import { useCartStore } from '../../../store/useCartStore';
import { useWishlistStore } from '../../../store/useWishlistStore';
import { useProductStore } from '../../../store/useProductStore';
import { Star, ShoppingCart, Heart, ShieldCheck, Truck, RotateCcw, ChevronRight, Zap } from 'lucide-react';

export default function ProductDetailPage({ params }: { params: { id: string } }) {
  const [mounted, setMounted] = useState(false);
  const [selectedImage, setSelectedImage] = useState<number>(0);
  const [quantity, setQuantity] = useState<number>(1);
  const [added, setAdded] = useState<boolean>(false);
  const [isAiOpen, setIsAiOpen] = useState<boolean>(false);
  const [isBargainOpen, setIsBargainOpen] = useState<boolean>(false);

  useEffect(() => {
    setMounted(true);
  }, []);

  const products = useProductStore((state) => state.products);
  const productList = mounted ? products : [];
  const product = productList.find((p) => p.id === params.id) || productList[0];

  const addItem = useCartStore((state) => state.addItem);
  const { toggleWishlist, isInWishlist } = useWishlistStore();
  const isWished = product ? isInWishlist(product.id) : false;

  const relatedProducts = productList
    .filter((p) => p.id !== product?.id && p.category === product?.category)
    .slice(0, 4);

  const handleAddToCart = () => {
    if (!product) return;
    addItem(product, quantity);
    setAdded(true);
    setTimeout(() => setAdded(false), 2000);
  };

  if (!product) return null;

  return (
    <div className="min-h-screen bg-background text-foreground flex flex-col">
      <Navbar onOpenAiAssistant={() => setIsAiOpen(true)} />
      <AiAssistantWidget isOpen={isAiOpen} onClose={() => setIsAiOpen(false)} />

      <main className="flex-1 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 w-full">
        {/* Breadcrumb Navigation */}
        <div className="flex items-center gap-2 text-xs text-slate-400 mb-8">
          <Link href="/" className="hover:text-white transition">Home</Link>
          <ChevronRight className="w-3.5 h-3.5" />
          <Link href="/products" className="hover:text-white transition">Products</Link>
          <ChevronRight className="w-3.5 h-3.5" />
          <span className="text-white font-semibold truncate max-w-xs">{product.title}</span>
        </div>

        {/* Product Details Split View */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-12 mb-16">
          {/* Gallery */}
          <FadeIn direction="left">
            <div className="space-y-4">
              <div className="relative aspect-square w-full rounded-3xl overflow-hidden glass-panel border border-white/10 bg-slate-900 shadow-2xl">
                <Image
                  src={product.images[selectedImage] || product.images[0]}
                  alt={product.title}
                  fill
                  className="object-cover"
                  priority
                />
              </div>

              {product.images.length > 1 && (
                <div className="flex items-center gap-3">
                  {product.images.map((img, idx) => (
                    <button
                      key={idx}
                      onClick={() => setSelectedImage(idx)}
                      className={`relative w-20 h-20 rounded-2xl overflow-hidden glass-card border transition ${
                        selectedImage === idx ? 'border-brand-500 ring-2 ring-brand-500/50' : 'border-white/10 opacity-70 hover:opacity-100'
                      }`}
                    >
                      <Image src={img} alt="Thumbnail" fill className="object-cover" />
                    </button>
                  ))}
                </div>
              )}
            </div>
          </FadeIn>

          {/* Specs & Buy Info */}
          <FadeIn direction="right">
            <div className="space-y-6">
              <div>
                <span className="text-xs font-bold text-brand-400 uppercase tracking-wider">{product.brand}</span>
                <h1 className="text-2xl sm:text-3xl font-extrabold text-white mt-1 leading-snug">{product.title}</h1>
                <div className="flex items-center gap-3 mt-3 text-xs">
                  <div className="flex items-center gap-1 text-amber-400 bg-amber-400/10 px-2.5 py-1 rounded-full border border-amber-400/20 font-bold">
                    <Star className="w-3.5 h-3.5 fill-amber-400" />
                    <span>{product.rating}</span>
                    <span className="text-slate-500">({product.reviewCount} reviews)</span>
                  </div>
                  <span className="text-emerald-400 font-semibold flex items-center gap-1">
                    <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse" /> In Stock ({product.stock} units)
                  </span>
                </div>
              </div>

              {/* Price */}
              <div className="p-4 rounded-2xl glass-card border border-white/10 flex items-baseline gap-3">
                <span className="text-3xl font-black text-white">{formatPrice(product.discountPrice || product.price)}</span>
                {product.discountPrice && (
                  <span className="text-sm text-slate-500 line-through font-semibold">{formatPrice(product.price)}</span>
                )}
                {product.discountPrice && (
                  <span className="px-2.5 py-1 rounded-lg bg-rose-500/20 text-rose-400 text-xs font-bold border border-rose-500/30">
                    Save {formatPrice(product.price - product.discountPrice)}
                  </span>
                )}
              </div>

              <p className="text-xs sm:text-sm text-slate-300 leading-relaxed">{product.description}</p>

              {/* Add to Cart & AI Bargain Actions */}
              <div className="space-y-3 pt-2">
                <div className="flex items-center gap-3">
                  <div className="flex items-center gap-3 rounded-2xl glass-card px-4 py-3 border border-white/10">
                    <button onClick={() => setQuantity(Math.max(1, quantity - 1))} className="text-slate-400 hover:text-white font-bold text-sm px-1">-</button>
                    <span className="text-sm font-bold text-white px-2">{quantity}</span>
                    <button onClick={() => setQuantity(quantity + 1)} className="text-slate-400 hover:text-white font-bold text-sm px-1">+</button>
                  </div>

                  <button
                    onClick={handleAddToCart}
                    className={`flex-1 py-3.5 px-6 rounded-2xl font-bold text-xs transition-all shadow-xl flex items-center justify-center gap-2 ${
                      added ? 'bg-emerald-600 text-white' : 'bg-gradient-to-r from-brand-600 to-accent-violet text-white hover:opacity-95 shadow-brand-500/30'
                    }`}
                  >
                    <ShoppingCart className="w-4 h-4" />
                    {added ? 'Added to Shopping Cart!' : 'Add to Cart'}
                  </button>

                  <button
                    onClick={() => toggleWishlist(product)}
                    className={`p-3.5 rounded-2xl glass-card border transition ${
                      isWished ? 'text-rose-500 border-rose-500/40 bg-rose-500/20' : 'text-slate-400 border-white/10 hover:text-white'
                    }`}
                  >
                    <Heart className={`w-5 h-5 ${isWished ? 'fill-current' : ''}`} />
                  </button>
                </div>

                <button
                  onClick={() => setIsBargainOpen(true)}
                  className="w-full py-3 rounded-2xl glass-card border border-accent-cyan/40 text-accent-cyan hover:bg-accent-cyan/15 font-bold text-xs shadow-lg transition flex items-center justify-center gap-2"
                >
                  <Zap className="w-4 h-4 text-accent-cyan animate-pulse" /> Negotiate Price with AI Bargain Assistant
                </button>
              </div>

              {/* Feature Badges */}
              <div className="grid grid-cols-3 gap-3 pt-4 border-t border-white/10 text-[11px] text-slate-300">
                <div className="flex items-center gap-2">
                  <Truck className="w-4 h-4 text-brand-400" />
                  <span>Free Express Shipping</span>
                </div>
                <div className="flex items-center gap-2">
                  <RotateCcw className="w-4 h-4 text-accent-cyan" />
                  <span>30-Day Easy Returns</span>
                </div>
                <div className="flex items-center gap-2">
                  <ShieldCheck className="w-4 h-4 text-emerald-400" />
                  <span>2-Year Warranty</span>
                </div>
              </div>
            </div>
          </FadeIn>
        </div>

        {/* AI Sentiment Analysis Card */}
        {product.aiSummary && (
          <FadeIn className="mb-16">
            <ReviewSentiment
              summary={product.aiSummary}
              pros={product.aiPros || ['High Build Quality', 'Fast Shipping']}
              cons={product.aiCons || ['None Reported']}
            />
          </FadeIn>
        )}

        {/* Related Products Showcase */}
        {relatedProducts.length > 0 && (
          <div>
            <h3 className="text-xl font-bold text-white mb-6">You Might Also Like</h3>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
              {relatedProducts.map((p) => (
                <ProductCard key={p.id} product={p} />
              ))}
            </div>
          </div>
        )}
      </main>

      <Footer />
      {product && <AiBargainModal product={product} isOpen={isBargainOpen} onClose={() => setIsBargainOpen(false)} />}
    </div>
  );
}
