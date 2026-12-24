import { useEffect, useMemo, useState } from 'react';
import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import {
  Cpu, CircuitBoard, MonitorSmartphone, MemoryStick, Power, Fan, HardDrive, Keyboard,
  Zap, ShieldCheck, Truck, Wrench, ChevronDown, ChevronUp, Plus, Minus, Search,
  Monitor, ShoppingCart, Save, Link2, FileDown, Share2, Sparkles, ArrowUp, RotateCcw,
  CheckCircle2, Trash2, Check, AlertCircle, Package
} from 'lucide-react';
import { jsPDF } from 'jspdf';
import { fetchProducts } from '@/data/products';
import {
  BUILDER_CATEGORIES,
  FALLBACK_BUILDER_PRODUCTS,
  detectDdrType,
  detectSocket,
  type BuilderCategoryKey,
} from '@/data/builderCatalog';
import { useCart, formatINR } from '@/lib/cart';
import { getImageUrl } from '@/lib/utils';
import api from '@/lib/api';
import type { Product } from '@/types';

type SelectedPart = {
  product: Product;
  qty: number;
};

type RigState = Partial<Record<BuilderCategoryKey, SelectedPart>>;

type ChatMessage = {
  id: string;
  role: 'assistant' | 'user';
  text: string;
  recommendedRig?: { key: BuilderCategoryKey; product: Product }[];
};

const CAT_ICONS: Record<BuilderCategoryKey, React.ComponentType<{ className?: string }>> = {
  cpu: Cpu,
  motherboard: CircuitBoard,
  gpu: MonitorSmartphone,
  ram: MemoryStick,
  psu: Power,
  cooler: Fan,
  storage: HardDrive,
  peripherals: Keyboard,
};

const QUICK_PROMPTS = [
  'Budget ₹1,00,000',
  'Gaming under ₹80,000',
  'Editing PC ₹1.5 lakh',
  'Office under ₹45,000',
];

const INITIAL_CHAT: ChatMessage[] = [
  {
    id: 'welcome',
    role: 'assistant',
    text: 'Hi! I am your PC build expert. Tell me your budget and what you will use the PC for. I will recommend a compatible build from our live inventory.',
  },
];

function parseBudgetFromText(text: string): number {
  const lower = text.toLowerCase().replace(/,/g, '');
  const lakhMatch = lower.match(/(\d+(?:\.\d+)?)\s*(?:lakh|lac|l)\b/);
  if (lakhMatch) return Math.round(parseFloat(lakhMatch[1]) * 100000);
  const kMatch = lower.match(/(\d+(?:\.\d+)?)\s*k\b/);
  if (kMatch) return Math.round(parseFloat(kMatch[1]) * 1000);
  const numMatch = lower.match(/(\d{4,7})/);
  if (numMatch) return parseInt(numMatch[1], 10);
  if (lower.includes('office')) return 45000;
  if (lower.includes('editing')) return 150000;
  return 80000;
}

