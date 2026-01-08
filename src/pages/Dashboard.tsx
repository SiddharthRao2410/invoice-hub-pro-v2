import { useEffect, useState } from 'react';
import { DashboardLayout } from '@/components/layout/DashboardLayout';
import { StatsCard } from '@/components/dashboard/StatsCard';
import { InvoiceTable } from '@/components/invoices/InvoiceTable';
import { getDashboardStats, getInvoices, DashboardStats, Invoice } from '@/services/api';
import { FileText, Clock, CheckCircle, DollarSign, Upload } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Link } from 'react-router-dom';

export default function Dashboard() {
  const [stats, setStats] = useState<DashboardStats | null>(null);
  const [invoices, setInvoices] = useState<Invoice[]>([]);

  useEffect(() => {
    const fetchData = async () => {
      const [statsResult, invoicesResult] = await Promise.all([
        getDashboardStats(),
        getInvoices(),
      ]);

      if (statsResult.success && statsResult.data) {
        setStats(statsResult.data);
      }

      if (invoicesResult.success && invoicesResult.data) {
        setInvoices(invoicesResult.data.slice(0, 5));
      }
    };

    fetchData();
  }, []);

  const formatCurrency = (amount: number) => {
    return new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency: 'USD',
      minimumFractionDigits: 0,
      maximumFractionDigits: 0,
    }).format(amount);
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
            value={stats?.totalInvoices || 0}
            icon={FileText}
            trend={{ value: 12, isPositive: true }}
            variant="primary"
          />
          <StatsCard
            title="Pending Review"
            value={stats?.pendingReview || 0}
            icon={Clock}
            variant="default"
          />
          <StatsCard
            title="Processed"
            value={stats?.processed || 0}
            icon={CheckCircle}
            trend={{ value: 8, isPositive: true }}
            variant="accent"
          />
          <StatsCard
            title="Total Amount"
            value={formatCurrency(stats?.totalAmount || 0)}
            icon={DollarSign}
            trend={{ value: 5, isPositive: true }}
            variant="default"
          />
        </div>

        {/* Recent Invoices */}
        <div className="space-y-4">
          <div className="flex items-center justify-between">
            <h3 className="text-lg font-semibold text-foreground">Recent Invoices</h3>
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
