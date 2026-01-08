import { useEffect, useState } from 'react';
import { DashboardLayout } from '@/components/layout/DashboardLayout';
import { InvoiceTable } from '@/components/invoices/InvoiceTable';
import { getInvoices, Invoice } from '@/services/api';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Search, Filter, Upload } from 'lucide-react';
import { Link } from 'react-router-dom';

export default function Invoices() {
  const [invoices, setInvoices] = useState<Invoice[]>([]);
  const [searchTerm, setSearchTerm] = useState('');

  useEffect(() => {
    const fetchInvoices = async () => {
      const result = await getInvoices();
      if (result.success && result.data) {
        setInvoices(result.data);
      }
    };

    fetchInvoices();
  }, []);

  const filteredInvoices = invoices.filter(
    (invoice) =>
      invoice.vendor.toLowerCase().includes(searchTerm.toLowerCase()) ||
      invoice.filename.toLowerCase().includes(searchTerm.toLowerCase())
  );

  return (
    <DashboardLayout title="Invoices">
      <div className="space-y-6">
        {/* Header */}
        <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <h2 className="text-2xl font-bold text-foreground">All Invoices</h2>
            <p className="text-muted-foreground">
              Manage and track all your uploaded invoices
            </p>
          </div>
          <Link to="/upload">
            <Button>
              <Upload className="mr-2 h-4 w-4" />
              Upload Invoice
            </Button>
          </Link>
        </div>

        {/* Filters */}
        <div className="flex flex-col gap-4 sm:flex-row sm:items-center">
          <div className="relative flex-1">
            <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
            <Input
              placeholder="Search invoices..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="pl-10"
            />
          </div>
          <Button variant="outline">
            <Filter className="mr-2 h-4 w-4" />
            Filters
          </Button>
        </div>

        {/* Table */}
        {filteredInvoices.length > 0 ? (
          <InvoiceTable invoices={filteredInvoices} />
        ) : (
          <div className="flex flex-col items-center justify-center rounded-xl border border-dashed border-border py-16 text-center">
            <div className="flex h-16 w-16 items-center justify-center rounded-full bg-muted">
              <Search className="h-8 w-8 text-muted-foreground" />
            </div>
            <h3 className="mt-4 text-lg font-medium text-foreground">No invoices found</h3>
            <p className="mt-2 text-muted-foreground">
              {searchTerm
                ? 'Try adjusting your search terms'
                : 'Upload your first invoice to get started'}
            </p>
            {!searchTerm && (
              <Link to="/upload" className="mt-4">
                <Button>
                  <Upload className="mr-2 h-4 w-4" />
                  Upload Invoice
                </Button>
              </Link>
            )}
          </div>
        )}

        {/* Pagination placeholder */}
        {filteredInvoices.length > 0 && (
          <div className="flex items-center justify-between">
            <p className="text-sm text-muted-foreground">
              Showing {filteredInvoices.length} of {invoices.length} invoices
            </p>
            <div className="flex gap-2">
              <Button variant="outline" size="sm" disabled>
                Previous
              </Button>
              <Button variant="outline" size="sm" disabled>
                Next
              </Button>
            </div>
          </div>
        )}
      </div>
    </DashboardLayout>
  );
}