export default function BuildYourPc() {
  const { add } = useCart();
  const navigate = useNavigate();
  const [searchParams, setSearchParams] = useSearchParams();

  const [catalog, setCatalog] = useState<Product[]>([]);
  const [loading, setLoading] = useState(true);
  const [guideOpen, setGuideOpen] = useState(false);
  const [showOutOfStock, setShowOutOfStock] = useState(false);
  const [expandedCat, setExpandedCat] = useState<BuilderCategoryKey | null>('cpu');
  const [rig, setRig] = useState<RigState>({});
  const [qtyDraft, setQtyDraft] = useState<Record<string, number>>({});
  const [searchTerms, setSearchTerms] = useState<Record<string, string>>({});
  const [conditionFilters, setConditionFilters] = useState<Record<string, 'all' | 'new' | 'refurbished'>>({});
  const [toast, setToast] = useState<{ text: string; type: 'success' | 'info' | 'error' } | null>(null);

  // AI PC Expert Chat state
  const [messages, setMessages] = useState<ChatMessage[]>(INITIAL_CHAT);
  const [chatInput, setChatInput] = useState('');
  const [aiThinking, setAiThinking] = useState(false);

  const showToast = (text: string, type: 'success' | 'info' | 'error' = 'success') => {
    setToast({ text, type });
    window.clearTimeout((window as unknown as { __fbToastTimer?: number }).__fbToastTimer);
    (window as unknown as { __fbToastTimer?: number }).__fbToastTimer = window.setTimeout(() => {
      setToast(null);
    }, 2600);
  };

  useEffect(() => {
    let active = true;
    fetchProducts()
      .then((list) => {
        if (!active) return;
        setCatalog(list && list.length > 0 ? list : FALLBACK_BUILDER_PRODUCTS);
      })
      .catch(() => {
        if (active) setCatalog(FALLBACK_BUILDER_PRODUCTS);
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, []);

  // Restore build from ?build= query param or saved localStorage draft
  useEffect(() => {
    if (catalog.length === 0) return;
    const buildParam = searchParams.get('build');
    if (buildParam) {
      try {
        const pairs = buildParam.split(',');
        const restored: RigState = {};
        for (const pair of pairs) {
          const [catKey, idAndQty] = pair.split(':');
          if (!catKey || !idAndQty) continue;
          const [id, qStr] = idAndQty.split('x');
          const product = catalog.find((p) => p._id === id);
          if (product && BUILDER_CATEGORIES.some((c) => c.key === catKey)) {
            restored[catKey as BuilderCategoryKey] = {
              product,
              qty: Math.max(1, parseInt(qStr || '1', 10) || 1),
            };
          }
        }
        if (Object.keys(restored).length > 0) {
          setRig(restored);
          showToast('Shared rig configuration loaded!', 'info');
        }
      } catch {
        // ignore malformed build param
      }
      return;
    }

    try {
      const saved = localStorage.getItem('primex_saved_rig_v1');
      if (saved) {
        const parsed = JSON.parse(saved) as Record<string, { id: string; qty: number }>;
        const restored: RigState = {};
        for (const [k, v] of Object.entries(parsed)) {
          const product = catalog.find((p) => p._id === v.id);
          if (product) restored[k as BuilderCategoryKey] = { product, qty: v.qty || 1 };
        }
        if (Object.keys(restored).length > 0) setRig(restored);
      }
    } catch {
      // ignore
    }
  }, [catalog]);

  // Active socket & DDR constraint derived from selected CPU or Motherboard
  const activeSocket = useMemo(() => {
    if (rig.cpu) return detectSocket(rig.cpu.product.name);
    if (rig.motherboard) return detectSocket(rig.motherboard.product.name);
    return null;
  }, [rig.cpu, rig.motherboard]);

  const activeDdr = useMemo(() => {
    if (rig.motherboard) return detectDdrType(rig.motherboard.product.name);
    if (rig.cpu) return detectDdrType(rig.cpu.product.name);
    return null;
  }, [rig.cpu, rig.motherboard]);

  const getProductsForCategory = (catKey: BuilderCategoryKey): Product[] => {
    const cfg = BUILDER_CATEGORIES.find((c) => c.key === catKey);
    if (!cfg) return [];
    const q = (searchTerms[catKey] || '').trim().toLowerCase();
    const cond = conditionFilters[catKey] || 'all';

    return catalog
      .filter((p) => {
        const catLower = (p.category || '').toLowerCase();
        const matchesCat = cfg.matchCategories.some((mc) => catLower === mc.toLowerCase());
        if (!matchesCat) return false;
        if (!showOutOfStock && (p.stock ?? 0) <= 0) return false;
        if (cond !== 'all' && (p.condition || 'new') !== cond) return false;
        if (q && !p.name.toLowerCase().includes(q)) return false;

        // Socket compatibility filtering for CPU <-> Motherboard and DDR for RAM
        if (catKey === 'motherboard' && rig.cpu) {
          const cpuSock = detectSocket(rig.cpu.product.name);
          const moboSock = detectSocket(p.name);
          if (cpuSock && moboSock && cpuSock !== moboSock) return false;
        }
        if (catKey === 'cpu' && rig.motherboard) {
          const moboSock = detectSocket(rig.motherboard.product.name);
          const cpuSock = detectSocket(p.name);
          if (moboSock && cpuSock && moboSock !== cpuSock) return false;
        }
        if (catKey === 'ram' && activeDdr) {
          const ramDdr = detectDdrType(p.name);
          if (ramDdr && ramDdr !== activeDdr) return false;
        }

        return true;
      })
      .sort((a, b) => (a.salePrice || a.price) - (b.salePrice || b.price));
  };

  const selectedEntries = useMemo(
    () =>
      BUILDER_CATEGORIES.map((c) => ({
        config: c,
        selected: rig[c.key],
      })).filter((e): e is { config: (typeof BUILDER_CATEGORIES)[number]; selected: SelectedPart } => !!e.selected),
    [rig]
  );

  const selectedCount = selectedEntries.length;
  const progressPercent = Math.round((selectedCount / BUILDER_CATEGORIES.length) * 100);
  const estimatedTotal = useMemo(
    () =>
      selectedEntries.reduce(
        (sum, { selected }) => sum + (selected.product.salePrice || selected.product.price) * selected.qty,
        0
      ),
    [selectedEntries]
  );

  const handleAddToRig = (catKey: BuilderCategoryKey, product: Product) => {
    const qty = qtyDraft[product._id] || 1;
    setRig((prev) => ({ ...prev, [catKey]: { product, qty } }));
    showToast(`Added ${product.name} to rig`, 'success');
    // Auto-advance to next empty category
    const currentIdx = BUILDER_CATEGORIES.findIndex((c) => c.key === catKey);
    const nextEmpty = BUILDER_CATEGORIES.slice(currentIdx + 1).find((c) => !rig[c.key]);
    if (nextEmpty) setExpandedCat(nextEmpty.key);
  };

  const handleRemoveFromRig = (catKey: BuilderCategoryKey) => {
    setRig((prev) => {
      const next = { ...prev };
      delete next[catKey];
      return next;
    });
    showToast('Component removed from rig', 'info');
  };

  const handleAddAllToCart = () => {
    if (selectedEntries.length === 0) {
      showToast('Select at least one component first', 'error');
      return;
    }
    for (const { selected } of selectedEntries) {
      add(selected.product, selected.qty);
    }
    showToast(`Added ${selectedEntries.length} components to your bag!`, 'success');
    navigate('/cart');
  };

  const handleSaveBuild = async () => {
    if (selectedEntries.length === 0) {
      showToast('Add components before saving your build', 'error');
      return;
    }
    const compact: Record<string, { id: string; qty: number }> = {};
    for (const { config, selected } of selectedEntries) {
      compact[config.key] = { id: selected.product._id, qty: selected.qty };
    }
    localStorage.setItem('primex_saved_rig_v1', JSON.stringify(compact));
    try {
      await api.post('/builds/save', {
        parts: selectedEntries.map(({ config, selected }) => ({
          slot: config.key,
          productId: selected.product._id,
          name: selected.product.name,
          price: selected.product.salePrice || selected.product.price,
          qty: selected.qty,
        })),
        total: estimatedTotal,
      });
    } catch {
      // Saved locally even if backend build endpoint isn't configured or user is offline
    }
    showToast('Build saved to your browser!', 'success');
  };

  const buildShareUrl = () => {
    const encoded = selectedEntries
      .map(({ config, selected }) => `${config.key}:${selected.product._id}x${selected.qty}`)
      .join(',');
    const url = new URL(window.location.href);
    if (encoded) url.searchParams.set('build', encoded);
    else url.searchParams.delete('build');
    return { url: url.toString(), encoded };
  };

  const handleCreateLink = async () => {
    if (selectedEntries.length === 0) {
      showToast('Select at least one part to create a link', 'error');
      return;
    }
    const { url, encoded } = buildShareUrl();
    setSearchParams({ build: encoded });
    try {
      await navigator.clipboard.writeText(url);
      showToast('Shareable build link copied to clipboard!', 'success');
    } catch {
      showToast('Shareable link updated in address bar', 'info');
    }
  };

  const handleDownloadPdf = () => {
    if (selectedEntries.length === 0) {
      showToast('Add components to download your build PDF', 'error');
      return;
    }
    const doc = new jsPDF();
    doc.setFontSize(18);
    doc.text('PrimeX PC — Custom Rig Quote', 14, 20);
    doc.setFontSize(10);
    doc.setTextColor(100);
    doc.text(`Generated on ${new Date().toLocaleDateString('en-IN')} · Compatibility Assured`, 14, 27);

    let y = 40;
    doc.setTextColor(20);
    doc.setFontSize(11);
    selectedEntries.forEach(({ config, selected }, idx) => {
      const unit = selected.product.salePrice || selected.product.price;
      const lineTotal = unit * selected.qty;
      doc.text(`${idx + 1}. ${config.title}`, 14, y);
      y += 6;
      doc.setFontSize(10);
      doc.text(`   ${selected.product.name} (x${selected.qty}) — INR ${lineTotal.toLocaleString('en-IN')}`, 14, y);
      y += 9;
      doc.setFontSize(11);
      if (y > 265) {
        doc.addPage();
        y = 20;
      }
    });

    y += 4;
    doc.setFontSize(13);
    doc.text(`Estimated Total (Incl. GST): INR ${estimatedTotal.toLocaleString('en-IN')}`, 14, y);
    doc.save('primex-custom-pc-build.pdf');
    showToast('Build PDF downloaded!', 'success');
  };

  const handleShare = async () => {
    if (selectedEntries.length === 0) {
      showToast('Select components before sharing', 'error');
      return;
    }
    const { url } = buildShareUrl();
    const summary = `Check out my custom PC build (${selectedCount}/8 parts · ${formatINR(estimatedTotal)}): ${url}`;
    if (navigator.share) {
      try {
        await navigator.share({ title: 'My Custom PC Build — PrimeX PC', text: summary, url });
        return;
      } catch {
        // fallback to clipboard
      }
    }
    try {
      await navigator.clipboard.writeText(summary);
      showToast('Build summary copied to clipboard!', 'success');
    } catch {
      showToast('Ready to share!', 'info');
    }
  };

  const generateRecommendedBuild = (promptText: string) => {
    const budget = parseBudgetFromText(promptText);
    const isOffice = /office|study|basic|coding/i.test(promptText);
    const isEditing = /edit|render|4k|workstation|creator/i.test(promptText);

    const pickByCat = (key: BuilderCategoryKey, maxShare: number, filterFn?: (p: Product) => boolean) => {
      const cfg = BUILDER_CATEGORIES.find((c) => c.key === key)!;
      const items = catalog
        .filter((p) => {
          const catLower = (p.category || '').toLowerCase();
          const match = cfg.matchCategories.some((mc) => catLower === mc.toLowerCase());
          return match && (p.stock ?? 0) > 0 && (!filterFn || filterFn(p));
        })
        .sort((a, b) => (b.salePrice || b.price) - (a.salePrice || a.price));
      const target = budget * maxShare;
      return items.find((p) => (p.salePrice || p.price) <= target) || items[items.length - 1];
    };

    const cpu = pickByCat('cpu', isOffice ? 0.32 : 0.24);
    const cpuSocket = cpu ? detectSocket(cpu.name) : null;
    const mobo = pickByCat('motherboard', 0.16, (p) => {
      const s = detectSocket(p.name);
      return !cpuSocket || !s || s === cpuSocket;
    });
    const ddr = mobo ? detectDdrType(mobo.name) : cpuSocket ? detectDdrType(cpuSocket) : null;
    const gpu = isOffice ? undefined : pickByCat('gpu', isEditing ? 0.38 : 0.35);
    const ram = pickByCat('ram', 0.12, (p) => {
      const r = detectDdrType(p.name);
      return !ddr || !r || r === ddr;
    });
    const psu = pickByCat('psu', 0.09);
    const cooler = pickByCat('cooler', 0.06);
    const storage = pickByCat('storage', 0.1);

    const rec: { key: BuilderCategoryKey; product: Product }[] = [];
    if (cpu) rec.push({ key: 'cpu', product: cpu });
    if (mobo) rec.push({ key: 'motherboard', product: mobo });
    if (gpu) rec.push({ key: 'gpu', product: gpu });
    if (ram) rec.push({ key: 'ram', product: ram });
    if (psu) rec.push({ key: 'psu', product: psu });
    if (cooler) rec.push({ key: 'cooler', product: cooler });
    if (storage) rec.push({ key: 'storage', product: storage });

    const total = rec.reduce((s, r) => s + (r.product.salePrice || r.product.price), 0);
    return { rec, total, budget };
  };

  const handleSendChat = async (textOverride?: string) => {
    const query = (textOverride ?? chatInput).trim();
    if (!query || aiThinking) return;
    if (!textOverride) setChatInput('');

    const userMsg: ChatMessage = { id: `u-${Date.now()}`, role: 'user', text: query };
    setMessages((prev) => [...prev, userMsg]);
    setAiThinking(true);

    try {
      const { rec, total } = generateRecommendedBuild(query);
      const replyLines = rec.map((r) => `• ${r.product.name} (${formatINR(r.product.salePrice || r.product.price)})`);
      const assistantMsg: ChatMessage = {
        id: `a-${Date.now()}`,
        role: 'assistant',
        text:
          rec.length > 0
            ? `Here is a compatible build tailored for "${query}" (Total: ${formatINR(total)}):\n${replyLines.join('\n')}`
            : 'I could not find enough matching parts in stock right now. Try selecting components below!',
        recommendedRig: rec.length > 0 ? rec : undefined,
      };
      setMessages((prev) => [...prev, assistantMsg]);
    } finally {
      setAiThinking(false);
    }
  };

  const applyRecommendedRig = (rec: { key: BuilderCategoryKey; product: Product }[]) => {
    const next: RigState = {};
    for (const item of rec) {
      next[item.key] = { product: item.product, qty: 1 };
    }
    setRig(next);
    showToast('AI recommended build loaded into your rig!', 'success');
  };

  return (
    <div className="min-h-screen bg-[#0b0d13] text-[#f8fafc] pb-28 lg:pb-16">
      {/* Toast Notification */}
      {toast && (
        <div className="fixed top-20 right-5 z-50 flex items-center gap-2.5 rounded-xl border border-white/15 bg-[#141722] px-4 py-3 text-xs font-semibold text-white shadow-2xl animate-slide-down">
          {toast.type === 'success' && <CheckCircle2 className="h-4 w-4 text-[#00e676] shrink-0" />}
          {toast.type === 'info' && <Sparkles className="h-4 w-4 text-[#38bdf8] shrink-0" />}
          {toast.type === 'error' && <AlertCircle className="h-4 w-4 text-[#f87171] shrink-0" />}
          <span>{toast.text}</span>
        </div>
      )}

      {/* Breadcrumb Bar */}
      <div className="bg-[#0f121a] border-b border-white/[0.06]">
        <div className="container mx-auto flex items-center gap-2 px-4 py-3 text-xs text-[#94a3b8]">
          <Link to="/" className="hover:text-white transition">Home</Link>
          <span>/</span>
          <span className="text-[#f8fafc] font-semibold">Build Your PC</span>
        </div>
      </div>

      <div className="container mx-auto px-4 pt-6 space-y-8">
        {/* Hero Card */}
        <section className="fb-hero-card p-6 sm:p-8 lg:p-10">
          <div className="relative z-10">
            <div className="inline-flex items-center gap-2 rounded-full border border-[#e63946]/35 bg-[#e63946]/15 px-3.5 py-1 text-[11px] font-bold uppercase tracking-[1px] text-[#ff6b78]">
              <Zap className="h-3.5 w-3.5" /> PRIMEX RIG CONFIGURATOR 2.0
            </div>
            <h1 className="mt-3 text-2xl sm:text-3xl lg:text-[2rem] font-extrabold tracking-tight text-white">
              Craft Your Ultimate Custom PC
            </h1>
            <p className="mt-2 max-w-2xl text-sm sm:text-base text-[#94a3b8]">
              Select every component — from processor to graphics card, motherboard, RAM, storage, and cooling.
            </p>

            {/* 4-Column Trust Grid */}
            <div className="mt-6 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 border-t border-white/[0.08] pt-6">
              {[
                { icon: ShieldCheck, title: '100% Tested Parts', desc: 'Brand new & certified pre-owned' },
                { icon: Cpu, title: 'Socket Compatibility', desc: 'Automated CPU/Motherboard match' },
                { icon: Truck, title: 'Safe Express Delivery', desc: 'Rigid wooden crate & insurance' },
                { icon: Wrench, title: 'Pro Assembly & Test', desc: 'BIOS update & stress benchmarking' },
              ].map((t) => (
                <div key={t.title} className="flex items-start gap-3">
                  <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-[#e63946]/15 text-[#ff6b78]">
                    <t.icon className="h-4 w-4" />
                  </div>
                  <div>
                    <div className="text-xs font-bold text-[#f1f5f9]">{t.title}</div>
                    <div className="text-[11px] text-[#94a3b8] mt-0.5">{t.desc}</div>
                  </div>
                </div>
              ))}
            </div>

            {/* Collapsible Configurator Guide */}
            <div className="mt-6">
              <button
                onClick={() => setGuideOpen((v) => !v)}
                className="inline-flex items-center gap-2 rounded-lg border border-white/10 bg-[#1a1e2d] px-3.5 py-2 text-xs font-semibold text-[#cbd5e1] hover:border-[#e63946]/40 hover:text-white transition"
              >
                Need help? Read our quick configurator guide
                {guideOpen ? <ChevronUp className="h-3.5 w-3.5" /> : <ChevronDown className="h-3.5 w-3.5" />}
              </button>
              {guideOpen && (
                <div className="mt-3 rounded-xl border border-white/[0.08] bg-[#0f121a] p-4 text-xs text-[#cbd5e1] space-y-2 animate-slide-down">
                  <p className="font-bold text-white">How the PC Configurator works:</p>
                  <p><strong className="text-[#ff6b78]">Step 1:</strong> Start by selecting your Processor (CPU) or Motherboard. Our configurator automatically filters compatible sockets ({activeSocket || 'AM5, AM4, LGA1700, LGA1851'}) for your selected platform.</p>
                  <p><strong className="text-[#ff6b78]">Step 2:</strong> Add Memory (RAM), Storage (NVMe/SSD), Graphics Card (GPU), and Case/Power Supply to complete your build.</p>
                  <p><strong className="text-[#ff6b78]">Step 3:</strong> Save your build, generate a shareable link, download a PDF quote, or click &ldquo;Add All To Cart&rdquo; to proceed directly to checkout.</p>
                </div>
              )}
            </div>
          </div>
        </section>

        {/* AI PC Expert Chat Section */}
        <section className="py-2">
          <div className="text-center max-w-2xl mx-auto mb-5">
            <h2 className="text-2xl sm:text-3xl font-extrabold text-white">Build Your PC Build</h2>
            <p className="mt-2 text-xs sm:text-sm text-[#94a3b8]">
              Tell us what you&apos;re looking for in your PC, including your preferred components, intended usage, and budget.
            </p>
          </div>

          <div className="mx-auto max-w-[680px] rounded-2xl border border-white/10 bg-[#0c0e16]/95 shadow-2xl overflow-hidden">
            {/* Chat Header */}
            <div
              className="flex items-center justify-between px-4 py-3 border-b border-white/[0.08]"
              style={{ background: 'linear-gradient(90deg, rgba(230,57,70,0.12), rgba(66,133,244,0.06))' }}
            >
              <div className="flex items-center gap-3">
                <div className="flex h-9 w-9 items-center justify-center rounded-full bg-gradient-to-br from-[#e63946] to-[#c52233] text-white shadow-md">
                  <Cpu className="h-4 w-4" />
                </div>
                <div>
                  <div className="text-sm font-bold text-white">PrimeX PC Expert</div>
                  <div className="flex items-center gap-1.5 text-[11px] text-[#69f0ae]">
                    <span className="h-1.5 w-1.5 rounded-full bg-[#00e676]" />
                    Online · replies instantly
                  </div>
                </div>
              </div>
              <button
                onClick={() => setMessages(INITIAL_CHAT)}
                className="inline-flex items-center gap-1.5 rounded-full border border-white/10 bg-[#141722] px-3 py-1 text-[11px] font-semibold text-[#cbd5e1] hover:border-[#e63946]/50 hover:text-white transition"
              >
                <RotateCcw className="h-3 w-3" /> New chat
              </button>
            </div>

            {/* Chat Thread */}
            <div className="p-4 space-y-3 max-h-72 overflow-y-auto">
              {messages.map((m) => (
                <div key={m.id} className={`flex flex-col ${m.role === 'user' ? 'items-end' : 'items-start'}`}>
                  <div
                    className={`max-w-[88%] rounded-2xl px-4 py-2.5 text-xs sm:text-[13px] leading-relaxed whitespace-pre-line ${
                      m.role === 'user'
                        ? 'bg-gradient-to-r from-[#e63946] to-[#ff4757] text-white'
                        : 'bg-white/[0.05] text-[#e2e8f0] border border-white/[0.06]'
                    }`}
                  >
                    {m.text}
                  </div>
                  {m.recommendedRig && m.recommendedRig.length > 0 && (
                    <button
                      onClick={() => applyRecommendedRig(m.recommendedRig!)}
                      className="mt-2 inline-flex items-center gap-1.5 rounded-full bg-[#00e676]/15 border border-[#00e676]/40 px-3.5 py-1.5 text-[11px] font-bold text-[#69f0ae] hover:bg-[#00e676]/25 transition"
                    >
                      <Check className="h-3.5 w-3.5" /> Load Recommended Build into Rig
                    </button>
                  )}
                </div>
              ))}
            </div>

            {/* Chat Composer */}
            <div className="p-3 pt-1">
              <div className="fb-ai-composer-wrap">
                <div className="fb-ai-composer-inner flex items-center gap-2 px-3 py-2">
                  <input
                    type="text"
                    value={chatInput}
                    onChange={(e) => setChatInput(e.target.value)}
                    onKeyDown={(e) => {
                      if (e.key === 'Enter') handleSendChat();
                    }}
                    placeholder="e.g. My budget is 100000"
                    className="flex-1 bg-transparent text-xs sm:text-sm text-white placeholder-[#64748b] outline-none"
                  />
                  <button
                    onClick={() => handleSendChat()}
                    disabled={!chatInput.trim() || aiThinking}
                    className="flex h-8 w-8 items-center justify-center rounded-full bg-gradient-to-r from-[#e63946] to-[#ff4757] text-white disabled:opacity-40 hover:brightness-110 transition"
                    aria-label="Send message"
                  >
                    <ArrowUp className="h-4 w-4" />
                  </button>
                </div>
              </div>

              {/* Quick Prompt Chips */}
              <div className="mt-3 flex flex-wrap justify-center gap-2">
                {QUICK_PROMPTS.map((chip) => (
                  <button
                    key={chip}
                    onClick={() => handleSendChat(chip)}
                    className="rounded-full border border-white/10 bg-[#141722] px-3 py-1 text-[11px] font-medium text-[#cbd5e1] hover:border-[#e63946]/50 hover:text-white transition"
                  >
                    {chip}
                  </button>
                ))}
              </div>
            </div>
          </div>
        </section>

        {/* Two-Column PC Configurator Workspace */}
        <section className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          {/* Left Column: Component Selection */}
          <div className="lg:col-span-8 space-y-4">
            {/* Configurator Toolbar */}
            <div className="flex flex-wrap items-center justify-between gap-4 rounded-xl border border-white/[0.08] bg-[#141722] px-4 py-3">
              <label className="inline-flex items-center gap-2.5 cursor-pointer select-none text-xs font-medium text-[#cbd5e1]">
                <input
                  type="checkbox"
                  checked={showOutOfStock}
                  onChange={(e) => setShowOutOfStock(e.target.checked)}
                  className="sr-only peer"
                />
                <span className="relative h-5 w-9 rounded-full bg-[#242938] transition peer-checked:bg-[#e63946] after:content-[''] after:absolute after:top-0.5 after:left-0.5 after:h-4 after:w-4 after:rounded-full after:bg-white after:transition peer-checked:after:translate-x-4" />
                Show out of stock items
              </label>

              <div className="flex items-center gap-3 flex-1 sm:flex-initial justify-end">
                <span className="text-xs font-semibold text-[#94a3b8]">
                  Rig Progress: <strong className="text-white">{progressPercent}%</strong>
                </span>
                <div className="w-28 sm:w-36 h-2 rounded-full bg-[#0b0d13] overflow-hidden border border-white/[0.06]">
                  <div
                    className="h-full rounded-full transition-all duration-300"
                    style={{
                      width: `${progressPercent}%`,
                      background: 'linear-gradient(90deg, #ff4757 0%, #00e676 100%)',
                    }}
                  />
                </div>
              </div>
            </div>

            {activeSocket && (
              <div className="flex items-center justify-between rounded-xl border border-[#38bdf8]/30 bg-[#38bdf8]/10 px-4 py-2.5 text-xs text-[#7dd3fc]">
                <span>
                  Socket Compatibility Active: <strong>{activeSocket}</strong>
                  {activeDdr ? ` · Memory: ${activeDdr}` : ''}
                </span>
                <button
                  onClick={() => setRig({})}
                  className="font-bold text-[#ff6b78] hover:underline"
                >
                  Reset Rig
                </button>
              </div>
            )}

            {/* 8 Component Category Accordions */}
            {loading ? (
              <div className="space-y-3">
                {Array.from({ length: 4 }).map((_, i) => (
                  <div key={i} className="h-20 rounded-xl bg-[#141722] animate-pulse border border-white/[0.06]" />
                ))}
              </div>
            ) : (
              <div className="space-y-3">
                {BUILDER_CATEGORIES.map((cat) => {
                  const Icon = CAT_ICONS[cat.key];
                  const selected = rig[cat.key];
                  const isExpanded = expandedCat === cat.key;
                  const items = isExpanded ? getProductsForCategory(cat.key) : [];

                  return (
                    <div
                      key={cat.key}
                      className={`rounded-xl border transition overflow-hidden ${
                        selected
                          ? 'fb-selected-card'
                          : 'bg-[#141722] border-white/[0.08] hover:border-white/[0.16]'
                      }`}
                    >
                      {/* Accordion Header */}
                      <div
                        onClick={() => setExpandedCat(isExpanded ? null : cat.key)}
                        className={`flex items-center justify-between gap-3 px-4 py-3.5 cursor-pointer transition ${
                          isExpanded && !selected ? 'bg-[#181d2c]' : ''
                        }`}
                      >
                        <div className="flex items-center gap-3.5 min-w-0">
                          <div
                            className={`flex h-[42px] w-[42px] shrink-0 items-center justify-center rounded-xl border ${
                              selected
                                ? 'bg-[#00e676]/15 border-[#00e676]/30 text-[#00e676]'
                                : 'bg-[#1a1e2d] border-white/[0.08] text-[#ff6b78]'
                            }`}
                          >
                            <Icon className="h-5 w-5" />
                          </div>
                          <div className="min-w-0">
                            <div className="flex items-center gap-2 flex-wrap">
                              <h3 className="text-[15px] font-bold text-[#f1f5f9]">{cat.title}</h3>
                              {selected && (
                                <span className="rounded-full bg-[#00e676]/15 px-2 py-0.5 text-[10px] font-bold text-[#00e676]">
                                  Component Selected
                                </span>
                              )}
                            </div>
                            <p className="text-xs text-[#94a3b8] truncate">{cat.hint}</p>
                          </div>
                        </div>

                        <div className="flex items-center gap-2.5 shrink-0">
                          {selected ? (
                            <button
                              onClick={(e) => {
                                e.stopPropagation();
                                handleRemoveFromRig(cat.key);
                              }}
                              className="inline-flex items-center gap-1 rounded-full border border-[#ef4444]/40 bg-[#ef4444]/10 px-3 py-1 text-xs font-semibold text-[#f87171] hover:bg-[#ef4444] hover:text-white transition"
                            >
                              <Trash2 className="h-3 w-3" /> Remove
                            </button>
                          ) : (
                            <span className="hidden sm:inline-flex items-center gap-1 rounded-full border border-white/10 bg-[#1a1e2d] px-3 py-1 text-xs font-semibold text-[#e2e8f0] hover:border-[#e63946]/50">
                              <Plus className="h-3 w-3 text-[#ff6b78]" /> Choose Part
                            </span>
                          )}
                          <span className="flex h-7 w-7 items-center justify-center rounded-full bg-[#242938] text-[#cbd5e1]">
                            {isExpanded ? <Minus className="h-3.5 w-3.5" /> : <Plus className="h-3.5 w-3.5" />}
                          </span>
                        </div>
                      </div>

                      {/* Selected Part Summary Strip */}
                      {selected && (
                        <div className="flex flex-wrap items-center justify-between gap-4 border-t border-[#00e676]/20 px-4 py-3 bg-[#0e141d]/80">
                          <div className="flex items-center gap-3 min-w-0 flex-1">
                            <div className="h-[58px] w-[58px] shrink-0 rounded-lg bg-[#141722] border border-white/[0.08] flex items-center justify-center overflow-hidden">
                              {selected.product.images?.[0] ? (
                                <img
                                  src={getImageUrl(selected.product.images[0])}
                                  alt={selected.product.name}
                                  className="h-full w-full object-cover"
                                />
                              ) : (
                                <Icon className="h-6 w-6 text-[#00e676]/70" />
                              )}
                            </div>
                            <div className="min-w-0">
                              <div className="text-sm font-bold text-white truncate">{selected.product.name}</div>
                              <div className="mt-1 flex flex-wrap items-center gap-2 text-[11px]">
                                <span
                                  className={`rounded px-1.5 py-0.5 font-bold uppercase ${
                                    selected.product.condition === 'refurbished'
                                      ? 'bg-[#38bdf8]/15 text-[#38bdf8]'
                                      : 'bg-[#00e676]/15 text-[#4ade80]'
                                  }`}
                                >
                                  {selected.product.condition === 'refurbished' ? 'Pre-Owned' : 'Brand New'}
                                </span>
                                <span className="text-[#4ade80] font-semibold">In Stock</span>
                                <span className="rounded bg-white/10 px-2 py-0.5 text-[#cbd5e1]">
                                  Quantity: {selected.qty}
                                </span>
                              </div>
                            </div>
                          </div>
                          <div className="text-right shrink-0">
                            <div className="text-base font-extrabold text-white">
                              {formatINR((selected.product.salePrice || selected.product.price) * selected.qty)}
                            </div>
                            {selected.qty > 1 && (
                              <div className="text-[11px] text-[#94a3b8]">
                                {formatINR(selected.product.salePrice || selected.product.price)} each
                              </div>
                            )}
                          </div>
                        </div>
                      )}

                      {/* Expanded Category Picker */}
                      {isExpanded && (
                        <div className="border-t border-white/[0.08] bg-[#11141e]">
                          {/* Search & Condition Filter Bar */}
                          <div className="flex flex-col sm:flex-row gap-2.5 bg-[#161a26] p-3 border-b border-white/[0.06]">
                            <div className="relative flex-1">
                              <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-3.5 w-3.5 text-[#64748b]" />
                              <input
                                type="text"
                                value={searchTerms[cat.key] || ''}
                                onChange={(e) =>
                                  setSearchTerms((prev) => ({ ...prev, [cat.key]: e.target.value }))
                                }
                                placeholder={`Search ${cat.title} by name or model...`}
                                className="h-9 w-full rounded-lg border border-white/[0.08] bg-[#0f121b] pl-9 pr-3 text-xs text-white placeholder-[#64748b] outline-none focus:border-[#e63946]"
                              />
                            </div>
                            <select
                              value={conditionFilters[cat.key] || 'all'}
                              onChange={(e) =>
                                setConditionFilters((prev) => ({
                                  ...prev,
                                  [cat.key]: e.target.value as 'all' | 'new' | 'refurbished',
                                }))
                              }
                              className="h-9 rounded-lg border border-white/[0.08] bg-[#0f121b] px-3 text-xs text-[#e2e8f0] outline-none focus:border-[#e63946]"
                            >
                              <option value="all" className="bg-[#161a25]">All Conditions</option>
                              <option value="new" className="bg-[#161a25]">Brand New</option>
                              <option value="refurbished" className="bg-[#161a25]">Pre-Owned</option>
                            </select>
                            <button
                              type="button"
                              className="h-9 rounded-lg bg-[#242938] px-4 text-xs font-semibold text-white hover:bg-[#2f3649] transition"
                            >
                              Search
                            </button>
                          </div>

                          {/* Product Rows */}
                          <div className="divide-y divide-white/[0.06] max-h-[420px] overflow-y-auto">
                            {items.length === 0 ? (
                              <div className="p-8 text-center text-xs text-[#94a3b8]">
                                No matching {cat.title} found. Try clearing your search or enabling out-of-stock items.
                              </div>
                            ) : (
                              items.map((p) => {
                                const price = p.salePrice && p.salePrice > 0 ? p.salePrice : p.price;
                                const draftQty = qtyDraft[p._id] || 1;
                                const inStock = (p.stock ?? 0) > 0;
                                const isPreOwned = p.condition === 'refurbished';

                                return (
                                  <div
                                    key={p._id}
                                    className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 px-4 py-3 hover:bg-white/[0.02] transition"
                                  >
                                    <div className="flex items-center gap-3 min-w-0 flex-1">
                                      <div className="h-[52px] w-[52px] shrink-0 rounded-lg bg-[#161a26] border border-white/[0.08] flex items-center justify-center overflow-hidden">
                                        {p.images?.[0] ? (
                                          <img
                                            src={getImageUrl(p.images[0])}
                                            alt={p.name}
                                            className="h-full w-full object-cover"
                                          />
                                        ) : (
                                          <Package className="h-5 w-5 text-[#64748b]" />
                                        )}
                                      </div>
                                      <div className="min-w-0">
                                        <div className="text-xs sm:text-sm font-semibold text-[#f1f5f9] line-clamp-2">
                                          {p.name}
                                        </div>
                                        <div className="mt-1 flex flex-wrap items-center gap-2 text-[10px]">
                                          <span
                                            className={`rounded px-1.5 py-0.5 font-bold uppercase ${
                                              isPreOwned
                                                ? 'bg-[#38bdf8]/15 text-[#38bdf8]'
                                                : 'bg-[#00e676]/15 text-[#4ade80]'
                                            }`}
                                          >
                                            {isPreOwned ? 'PRE-OWNED' : 'BRAND NEW'}
                                          </span>
                                          <span className={inStock ? 'text-[#4ade80] font-semibold' : 'text-[#f87171] font-semibold'}>
                                            {inStock ? 'In Stock' : 'Out of Stock'}
                                          </span>
                                        </div>
                                      </div>
                                    </div>

                                    <div className="flex items-center justify-between sm:justify-end gap-3 shrink-0">
                                      <div className="text-sm sm:text-base font-extrabold text-white">
                                        {formatINR(price)}
                                      </div>

                                      <div className="flex items-center rounded-lg border border-white/10 bg-[#0f121b]">
                                        <button
                                          type="button"
                                          onClick={() =>
                                            setQtyDraft((prev) => ({
                                              ...prev,
                                              [p._id]: Math.max(1, (prev[p._id] || 1) - 1),
                                            }))
                                          }
                                          className="px-2 py-1 text-xs text-[#94a3b8] hover:text-white"
                                          aria-label="Decrease quantity"
                                        >
                                          -
                                        </button>
                                        <span className="px-2 text-xs font-bold text-white">{draftQty}</span>
                                        <button
                                          type="button"
                                          onClick={() =>
                                            setQtyDraft((prev) => ({
                                              ...prev,
                                              [p._id]: Math.min(Math.max(1, p.stock || 5), (prev[p._id] || 1) + 1),
                                            }))
                                          }
                                          className="px-2 py-1 text-xs text-[#94a3b8] hover:text-white"
                                          aria-label="Increase quantity"
                                        >
                                          +
                                        </button>
                                      </div>

                                      <button
                                        type="button"
                                        disabled={!inStock}
                                        onClick={() => handleAddToRig(cat.key, p)}
                                        className="fb-btn-crimson rounded-lg px-3.5 py-2 text-xs font-bold disabled:opacity-40 whitespace-nowrap"
                                      >
                                        + Add to Rig
                                      </button>
                                    </div>
                                  </div>
                                );
                              })
                            )}
                          </div>
                        </div>
                      )}
                    </div>
                  );
                })}
              </div>
            )}
          </div>

          {/* Right Column: Sticky Rig Summary Sidebar */}
          <aside className="lg:col-span-4 lg:sticky lg:top-24">
            <div className="fb-summary-card overflow-hidden">
              {/* Summary Header */}
              <div className="bg-[#1b2030] px-5 py-4 border-b border-white/[0.08]">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2.5">
                    <Monitor className="h-5 w-5 text-[#ff6b78]" />
                    <h3 className="text-base font-bold text-white">Rig Summary</h3>
                  </div>
                  <span className="rounded-full bg-[#e63946]/15 border border-[#e63946]/30 px-2.5 py-0.5 text-[11px] font-bold text-[#ff6b78]">
                    {selectedCount}/8 Parts
                  </span>
                </div>
                <div className="mt-3 h-1.5 w-full rounded-full bg-[#0d1017] overflow-hidden">
                  <div
                    className="h-full rounded-full transition-all duration-300"
                    style={{
                      width: `${progressPercent}%`,
                      background: 'linear-gradient(90deg, #ff4757 0%, #00e676 100%)',
                    }}
                  />
                </div>
              </div>

              <div className="p-5 space-y-4">
                {/* Selected Parts Mini List */}
                {selectedEntries.length > 0 && (
                  <div className="space-y-2 max-h-48 overflow-y-auto pr-1">
                    {selectedEntries.map(({ config, selected }) => (
                      <div
                        key={config.key}
                        className="flex items-center justify-between gap-2 rounded-lg bg-[#0d1017]/80 px-3 py-2 text-xs border border-white/[0.05]"
                      >
                        <div className="min-w-0">
                          <div className="text-[10px] font-semibold uppercase tracking-wider text-[#94a3b8]">
                            {config.title}
                          </div>
                          <div className="font-semibold text-white truncate">{selected.product.name}</div>
                        </div>
                        <div className="text-right shrink-0 font-bold text-[#ff6b78]">
                          {formatINR((selected.product.salePrice || selected.product.price) * selected.qty)}
                        </div>
                      </div>
                    ))}
                  </div>
                )}

                {/* Estimated Total Box */}
                <div className="rounded-xl bg-[#0d1017] border border-white/[0.06] p-4 text-center">
                  <div className="text-[10px] font-bold uppercase tracking-[0.15em] text-[#94a3b8]">
                    ESTIMATED TOTAL
                  </div>
                  <div className="mt-1 text-[2.1rem] font-black leading-tight text-white fb-price-glow">
                    {formatINR(estimatedTotal)}
                  </div>
                  <div className="mt-1.5 inline-flex items-center gap-1.5 text-[11px] font-semibold text-[#00e676]">
                    <CheckCircle2 className="h-3.5 w-3.5" /> Incl. GST &amp; Safe Packaging
                  </div>
                </div>

                {/* Add All To Cart Primary CTA */}
                <button
                  onClick={handleAddAllToCart}
                  className="fb-btn-crimson w-full rounded-xl py-3.5 text-sm font-bold flex items-center justify-center gap-2"
                >
                  <ShoppingCart className="h-4 w-4" /> Add All To Cart
                </button>

                {/* 2x2 Utility Grid */}
                <div className="grid grid-cols-2 gap-2.5">
                  {[
                    { icon: Save, label: 'Save Build', onClick: handleSaveBuild },
                    { icon: Link2, label: 'Create Link', onClick: handleCreateLink },
                    { icon: FileDown, label: 'Download PDF', onClick: handleDownloadPdf },
                    { icon: Share2, label: 'Share', onClick: handleShare },
                  ].map((btn) => (
                    <button
                      key={btn.label}
                      type="button"
                      onClick={btn.onClick}
                      className="flex items-center justify-center gap-2 rounded-xl border border-white/[0.08] bg-[#191e2b] py-2.5 text-xs font-semibold text-[#e2e8f0] hover:bg-[#232a3d] hover:border-white/20 transition"
                    >
                      <btn.icon className="h-3.5 w-3.5 text-[#ff6b78]" />
                      {btn.label}
                    </button>
                  ))}
                </div>

                {/* Compatibility Assured Callout */}
                <div className="rounded-xl border border-dashed border-white/15 bg-[#0d1017]/60 p-3.5 flex items-start gap-3">
                  <ShieldCheck className="h-5 w-5 text-[#38bdf8] shrink-0 mt-0.5" />
                  <div>
                    <div className="text-xs font-bold text-white">Compatibility Assured</div>
                    <p className="mt-0.5 text-[11px] leading-relaxed text-[#94a3b8]">
                      Every custom rig is reviewed by our engineering team for bottleneck and socket compatibility before dispatch.
                    </p>
                  </div>
                </div>
              </div>
            </div>
          </aside>
        </section>
      </div>

      {/* Mobile Sticky Bottom Dock (< lg) */}
      <div className="lg:hidden fixed bottom-0 inset-x-0 z-40 border-t border-white/10 bg-[#111420]/95 backdrop-blur-md px-4 py-3 flex items-center justify-between gap-3">
        <div>
          <div className="text-[10px] font-bold uppercase tracking-wider text-[#94a3b8]">ESTIMATED TOTAL</div>
          <div className="text-lg font-black text-white leading-tight">{formatINR(estimatedTotal)}</div>
          <div className="text-[10px] text-[#00e676] font-semibold">{selectedCount} of 8 Selected</div>
        </div>
        <button
          onClick={handleAddAllToCart}
          className="fb-btn-crimson rounded-xl px-5 py-3 text-xs font-bold flex items-center gap-2 shrink-0"
        >
          <ShoppingCart className="h-4 w-4" /> Add All To Cart
        </button>
      </div>
    </div>
  );
}
