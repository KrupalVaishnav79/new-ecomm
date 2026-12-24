import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { adminApi } from '@/lib/api';
import { formatINR } from '@/lib/cart';
import { formatOrderNo } from '@/lib/utils';
import { IndianRupee, Package, ShoppingBag, Users, ArrowRight } from 'lucide-react';

export default function AdminDashboard() {
  const [stats, setStats] = useState({
    totalRevenue: 0,
    totalOrders: 0,
    totalCustomers: 0,
    totalProducts: 0,
  });
  const [orders, setOrders] = useState<unknown[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    Promise.all([adminApi.getStats(), adminApi.getOrders()])
      .then(([s, o]) => {
        setStats(s);
        setOrders((o.orders || []).slice(0, 5));
      })
      .catch(console.error)
      .finally(() => setLoading(false));
  }, []);

  const cards = [
    { name: 'Total Revenue', value: formatINR(stats.totalRevenue), icon: IndianRupee, accent: '#00e676' },
    { name: 'Total Orders', value: stats.totalOrders, icon: ShoppingBag, accent: '#fe0000' },
    { name: 'Total Customers', value: stats.totalCustomers, icon: Users, accent: '#38bdf8' },
    { name: 'Total Products', value: stats.totalProducts, icon: Package, accent: '#fbbf24' },
  ];

  return (
    <div className="space-y-6">
      {/* KPI Cards */}
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {cards.map((c) => (
          <div
            key={c.name}
            className="rounded-2xl border border-white/[0.08] bg-[#141722] p-5 shadow-lg transition hover:border-white/20"
          >
            <div className="flex items-center justify-between">
              <span className="text-[11px] font-bold uppercase tracking-wider text-[#94a3b8]">
                {c.name}
              </span>
              <div
                className="flex h-9 w-9 items-center justify-center rounded-xl"
                style={{ backgroundColor: `${c.accent}18`, color: c.accent }}
              >
                <c.icon className="h-4 w-4" />
              </div>
            </div>
            <div className="mt-3 text-2xl font-black text-white">
              {loading ? '...' : c.value}
            </div>
          </div>
        ))}
      </div>

      {/* Recent Orders Table */}
      <div className="rounded-2xl border border-white/[0.08] bg-[#141722] overflow-hidden shadow-lg">
        <div className="flex items-center justify-between border-b border-white/[0.08] bg-[#181d2c] px-5 py-4">
          <h2 className="text-base font-bold text-white">Recent Orders</h2>
          <Link
            to="/admin/orders"
            className="inline-flex items-center gap-1 text-xs font-bold text-[#ff6b78] hover:underline"
          >
            View all <ArrowRight className="h-3.5 w-3.5" />
          </Link>
        </div>

        {loading ? (
          <div className="flex justify-center py-12 text-xs text-[#94a3b8]">Loading orders...</div>
        ) : orders.length === 0 ? (
          <div className="py-12 text-center text-sm text-[#94a3b8]">No orders yet</div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full min-w-[560px] text-sm">
              <thead>
                <tr className="border-b border-white/[0.06] text-left text-[11px] font-bold uppercase tracking-wider text-[#64748b]">
                  <th className="px-5 py-3">Order ID</th>
                  <th className="px-5 py-3">Customer</th>
                  <th className="px-5 py-3">Items</th>
                  <th className="px-5 py-3">Total</th>
                  <th className="px-5 py-3">Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-white/[0.06]">
                {(orders as Record<string, unknown>[]).map((o) => (
                  <tr key={String(o._id)} className="hover:bg-white/[0.02] transition">
                    <td className="px-5 py-3.5 font-mono text-xs text-[#cbd5e1]">
                      #{formatOrderNo(o.orderNumber) || String(o._id).slice(-8).toUpperCase()}
                    </td>
                    <td className="px-5 py-3.5 font-semibold text-white">
                      {String((o.shippingAddress as Record<string, string>)?.fullName || 'N/A')}
                    </td>
                    <td className="px-5 py-3.5 text-xs text-[#94a3b8]">
                      {String((o.orderItems as unknown[])?.length || 0)} item(s)
                    </td>
                    <td className="px-5 py-3.5 font-bold text-[#00e676]">
                      {formatINR(Number(o.totalPrice) || 0)}
                    </td>
                    <td className="px-5 py-3.5">
                      <span
                        className={`inline-flex rounded-full px-2.5 py-0.5 text-[11px] font-bold capitalize ${
                          o.status === 'delivered'
                            ? 'bg-[#00e676]/15 text-[#4ade80]'
                            : o.status === 'shipped'
                            ? 'bg-[#38bdf8]/15 text-[#38bdf8]'
                            : o.status === 'cancelled'
                            ? 'bg-[#ef4444]/15 text-[#f87171]'
                            : o.status === 'returned'
                            ? 'bg-[#f97316]/15 text-[#fb923c]'
                            : 'bg-[#fbbf24]/15 text-[#fbbf24]'
                        }`}
                      >
                        {String(o.status)}
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}
