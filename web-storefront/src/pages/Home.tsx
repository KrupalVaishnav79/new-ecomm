import { Link } from 'react-router-dom';
import React, { useEffect, useState, useRef } from 'react';
import {
  Laptop, Cpu, Gamepad2, Monitor, ShieldCheck, ChevronLeft, ChevronRight,
  Heart, ShoppingCart, Bell, ArrowRight, Sparkles, CheckCircle2, Play
} from 'lucide-react';
import { fetchProducts } from '@/data/products';
import { FALLBACK_BUILDER_PRODUCTS } from '@/data/builderCatalog';
import { HOME_PANELS, HOME_FALLBACK_PRODUCTS, type HomePanelConfig } from '@/data/homeCatalog';
import { useCart, formatINR } from '@/lib/cart';
import { getImageUrl } from '@/lib/utils';
import type { Product } from '@/types';

const L1_ICONS: Record<HomePanelConfig['id'], React.ComponentType<{ className?: string }>> = {
  laptops: Laptop,
  components: Cpu,
  consoles: Gamepad2,
  desktops: Monitor,
  software: ShieldCheck,
};

function ProductCarouselSection({
  title,
  categorySlug,
  chips,
  products,
  onAddToCart,
}: {
  title: string;
  categorySlug: string;
  chips: { label: string; count?: number }[];
  products: Product[];
  onAddToCart: (p: Product) => void;
}) {
  const trackRef = useRef<HTMLDivElement>(null);

  const scrollTrack = (dir: -1 | 1) => {
    if (!trackRef.current) return;
    trackRef.current.scrollBy({ left: dir * 440, behavior: 'smooth' });
  };

  return (
    <div className="rounded-2xl border border-white/[0.08] bg-[#0d0f14] p-4 sm:p-5">
      {/* Section Header */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-2.5">
          <h3 className="text-base sm:text-lg font-bold text-white">{title}</h3>
          <span className="rounded-full border border-white/10 bg-[#161922] px-2.5 py-0.5 text-[11px] font-semibold text-[#94a3b8]">
            {products.length} products
          </span>
        </div>

        <div className="flex items-center gap-2.5">
          <Link
            to={`/category/${encodeURIComponent(categorySlug)}`}
            className="inline-flex items-center gap-1 text-xs font-bold text-[#fe0000] hover:underline"
          >
            View all <ArrowRight className="h-3.5 w-3.5" />
          </Link>
          <div className="hidden sm:flex items-center gap-1.5">
            <button
              type="button"
              onClick={() => scrollTrack(-1)}
              className="flex h-7 w-7 items-center justify-center rounded-full border border-white/10 bg-[#161922] text-[#cbd5e1] hover:border-white/30 hover:text-white transition"
              aria-label="Scroll left"
            >
              <ChevronLeft className="h-4 w-4" />
            </button>
            <button
              type="button"
              onClick={() => scrollTrack(1)}
              className="flex h-7 w-7 items-center justify-center rounded-full border border-white/10 bg-[#161922] text-[#cbd5e1] hover:border-white/30 hover:text-white transition"
              aria-label="Scroll right"
            >
              <ChevronRight className="h-4 w-4" />
            </button>
          </div>
        </div>
      </div>

      {/* Subcategory Chips */}
      {chips.length > 0 && (
        <div className="mt-3 flex flex-wrap gap-2">
          {chips.map((c) => (
            <Link
              key={c.label}
              to={`/category/${encodeURIComponent(categorySlug)}`}
              className="inline-flex items-center gap-2 rounded-xl border border-white/[0.08] bg-[#141720] px-3 py-1.5 text-xs hover:border-[#fe0000]/50 transition"
            >
              <span className="font-semibold text-[#e2e8f0]">{c.label}</span>
              {typeof c.count === 'number' && (
                <span className="text-[11px] text-[#64748b]">{c.count} items</span>
              )}
            </Link>
          ))}
        </div>
      )}

      {/* TOP PRODUCTS Divider */}
      <div className="my-4 flex items-center gap-3">
        <div className="h-px flex-1 bg-white/[0.08]" />
        <span className="text-[10px] font-bold uppercase tracking-[0.2em] text-[#64748b]">
          TOP PRODUCTS
        </span>
        <div className="h-px flex-1 bg-white/[0.08]" />
      </div>

      {/* Empty State or Horizontal Product Track */}
      {products.length === 0 ? (
        <div className="py-10 text-center">
          <p className="text-xs text-[#94a3b8]">No in-stock products right now.</p>
          <Link
            to={`/category/${encodeURIComponent(categorySlug)}`}
            className="mt-2 inline-flex items-center gap-1 text-xs font-bold text-[#fe0000] hover:underline"
          >
            Browse {title} <ArrowRight className="h-3.5 w-3.5" />
          </Link>
        </div>
      ) : (
        <div
          ref={trackRef}
          className="flex gap-3 overflow-x-auto pb-2 hide-scrollbar scroll-smooth"
        >
          {products.slice(0, 12).map((p) => {
            const inStock = (p.stock ?? 0) > 0;
            const currentPrice = p.salePrice && p.salePrice > 0 ? p.salePrice : p.price;
            const hasMrp = p.salePrice && p.salePrice > 0 && p.price > p.salePrice;
            const warrantyBadge =
              p.specifications?.find((s) => s.name.toLowerCase() === 'warranty')?.value ||
              (p.featured ? 'HOT DEAL' : p.condition === 'refurbished' ? '6M WARRANTY' : '1Y WARRANTY');

            return (
              <div
                key={p._id}
                className="w-[196px] shrink-0 flex flex-col rounded-xl border border-white/[0.08] bg-[#141720] overflow-hidden transition hover:border-white/20"
              >
                {/* Image Box */}
                <Link to={`/product/${p._id}`} className="relative h-[124px] bg-[#0b0d13] flex items-center justify-center overflow-hidden group">
                  <span className="absolute left-2 top-2 z-10 rounded bg-[#fbbf24] px-1.5 py-0.5 text-[9px] font-black uppercase tracking-wide text-black">
                    {warrantyBadge}
                  </span>
                  <span className="absolute right-2 top-2 z-10 flex h-6 w-6 items-center justify-center rounded-full bg-black/60 text-[#cbd5e1] hover:text-[#fe0000] transition">
                    <Heart className="h-3.5 w-3.5" />
                  </span>
                  {p.images?.[0] ? (
                    <img
                      src={getImageUrl(p.images[0])}
                      alt={p.name}
                      className={`h-full w-full object-cover transition duration-300 group-hover:scale-105 ${!inStock ? 'opacity-40' : ''}`}
                    />
                  ) : (
                    <div className={`flex flex-col items-center justify-center text-[#fe0000]/40 ${!inStock ? 'opacity-40' : ''}`}>
                      <Cpu className="h-10 w-10" />
                    </div>
                  )}
                  {!inStock && (
                    <div className="absolute inset-0 flex items-center justify-center bg-black/45">
                      <span className="rounded-full bg-black/80 border border-white/15 px-2.5 py-0.5 text-[10px] font-bold text-[#e2e8f0]">
                        Out of stock
                      </span>
                    </div>
                  )}
                </Link>

                {/* Details */}
                <div className="flex flex-1 flex-col justify-between p-3">
                  <div>
                    <Link
                      to={`/product/${p._id}`}
                      className="text-xs font-semibold text-[#f1f5f9] line-clamp-2 leading-snug hover:text-[#fe0000] transition min-h-[34px]"
                    >
                      {p.name}
                    </Link>
                    <div className="mt-2 flex items-baseline gap-2">
                      <span className="text-sm font-extrabold text-[#22c55e]">
                        {formatINR(currentPrice)}
                      </span>
                      {hasMrp && (
                        <span className="text-[11px] text-[#64748b] line-through">
                          {formatINR(p.price)}
                        </span>
                      )}
                    </div>
                  </div>

                  {inStock ? (
                    <button
                      type="button"
                      onClick={() => onAddToCart(p)}
                      className="mt-3 w-full rounded-lg bg-[#fe0000] py-2 text-[11px] font-extrabold uppercase tracking-wider text-white hover:bg-[#e00000] transition flex items-center justify-center gap-1.5"
                    >
                      <ShoppingCart className="h-3 w-3" /> + ADD TO CART
                    </button>
                  ) : (
                    <Link
                      to={`/product/${p._id}`}
                      className="mt-3 w-full rounded-lg bg-[#fbbf24] py-2 text-[11px] font-extrabold uppercase tracking-wider text-black hover:brightness-105 transition flex items-center justify-center gap-1.5"
                    >
                      <Bell className="h-3 w-3" /> NOTIFY ME
                    </Link>
                  )}
                </div>
              </div>
            );
          })}

          {/* Trailing View More Card */}
          <Link
            to={`/category/${encodeURIComponent(categorySlug)}`}
            className="w-[160px] shrink-0 flex flex-col items-center justify-center gap-2 rounded-xl border border-dashed border-white/15 bg-[#11141c] p-4 text-center hover:border-[#fe0000]/60 transition"
          >
            <div className="flex h-10 w-10 items-center justify-center rounded-full bg-[#fe0000]/15 text-[#fe0000]">
              <ArrowRight className="h-5 w-5" />
            </div>
            <span className="text-xs font-bold text-white">View more products</span>
          </Link>
        </div>
      )}
    </div>
  );
}

export default function Home() {
  const { add } = useCart();
  const [products, setProducts] = useState<Product[]>([]);
  const [activeL1, setActiveL1] = useState<HomePanelConfig['id']>('laptops');
  const [toast, setToast] = useState<string | null>(null);
  const l1ScrollRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    fetchProducts()
      .then((live) => {
        const merged = [
          ...(Array.isArray(live) ? live : []),
          ...FALLBACK_BUILDER_PRODUCTS,
          ...HOME_FALLBACK_PRODUCTS,
        ];
        setProducts(merged);
      })
      .catch(() => {
        setProducts([...FALLBACK_BUILDER_PRODUCTS, ...HOME_FALLBACK_PRODUCTS]);
      });
  }, []);

  const handleAddToCart = (p: Product) => {
    add(p, 1);
    setToast(`Added ${p.name} to Bag`);
    window.clearTimeout((window as unknown as { __homeToast?: number }).__homeToast);
    (window as unknown as { __homeToast?: number }).__homeToast = window.setTimeout(() => {
      setToast(null);
    }, 2200);
  };

  const handleSelectL1 = (id: HomePanelConfig['id']) => {
    setActiveL1(id);
    const el = document.getElementById(`panel-${id}`);
    if (el) el.scrollIntoView({ behavior: 'smooth', block: 'start' });
  };

  return (
    <div className="bg-[#000000] text-white min-h-screen">
      {toast && (
        <div className="fixed top-20 right-5 z-50 flex items-center gap-2 rounded-xl border border-white/15 bg-[#141722] px-4 py-3 text-xs font-bold text-white shadow-2xl animate-slide-down">
          <CheckCircle2 className="h-4 w-4 text-[#22c55e]" />
          <span>{toast}</span>
        </div>
      )}

      {/* Festive Hero Banner (Famberzbuilt style) */}
      <section
        className="relative overflow-hidden border-b border-white/[0.08]"
        style={{
          background:
            'radial-gradient(circle at 20% 40%, rgba(254, 0, 0, 0.14), transparent 45%), radial-gradient(circle at 80% 40%, rgba(22, 163, 74, 0.16), transparent 45%), linear-gradient(180deg, #06130b 0%, #05070a 100%)',
        }}
      >
        {/* Top String Lights */}
        <div className="flex items-center justify-around py-2 px-4 opacity-90">
          {Array.from({ length: 18 }).map((_, i) => {
            const colors = ['#fe0000', '#22c55e', '#fbbf24', '#ffffff'];
            const c = colors[i % colors.length];
            return (
              <span
                key={i}
                className="h-2.5 w-2.5 rounded-full"
                style={{ backgroundColor: c, boxShadow: `0 0 10px ${c}` }}
              />
            );
          })}
        </div>

        <div className="container mx-auto px-4 py-14 sm:py-20 text-center relative z-10">
          <div className="text-[11px] font-bold uppercase tracking-[0.35em] text-[#fbbf24]">
            M E R R Y &nbsp; &amp; &nbsp; B R I G H T
          </div>
          <div className="mt-2 text-xs font-semibold uppercase tracking-[0.4em] text-white/80">
            FESTIVE SPECIAL
          </div>
          <h1 className="mt-2 text-4xl sm:text-5xl md:text-6xl font-black tracking-tight text-[#fef3c7] drop-shadow-[0_0_25px_rgba(251,191,36,0.25)]">
            Winter Rig Deals
          </h1>
          <div className="mx-auto mt-3 h-0.5 w-44 rounded-full bg-gradient-to-r from-[#fe0000] via-[#fbbf24] to-[#22c55e]" />
          <p className="mx-auto mt-4 max-w-xl text-xs sm:text-sm text-[#cbd5e1]">
            Soft snowfall, warm lights — celebrate with festive deals on custom PCs, GPUs, laptops &amp; gear.
          </p>
          <div className="mt-6 flex flex-wrap justify-center gap-3">
            <a
              href="#fb-shop-categories"
              className="rounded-full bg-gradient-to-r from-[#fef3c7] to-[#fbbf24] px-6 py-2.5 text-xs font-extrabold uppercase tracking-wider text-black hover:brightness-105 transition"
            >
              Shop Deals
            </a>
            <Link
              to="/build-your-pc"
              className="rounded-full bg-[#fe0000] px-6 py-2.5 text-xs font-extrabold uppercase tracking-wider text-white hover:bg-[#e00000] shadow-[0_0_20px_rgba(254,0,0,0.4)] transition"
            >
              Build Your PC
            </Link>
          </div>
        </div>
      </section>

      {/* Shop By Category L1 Scroller */}
      <section id="fb-shop-categories" className="container mx-auto px-4 pt-8 pb-6">
        <div className="mb-4 flex items-center justify-between">
          <h2 className="text-xl sm:text-2xl font-extrabold text-white">Shop by category</h2>
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => l1ScrollRef.current?.scrollBy({ left: -240, behavior: 'smooth' })}
              className="flex h-9 w-9 items-center justify-center rounded-full border border-white/15 bg-[#141720] text-[#cbd5e1] hover:text-white transition"
              aria-label="Previous categories"
            >
              <ChevronLeft className="h-4 w-4" />
            </button>
            <button
              type="button"
              onClick={() => l1ScrollRef.current?.scrollBy({ left: 240, behavior: 'smooth' })}
              className="flex h-9 w-9 items-center justify-center rounded-full border border-white/15 bg-[#141720] text-[#cbd5e1] hover:text-white transition"
              aria-label="Next categories"
            >
              <ChevronRight className="h-4 w-4" />
            </button>
          </div>
        </div>

        <div ref={l1ScrollRef} className="flex gap-3 overflow-x-auto pb-2 hide-scrollbar">
          {HOME_PANELS.map((panel) => {
            const Icon = L1_ICONS[panel.id];
            const isActive = activeL1 === panel.id;
            return (
              <button
                key={panel.id}
                type="button"
                onClick={() => handleSelectL1(panel.id)}
                style={{
                  background: panel.l1Gradient,
                  borderColor: isActive ? panel.l1Accent : 'rgba(255,255,255,0.1)',
                  boxShadow: isActive ? `0 0 22px ${panel.l1Accent}55` : undefined,
                }}
                className="relative w-[205px] h-[205px] shrink-0 rounded-2xl border-2 p-4 flex flex-col justify-between text-left transition hover:-translate-y-1 overflow-hidden"
              >
                <div className="text-lg font-black italic uppercase leading-tight tracking-tight text-white drop-shadow">
                  {panel.l1Title}
                </div>
                <div className="flex items-end justify-between">
                  <span
                    className="rounded-full px-2.5 py-0.5 text-[10px] font-bold uppercase tracking-wider text-black"
                    style={{ backgroundColor: panel.l1Accent }}
                  >
                    Explore
                  </span>
                  <Icon className="h-16 w-16 text-white/85 drop-shadow-lg" />
                </div>
              </button>
            );
          })}
        </div>
      </section>

      {/* 5 Category Panels with Promo Banners & Subcategory Carousels */}
      <section className="container mx-auto px-4 space-y-8 pb-12">
        {HOME_PANELS.map((panel) => (
          <div key={panel.id} id={`panel-${panel.id}`} className="space-y-5 scroll-mt-28">
            {/* Panel Promo Banner */}
            <div
              className="rounded-2xl border border-white/10 p-6 sm:p-8 flex flex-col sm:flex-row sm:items-center justify-between gap-4"
              style={{
                background: `radial-gradient(circle at 80% 50%, ${panel.l1Accent}22, transparent 55%), linear-gradient(135deg, #111520 0%, #090b10 100%)`,
              }}
            >
              <div>
                <div
                  className="text-[11px] font-extrabold uppercase tracking-[0.2em]"
                  style={{ color: panel.l1Accent }}
                >
                  {panel.bannerKicker}
                </div>
                <h2 className="mt-1 text-2xl sm:text-3xl font-black italic uppercase tracking-tight text-white">
                  {panel.bannerTitleWhite}
                  <span style={{ color: panel.l1Accent }}>{panel.bannerTitleAccent}</span>
                </h2>
                <p className="mt-1 text-xs sm:text-sm text-[#94a3b8]">{panel.bannerSubtitle}</p>
              </div>
              <Link
                to={panel.bannerCtaLink}
                style={{ backgroundColor: panel.l1Accent }}
                className={`shrink-0 rounded-xl px-5 py-3 text-xs font-extrabold uppercase tracking-wider transition hover:brightness-110 text-center ${
                  panel.id === 'laptops' || panel.id === 'software' ? 'text-black' : 'text-white'
                }`}
              >
                {panel.bannerCta}
              </Link>
            </div>

            {/* Subcategory Sections */}
            <div className="space-y-5">
              {panel.subcategories.map((sub) => {
                const subProducts = products.filter(sub.matchFn);
                return (
                  <ProductCarouselSection
                    key={sub.id}
                    title={sub.title}
                    categorySlug={sub.categorySlug}
                    chips={sub.chips}
                    products={subProducts}
                    onAddToCart={handleAddToCart}
                  />
                );
              })}
            </div>
          </div>
        ))}
      </section>

      {/* Brand / Custom Rig Showcase Section */}
      <section className="border-t border-white/[0.08] bg-gradient-to-b from-[#06130b] to-[#050608] py-12">
        <div className="container mx-auto px-4">
          <div className="mx-auto max-w-4xl rounded-2xl border border-white/10 bg-[#0d1017] p-6 sm:p-10 text-center shadow-2xl">
            <div className="inline-flex items-center gap-2 rounded-full bg-[#fe0000]/15 border border-[#fe0000]/30 px-3.5 py-1 text-[11px] font-bold uppercase tracking-wider text-[#ff6b78]">
              <Sparkles className="h-3.5 w-3.5" /> Rigid Wooden Crate &amp; Stress Tested
            </div>
            <h2 className="mt-3 text-2xl sm:text-3xl font-black text-white">
              Pro-Built Custom Rigs, Delivered Safely Across India
            </h2>
            <p className="mx-auto mt-2 max-w-xl text-xs sm:text-sm text-[#94a3b8]">
              Every PC is BIOS-updated, stress-benchmarked, and packed in custom foam &amp; rigid wooden crating before dispatch.
            </p>
            <div className="mt-6 flex flex-wrap justify-center gap-3">
              <Link
                to="/build-your-pc"
                className="inline-flex items-center gap-2 rounded-xl bg-[#fe0000] px-6 py-3 text-xs sm:text-sm font-extrabold uppercase tracking-wider text-white hover:bg-[#e00000] transition"
              >
                <Play className="h-4 w-4" /> Launch Rig Configurator 2.0
              </Link>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
