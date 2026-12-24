import { Link, useNavigate, Outlet, useLocation } from 'react-router-dom';
import { useState, useEffect, useRef, useMemo } from 'react';
import {
  Search, User, ShoppingCart, ChevronDown, LogOut, Settings, Package,
  Menu, Zap, RefreshCw, X, ExternalLink, Phone, MessageCircle, Heart,
  Coins, Monitor, ShieldCheck, Truck, CreditCard, Headphones, Sparkles
} from 'lucide-react';
import { useAuth } from '@/lib/auth';
import { useBrand } from '@/lib/brand';
import { useCart, formatINR } from '@/lib/cart';
import { fetchCategories } from '@/data/products';
import { getImageUrl } from '@/lib/utils';
import api from '@/lib/api';
import type { Product } from '@/types';

export default function Layout() {
  const { user, logout, isStaff } = useAuth();
  const { brandName, brandTagline, resolvedLogo, brandInitial } = useBrand();
  const { count } = useCart();
  const [menuOpen, setMenuOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [categories, setCategories] = useState<string[]>([]);
  const [allProducts, setAllProducts] = useState<Product[]>([]);
  const [footerData, setFooterData] = useState<{
    social_links: { platform: string; url: string; active: boolean }[];
    custom_footer_links: { label: string; href: string }[];
  }>({ social_links: [], custom_footer_links: [] });
  const [storeInfo, setStoreInfo] = useState<Record<string, unknown>>({});
  const [storePhones, setStorePhones] = useState<{ label: string; number: string }[]>([]);
  const [condition, setCondition] = useState(() => localStorage.getItem('primex_condition') || 'new');
  const [searchFocused, setSearchFocused] = useState(false);
  const [contactOpen, setContactOpen] = useState(false);
  const contactRef = useRef<HTMLDivElement>(null);
  const searchRef = useRef<HTMLDivElement>(null);
  const navigate = useNavigate();
  const location = useLocation();

  useEffect(() => {
    fetchCategories(condition).then(setCategories);
  }, [condition]);

  useEffect(() => {
    api.get('/products').then(({ data }) => setAllProducts(Array.isArray(data) ? data : [])).catch(() => {});
  }, []);

  useEffect(() => {
    api.get('/settings/public/footer').then(({ data }) => { if (data) setFooterData(data); }).catch(() => {});
  }, []);

  useEffect(() => {
    api.get('/settings/public/store-info').then(({ data }) => {
      if (data) {
        setStoreInfo(data);
        try {
          const raw = Array.isArray(data.store_phones) ? data.store_phones : JSON.parse(String(data.store_phones || '[]'));
          setStorePhones(
            (Array.isArray(raw) ? raw : []).map((p: unknown) =>
              typeof p === 'string' ? { label: '', number: p } : (p as { label: string; number: string })
            )
          );
        } catch {
          setStorePhones([]);
        }
      }
    }).catch(() => {});
  }, []);

  const catsWithCondition = categories.filter((c) =>
    allProducts.some((p) => p.category === c && p.condition === condition)
  );
  const safeCats = Array.isArray(catsWithCondition) ? catsWithCondition : [];

  const searchResults = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    if (!q) return [];
    return allProducts.filter((p) => p.name.toLowerCase().includes(q));
  }, [searchQuery, allProducts]);

  useEffect(() => {
    const handler = (e: MouseEvent) => {
      if (searchRef.current && !searchRef.current.contains(e.target as Node)) setSearchFocused(false);
    };
    document.addEventListener('mousedown', handler);
    return () => document.removeEventListener('mousedown', handler);
  }, []);

  useEffect(() => {
    const handler = (e: MouseEvent) => {
      if (contactRef.current && !contactRef.current.contains(e.target as Node)) setContactOpen(false);
    };
    document.addEventListener('mousedown', handler);
    return () => document.removeEventListener('mousedown', handler);
  }, []);

  const getWhatsAppUrl = () => {
    let wa = String(storeInfo.store_whatsapp || storeInfo.store_phone || '9911652153').replace(/[^\d]/g, '');
    if (wa.startsWith('91')) wa = wa.slice(2);
    const msg = user
      ? `Hi, I'm ${user.name}. I need help with PrimeX PC products.`
      : 'Hi, I need help with PrimeX PC products.';
    return `https://wa.me/91${wa}?text=${encodeURIComponent(msg)}`;
  };

  const contactPhones = (
    storePhones.length > 0
      ? storePhones
      : [{ label: 'Call Store', number: String(storeInfo.store_phone || '9911652153') }]
  ).filter((p) => String(p.number || '').replace(/\D/g, '').length >= 10);

  const handleSearchKey = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter' && searchQuery.trim()) {
      setSearchFocused(false);
      navigate(`/category/all?search=${encodeURIComponent(searchQuery.trim())}`);
    }
  };

  const isSellRoute = location.pathname.startsWith('/sell');
  const isBuildRoute = location.pathname.startsWith('/build-your-pc');

  return (
    <div className="min-h-screen bg-[#0b0d13] text-[#f8fafc] flex flex-col overflow-x-hidden max-w-full">
      {/* Top Utility Strip (Famberzbuilt #141414 bar) */}
      <div className="bg-[#141414] border-b border-[#262626] text-xs">
        <div className="container mx-auto flex flex-wrap items-center justify-between gap-2 px-4 py-2 text-[#94a3b8]">
          <span className="truncate">
            Enjoy <span className="text-[#f8fafc] font-semibold">FREE Standard Shipping</span> on Orders Over ₹50,099 · PAN India Delivery
          </span>
          <div className="hidden md:flex items-center gap-4">
            <a href={getWhatsAppUrl()} target="_blank" rel="noreferrer" className="inline-flex items-center gap-1.5 hover:text-[#00e676] transition">
              <MessageCircle className="h-3.5 w-3.5 text-[#00e676]" /> WhatsApp Support
            </a>
            <div ref={contactRef} className="relative">
              <button
                onClick={() => setContactOpen(!contactOpen)}
                className="inline-flex items-center gap-1.5 hover:text-white transition"
              >
                <Phone className="h-3.5 w-3.5 text-[#ff6b78]" />
                Support : +91 {contactPhones[0] ? String(contactPhones[0].number).replace(/[^\d]/g, '') : '9911652153'}
              </button>
              {contactOpen && (
                <div className="absolute right-0 top-full mt-2 w-64 rounded-xl border border-white/10 bg-[#141722] shadow-2xl z-50 py-1.5">
                  {contactPhones.map((p, i) => (
                    <a
                      key={i}
                      href={`tel:+91${String(p.number).replace(/[^\d]/g, '')}`}
                      className="flex items-center gap-3 px-4 py-2.5 text-sm hover:bg-[#e63946]/15 hover:text-white transition"
                    >
                      <Phone className="h-4 w-4 text-[#ff6b78]" />
                      <div>
                        <div className="font-semibold text-white">{p.label || `Call ${i + 1}`}</div>
                        <div className="text-[11px] text-[#94a3b8]">+91 {String(p.number).replace(/[^\d]/g, '')}</div>
                      </div>
                    </a>
                  ))}
                  <a
                    href={getWhatsAppUrl()}
                    target="_blank"
                    rel="noreferrer"
                    className="flex items-center gap-3 px-4 py-2.5 text-sm hover:bg-[#00e676]/10 transition"
                  >
                    <MessageCircle className="h-4 w-4 text-[#00e676]" />
                    <div>
                      <div className="font-semibold text-white">WhatsApp</div>
                      <div className="text-[11px] text-[#94a3b8]">Chat with our experts</div>
                    </div>
                  </a>
                </div>
              )}
            </div>
            <Link
              to="/contact"
              className="rounded-full bg-[#e63946] px-3 py-1 text-[11px] font-bold text-white hover:bg-[#ff4757] transition"
            >
              Claim Warranty
            </Link>
          </div>
        </div>
      </div>

      {/* Main Sticky Header */}
      <header className="sticky top-0 z-40 border-b border-white/[0.08] bg-[#0b0d13]/95 backdrop-blur-md">
        <div className="container mx-auto flex items-center gap-3 px-4 py-3">
          <button
            onClick={() => setMenuOpen(!menuOpen)}
            className="lg:hidden rounded-lg p-2 text-[#94a3b8] hover:bg-white/10 hover:text-white transition"
            aria-label="Open menu"
          >
            <Menu className="h-5 w-5" />
          </button>

          {/* Brand Logo */}
          <Link to="/" className="flex items-center gap-2.5 shrink-0">
            <img
              src={resolvedLogo}
              alt={brandName}
              className="h-9 w-9 rounded-full object-cover ring-2 ring-[#e63946]/60"
            />
            <div className="leading-tight hidden sm:block">
              <div className="text-lg font-extrabold tracking-tight text-white">
                {brandName}
              </div>
              <div className="text-[9px] font-semibold uppercase tracking-[0.18em] text-[#94a3b8]">
                {brandTagline}
              </div>
            </div>
          </Link>

          {/* Buy / Sell & Pre-owned / New Segmented Pills */}
          <div className="hidden xl:flex items-center gap-2 ml-2">
            <div className="inline-flex rounded-full bg-[#141722] p-1 border border-white/[0.08]">
              <Link
                to="/"
                className={`rounded-full px-3.5 py-1 text-xs font-semibold transition ${
                  !isSellRoute
                    ? 'bg-gradient-to-r from-[#e63946] to-[#b91c1c] text-white shadow-sm'
                    : 'text-[#94a3b8] hover:text-white'
                }`}
              >
                Buy
              </Link>
              <Link
                to="/sell"
                className={`rounded-full px-3.5 py-1 text-xs font-semibold transition ${
                  isSellRoute
                    ? 'bg-gradient-to-r from-[#e63946] to-[#b91c1c] text-white shadow-sm'
                    : 'text-[#94a3b8] hover:text-white'
                }`}
              >
                Sell
              </Link>
            </div>

            <div className="inline-flex rounded-full bg-[#141722] p-1 border border-white/[0.08]">
              {(['refurbished', 'new'] as const).map((c) => (
                <button
                  key={c}
                  onClick={() => {
                    setCondition(c);
                    localStorage.setItem('primex_condition', c);
                    if (location.pathname.includes('/category/')) {
                      navigate(`/category/all?condition=${c}`, { replace: true });
                    }
                  }}
                  className={`rounded-full px-3 py-1 text-xs font-semibold transition ${
                    condition === c
                      ? 'bg-gradient-to-r from-[#e63946] to-[#b91c1c] text-white shadow-sm'
                      : 'text-[#94a3b8] hover:text-white'
                  }`}
                >
                  {c === 'refurbished' ? 'Pre-owned' : 'New'}
                </button>
              ))}
            </div>
          </div>

          {/* Primary BUILD YOUR PC CTA Pill */}
          <Link
            to="/build-your-pc"
            className={`hidden md:inline-flex items-center gap-1.5 rounded-full px-4 py-2 text-xs font-bold uppercase tracking-wide transition shrink-0 ${
              isBuildRoute
                ? 'bg-[#ff4757] text-white shadow-[0_0_20px_rgba(230,57,70,0.5)]'
                : 'bg-[#e63946] text-white hover:bg-[#ff4757] shadow-[0_4px_14px_rgba(230,57,70,0.35)]'
            }`}
          >
            <Monitor className="h-3.5 w-3.5" />
            Build Your PC
          </Link>

          {/* Search Bar */}
          <div ref={searchRef} className="relative mx-2 hidden flex-1 md:block max-w-md">
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => {
                setSearchQuery(e.target.value);
                setSearchFocused(true);
              }}
              onFocus={() => setSearchFocused(true)}
              onKeyDown={handleSearchKey}
              placeholder="Search the products..."
              className="h-10 w-full rounded-full border border-white/[0.1] bg-[#0f121b] pl-4 pr-11 text-sm text-[#f8fafc] placeholder-[#64748b] outline-none transition focus:border-[#e63946] focus:ring-2 focus:ring-[#e63946]/25"
            />
            {searchQuery ? (
              <button
                onClick={() => {
                  setSearchQuery('');
                  setSearchFocused(false);
                }}
                className="absolute right-1.5 top-1/2 flex h-7 w-7 -translate-y-1/2 items-center justify-center rounded-full hover:bg-white/10 text-[#94a3b8] hover:text-white transition"
              >
                <X className="h-3.5 w-3.5" />
              </button>
            ) : (
              <button
                onClick={() =>
                  searchQuery.trim() && navigate(`/category/all?search=${encodeURIComponent(searchQuery.trim())}`)
                }
                className="absolute right-1.5 top-1/2 flex h-7 w-7 -translate-y-1/2 items-center justify-center rounded-full bg-[#e63946] text-white hover:bg-[#ff4757] transition"
                aria-label="Search"
              >
                <Search className="h-3.5 w-3.5" />
              </button>
            )}

            {searchQuery.trim() && searchFocused && searchResults.length > 0 && (
              <div className="absolute top-full left-0 right-0 mt-2 rounded-xl border border-white/10 bg-[#141722] shadow-2xl max-h-96 overflow-y-auto z-50">
                {searchResults.slice(0, 8).map((p) => (
                  <Link
                    key={p._id}
                    to={`/product/${p._id}`}
                    onClick={() => {
                      setSearchQuery('');
                      setSearchFocused(false);
                    }}
                    className="flex items-center gap-3 px-4 py-3 hover:bg-white/[0.04] transition border-b border-white/[0.06] last:border-0"
                  >
                    <div className="h-10 w-10 rounded-lg bg-[#0f121b] flex items-center justify-center overflow-hidden shrink-0 border border-white/[0.06]">
                      {p.images?.[0] ? (
                        <img src={getImageUrl(p.images[0])} alt="" className="h-full w-full object-cover" />
                      ) : (
                        <Package className="h-5 w-5 text-[#64748b]" />
                      )}
                    </div>
                    <div className="flex-1 min-w-0">
                      <p className="text-sm font-semibold text-white truncate">{p.name}</p>
                      <p className="text-[11px] text-[#94a3b8]">
                        {p.category}
                        {p.subCategory ? ` · ${p.subCategory}` : ''}
                      </p>
                    </div>
                    <div className="text-right shrink-0">
                      <p className="text-sm font-bold text-[#ff6b78]">{formatINR(p.salePrice || p.price)}</p>
                      {p.salePrice && p.salePrice > 0 ? (
                        <p className="text-[10px] text-[#64748b] line-through">{formatINR(p.price)}</p>
                      ) : null}
                    </div>
                  </Link>
                ))}
                {searchResults.length > 8 && (
                  <Link
                    to={`/category/all?search=${encodeURIComponent(searchQuery.trim())}`}
                    onClick={() => setSearchFocused(false)}
                    className="flex items-center justify-center gap-2 px-4 py-3 text-xs font-bold uppercase tracking-wider text-[#ff6b78] hover:bg-[#e63946]/10 transition border-t border-white/[0.08]"
                  >
                    <ExternalLink className="h-3 w-3" /> View all {searchResults.length} results
                  </Link>
                )}
              </div>
            )}
          </div>

          {/* Right User Utilities */}
          <div className="flex items-center gap-3 text-[#cbd5e1] ml-auto">
            {user ? (
              <div className="relative group hidden md:block before:absolute before:inset-x-0 before:top-full before:h-4">
                <button className="flex items-center gap-1.5 rounded-full border border-white/10 bg-[#141722] px-3 py-1.5 text-xs font-semibold hover:border-[#e63946]/60 hover:text-white transition">
                  <div className="flex h-5 w-5 items-center justify-center rounded-full bg-[#e63946]/20 text-[10px] font-bold text-[#ff6b78]">
                    {user.name?.charAt(0).toUpperCase()}
                  </div>
                  <span className="max-w-[90px] truncate">{user.name}</span>
                  <ChevronDown className="h-3 w-3" />
                </button>
                <div className="absolute right-0 top-full mt-1 w-52 rounded-xl border border-white/10 bg-[#141722] shadow-2xl opacity-0 invisible group-hover:opacity-100 group-hover:visible transition-all duration-200 z-50">
                  <div className="border-b border-white/[0.08] px-4 py-3">
                    <p className="text-xs font-bold text-white">{user.name}</p>
                    <p className="text-[11px] text-[#94a3b8] truncate">{user.email}</p>
                  </div>
                  <div className="py-1">
                    <Link to="/profile" className="flex items-center gap-2 px-4 py-2 text-xs hover:bg-[#e63946]/15 hover:text-white transition">
                      <User className="h-3.5 w-3.5 text-[#ff6b78]" /> Profile
                    </Link>
                    <Link to="/orders" className="flex items-center gap-2 px-4 py-2 text-xs hover:bg-[#e63946]/15 hover:text-white transition">
                      <Package className="h-3.5 w-3.5 text-[#ff6b78]" /> My Orders
                    </Link>
                    {isStaff && (
                      <Link to="/admin" className="flex items-center gap-2 px-4 py-2 text-xs hover:bg-[#e63946]/15 hover:text-white transition">
                        <Settings className="h-3.5 w-3.5 text-[#ff6b78]" /> Admin Panel
                      </Link>
                    )}
                    <button
                      onClick={logout}
                      className="flex w-full items-center gap-2 px-4 py-2 text-xs text-[#f87171] hover:bg-[#ef4444]/10 transition"
                    >
                      <LogOut className="h-3.5 w-3.5" /> Sign Out
                    </button>
                  </div>
                </div>
              </div>
            ) : (
              <Link
                to="/auth"
                className="hidden md:inline-flex items-center gap-1.5 rounded-full border border-white/15 bg-[#141722] px-4 py-1.5 text-xs font-semibold text-white transition hover:border-[#e63946] hover:bg-[#e63946]/10"
              >
                <User className="h-3.5 w-3.5 text-[#ff6b78]" /> Profile
              </Link>
            )}

            <Link to={user ? '/profile' : '/auth'} className="md:hidden p-1.5 text-[#cbd5e1] hover:text-white">
              <User className="h-5 w-5" />
            </Link>

            <Link
              to="/cart"
              className="relative flex items-center gap-1.5 rounded-full border border-white/10 bg-[#141722] px-3 py-1.5 text-xs font-semibold text-white hover:border-[#e63946]/60 transition"
              aria-label="Bag"
            >
              <ShoppingCart className="h-4 w-4 text-[#ff6b78]" />
              <span className="hidden sm:inline">Bag</span>
              {count > 0 && (
                <span className="flex h-4 min-w-[16px] items-center justify-center rounded-full bg-[#e63946] px-1 text-[10px] font-bold text-white">
                  {count > 9 ? '9+' : count}
                </span>
              )}
            </Link>
          </div>
        </div>

        {/* Promo / Festive Strip */}
        <div className="border-t border-white/[0.06] bg-gradient-to-r from-[#141722] via-[#1b1420] to-[#141722] px-4 py-1.5">
          <div className="container mx-auto flex items-center justify-center gap-3 text-xs">
            <Sparkles className="h-3.5 w-3.5 text-[#fbbf24] shrink-0" />
            <span className="text-[#cbd5e1] truncate">
              <strong className="text-white">Rig Configurator 2.0</strong> — Brand new & certified pre-owned PCs, components & gear
            </span>
            <Link
              to="/build-your-pc"
              className="shrink-0 rounded-full bg-gradient-to-r from-[#fbbf24] to-[#f59e0b] px-3 py-0.5 text-[11px] font-bold text-[#0b0d13] hover:brightness-110 transition"
            >
              Build Now
            </Link>
          </div>
        </div>

        {/* Desktop Category Nav */}
        <nav className="border-t border-white/[0.06] bg-[#0f121a] hidden md:block">
          <div className="container mx-auto flex items-center gap-1 px-4 py-2 overflow-x-auto whitespace-nowrap hide-scrollbar">
            <Link
              to="/build-your-pc"
              className={`shrink-0 rounded-full px-3.5 py-1 text-[11px] font-bold uppercase tracking-wider transition ${
                isBuildRoute
                  ? 'bg-[#e63946]/20 text-[#ff6b78] border border-[#e63946]/40'
                  : 'text-[#cbd5e1] hover:text-white hover:bg-white/5'
              }`}
            >
              Build Your PC
            </Link>
            <Link
              to="/sell"
              className={`shrink-0 rounded-full px-3.5 py-1 text-[11px] font-bold uppercase tracking-wider transition ${
                isSellRoute
                  ? 'bg-[#e63946]/20 text-[#ff6b78] border border-[#e63946]/40'
                  : 'text-[#cbd5e1] hover:text-white hover:bg-white/5'
              }`}
            >
              Sell Your PC
            </Link>
            {[
              `/category/all?condition=${condition}`,
              ...safeCats.map((c) => `/category/${encodeURIComponent(c)}?condition=${condition}`),
            ].map((to) => {
              let label: string;
              try {
                label = to.startsWith('/category/all')
                  ? 'All Components'
                  : decodeURIComponent(to.split('/category/')[1].split('?')[0]);
              } catch {
                label = to.startsWith('/category/all')
                  ? 'All Components'
                  : to.split('/category/')[1]?.split('?')[0] || '';
              }
              const isActive = location.pathname === to.split('?')[0];
              const onCatPage = location.pathname.includes('/category/');
              return (
                <Link
                  key={to}
                  to={to}
                  replace={onCatPage}
                  className={`shrink-0 rounded-full px-3.5 py-1 text-[11px] font-semibold uppercase tracking-wider transition ${
                    isActive
                      ? 'bg-[#e63946]/15 text-[#ff6b78]'
                      : 'text-[#94a3b8] hover:text-white hover:bg-white/5'
                  }`}
                >
                  {label}
                </Link>
              );
            })}
          </div>
        </nav>
      </header>

      {/* Mobile Drawer Menu */}
      {menuOpen && (
        <div className="fixed inset-0 z-50 bg-[#0b0d13]/98 backdrop-blur-md lg:hidden flex flex-col">
          <div className="flex items-center justify-between p-4 border-b border-white/[0.08]">
            <Link to="/" onClick={() => setMenuOpen(false)} className="flex items-center gap-2.5">
              <img src={resolvedLogo} alt={brandName} className="h-8 w-8 rounded-full object-cover ring-2 ring-[#e63946]/60" />
              <span className="font-extrabold tracking-tight text-white">{brandName}</span>
            </Link>
            <button onClick={() => setMenuOpen(false)} className="rounded-full p-2 text-[#94a3b8] hover:text-white">
              <X className="h-5 w-5" />
            </button>
          </div>
          <div className="flex-1 overflow-y-auto p-4 space-y-5">
            <Link
              to="/build-your-pc"
              onClick={() => setMenuOpen(false)}
              className="flex items-center justify-center gap-2 rounded-full bg-gradient-to-r from-[#e63946] to-[#c52233] py-3 text-sm font-bold uppercase tracking-wider text-white shadow-lg"
            >
              <Monitor className="h-4 w-4" /> Build Your PC
            </Link>

            <div className="grid grid-cols-2 gap-2">
              {(['new', 'refurbished'] as const).map((c) => (
                <button
                  key={c}
                  onClick={() => {
                    setCondition(c);
                    localStorage.setItem('primex_condition', c);
                  }}
                  className={`rounded-xl py-2 text-xs font-bold uppercase tracking-wider border transition ${
                    condition === c
                      ? 'bg-[#e63946]/20 border-[#e63946] text-[#ff6b78]'
                      : 'bg-[#141722] border-white/[0.08] text-[#94a3b8]'
                  }`}
                >
                  {c === 'new' ? <><Zap className="h-3.5 w-3.5 inline mr-1" />New</> : <><RefreshCw className="h-3.5 w-3.5 inline mr-1" />Pre-Owned</>}
                </button>
              ))}
            </div>

            <div>
              <div className="mb-2 text-[10px] font-bold uppercase tracking-widest text-[#64748b]">Categories</div>
              <div className="grid grid-cols-2 gap-2">
                <Link
                  to={`/category/all?condition=${condition}`}
                  onClick={() => setMenuOpen(false)}
                  className="rounded-xl bg-[#141722] px-3 py-2.5 text-xs font-bold text-[#ff6b78] border border-[#e63946]/30"
                >
                  All Products
                </Link>
                {safeCats.map((c) => (
                  <Link
                    key={c}
                    to={`/category/${encodeURIComponent(c)}?condition=${condition}`}
                    onClick={() => setMenuOpen(false)}
                    className="truncate rounded-xl bg-[#141722] px-3 py-2.5 text-xs font-semibold text-[#cbd5e1] border border-white/[0.08]"
                  >
                    {c}
                  </Link>
                ))}
              </div>
            </div>

            <div className="border-t border-white/[0.08] pt-3 space-y-1">
              <Link to="/sell" onClick={() => setMenuOpen(false)} className="flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm hover:bg-white/5">
                <Coins className="h-4 w-4 text-[#ff6b78]" /> Sell Your PC / GPU
              </Link>
              <Link to="/contact" onClick={() => setMenuOpen(false)} className="flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm hover:bg-white/5">
                <Phone className="h-4 w-4 text-[#ff6b78]" /> Contact & Warranty
              </Link>
            </div>

            <div className="border-t border-white/[0.08] pt-3">
              {user ? (
                <div className="space-y-1">
                  <Link to="/profile" onClick={() => setMenuOpen(false)} className="flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm hover:bg-white/5">
                    <User className="h-4 w-4 text-[#ff6b78]" /> My Profile
                  </Link>
                  <Link to="/orders" onClick={() => setMenuOpen(false)} className="flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm hover:bg-white/5">
                    <Package className="h-4 w-4 text-[#ff6b78]" /> My Orders
                  </Link>
                  {isStaff && (
                    <Link to="/admin" onClick={() => setMenuOpen(false)} className="flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm hover:bg-white/5">
                      <Settings className="h-4 w-4 text-[#ff6b78]" /> Admin Panel
                    </Link>
                  )}
                  <button
                    onClick={() => { logout(); setMenuOpen(false); }}
                    className="flex w-full items-center gap-3 rounded-xl px-3 py-2.5 text-sm text-[#f87171] hover:bg-[#ef4444]/10"
                  >
                    <LogOut className="h-4 w-4" /> Sign Out
                  </button>
                </div>
              ) : (
                <Link
                  to="/auth"
                  onClick={() => setMenuOpen(false)}
                  className="block rounded-full bg-[#e63946] text-center px-4 py-3 text-sm font-bold text-white"
                >
                  Sign In / Register
                </Link>
              )}
            </div>
          </div>
        </div>
      )}

      <main className="flex-1 overflow-x-hidden">
        <Outlet />
      </main>

      {/* Famberzbuilt-style Footer */}
      <footer className="border-t border-white/[0.08] bg-[#080a0f] mt-12">
        <div className="container mx-auto px-4 pt-12 pb-8">
          <div className="grid gap-8 md:grid-cols-2 lg:grid-cols-4">
            {/* Brand Column */}
            <div>
              <div className="flex items-center gap-3">
                {resolvedLogo && resolvedLogo !== '/primex-logo.jpeg' ? (
                  <img src={resolvedLogo} alt={brandName} className="h-12 w-12 rounded-xl object-cover ring-2 ring-[#e63946]/40" />
                ) : (
                  <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-gradient-to-br from-[#e63946] to-[#991b1b] text-white font-black text-2xl shadow-[0_0_20px_rgba(230,57,70,0.4)]">
                    {brandInitial}
                  </div>
                )}
                <div>
                  <div className="text-xl font-black tracking-tight text-white">{brandName}</div>
                  <div className="text-[11px] text-[#94a3b8]">{brandTagline}</div>
                </div>
              </div>
              <p className="mt-4 text-xs leading-relaxed text-[#94a3b8] max-w-xs">
                Brand new & certified pre-owned custom PCs, graphics cards, processors, and workstations engineered for peak performance across India.
              </p>
            </div>

            {/* Quick Links */}
            <div>
              <h4 className="text-sm font-bold text-white mb-3">Quick Links</h4>
              <ul className="space-y-2 text-xs text-[#94a3b8]">
                <li><Link to="/" className="hover:text-[#ff6b78] transition">Home</Link></li>
                <li><Link to="/build-your-pc" className="text-[#ff6b78] font-semibold hover:underline">Build Your PC</Link></li>
                <li><Link to="/categories" className="hover:text-[#ff6b78] transition">All Categories</Link></li>
                <li><Link to="/sell" className="hover:text-[#ff6b78] transition">Sell Your PC / GPU</Link></li>
                <li><Link to="/contact" className="hover:text-[#ff6b78] transition">Contact & Warranty</Link></li>
              </ul>
            </div>

            {/* Policies & Custom Links */}
            <div>
              <h4 className="text-sm font-bold text-white mb-3">Policies & Info</h4>
              <ul className="space-y-2 text-xs text-[#94a3b8]">
                <li><Link to="/orders" className="hover:text-[#ff6b78] transition">Track My Order</Link></li>
                <li><Link to="/profile" className="hover:text-[#ff6b78] transition">My Account</Link></li>
                <li><Link to="/sitemap" className="hover:text-[#ff6b78] transition">Sitemap</Link></li>
                {footerData.custom_footer_links?.slice(0, 4).map((l, i) => (
                  <li key={i}>
                    <Link to={l.href} className="hover:text-[#ff6b78] transition">{l.label}</Link>
                  </li>
                ))}
              </ul>
            </div>

            {/* Social & Payments */}
            <div>
              <h4 className="text-sm font-bold text-white mb-3">Connect With Us</h4>
              <div className="flex flex-wrap gap-2 mb-5">
                {footerData.social_links
                  .filter((s) => s.active && /^https?:\/\//i.test(s.url))
                  .map((s, i) => (
                    <a
                      key={i}
                      href={s.url}
                      target="_blank"
                      rel="noreferrer"
                      title={s.platform}
                      className="flex h-9 w-9 items-center justify-center rounded-full border border-white/10 bg-[#141722] text-[#cbd5e1] hover:border-[#e63946] hover:text-[#ff6b78] transition"
                    >
                      <SocialIcon platform={s.platform} />
                    </a>
                  ))}
              </div>
              <div className="text-[11px] font-semibold uppercase tracking-wider text-[#64748b] mb-2">Pay Using</div>
              <div className="flex flex-wrap gap-1.5">
                {['UPI', 'VISA', 'Mastercard', 'Razorpay', 'COD'].map((badge) => (
                  <span
                    key={badge}
                    className="rounded border border-white/10 bg-[#141722] px-2 py-0.5 text-[10px] font-bold text-[#cbd5e1]"
                  >
                    {badge}
                  </span>
                ))}
              </div>
            </div>
          </div>

          {/* Solid Black Trust-Badges Strip (Famberzbuilt style) */}
          <div className="mt-10 rounded-2xl bg-black border border-white/[0.08] px-6 py-5">
            <div className="grid grid-cols-2 gap-6 md:grid-cols-4">
              {[
                { icon: Truck, title: 'FAST SHIPPING', desc: 'Insured PAN India delivery' },
                { icon: ShieldCheck, title: 'QUALITY GUARANTEE', desc: '100% tested components' },
                { icon: CreditCard, title: 'SECURE PAYMENT', desc: 'Razorpay UPI, Cards & COD' },
                { icon: Headphones, title: '24/7 SUPPORT', desc: 'PC hardware experts online' },
              ].map((item) => (
                <div key={item.title} className="flex items-center gap-3">
                  <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[#e63946]/15 text-[#ff6b78]">
                    <item.icon className="h-5 w-5" />
                  </div>
                  <div>
                    <div className="text-xs font-extrabold tracking-wider text-white">{item.title}</div>
                    <div className="text-[11px] text-[#94a3b8]">{item.desc}</div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Copyright */}
        <div className="border-t border-white/[0.06] bg-black/50 py-4">
          <div className="container mx-auto flex flex-col sm:flex-row items-center justify-between gap-2 px-4 text-xs text-[#64748b]">
            <p>© {new Date().getFullYear()} {brandName} · All rights reserved.</p>
            <p>Built with Rig Configurator 2.0</p>
          </div>
        </div>
      </footer>

      {/* Floating WhatsApp Support */}
      <a
        href={getWhatsAppUrl()}
        target="_blank"
        rel="noreferrer"
        className="fixed bottom-20 lg:bottom-6 right-5 z-40 flex items-center gap-2 rounded-full border border-[#e63946]/40 bg-[#12141c]/95 px-4 py-2.5 text-xs font-bold text-white shadow-[0_8px_25px_rgba(230,57,70,0.28)] hover:border-[#e63946] hover:scale-105 transition"
        aria-label="Chat on WhatsApp"
      >
        <span className="flex h-6 w-6 items-center justify-center rounded-full bg-[#e63946] text-white">
          <MessageCircle className="h-3.5 w-3.5" />
        </span>
        <span className="hidden sm:inline">PC Expert Help</span>
      </a>
    </div>
  );
}

function SocialIcon({ platform }: { platform: string }) {
  const p = platform.toLowerCase();
  if (p === 'facebook') return <svg viewBox="0 0 24 24" fill="currentColor" className="h-4 w-4"><path d="M24 12.073C24 5.404 18.627 0 12 0S0 5.404 0 12.073c0 5.99 4.388 10.955 10.125 11.855v-8.387H7.078V12.07h3.047V9.43c0-3.007 1.792-4.669 4.533-4.669 1.312 0 2.686.235 2.686.235v2.953h-1.513c-1.492 0-1.956.925-1.956 1.874v2.25h3.328l-.532 3.47h-2.796v8.387C19.614 23.028 24 18.063 24 12.073z"/></svg>;
  if (p === 'twitter' || p === 'x') return <svg viewBox="0 0 24 24" fill="currentColor" className="h-4 w-4"><path d="M18.244 2.25h3.308l-7.227 8.26 8.502 11.24H16.17l-5.214-6.817L4.99 21.75H1.68l7.73-8.835L1.254 2.25H8.08l4.713 6.231zm-1.161 17.52h1.833L7.084 4.126H5.117z"/></svg>;
  if (p === 'instagram') return <svg viewBox="0 0 24 24" fill="currentColor" className="h-4 w-4"><path d="M12 2.163c3.204 0 3.584.012 4.85.07 3.252.148 4.771 1.691 4.919 4.919.058 1.265.069 1.645.069 4.849 0 3.205-.012 3.584-.069 4.849-.149 3.225-1.664 4.771-4.919 4.919-1.266.058-1.644.07-4.85.07-3.204 0-3.584-.012-4.849-.07-3.26-.149-4.771-1.699-4.919-4.92-.058-1.265-.07-1.644-.07-4.849 0-3.204.013-3.583.07-4.849.149-3.227 1.664-4.771 4.919-4.919 1.266-.057 1.645-.069 4.849-.069zM12 0C8.741 0 8.333.014 7.053.072 2.695.272.273 2.69.073 7.052.014 8.333 0 8.741 0 12c0 3.259.014 3.668.072 4.948.2 4.358 2.618 6.78 6.98 6.98C8.333 23.986 8.741 24 12 24c3.259 0 3.668-.014 4.948-.072 4.354-.2 6.782-2.618 6.979-6.98.059-1.28.073-1.689.073-4.948 0-3.259-.014-3.667-.072-4.947-.196-4.354-2.617-6.78-6.979-6.98C15.668.014 15.259 0 12 0zm0 5.838a6.162 6.162 0 100 12.324 6.162 6.162 0 000-12.324zM12 16a4 4 0 110-8 4 4 0 010 8zm6.406-11.845a1.44 1.44 0 100 2.881 1.44 1.44 0 000-2.881z"/></svg>;
  if (p === 'youtube') return <svg viewBox="0 0 24 24" fill="currentColor" className="h-4 w-4"><path d="M23.498 6.186a3.016 3.016 0 00-2.122-2.136C19.505 3.545 12 3.545 12 3.545s-7.505 0-9.377.505A3.017 3.017 0 00.502 6.186C0 8.07 0 12 0 12s0 3.93.502 5.814a3.016 3.016 0 002.122 2.136c1.871.505 9.376.505 9.376.505s7.505 0 9.377-.505a3.015 3.015 0 002.122-2.136C24 15.93 24 12 24 12s0-3.93-.502-5.814zM9.545 15.568V8.432L15.818 12l-6.273 3.568z"/></svg>;
  return <Heart className="h-4 w-4" />;
}
