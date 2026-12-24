import { Link, Outlet, useLocation, useNavigate } from 'react-router-dom';
import { useAuth } from '@/lib/auth';
import { useBrand } from '@/lib/brand';
import {
  LayoutDashboard, Package, ClipboardList, Users, LogOut, Settings, Percent, Tag,
  Menu, X, FileText, Coins, PackagePlus, FileSpreadsheet, ScrollText, HelpCircle, Boxes,
  BarChart3, ChevronDown, ImageUp, Monitor, ExternalLink
} from 'lucide-react';
import { useEffect, useState } from 'react';

type NavItem = { path: string; label: string; icon: typeof Package; end?: boolean };
type NavGroup = { label: string; icon: typeof Package; items: NavItem[] };

const GROUPS: NavGroup[] = [
  {
    label: 'Catalog',
    icon: Package,
    items: [
      { path: '/admin/products', label: 'Products', icon: Tag },
      { path: '/admin/stock', label: 'Quick Stock', icon: Boxes },
      { path: '/admin/categories', label: 'Categories', icon: Tag },
    ],
  },
  {
    label: 'Orders',
    icon: ClipboardList,
    items: [
      { path: '/admin/orders', label: 'Orders', icon: ClipboardList },
      { path: '/admin/invoices', label: 'Invoices', icon: FileSpreadsheet },
      { path: '/admin/missed-orders', label: 'Missed Orders', icon: PackagePlus },
    ],
  },
  {
    label: 'Customers',
    icon: Users,
    items: [{ path: '/admin/customers', label: 'Customers', icon: Users }],
  },
  {
    label: 'Sell',
    icon: Coins,
    items: [
      { path: '/admin/sell', label: 'Sell Leads', icon: Coins },
      { path: '/admin/sell/products', label: 'Sell Products', icon: Package },
    ],
  },
  {
    label: 'Reports',
    icon: BarChart3,
    items: [{ path: '/admin/reports', label: 'Reports', icon: BarChart3 }],
  },
  {
    label: 'Finance',
    icon: Percent,
    items: [{ path: '/admin/gst', label: 'GST', icon: Percent }],
  },
  {
    label: 'Content',
    icon: FileText,
    items: [{ path: '/admin/pages', label: 'Pages', icon: FileText }],
  },
  {
    label: 'System',
    icon: Settings,
    items: [
      { path: '/admin/settings', label: 'Settings', icon: Settings },
      { path: '/admin/bots', label: 'Bots', icon: Coins },
      { path: '/admin/logs', label: 'Logs', icon: ScrollText },
      { path: '/admin/uploads', label: 'Uploads Check', icon: ImageUp },
      { path: '/admin/help', label: 'Help', icon: HelpCircle },
    ],
  },
];

const DASHBOARD: NavItem = { path: '/admin', label: 'Dashboard', icon: LayoutDashboard, end: true };

const ROLE_GROUPS: Record<string, string[]> = {
  admin: GROUPS.map((g) => g.label),
  ca: ['Orders', 'Reports', 'Finance'],
  shipping: ['Orders'],
};
const ROLE_ITEMS: Record<string, Record<string, string[]>> = {
  ca: { Orders: ['/admin/orders', '/admin/invoices'], System: ['/admin/help'] },
  shipping: { Orders: ['/admin/orders', '/admin/missed-orders'], System: ['/admin/help'] },
};

const roleLabel: Record<string, string> = {
  admin: 'Admin',
  ca: 'Chartered Accountant',
  shipping: 'Shipping',
};

