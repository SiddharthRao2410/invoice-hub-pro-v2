import { useEffect, useState, useMemo } from 'react';
import { Link } from 'react-router-dom';
import { DashboardLayout } from '@/components/layout/DashboardLayout';
import { Invoice, fetchInvoices, computeStats } from '@/services/api';
import { useBusiness } from '@/contexts/BusinessContext';
import {
  XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Area, AreaChart,
} from 'recharts';
import {
  FileText, Clock, CheckCircle, DollarSign, Bot, Pencil, Activity,
  AlertTriangle, Building2, PlusCircle, TrendingUp, TrendingDown, Search,
  Zap, Eye, Lightbulb, Timer, BarChart3,
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Badge } from '@/components/ui/badge';

type ChartRange = 'daily' | 'weekly' | 'monthly';

export default function Dashboard() {
  const { activeBusiness } = useBusiness();
  const [allInvoices, setAllInvoices] = useState<Invoice[]>([]);
  const [chartRange, setChartRange] = useState<ChartRange>('daily');
  const [filterStatus, setFilterStatus] = useState('all');
  const [searchVendor, setSearchVendor] = useState('');
  const [filterDateFrom, setFilterDateFrom] = useState('');

  const fetchData = async () => {
    if (!activeBusiness) return;
    setAllInvoices(await fetchInvoices(activeBusiness.id));
  };

  useEffect(() => {
    fetchData();
    const interval = setInterval(fetchData, 15000);
    return () => clearInterval(interval);
  }, [activeBusiness?.id]);

  const fmt = (n: number) => new Intl.NumberFormat('en-IN', { style: 'currency', currency: 'INR', minimumFractionDigits: 0, maximumFractionDigits: 0 }).format(n);
  const stats = computeStats(allInvoices);
  const totalAmount = stats.totalAmount;

  // ── Top Vendors ──
  const vendorMap = new Map<string, number>();
  allInvoices.forEach(inv => {
    const name = inv.vendor_name || 'Unknown';
    vendorMap.set(name, (vendorMap.get(name) || 0) + (Number(inv.total_amount) || 0));
  });
  const topVendors = Array.from(vendorMap.entries()).sort((a, b) => b[1] - a[1]).slice(0, 5);

  // ── Processing Queue ──
  const processingQueue = allInvoices.filter(i => i.status === 'processing' || i.status === 'pending');

  // ── Expense Chart ──
  const chartData = useMemo(() => {
    const data: { label: string; amount: number }[] = [];
    const now = new Date();

    if (chartRange === 'daily') {
      for (let i = 13; i >= 0; i--) {
        const d = new Date(now); d.setDate(d.getDate() - i);
        const key = d.toISOString().split('T')[0];
        const dayLabel = d.toLocaleDateString('en-IN', { day: '2-digit', month: 'short' });
        const amount = allInvoices
          .filter(inv => (inv.invoice_date || inv.created_at.split('T')[0]) === key)
          .reduce((s, inv) => s + (Number(inv.total_amount) || 0), 0);
        data.push({ label: dayLabel, amount });
      }
    } else if (chartRange === 'weekly') {
      for (let w = 7; w >= 0; w--) {
        const weekStart = new Date(now); weekStart.setDate(weekStart.getDate() - w * 7);
        const weekEnd = new Date(weekStart); weekEnd.setDate(weekEnd.getDate() + 6);
        const label = weekStart.toLocaleDateString('en-IN', { day: '2-digit', month: 'short' });
        const amount = allInvoices.filter(inv => {
          const d = new Date(inv.invoice_date || inv.created_at);
          return d >= weekStart && d <= weekEnd;
        }).reduce((s, inv) => s + (Number(inv.total_amount) || 0), 0);
        data.push({ label, amount });
      }
    } else {
      for (let m = 11; m >= 0; m--) {
        const d = new Date(now.getFullYear(), now.getMonth() - m, 1);
        const label = d.toLocaleDateString('en-IN', { month: 'short', year: '2-digit' });
        const amount = allInvoices.filter(inv => {
          const invD = new Date(inv.invoice_date || inv.created_at);
          return invD.getMonth() === d.getMonth() && invD.getFullYear() === d.getFullYear();
        }).reduce((s, inv) => s + (Number(inv.total_amount) || 0), 0);
        data.push({ label, amount });
      }
    }
    return data;
  }, [allInvoices, chartRange]);

  // ── AI Insights ──
  const insights = useMemo(() => {
    const list: { icon: typeof Lightbulb; color: string; text: string; type: 'info' | 'warning' | 'tip' }[] = [];

    const maxInv = allInvoices.reduce((max, inv) => (Number(inv.total_amount) || 0) > (Number(max?.total_amount) || 0) ? inv : max, allInvoices[0]);
    if (maxInv && Number(maxInv.total_amount) > 0) {
      list.push({ icon: TrendingUp, color: 'text-blue-500', text: `Highest invoice: ₹${Number(maxInv.total_amount).toLocaleString('en-IN')} from ${maxInv.vendor_name || 'Unknown'}`, type: 'info' });
    }

    const overdueInvs = allInvoices.filter(i => i.due_date && i.status !== 'processed' && new Date(i.due_date) < new Date());
    if (overdueInvs.length > 0) {
      const totalOverdue = overdueInvs.reduce((s, i) => s + (Number(i.total_amount) || 0), 0);
      list.push({ icon: AlertTriangle, color: 'text-destructive', text: `${overdueInvs.length} overdue invoice${overdueInvs.length > 1 ? 's' : ''} totaling ₹${totalOverdue.toLocaleString('en-IN')} — follow up soon!`, type: 'warning' });
    }

    const vendorCounts = new Map<string, number>();
    allInvoices.forEach(inv => { if (inv.vendor_name) vendorCounts.set(inv.vendor_name, (vendorCounts.get(inv.vendor_name) || 0) + 1); });
    const topVendor = Array.from(vendorCounts.entries()).sort((a, b) => b[1] - a[1])[0];
    if (topVendor && topVendor[1] >= 3) {
      list.push({ icon: Lightbulb, color: 'text-amber-500', text: `${topVendor[0]} is your most frequent vendor (${topVendor[1]} invoices) — consider negotiating bulk rates`, type: 'tip' });
    }

    const thisMonth = allInvoices.filter(i => { const d = new Date(i.invoice_date || i.created_at); const n = new Date(); return d.getMonth() === n.getMonth() && d.getFullYear() === n.getFullYear(); });
    const lastMonth = allInvoices.filter(i => { const d = new Date(i.invoice_date || i.created_at); const n = new Date(); const lm = new Date(n.getFullYear(), n.getMonth() - 1, 1); return d.getMonth() === lm.getMonth() && d.getFullYear() === lm.getFullYear(); });
    const thisTotal = thisMonth.reduce((s, i) => s + (Number(i.total_amount) || 0), 0);
    const lastTotal = lastMonth.reduce((s, i) => s + (Number(i.total_amount) || 0), 0);
    if (lastTotal > 0) {
      const diff = ((thisTotal - lastTotal) / lastTotal) * 100;
      if (diff > 0) list.push({ icon: TrendingUp, color: 'text-orange-500', text: `Spending is up ${Math.abs(diff).toFixed(0)}% compared to last month`, type: 'warning' });
      else if (diff < -5) list.push({ icon: TrendingDown, color: 'text-success', text: `Great! Spending is down ${Math.abs(diff).toFixed(0)}% compared to last month`, type: 'tip' });
    }

    if (processingQueue.length > 0) {
      list.push({ icon: Timer, color: 'text-blue-500', text: `${processingQueue.length} invoice${processingQueue.length > 1 ? 's' : ''} currently being AI-processed`, type: 'info' });
    }

    if (list.length === 0) {
      list.push({ icon: Lightbulb, color: 'text-primary', text: 'Upload or create invoices to get AI-powered insights!', type: 'info' });
    }
    return list;
  }, [allInvoices]);

  // ── Filtered invoices for table ──
  const filteredInvoices = useMemo(() => {
    let filtered = [...allInvoices];
    if (filterStatus !== 'all') filtered = filtered.filter(i => i.status === filterStatus);
    if (searchVendor) filtered = filtered.filter(i => (i.vendor_name || '').toLowerCase().includes(searchVendor.toLowerCase()) || (i.invoice_number || '').toLowerCase().includes(searchVendor.toLowerCase()));
    if (filterDateFrom) filtered = filtered.filter(i => (i.invoice_date || i.created_at) >= filterDateFrom);
    return filtered;
  }, [allInvoices, filterStatus, searchVendor, filterDateFrom]);

  const statusBg = (s: string) => s === 'processed' ? 'bg-success/10 text-success border-success/20' : s === 'processing' ? 'bg-blue-500/10 text-blue-500 border-blue-500/20' : s === 'error' ? 'bg-destructive/10 text-destructive border-destructive/20' : 'bg-warning/10 text-warning border-warning/20';
  const selectClass = "flex h-9 items-center rounded-md border border-input bg-background px-3 py-1 text-sm focus:outline-none focus:ring-2 focus:ring-ring";

  return (
    <DashboardLayout title="Dashboard">
      <div className="space-y-6">

        {/* ── HEADER + QUICK ACTIONS (9️⃣) ── */}
        <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <h2 className="text-2xl font-bold text-foreground">Dashboard</h2>
            {activeBusiness && (
              <p className="text-muted-foreground text-sm mt-0.5">
                {activeBusiness.name}
                {activeBusiness.gstin && ` • GSTIN: ${activeBusiness.gstin}`}
              </p>
            )}
          </div>
          <div className="flex gap-2 flex-wrap">
            <Link to="/invoices/create"><Button size="sm" className="gap-1.5"><PlusCircle className="h-4 w-4" /> Create Invoice</Button></Link>
            <Link to="/invoices"><Button variant="outline" size="sm" className="gap-1.5"><Eye className="h-4 w-4" /> All Invoices</Button></Link>
          </div>
        </div>

        {/* ── 1️⃣ OVERVIEW CARDS ── */}
        <div className="grid gap-3 grid-cols-2 lg:grid-cols-4">
          <div className="rounded-xl border border-border bg-card p-4 shadow-sm">
            <div className="flex items-center gap-3">
              <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-primary/10"><FileText className="h-5 w-5 text-primary" /></div>
              <div><p className="text-xs text-muted-foreground">Total Invoices</p><p className="text-2xl font-bold">{stats.totalInvoices}</p></div>
            </div>
          </div>
          <div className="rounded-xl border border-border bg-card p-4 shadow-sm">
            <div className="flex items-center gap-3">
              <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-success/10"><CheckCircle className="h-5 w-5 text-success" /></div>
              <div><p className="text-xs text-muted-foreground">Processed</p><p className="text-2xl font-bold">{stats.processed}</p></div>
            </div>
          </div>
          <div className="rounded-xl border border-border bg-card p-4 shadow-sm">
            <div className="flex items-center gap-3">
              <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-warning/10"><Clock className="h-5 w-5 text-warning" /></div>
              <div><p className="text-xs text-muted-foreground">Pending / Processing</p><p className="text-2xl font-bold">{stats.pendingReview}</p></div>
            </div>
          </div>
          <div className="rounded-xl border border-border bg-card p-4 shadow-sm">
            <div className="flex items-center gap-3">
              <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-blue-500/10"><DollarSign className="h-5 w-5 text-blue-500" /></div>
              <div><p className="text-xs text-muted-foreground">Total Amount</p><p className="text-2xl font-bold">{fmt(totalAmount)}</p></div>
            </div>
          </div>
        </div>

        {/* ── 2️⃣ EXPENSE OVERVIEW CHART ── */}
        <div className="rounded-xl border border-border bg-card p-6 shadow-sm">
          <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 mb-6">
            <div className="flex items-center gap-2">
              <BarChart3 className="h-5 w-5 text-primary" />
              <h3 className="text-lg font-semibold text-foreground">Expense Overview</h3>
            </div>
            <div className="flex items-center gap-1 bg-muted rounded-lg p-1">
              {(['daily', 'weekly', 'monthly'] as ChartRange[]).map(r => (
                <button key={r} onClick={() => setChartRange(r)} className={`px-3 py-1.5 text-xs font-medium rounded-md transition-colors capitalize ${chartRange === r ? 'bg-background text-foreground shadow-sm' : 'text-muted-foreground hover:text-foreground'}`}>{r}</button>
              ))}
            </div>
          </div>
          <div className="h-[260px]">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={chartData} margin={{ top: 5, right: 10, left: 0, bottom: 0 }}>
                <defs>
                  <linearGradient id="colorAmount" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="hsl(var(--primary))" stopOpacity={0.3} />
                    <stop offset="95%" stopColor="hsl(var(--primary))" stopOpacity={0} />
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" stroke="hsl(var(--border))" />
                <XAxis dataKey="label" tick={{ fontSize: 11, fill: 'hsl(var(--muted-foreground))' }} />
                <YAxis tick={{ fontSize: 11, fill: 'hsl(var(--muted-foreground))' }} tickFormatter={(v: number) => `₹${v >= 1000 ? `${(v / 1000).toFixed(0)}k` : v}`} />
                <Tooltip
                  contentStyle={{ backgroundColor: 'hsl(var(--card))', border: '1px solid hsl(var(--border))', borderRadius: '8px', color: 'hsl(var(--foreground))' }}
                  formatter={(value: number) => [`₹${value.toLocaleString('en-IN')}`, 'Amount']}
                />
                <Area type="monotone" dataKey="amount" stroke="hsl(var(--primary))" strokeWidth={2} fill="url(#colorAmount)" />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* ── 3️⃣ AI INSIGHTS + 7️⃣ PROCESSING QUEUE ── */}
        <div className="grid gap-4 lg:grid-cols-2">
          {/* Insights */}
          <div className="rounded-xl border border-border bg-card p-5 shadow-sm">
            <div className="flex items-center gap-2 mb-4">
              <Zap className="h-5 w-5 text-amber-500" />
              <h3 className="text-sm font-semibold uppercase tracking-wider text-muted-foreground">AI Insights & Alerts</h3>
            </div>
            <div className="space-y-3">
              {insights.map((insight, i) => (
                <div key={i} className={`flex items-start gap-3 rounded-lg p-3 ${insight.type === 'warning' ? 'bg-destructive/5 border border-destructive/10' : insight.type === 'tip' ? 'bg-success/5 border border-success/10' : 'bg-primary/5 border border-primary/10'}`}>
                  <insight.icon className={`h-4 w-4 mt-0.5 shrink-0 ${insight.color}`} />
                  <p className="text-sm text-foreground">{insight.text}</p>
                </div>
              ))}
            </div>
          </div>

          {/* Processing Queue */}
          <div className="rounded-xl border border-border bg-card p-5 shadow-sm">
            <div className="flex items-center gap-2 mb-4">
              <Timer className="h-5 w-5 text-blue-500" />
              <h3 className="text-sm font-semibold uppercase tracking-wider text-muted-foreground">Processing Queue</h3>
            </div>
            {processingQueue.length === 0 ? (
              <div className="flex flex-col items-center justify-center py-8 text-center">
                <CheckCircle className="h-10 w-10 text-success mb-3" />
                <p className="text-sm font-medium text-foreground">All caught up!</p>
                <p className="text-xs text-muted-foreground mt-1">No invoices currently processing</p>
              </div>
            ) : (
              <div className="space-y-2">
                {processingQueue.slice(0, 5).map(inv => (
                  <div key={inv.id} className="flex items-center gap-3 rounded-lg border border-border p-3">
                    <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-blue-500/10">
                      <Activity className="h-4 w-4 text-blue-500 animate-pulse" />
                    </div>
                    <div className="flex-1 min-w-0">
                      <p className="text-sm font-medium truncate">{inv.vendor_name || inv.invoice_number || 'Processing...'}</p>
                      <p className="text-xs text-muted-foreground">{inv.source === 'ai' ? 'AI extraction' : 'Manual'} • {new Date(inv.created_at).toLocaleDateString('en-IN')}</p>
                    </div>
                    <Badge variant="outline" className="bg-blue-500/10 text-blue-500 border-blue-500/20 text-[10px]">{inv.status}</Badge>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>

        {/* ── 5️⃣ TOP VENDORS ── */}
        {topVendors.length > 0 && (
          <div className="rounded-xl border border-border bg-card p-5 shadow-sm">
            <div className="flex items-center gap-2 mb-4">
              <Building2 className="h-5 w-5 text-purple-500" />
              <h3 className="text-sm font-semibold uppercase tracking-wider text-muted-foreground">Top Vendors</h3>
            </div>
            <div className="space-y-3">
              {topVendors.map(([name, amount], i) => {
                const pct = totalAmount > 0 ? (amount / totalAmount) * 100 : 0;
                return (
                  <div key={name} className="space-y-1.5">
                    <div className="flex items-center justify-between text-sm">
                      <div className="flex items-center gap-2">
                        <span className="flex h-6 w-6 items-center justify-center rounded-full bg-primary/10 text-[10px] font-bold text-primary">{i + 1}</span>
                        <span className="font-medium text-foreground">{name}</span>
                      </div>
                      <span className="font-semibold text-foreground">{fmt(amount)}</span>
                    </div>
                    <div className="h-2 w-full overflow-hidden rounded-full bg-muted">
                      <div className="h-full rounded-full bg-primary/60 transition-all duration-700" style={{ width: `${pct}%` }} />
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        )}

        {/* ── 8️⃣ FILTERS + 4️⃣ RECENT INVOICES TABLE ── */}
        <div className="rounded-xl border border-border bg-card p-5 shadow-sm space-y-4">
          <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
            <div className="flex items-center gap-2">
              <FileText className="h-5 w-5 text-primary" />
              <h3 className="text-lg font-semibold text-foreground">Recent Invoices</h3>
            </div>
            <Link to="/invoices" className="text-sm font-medium text-primary hover:underline">View all →</Link>
          </div>

          {/* Filters */}
          <div className="flex flex-wrap gap-3 items-center">
            <div className="relative">
              <Search className="absolute left-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-muted-foreground" />
              <Input placeholder="Search vendor..." value={searchVendor} onChange={e => setSearchVendor(e.target.value)} className="pl-9 h-9 w-[200px] text-sm" />
            </div>
            <select value={filterStatus} onChange={e => setFilterStatus(e.target.value)} className={selectClass}>
              <option value="all">All Status</option>
              <option value="processed">Processed</option>
              <option value="processing">Processing</option>
              <option value="pending">Pending</option>
              <option value="error">Error</option>
            </select>
            <Input type="date" value={filterDateFrom} onChange={e => setFilterDateFrom(e.target.value)} className="h-9 w-[160px] text-sm" />
          </div>

          {/* Table */}
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead>
                <tr className="border-b border-border">
                  <th className="text-left text-xs font-semibold uppercase text-muted-foreground py-3 px-3">Vendor</th>
                  <th className="text-left text-xs font-semibold uppercase text-muted-foreground py-3 px-3 hidden sm:table-cell">Invoice #</th>
                  <th className="text-right text-xs font-semibold uppercase text-muted-foreground py-3 px-3">Amount</th>
                  <th className="text-center text-xs font-semibold uppercase text-muted-foreground py-3 px-3">Status</th>
                  <th className="text-right text-xs font-semibold uppercase text-muted-foreground py-3 px-3 hidden md:table-cell">Date</th>
                </tr>
              </thead>
              <tbody>
                {filteredInvoices.length === 0 ? (
                  <tr><td colSpan={5} className="text-center py-8 text-muted-foreground text-sm">No invoices found</td></tr>
                ) : filteredInvoices.slice(0, 10).map(inv => (
                  <tr key={inv.id} className="border-b border-border/50 hover:bg-muted/30 transition-colors">
                    <td className="py-3 px-3">
                      <div className="flex items-center gap-2">
                        {inv.source === 'ai' ? <Bot className="h-4 w-4 text-purple-500 shrink-0" /> : <Pencil className="h-4 w-4 text-blue-500 shrink-0" />}
                        <span className="text-sm font-medium text-foreground truncate max-w-[180px]">{inv.vendor_name || 'Untitled'}</span>
                      </div>
                    </td>
                    <td className="py-3 px-3 hidden sm:table-cell"><span className="text-sm text-muted-foreground font-mono">{inv.invoice_number || '—'}</span></td>
                    <td className="py-3 px-3 text-right"><span className="text-sm font-semibold text-foreground">{inv.total_amount != null ? fmt(Number(inv.total_amount)) : '—'}</span></td>
                    <td className="py-3 px-3 text-center"><Badge variant="outline" className={`text-[10px] px-2 py-0 ${statusBg(inv.status)}`}>{inv.status}</Badge></td>
                    <td className="py-3 px-3 text-right hidden md:table-cell"><span className="text-xs text-muted-foreground">{new Date(inv.invoice_date || inv.created_at).toLocaleDateString('en-IN')}</span></td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </DashboardLayout>
  );
}