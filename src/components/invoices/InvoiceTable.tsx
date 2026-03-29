import { Invoice } from '@/services/api';
import { FileText, MoreHorizontal, Bot, Pencil } from 'lucide-react';
import { Badge } from '@/components/ui/badge';

interface InvoiceTableProps {
  invoices: Invoice[];
}

const statusStyles: Record<string, string> = {
  pending: 'bg-warning/10 text-warning border-warning/20',
  processing: 'bg-blue-500/10 text-blue-500 border-blue-500/20',
  processed: 'bg-success/10 text-success border-success/20',
  error: 'bg-destructive/10 text-destructive border-destructive/20',
};

const statusLabels: Record<string, string> = {
  pending: 'Pending',
  processing: 'Processing',
  processed: 'Processed',
  error: 'Error',
};

export function InvoiceTable({ invoices }: InvoiceTableProps) {
  const formatCurrency = (amount: number | null) => {
    if (amount == null) return '—';
    return new Intl.NumberFormat('en-IN', {
      style: 'currency',
      currency: 'INR',
      minimumFractionDigits: 0,
      maximumFractionDigits: 0,
    }).format(amount);
  };

  const formatDate = (dateString: string | null) => {
    if (!dateString) return '—';
    return new Date(dateString).toLocaleDateString('en-IN', {
      year: 'numeric',
      month: 'short',
      day: 'numeric',
    });
  };

  if (invoices.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center rounded-xl border border-dashed border-border py-16 text-center">
        <div className="flex h-16 w-16 items-center justify-center rounded-full bg-muted">
          <FileText className="h-8 w-8 text-muted-foreground" />
        </div>
        <h3 className="mt-4 text-lg font-medium text-foreground">No invoices yet</h3>
        <p className="mt-2 text-sm text-muted-foreground">
          Upload or create your first invoice to see it here
        </p>
      </div>
    );
  }

  return (
    <div className="overflow-hidden rounded-xl border border-border bg-card shadow-card">
      <table className="w-full">
        <thead>
          <tr className="border-b border-border bg-muted/50">
            <th className="px-6 py-4 text-left text-xs font-semibold uppercase tracking-wider text-muted-foreground">
              Invoice
            </th>
            <th className="px-6 py-4 text-left text-xs font-semibold uppercase tracking-wider text-muted-foreground">
              Vendor
            </th>
            <th className="px-6 py-4 text-left text-xs font-semibold uppercase tracking-wider text-muted-foreground">
              Amount
            </th>
            <th className="px-6 py-4 text-left text-xs font-semibold uppercase tracking-wider text-muted-foreground">
              Date
            </th>
            <th className="px-6 py-4 text-left text-xs font-semibold uppercase tracking-wider text-muted-foreground">
              Source
            </th>
            <th className="px-6 py-4 text-left text-xs font-semibold uppercase tracking-wider text-muted-foreground">
              Status
            </th>
            <th className="px-6 py-4 text-right text-xs font-semibold uppercase tracking-wider text-muted-foreground">
              Actions
            </th>
          </tr>
        </thead>
        <tbody className="divide-y divide-border">
          {invoices.map((invoice, index) => (
            <tr
              key={invoice.id}
              className="transition-colors hover:bg-muted/30"
              style={{
                animation: `fadeInUp 0.3s ease-out ${index * 60}ms both`,
              }}
            >
              <td className="px-6 py-4">
                <div className="flex items-center gap-3">
                  <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-primary/10">
                    <FileText className="h-5 w-5 text-primary" />
                  </div>
                  <div>
                    <span className="text-sm font-medium text-foreground">
                      {invoice.invoice_number || 'No number'}
                    </span>
                    {invoice.file_path && (
                      <p className="text-xs text-muted-foreground truncate max-w-[160px]">
                        {invoice.file_path.split('/').pop()}
                      </p>
                    )}
                  </div>
                </div>
              </td>
              <td className="px-6 py-4">
                <span className="text-sm text-foreground">
                  {invoice.vendor_name || '—'}
                </span>
              </td>
              <td className="px-6 py-4">
                <span className="text-sm font-semibold text-foreground">
                  {formatCurrency(invoice.total_amount)}
                </span>
              </td>
              <td className="px-6 py-4">
                <span className="text-sm text-muted-foreground">
                  {formatDate(invoice.invoice_date || invoice.created_at)}
                </span>
              </td>
              <td className="px-6 py-4">
                <Badge
                  variant="outline"
                  className={`font-medium ${invoice.source === 'ai'
                      ? 'bg-purple-500/10 text-purple-500 border-purple-500/20'
                      : 'bg-blue-500/10 text-blue-600 border-blue-500/20'
                    }`}
                >
                  {invoice.source === 'ai' ? (
                    <span className="flex items-center gap-1">
                      <Bot className="h-3 w-3" /> AI
                    </span>
                  ) : (
                    <span className="flex items-center gap-1">
                      <Pencil className="h-3 w-3" /> Manual
                    </span>
                  )}
                </Badge>
              </td>
              <td className="px-6 py-4">
                <Badge
                  variant="outline"
                  className={`${statusStyles[invoice.status] || statusStyles.pending} font-medium`}
                >
                  {statusLabels[invoice.status] || invoice.status}
                </Badge>
              </td>
              <td className="px-6 py-4 text-right">
                <button className="rounded-lg p-2 text-muted-foreground transition-colors hover:bg-muted hover:text-foreground">
                  <MoreHorizontal className="h-4 w-4" />
                </button>
              </td>
            </tr>
          ))}
        </tbody>
      </table>

      {/* Row fade-in animation */}
      <style>{`
        @keyframes fadeInUp {
          from {
            opacity: 0;
            transform: translateY(8px);
          }
          to {
            opacity: 1;
            transform: translateY(0);
          }
        }
      `}</style>
    </div>
  );
}
