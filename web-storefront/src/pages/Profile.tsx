import { Link, useNavigate } from 'react-router-dom';
import { useEffect, useState } from 'react';
import { useAuth } from '@/lib/auth';
import api, { userApi } from '@/lib/api';
import { formatINR } from '@/lib/cart';
import {
  LayoutGrid, User, MapPin, ShoppingBag, Shield, Laptop, Wallet, Heart,
  Cpu, Trash2, LogOut, Plus, Pencil, X, Check, FileText, Coins, ArrowRight
} from 'lucide-react';
import type { Product } from '@/types';

type Address = {
  _id: string;
  label: string;
  fullName: string;
  streetAddress: string;
  city: string;
  state: string;
  zipCode: string;
  phoneNumber?: string;
  isDefault: boolean;
};

type TabKey = 'overview' | 'profile' | 'address' | 'wallet' | 'wishlist' | 'builds';

export default function Profile() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  const [tab, setTab] = useState<TabKey>('overview');
  const [addresses, setAddresses] = useState<Address[]>([]);
  const [wishlist, setWishlist] = useState<Product[]>([]);
  const [orders, setOrders] = useState<Record<string, unknown>[]>([]);
  const [loading, setLoading] = useState(true);

  const [showForm, setShowForm] = useState(false);
  const [editing, setEditing] = useState<Address | null>(null);
  const [form, setForm] = useState({
    label: '',
    fullName: '',
    streetAddress: '',
    city: '',
    state: '',
    zipCode: '',
    phoneNumber: '',
    isDefault: false,
  });
  const [msg, setMsg] = useState<string | null>(null);

  useEffect(() => {
    if (!user) {
      navigate('/auth');
      return;
    }
    loadAll();
  }, [user]);

  const loadAll = async () => {
    setLoading(true);
    try {
      const [addrRes, wishRes, ordRes] = await Promise.allSettled([
        userApi.getAddresses(),
        userApi.getWishlist(),
        api.get('/orders').then((r) => r.data),
      ]);
      if (addrRes.status === 'fulfilled') setAddresses(addrRes.value.addresses || []);
      if (wishRes.status === 'fulfilled') setWishlist(wishRes.value.wishlist || []);
      if (ordRes.status === 'fulfilled') setOrders(ordRes.value.orders || ordRes.value || []);
    } finally {
      setLoading(false);
    }
  };

  const openNew = () => {
    setEditing(null);
    setForm({
      label: '',
      fullName: '',
      streetAddress: '',
      city: '',
      state: '',
      zipCode: '',
      phoneNumber: '',
      isDefault: false,
    });
    setShowForm(true);
  };

  const openEdit = (a: Address) => {
    setEditing(a);
    setForm({
      label: a.label || '',
      fullName: a.fullName,
      streetAddress: a.streetAddress,
      city: a.city,
      state: a.state,
      zipCode: a.zipCode,
      phoneNumber: a.phoneNumber || '',
      isDefault: a.isDefault,
    });
    setShowForm(true);
  };

  const closeForm = () => {
    setShowForm(false);
    setEditing(null);
    setMsg(null);
  };

  const removeAddress = async (id: string) => {
    if (!confirm('Delete this address?')) return;
    try {
      await userApi.deleteAddress(id);
      await loadAll();
    } catch {
      setMsg('Delete failed');
    }
  };

  const saveAddress = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      if (editing) await userApi.updateAddress(editing._id, form);
      else await userApi.addAddress(form);
      closeForm();
      await loadAll();
    } catch (err: unknown) {
      setMsg(
        (err as { response?: { data?: { message?: string } } })?.response?.data?.message || 'Save failed'
      );
    }
  };

  const savedRigCount = (() => {
    try {
      const raw = localStorage.getItem('primex_saved_rig_v1');
      if (!raw) return 0;
      return Object.keys(JSON.parse(raw)).length;
    } catch {
      return 0;
    }
  })();

  const completionPct = addresses.length > 0 ? 100 : 50;
  const activeOrdersCount = Array.isArray(orders)
    ? orders.filter((o) => !['delivered', 'cancelled'].includes(String(o.status || '').toLowerCase())).length
    : 0;

  const breadcrumbMap: Record<TabKey, string> = {
    overview: 'Overview',
    profile: 'My Profile',
    address: 'My Address',
    wallet: 'My Wallet',
    wishlist: 'My Wish list',
    builds: 'My Builds',
  };

  if (loading) {
    return (
      <div className="flex min-h-[60vh] items-center justify-center bg-[#060907] text-xs text-[#94a3b8]">
        Loading dashboard...
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#060907] text-white pb-16">
      {/* Breadcrumb Bar */}
      <div className="bg-[#0f121a] border-b border-white/[0.06]">
        <div className="container mx-auto flex items-center gap-2 px-4 py-3 text-xs text-[#94a3b8]">
          <Link to="/" className="hover:text-white transition">Home</Link>
          <span>/</span>
          <span className="text-[#f8fafc] font-semibold">{breadcrumbMap[tab]}</span>
        </div>
      </div>

      <div className="container mx-auto px-4 pt-6">
        <div className="grid gap-6 lg:grid-cols-[290px_1fr] items-start">
          {/* Left Sidebar (matching famberzbuilt.in/dashboard) */}
          <aside className="space-y-4">
            {/* User Header Card */}
            <div className="rounded-2xl border border-white/[0.08] bg-[#141416] p-4 flex items-center gap-3.5">
              <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-[#fe0000] text-base font-extrabold text-white">
                {user?.name?.charAt(0).toUpperCase() || 'U'}
              </div>
              <div className="min-w-0">
                <div className="text-sm font-bold text-white truncate">{user?.name}</div>
                <div className="text-[11px] text-[#94a3b8] truncate">{user?.email}</div>
              </div>
            </div>

            {/* Account Settings Navigation Card */}
            <div className="rounded-2xl border border-white/[0.08] bg-[#141416] p-3.5 space-y-4">
              <div className="px-2 text-[10px] font-bold uppercase tracking-[0.15em] text-[#64748b]">
                ACCOUNT SETTINGS
              </div>

              {/* ACCOUNT */}
              <div className="space-y-1">
                <div className="px-2.5 pb-1 text-[10px] font-bold uppercase tracking-wider text-[#64748b]">
                  ACCOUNT
                </div>
                <SidebarButton
                  active={tab === 'overview'}
                  icon={LayoutGrid}
                  label="Overview"
                  onClick={() => setTab('overview')}
                />
                <SidebarButton
                  active={tab === 'profile'}
                  icon={User}
                  label="My Profile"
                  onClick={() => setTab('profile')}
                />
                <SidebarButton
                  active={tab === 'address'}
                  icon={MapPin}
                  label="My Address"
                  onClick={() => setTab('address')}
                />
              </div>

              {/* ORDERS */}
              <div className="space-y-1 border-t border-white/[0.06] pt-3">
                <div className="px-2.5 pb-1 text-[10px] font-bold uppercase tracking-wider text-[#64748b]">
                  ORDERS
                </div>
                <Link
                  to="/orders"
                  className="flex items-center gap-3 rounded-xl px-3 py-2 text-xs font-semibold text-[#cbd5e1] hover:bg-white/[0.05] hover:text-white transition"
                >
                  <ShoppingBag className="h-4 w-4 text-[#94a3b8]" /> My Orders
                </Link>
                <Link
                  to="/contact"
                  className="flex items-center gap-3 rounded-xl px-3 py-2 text-xs font-semibold text-[#cbd5e1] hover:bg-white/[0.05] hover:text-white transition"
                >
                  <Shield className="h-4 w-4 text-[#94a3b8]" /> My Warranty
                </Link>
                <Link
                  to="/sell/status"
                  className="flex items-center gap-3 rounded-xl px-3 py-2 text-xs font-semibold text-[#cbd5e1] hover:bg-white/[0.05] hover:text-white transition"
                >
                  <Laptop className="h-4 w-4 text-[#94a3b8]" /> My Sell Requests
                </Link>
              </div>

              {/* WALLET */}
              <div className="space-y-1 border-t border-white/[0.06] pt-3">
                <div className="px-2.5 pb-1 text-[10px] font-bold uppercase tracking-wider text-[#64748b]">
                  CREDITS &amp; WALLET
                </div>
                <SidebarButton
                  active={tab === 'wallet'}
                  icon={Wallet}
                  label="My Wallet"
                  onClick={() => setTab('wallet')}
                />
              </div>

              {/* SAVED */}
              <div className="space-y-1 border-t border-white/[0.06] pt-3">
                <div className="px-2.5 pb-1 text-[10px] font-bold uppercase tracking-wider text-[#64748b]">
                  SAVED
                </div>
                <SidebarButton
                  active={tab === 'wishlist'}
                  icon={Heart}
                  label="My Wish list"
                  onClick={() => setTab('wishlist')}
                />
                <SidebarButton
                  active={tab === 'builds'}
                  icon={Cpu}
                  label="My Builds"
                  onClick={() => setTab('builds')}
                />
              </div>

              {/* Footer Actions */}
              <div className="space-y-1 border-t border-white/[0.06] pt-3">
                <Link
                  to="/contact"
                  className="flex items-center gap-3 rounded-xl px-3 py-2 text-xs font-semibold text-[#ef4444] hover:bg-[#ef4444]/10 transition"
                >
                  <Trash2 className="h-4 w-4" /> Delete Account
                </Link>
                <button
                  onClick={() => {
                    logout();
                    navigate('/');
                  }}
                  className="flex w-full items-center gap-3 rounded-xl px-3 py-2 text-xs font-semibold text-[#94a3b8] hover:bg-white/[0.05] hover:text-white transition"
                >
                  <LogOut className="h-4 w-4" /> Logout
                </button>
              </div>
            </div>
          </aside>

          {/* Right Content Area */}
          <main className="space-y-5">
            {tab === 'overview' && (
              <>
                {/* Welcome & KPI Card */}
                <div className="rounded-2xl border border-white/[0.08] bg-[#141416] p-6 space-y-5">
                  <h1 className="text-xl sm:text-2xl font-extrabold text-white">
                    Welcome back, {user?.name}
                  </h1>

                  <div className="grid grid-cols-2 md:grid-cols-4 gap-3.5">
                    {[
                      { label: 'Wallet Credits', value: '0', icon: Coins, bg: '#fe0000' },
                      { label: 'Active orders', value: String(activeOrdersCount), icon: ShoppingBag, bg: '#2563eb' },
                      { label: 'Wishlist items', value: String(wishlist.length), icon: Heart, bg: '#22c55e' },
                      { label: 'Saved builds', value: String(savedRigCount > 0 ? 1 : 0), icon: Cpu, bg: '#f97316' },
                    ].map((k) => (
                      <div
                        key={k.label}
                        className="rounded-xl border border-white/[0.08] bg-[#1b1b1e] p-4"
                      >
                        <div className="flex items-center gap-2.5 text-xs text-[#cbd5e1]">
                          <span
                            className="flex h-6 w-6 items-center justify-center rounded-md text-white"
                            style={{ backgroundColor: k.bg }}
                          >
                            <k.icon className="h-3.5 w-3.5" />
                          </span>
                          <span className="truncate">{k.label}</span>
                        </div>
                        <div className="mt-2.5 text-2xl font-black text-white">{k.value}</div>
                      </div>
                    ))}
                  </div>

                  {/* Complete Your Profile Progress */}
                  <div className="pt-1 space-y-2">
                    <div className="flex items-center justify-between text-xs">
                      <span className="inline-flex items-center gap-2 font-semibold text-white">
                        <User className="h-3.5 w-3.5 text-[#94a3b8]" /> Complete your profile
                      </span>
                      <span className="font-bold text-white">{completionPct}%</span>
                    </div>
                    <div className="h-1.5 w-full rounded-full bg-[#242428] overflow-hidden">
                      <div
                        className="h-full rounded-full transition-all duration-300"
                        style={{
                          width: `${completionPct}%`,
                          background: 'linear-gradient(90deg, #22c55e 0%, #eab308 100%)',
                        }}
                      />
                    </div>
                    {completionPct < 100 && (
                      <p className="text-[11px] text-[#94a3b8]">
                        Add your{' '}
                        <button
                          type="button"
                          onClick={() => setTab('address')}
                          className="text-[#fe0000] font-semibold hover:underline"
                        >
                          delivery address
                        </button>{' '}
                        to finish setup.
                      </p>
                    )}
                  </div>
                </div>

                {/* Quick Actions */}
                <div className="rounded-2xl border border-white/[0.08] bg-[#141416] p-6">
                  <h2 className="text-base font-bold text-white mb-4">Quick actions</h2>
                  <div className="flex flex-wrap gap-2.5">
                    <Link
                      to="/build-your-pc"
                      className="rounded-full border border-white/15 bg-[#1b1b1e] px-4 py-2 text-xs font-semibold text-white hover:border-[#fe0000] transition"
                    >
                      + Build Your PC
                    </Link>
                    <Link
                      to="/orders"
                      className="rounded-full border border-white/15 bg-[#1b1b1e] px-4 py-2 text-xs font-semibold text-white hover:border-[#fe0000] transition"
                    >
                      Track my orders
                    </Link>
                    <button
                      type="button"
                      onClick={() => setTab('wishlist')}
                      className="rounded-full border border-white/15 bg-[#1b1b1e] px-4 py-2 text-xs font-semibold text-white hover:border-[#fe0000] transition"
                    >
                      View wishlist
                    </button>
                    <Link
                      to="/"
                      className="rounded-full border border-white/15 bg-[#1b1b1e] px-4 py-2 text-xs font-semibold text-white hover:border-[#fe0000] transition"
                    >
                      Browse deals
                    </Link>
                  </div>
                </div>

                {/* Recent Orders */}
                <div className="rounded-2xl border border-white/[0.08] bg-[#141416] p-6">
                  <h2 className="text-base font-bold text-white mb-4">Recent orders</h2>
                  {orders.length === 0 ? (
                    <div className="py-10 text-center space-y-2">
                      <FileText className="h-8 w-8 text-[#64748b] mx-auto" />
                      <p className="text-xs text-[#94a3b8]">No active orders yet.</p>
                      <Link to="/" className="inline-block text-xs font-bold text-[#fe0000] hover:underline">
                        Start shopping
                      </Link>
                    </div>
                  ) : (
                    <div className="space-y-2">
                      {orders.slice(0, 4).map((o) => (
                        <div
                          key={String(o._id)}
                          className="flex items-center justify-between rounded-xl border border-white/[0.06] bg-[#1b1b1e] px-4 py-3 text-xs"
                        >
                          <div>
                            <div className="font-bold text-white">Order #{String(o.orderNumber || String(o._id).slice(-6).toUpperCase())}</div>
                            <div className="text-[11px] text-[#94a3b8] capitalize">{String(o.status || 'pending')}</div>
                          </div>
                          <div className="font-bold text-[#22c55e]">{formatINR(Number(o.totalPrice) || 0)}</div>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              </>
            )}

            {tab === 'profile' && (
              <div className="rounded-2xl border border-white/[0.08] bg-[#141416] p-6 space-y-4">
                <h2 className="text-lg font-extrabold text-white">My Profile</h2>
                <div className="grid sm:grid-cols-2 gap-4 text-sm">
                  <div className="rounded-xl border border-white/[0.06] bg-[#1b1b1e] p-4">
                    <div className="text-[11px] uppercase tracking-wider text-[#64748b]">Full Name</div>
                    <div className="mt-1 font-bold text-white">{user?.name}</div>
                  </div>
                  <div className="rounded-xl border border-white/[0.06] bg-[#1b1b1e] p-4">
                    <div className="text-[11px] uppercase tracking-wider text-[#64748b]">Email Address</div>
                    <div className="mt-1 font-bold text-white">{user?.email}</div>
                  </div>
                  <div className="rounded-xl border border-white/[0.06] bg-[#1b1b1e] p-4">
                    <div className="text-[11px] uppercase tracking-wider text-[#64748b]">Account Role</div>
                    <div className="mt-1 font-bold uppercase text-[#ff6b78]">{user?.role}</div>
                  </div>
                </div>
              </div>
            )}

            {tab === 'address' && (
              <div className="rounded-2xl border border-white/[0.08] bg-[#141416] p-6">
                <div className="flex items-center justify-between mb-4">
                  <h2 className="text-lg font-extrabold text-white">Saved Addresses</h2>
                  <button
                    onClick={openNew}
                    className="inline-flex items-center gap-1.5 rounded-full bg-[#fe0000] px-4 py-2 text-xs font-bold uppercase tracking-wider text-white hover:bg-[#d40000] transition"
                  >
                    <Plus className="h-3.5 w-3.5" /> Add Address
                  </button>
                </div>

                {msg && (
                  <div className="rounded-lg border border-[#fe0000]/40 bg-[#fe0000]/10 px-3 py-2 text-xs font-semibold text-[#ff6b78] mb-4">
                    {msg}
                  </div>
                )}

                {addresses.length === 0 ? (
                  <div className="rounded-xl border border-dashed border-white/15 p-10 text-center text-sm text-[#94a3b8]">
                    No saved addresses. Add one for faster checkout.
                  </div>
                ) : (
                  <div className="grid gap-3">
                    {addresses.map((a) => (
                      <div
                        key={a._id}
                        className={`rounded-xl border p-4 transition ${
                          a.isDefault ? 'border-[#fe0000]/60 bg-[#fe0000]/5' : 'border-white/[0.08] bg-[#1b1b1e]'
                        }`}
                      >
                        <div className="flex items-start justify-between">
                          <div>
                            <div className="flex items-center gap-2">
                              {a.label && (
                                <span className="text-xs font-bold uppercase tracking-wider text-[#ff6b78]">
                                  {a.label}
                                </span>
                              )}
                              {a.isDefault && (
                                <span className="inline-flex items-center gap-1 rounded bg-[#00e676]/15 px-1.5 py-0.5 text-[10px] font-bold text-[#4ade80]">
                                  <Check className="h-3 w-3" /> Default
                                </span>
                              )}
                            </div>
                            <p className="mt-1 font-bold text-white">{a.fullName}</p>
                            <p className="text-xs text-[#94a3b8]">
                              {a.streetAddress}, {a.city}, {a.state} - {a.zipCode}
                            </p>
                            {a.phoneNumber && <p className="text-xs text-[#94a3b8] mt-0.5">{a.phoneNumber}</p>}
                          </div>
                          <div className="flex gap-1">
                            <button
                              onClick={() => openEdit(a)}
                              className="rounded-md p-1.5 text-[#94a3b8] hover:bg-white/10 hover:text-white"
                            >
                              <Pencil className="h-4 w-4" />
                            </button>
                            <button
                              onClick={() => removeAddress(a._id)}
                              className="rounded-md p-1.5 text-[#94a3b8] hover:bg-[#ef4444]/15 hover:text-[#f87171]"
                            >
                              <Trash2 className="h-4 w-4" />
                            </button>
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            )}

            {tab === 'wallet' && (
              <div className="rounded-2xl border border-white/[0.08] bg-[#141416] p-6">
                <h2 className="text-lg font-extrabold text-white">My Wallet</h2>
                <p className="mt-2 text-xs text-[#94a3b8]">Current balance: <strong className="text-white">₹0.00</strong></p>
              </div>
            )}

            {tab === 'wishlist' && (
              <div className="rounded-2xl border border-white/[0.08] bg-[#141416] p-6">
                <h2 className="text-lg font-extrabold text-white mb-4">My Wish list</h2>
                {wishlist.length === 0 ? (
                  <div className="py-10 text-center text-xs text-[#94a3b8]">Your wishlist is empty.</div>
                ) : (
                  <div className="grid sm:grid-cols-2 gap-3">
                    {wishlist.map((p) => (
                      <Link
                        key={p._id}
                        to={`/product/${p._id}`}
                        className="flex items-center justify-between rounded-xl border border-white/[0.08] bg-[#1b1b1e] p-3 hover:border-[#fe0000]/50 transition"
                      >
                        <div className="min-w-0 pr-3">
                          <div className="text-xs font-bold text-white truncate">{p.name}</div>
                          <div className="text-xs font-extrabold text-[#22c55e] mt-1">
                            {formatINR(p.salePrice || p.price)}
                          </div>
                        </div>
                        <ArrowRight className="h-4 w-4 text-[#94a3b8] shrink-0" />
                      </Link>
                    ))}
                  </div>
                )}
              </div>
            )}

            {tab === 'builds' && (
              <div className="rounded-2xl border border-white/[0.08] bg-[#141416] p-6 space-y-4">
                <h2 className="text-lg font-extrabold text-white">My Saved PC Builds</h2>
                {savedRigCount > 0 ? (
                  <div className="flex items-center justify-between rounded-xl border border-white/[0.08] bg-[#1b1b1e] p-4">
                    <div>
                      <div className="text-sm font-bold text-white">Saved Custom Rig ({savedRigCount} components)</div>
                      <div className="text-xs text-[#94a3b8]">Ready to resume in Rig Configurator 2.0</div>
                    </div>
                    <Link
                      to="/build-your-pc"
                      className="rounded-xl bg-[#fe0000] px-4 py-2 text-xs font-bold text-white hover:bg-[#d40000] transition"
                    >
                      Open in Builder
                    </Link>
                  </div>
                ) : (
                  <div className="py-8 text-center text-xs text-[#94a3b8]">
                    No saved builds yet.{' '}
                    <Link to="/build-your-pc" className="text-[#fe0000] font-bold hover:underline">
                      Build Your PC →
                    </Link>
                  </div>
                )}
              </div>
            )}
          </main>
        </div>
      </div>

      {/* Add / Edit Address Modal */}
      {showForm && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 backdrop-blur-sm"
          onClick={closeForm}
        >
          <form
            onSubmit={saveAddress}
            className="w-full max-w-md rounded-2xl border border-white/10 bg-[#141416] p-6 shadow-2xl mx-4 max-h-[90vh] overflow-y-auto"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between mb-4">
              <h2 className="text-lg font-extrabold text-white">{editing ? 'Edit Address' : 'New Address'}</h2>
              <button type="button" onClick={closeForm} className="rounded-full p-1.5 text-[#94a3b8] hover:bg-white/10">
                <X className="h-5 w-5" />
              </button>
            </div>
            <div className="space-y-3">
              <AddressField label="Label (Home/Office)" value={form.label} onChange={(v) => setForm({ ...form, label: v })} />
              <AddressField label="Full Name" value={form.fullName} onChange={(v) => setForm({ ...form, fullName: v })} required />
              <AddressField label="Street Address" value={form.streetAddress} onChange={(v) => setForm({ ...form, streetAddress: v })} required />
              <div className="grid grid-cols-2 gap-3">
                <AddressField label="City" value={form.city} onChange={(v) => setForm({ ...form, city: v })} required />
                <AddressField label="State" value={form.state} onChange={(v) => setForm({ ...form, state: v })} required />
              </div>
              <div className="grid grid-cols-2 gap-3">
                <AddressField label="Zip Code" value={form.zipCode} onChange={(v) => setForm({ ...form, zipCode: v })} required />
                <AddressField label="Phone" value={form.phoneNumber} onChange={(v) => setForm({ ...form, phoneNumber: v })} />
              </div>
              <label className="flex items-center gap-2 text-xs text-[#cbd5e1] cursor-pointer">
                <input
                  type="checkbox"
                  checked={form.isDefault}
                  onChange={(e) => setForm({ ...form, isDefault: e.target.checked })}
                  className="rounded accent-[#fe0000]"
                />
                Set as default address
              </label>
            </div>
            <button
              type="submit"
              className="mt-5 w-full rounded-xl bg-[#fe0000] py-3 text-xs font-bold uppercase tracking-wider text-white hover:bg-[#d40000] transition"
            >
              {editing ? 'Update Address' : 'Save Address'}
            </button>
          </form>
        </div>
      )}
    </div>
  );
}

function SidebarButton({
  active,
  icon: Icon,
  label,
  onClick,
}: {
  active: boolean;
  icon: React.ComponentType<{ className?: string }>;
  label: string;
  onClick: () => void;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      className={`flex w-full items-center gap-3 rounded-xl px-3 py-2 text-xs font-semibold transition ${
        active
          ? 'bg-[#fe0000] text-white shadow-[0_4px_14px_rgba(254,0,0,0.3)]'
          : 'text-[#cbd5e1] hover:bg-white/[0.05] hover:text-white'
      }`}
    >
      <Icon className={`h-4 w-4 ${active ? 'text-white' : 'text-[#94a3b8]'}`} />
      <span>{label}</span>
    </button>
  );
}

function AddressField({
  label,
  value,
  onChange,
  required,
}: {
  label: string;
  value: string;
  onChange: (v: string) => void;
  required?: boolean;
}) {
  return (
    <div>
      <label className="text-[11px] font-bold uppercase tracking-wider text-[#94a3b8]">{label}</label>
      <input
        type="text"
        required={required}
        value={value}
        onChange={(e) => onChange(e.target.value)}
        className="mt-1 h-10 w-full rounded-lg border border-white/10 bg-[#1b1b1e] px-3 text-sm text-white outline-none focus:border-[#fe0000]"
      />
    </div>
  );
}