export default function AdminLayout() {
  const { user, logout, isAdmin, isCA, isShipping } = useAuth();
  const { brandName, resolvedLogo, brandInitial } = useBrand();
  const location = useLocation();
  const navigate = useNavigate();
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [openGroups, setOpenGroups] = useState<string[]>([]);

  const role = isAdmin ? 'admin' : isCA ? 'ca' : isShipping ? 'shipping' : '';
  const allowedGroups = GROUPS
    .filter((g) => ROLE_GROUPS[role]?.includes(g.label))
    .map((g) => ({
      ...g,
      items: g.items.filter(
        (i) => !ROLE_ITEMS[role]?.[g.label] || ROLE_ITEMS[role][g.label].includes(i.path)
      ),
    }))
    .filter((g) => g.items.length > 0);

  const isActive = (item: NavItem) =>
    item.end ? location.pathname === item.path : location.pathname.startsWith(item.path);

  useEffect(() => {
    for (const g of allowedGroups) {
      if (g.items.some((i) => isActive(i))) {
        setOpenGroups((prev) => (prev.includes(g.label) ? prev : [...prev, g.label]));
      }
    }
  }, [location.pathname]);

  const toggleGroup = (label: string) =>
    setOpenGroups((prev) => (prev.includes(label) ? prev.filter((l) => l !== label) : [...prev, label]));

  const handleLogout = () => {
    logout();
    navigate('/');
  };

  const activeLabel = isActive(DASHBOARD)
    ? DASHBOARD.label
    : allowedGroups.flatMap((g) => g.items).find((i) => isActive(i))?.label || 'Dashboard';

  return (
    <div className="flex min-h-screen bg-[#0b0d13] text-[#f8fafc] relative">
      {sidebarOpen && (
        <div className="fixed inset-0 z-40 bg-black/70 lg:hidden" onClick={() => setSidebarOpen(false)} />
      )}

      {/* Sidebar */}
      <aside
        className={`fixed inset-y-0 left-0 z-50 flex w-64 shrink-0 flex-col border-r border-white/[0.08] bg-[#080a0f] transition-transform lg:static lg:translate-x-0 ${
          sidebarOpen ? 'translate-x-0' : '-translate-x-full'
        }`}
      >
        <div className="flex items-center gap-3 border-b border-white/[0.08] px-5 py-4">
          {resolvedLogo && resolvedLogo !== '/primex-logo.jpeg' ? (
            <img src={resolvedLogo} alt={brandName} className="h-10 w-10 rounded-xl object-cover ring-2 ring-[#fe0000]/40" />
          ) : (
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-gradient-to-br from-[#fe0000] to-[#990000] text-lg font-black italic text-white shadow-[0_4px_14px_rgba(254,0,0,0.35)]">
              {brandInitial}
            </div>
          )}
          <div>
            <div className="text-sm font-extrabold tracking-tight text-white">{brandName}</div>
            <div className="text-[10px] font-bold uppercase tracking-widest text-[#ff6b78]">
              {roleLabel[user?.role || ''] || 'Staff'} Studio
            </div>
          </div>
        </div>

        <nav className="flex-1 overflow-y-auto px-3 py-4 space-y-1">
          <Link
            to={DASHBOARD.path}
            onClick={() => setSidebarOpen(false)}
            className={`flex items-center gap-3 rounded-xl px-3.5 py-2.5 text-sm font-semibold transition ${
              isActive(DASHBOARD)
                ? 'bg-[#fe0000] text-white shadow-[0_4px_16px_rgba(254,0,0,0.35)]'
                : 'text-[#94a3b8] hover:bg-white/[0.05] hover:text-white'
            }`}
          >
            <DASHBOARD.icon className="h-4 w-4" />
            {DASHBOARD.label}
          </Link>

          {allowedGroups.map((g) => {
            const open = openGroups.includes(g.label);
            const groupActive = g.items.some((i) => isActive(i));
            return (
              <div key={g.label} className="pt-1">
                <button
                  type="button"
                  onClick={() => toggleGroup(g.label)}
                  className={`flex w-full items-center gap-3 rounded-xl px-3.5 py-2 text-[11px] font-bold uppercase tracking-wider transition ${
                    groupActive ? 'text-[#ff6b78]' : 'text-[#64748b] hover:text-[#cbd5e1]'
                  }`}
                >
                  <g.icon className="h-4 w-4" />
                  <span className="flex-1 text-left">{g.label}</span>
                  <ChevronDown className={`h-3.5 w-3.5 transition-transform ${open ? 'rotate-180' : ''}`} />
                </button>
                {open && (
                  <div className="mt-1 space-y-0.5 pl-2">
                    {g.items.map((item) => (
                      <Link
                        key={item.path}
                        to={item.path}
                        onClick={() => setSidebarOpen(false)}
                        className={`flex items-center gap-3 rounded-xl px-3.5 py-2 text-xs font-semibold transition ${
                          isActive(item)
                            ? 'bg-[#fe0000]/15 text-[#ff6b78] border border-[#fe0000]/30'
                            : 'text-[#94a3b8] hover:bg-white/[0.04] hover:text-white'
                        }`}
                      >
                        <item.icon className="h-4 w-4" />
                        {item.label}
                      </Link>
                    ))}
                  </div>
                )}
              </div>
            );
          })}
        </nav>

        <div className="border-t border-white/[0.08] px-4 py-4">
          <button
            onClick={handleLogout}
            className="flex w-full items-center gap-2 rounded-xl px-3 py-2 text-xs font-semibold text-[#f87171] hover:bg-[#ef4444]/10 transition"
          >
            <LogOut className="h-4 w-4" /> Sign Out
          </button>
          <div className="mt-3 flex items-center gap-3 rounded-xl bg-[#141722] border border-white/[0.06] p-2.5">
            <div className="flex h-8 w-8 items-center justify-center rounded-full bg-[#fe0000]/20 text-xs font-bold text-[#ff6b78]">
              {user?.name?.charAt(0).toUpperCase()}
            </div>
            <div className="min-w-0 flex-1">
              <p className="truncate text-xs font-bold text-white">{user?.name}</p>
              <p className="truncate text-[10px] text-[#94a3b8]">{user?.email}</p>
            </div>
          </div>
        </div>
      </aside>

      {/* Main Content */}
      <main className="flex-1 overflow-auto">
        <header className="sticky top-0 z-30 border-b border-white/[0.08] bg-[#0b0d13]/95 backdrop-blur-md px-4 sm:px-6 py-3.5">
          <div className="flex items-center justify-between gap-3">
            <div className="flex items-center gap-3">
              <button
                onClick={() => setSidebarOpen(!sidebarOpen)}
                className="lg:hidden rounded-lg p-1.5 text-[#94a3b8] hover:text-white hover:bg-white/10"
              >
                {sidebarOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
              </button>
              <div>
                <div className="text-[10px] font-bold uppercase tracking-[0.2em] text-[#ff6b78]">
                  PrimeX Control Center
                </div>
                <h1 className="text-lg sm:text-xl font-extrabold text-white">{activeLabel}</h1>
              </div>
            </div>

            <div className="flex items-center gap-2.5">
              <Link
                to="/build-your-pc"
                className="hidden sm:inline-flex items-center gap-1.5 rounded-full border border-white/10 bg-[#141722] px-3.5 py-1.5 text-xs font-semibold text-[#cbd5e1] hover:border-[#fe0000]/50 hover:text-white transition"
              >
                <Monitor className="h-3.5 w-3.5 text-[#ff6b78]" /> PC Builder
              </Link>
              <Link
                to="/"
                className="inline-flex items-center gap-1.5 rounded-full bg-[#fe0000] px-4 py-1.5 text-xs font-bold text-white hover:bg-[#e00000] transition"
              >
                View Store <ExternalLink className="h-3 w-3" />
              </Link>
            </div>
          </div>
        </header>

        <div className="p-4 sm:p-6">
          <Outlet />
        </div>
      </main>
    </div>
  );
}
