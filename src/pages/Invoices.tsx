import { useEffect, useState } from 'react';
import { DashboardLayout } from '@/components/layout/DashboardLayout';
import { InvoiceTable } from '@/components/invoices/InvoiceTable';
import { Invoice, fetchInvoices } from '@/services/api';
import { useBusiness } from '@/contexts/BusinessContext';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Search, Filter, Upload, X } from 'lucide-react';
import { Link } from 'react-router-dom';

const STATUS_OPTIONS = ['All', 'Pending', 'Processing', 'Processed', 'Error', 'Overdue'] as const;

export default function Invoices() {
  const { activeBusiness } = useBusiness();
  const [invoices, setInvoices] = useState<Invoice[]>([]);
  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState<string>('All');
  const [showFilters, setShowFilters] = useState(false);
  const [dateFrom, setDateFrom] = useState('');
  const [dateTo, setDateTo] = useState('');

  const loadInvoices = async () => {
    const data = await fetchInvoices(activeBusiness?.id);
    setInvoices(data);
  };

  useEffect(() => {
    loadInvoices();
    const interval = setInterval(loadInvoices, 5000);
    return () => clearInterval(interval);
  }, [activeBusiness?.id]);

  const now = new Date();

  const filteredInvoices = invoices.filter((invoice) => {
    // Text search
    const matchesSearch =
      (invoice.vendor_name || '').toLowerCase().includes(searchTerm.toLowerCase()) ||
      (invoice.invoice_number || '').toLowerCase().includes(searchTerm.toLowerCase()) ||
      (invoice.customer_gstin || '').toLowerCase().includes(searchTerm.toLowerCase());

    // Status filter
    let matchesStatus = true;
    if (statusFilter === 'Overdue') {
      matchesStatus = !!invoice.due_date && new Date(invoice.due_date) < now && invoice.status !== 'processed';
    } else if (statusFilter !== 'All') {
      matchesStatus = invoice.status === statusFilter.toLowerCase();
    }

    // Date range
    let matchesDate = true;
    if (dateFrom) {
      matchesDate = matchesDate && (invoice.invoice_date || invoice.created_at) >= dateFrom;
    }
    if (dateTo) {
      matchesDate = matchesDate && (invoice.invoice_date || invoice.created_at) <= dateTo;
    }

    return matchesSearch && matchesStatus && matchesDate;
  });

  const clearFilters = () => {
    setStatusFilter('All');
    setDateFrom('');
    setDateTo('');
    setSearchTerm('');
  };

  const hasActiveFilters = statusFilter !== 'All' || dateFrom || dateTo || searchTerm;

  return (
    <DashboardLayout title="Invoices">
      <div className="space-y-6">
        {/* Header */}
        <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <h2 className="text-2xl font-bold text-foreground">All Invoices</h2>
            <p className="text-muted-foreground">
              Manage and track all your invoices
              {activeBusiness && ` for ${activeBusiness.name}`}
            </p>
          </div>
          <Link to="/upload">
            <Button>
              <Upload className="mr-2 h-4 w-4" />
              Upload Invoice
            </Button>
          </Link>
        </div>

        {/* Search + Filter Toggle */}
        <div className="flex flex-col gap-4 sm:flex-row sm:items-center">
          <div className="relative flex-1">
            <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
            <Input
              placeholder="Search by vendor, invoice number, or GSTIN..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="pl-10"
            />
          </div>
          <Button variant="outline" onClick={() => setShowFilters(!showFilters)}>
            <Filter className="mr-2 h-4 w-4" />
            Filters
            {hasActiveFilters && (
              <span className="ml-2 flex h-5 w-5 items-center justify-center rounded-full bg-primary text-[10px] text-primary-foreground">
                !
              </span>
            )}
          </Button>
        </div>

        {/* Filter Panel */}
        {showFilters && (
          <div className="rounded-xl border border-border bg-card p-5 shadow-sm space-y-4">
            <div className="flex items-center justify-between">
              <h4 className="text-sm font-semibold text-foreground">Filters</h4>
              {hasActiveFilters && (
                <button
                  onClick={clearFilters}
                  className="flex items-center gap-1 text-xs text-muted-foreground hover:text-foreground transition-colors"
                >
                  <X className="h-3 w-3" /> Clear all
                </button>
              )}
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              <div className="space-y-1.5">
                <label className="text-xs font-medium text-muted-foreground uppercase tracking-wider">Status</label>
                <div className="flex flex-wrap gap-2">
                  {STATUS_OPTIONS.map((opt) => (
                    <button
                      key={opt}
                      onClick={() => setStatusFilter(opt)}
                      className={`px-3 py-1.5 rounded-lg text-xs font-medium transition-colors ${statusFilter === opt
                          ? 'bg-primary text-primary-foreground'
                          : 'bg-muted text-muted-foreground hover:bg-muted/80'
                        }`}
                    >
                      {opt}
                    </button>
                  ))}
                </div>
              </div>
              <div className="space-y-1.5">
                <label className="text-xs font-medium text-muted-foreground uppercase tracking-wider">From Date</label>
                <Input type="date" value={dateFrom} onChange={(e) => setDateFrom(e.target.value)} />
              </div>
              <div className="space-y-1.5">
                <label className="text-xs font-medium text-muted-foreground uppercase tracking-wider">To Date</label>
                <Input type="date" value={dateTo} onChange={(e) => setDateTo(e.target.value)} />
              </div>
            </div>
          </div>
        )}

        {/* Table */}
        <InvoiceTable invoices={filteredInvoices} onRefresh={loadInvoices} />

        {/* Summary */}
        {filteredInvoices.length > 0 && (
          <div className="flex items-center justify-between">
            <p className="text-sm text-muted-foreground">
              Showing {filteredInvoices.length} of {invoices.length} invoices
            </p>
          </div>
        )}
      </div>
    </DashboardLayout>
  );
}
