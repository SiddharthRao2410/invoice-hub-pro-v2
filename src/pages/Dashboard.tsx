import { useEffect, useState } from 'react';
import { DashboardLayout } from '@/components/layout/DashboardLayout';
import { StatsCard } from '@/components/dashboard/StatsCard';
import { InvoiceTable } from '@/components/invoices/InvoiceTable';
import { Invoice, DashboardStats, fetchInvoices, computeStats } from '@/services/api';
import {
  FileText,
  Clock,
  CheckCircle,
  DollarSign,
  Upload,
  Bot,
  Pencil,
  Activity,
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Link } from 'react-router-dom';
import { Badge } from '@/components/ui/badge';

export default function Dashboard() {
  const [stats, setStats] = useState<DashboardStats>({
    totalInvoices: 0,
    pendingReview: 0,
    processed: 0,
    totalAmount: 0,
  });

  const [invoices, setInvoices] = useState<Invoice[]>([]);
  const [allInvoices, setAllInvoices] = useState<Invoice[]>([]);

  const fetchData = async () => {
    const data = await fetchInvoices();
    setAllInvoices(data);
    setStats(computeStats(data));
    setInvoices(data.slice(0, 5));
  };

  useEffect(() => {
    fetchData();
    const interval = setInterval(fetchData, 5000);
    return () => clearInterval(interval);
  }, []);

  const formatCurrency = (amount: number) => {
    return new Intl.NumberFormat('en-IN', {
      style: 'currency',
      currency: 'INR',
      minimumFractionDigits: 0,
      maximumFractionDigits: 0,
    }).format(amount);
  };

  // Derived data for the new sections
  const aiCount = allInvoices.filter((i) => i.source === 'ai').length;
  const manualCount = allInvoices.filter((i) => i.source === 'manual').length;
  const recentActivity = allInvoices.slice(0, 6);

  const formatTimeAgo = (dateString: string) => {
    const diff = Date.now() - new Date(dateString).getTime();
    const mins = Math.floor(diff / 60000);
    if (mins < 1) return 'Just now';
    if (mins < 60) return `${mins}m ago`;
    const hrs = Math.floor(mins / 60);
    if (hrs < 24) return `${hrs}h ago`;
    const days = Math.floor(hrs / 24);
    return `${days}d ago`;
  };

  return (
    <DashboardLayout title="Dashboard">
      <div className="space-y-8">

        {/* Header */}
        <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <h2 className="text-2xl font-bold text-foreground">Overview</h2>
            <p className="text-muted-foreground">
              Track your invoice processing and payments
            </p>
          </div>
          <Link to="/upload">
            <Button>
              <Upload className="mr-2 h-4 w-4" />
              Upload Invoice
            </Button>
          </Link>
        </div>

        {/* Stats Grid */}
        <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
          <StatsCard
            title="Total Invoices"
            value={stats.totalInvoices}
            icon={FileText}
            variant="primary"
          />
          <StatsCard
            title="Pending / Processing"
            value={stats.pendingReview}
            icon={Clock}
            variant="default"
          />
          <StatsCard
            title="Processed"
            value={stats.processed}
            icon={CheckCircle}
            variant="success"
          />
          <StatsCard
            title="Total Amount"
            value={formatCurrency(stats.totalAmount)}
            icon={DollarSign}
            variant="accent"
          />
        </div>

        {/* Middle Row: Source Breakdown + Recent Activity */}
        <div className="grid gap-6 lg:grid-cols-2">

          {/* Source Breakdown */}
          <div className="rounded-xl border border-border bg-card p-6 shadow-card">
            <h3 className="text-sm font-semibold uppercase tracking-wider text-muted-foreground mb-4">
              Invoice Sources
            </h3>
            <div className="space-y-4">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-purple-500/10">
                    <Bot className="h-5 w-5 text-purple-500" />
                  </div>
                  <div>
                    <p className="text-sm font-medium text-foreground">AI Processed</p>
                    <p className="text-xs text-muted-foreground">Uploaded PDFs extracted by AI</p>
                  </div>
                </div>
                <span className="text-2xl font-bold text-foreground">{aiCount}</span>
              </div>
              <div className="h-px bg-border" />
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-blue-500/10">
                    <Pencil className="h-5 w-5 text-blue-500" />
                  </div>
                  <div>
                    <p className="text-sm font-medium text-foreground">Manual Entry</p>
                    <p className="text-xs text-muted-foreground">Created via invoice form</p>
                  </div>
                </div>
                <span className="text-2xl font-bold text-foreground">{manualCount}</span>
              </div>

              {/* Visual bar */}
              {stats.totalInvoices > 0 && (
                <div className="mt-4">
                  <div className="flex h-3 w-full overflow-hidden rounded-full bg-muted">
                    <div
                      className="rounded-l-full bg-purple-500 transition-all duration-700"
                      style={{
                        width: `${(aiCount / stats.totalInvoices) * 100}%`,
                      }}
                    />
                    <div
                      className="bg-blue-500 transition-all duration-700"
                      style={{
                        width: `${(manualCount / stats.totalInvoices) * 100}%`,
                      }}
                    />
                  </div>
                  <div className="mt-2 flex justify-between text-xs text-muted-foreground">
                    <span>AI: {stats.totalInvoices > 0 ? Math.round((aiCount / stats.totalInvoices) * 100) : 0}%</span>
                    <span>Manual: {stats.totalInvoices > 0 ? Math.round((manualCount / stats.totalInvoices) * 100) : 0}%</span>
                  </div>
                </div>
              )}
            </div>
          </div>

          {/* Recent Activity Timeline */}
          <div className="rounded-xl border border-border bg-card p-6 shadow-card">
            <div className="flex items-center gap-2 mb-4">
              <Activity className="h-4 w-4 text-muted-foreground" />
              <h3 className="text-sm font-semibold uppercase tracking-wider text-muted-foreground">
                Recent Activity
              </h3>
            </div>
            {recentActivity.length === 0 ? (
              <p className="text-sm text-muted-foreground py-8 text-center">
                No activity yet. Upload your first invoice!
              </p>
            ) : (
              <div className="space-y-0">
                {recentActivity.map((inv, i) => (
                  <div key={inv.id} className="flex items-start gap-3 relative pb-4">
                    {/* Timeline line */}
                    {i < recentActivity.length - 1 && (
                      <div className="absolute left-[15px] top-8 h-full w-px bg-border" />
                    )}
                    {/* Dot */}
                    <div
                      className={`mt-1 flex h-8 w-8 shrink-0 items-center justify-center rounded-full ${inv.status === 'processed'
                          ? 'bg-success/10'
                          : inv.status === 'processing'
                            ? 'bg-blue-500/10'
                            : inv.status === 'error'
                              ? 'bg-destructive/10'
                              : 'bg-warning/10'
                        }`}
                    >
                      {inv.source === 'ai' ? (
                        <Bot className={`h-4 w-4 ${inv.status === 'processed' ? 'text-success' :
                            inv.status === 'processing' ? 'text-blue-500' :
                              inv.status === 'error' ? 'text-destructive' :
                                'text-warning'
                          }`} />
                      ) : (
                        <Pencil className={`h-4 w-4 ${inv.status === 'processed' ? 'text-success' :
                            inv.status === 'processing' ? 'text-blue-500' :
                              inv.status === 'error' ? 'text-destructive' :
                                'text-warning'
                          }`} />
                      )}
                    </div>
                    {/* Content */}
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center justify-between gap-2">
                        <p className="text-sm font-medium text-foreground truncate">
                          {inv.vendor_name || inv.invoice_number || 'Untitled Invoice'}
                        </p>
                        <span className="text-xs text-muted-foreground whitespace-nowrap">
                          {formatTimeAgo(inv.created_at)}
                        </span>
                      </div>
                      <div className="flex items-center gap-2 mt-1">
                        <Badge
                          variant="outline"
                          className={`text-[10px] px-1.5 py-0 ${inv.status === 'processed' ? 'bg-success/10 text-success border-success/20' :
                              inv.status === 'processing' ? 'bg-blue-500/10 text-blue-500 border-blue-500/20' :
                                inv.status === 'error' ? 'bg-destructive/10 text-destructive border-destructive/20' :
                                  'bg-warning/10 text-warning border-warning/20'
                            }`}
                        >
                          {inv.status}
                        </Badge>
                        {inv.total_amount != null && (
                          <span className="text-xs text-muted-foreground">
                            ₹{Number(inv.total_amount).toLocaleString('en-IN')}
                          </span>
                        )}
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>

        {/* Recent Invoices */}
        <div className="space-y-4">
          <div className="flex items-center justify-between">
            <h3 className="text-lg font-semibold text-foreground">
              Recent Invoices
            </h3>
            <Link
              to="/invoices"
              className="text-sm font-medium text-primary hover:underline"
            >
              View all
            </Link>
          </div>

          <InvoiceTable invoices={invoices} />
        </div>

      </div>
    </DashboardLayout>
  );
}