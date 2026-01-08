import { Invoice } from '@/services/api';
import { FileText, MoreHorizontal } from 'lucide-react';
import { Badge } from '@/components/ui/badge';

interface InvoiceTableProps {
  invoices: Invoice[];
}

const statusStyles = {
  pending: 'bg-warning/10 text-warning border-warning/20',
  processed: 'bg-success/10 text-success border-success/20',
  error: 'bg-destructive/10 text-destructive border-destructive/20',
};

const statusLabels = {
  pending: 'Pending',
  processed: 'Processed',
  error: 'Error',
};

export function InvoiceTable({ invoices }: InvoiceTableProps) {
  const formatCurrency = (amount: number) => {
    return new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency: 'USD',
    }).format(amount);
  };

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'short',
      day: 'numeric',
    });
  };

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
              Due Date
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
              style={{ animationDelay: `${index * 50}ms` }}
            >
              <td className="px-6 py-4">
                <div className="flex items-center gap-3">
                  <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-primary/10">
                    <FileText className="h-5 w-5 text-primary" />
                  </div>
                  <span className="text-sm font-medium text-foreground">{invoice.filename}</span>
                </div>
              </td>
              <td className="px-6 py-4">
                <span className="text-sm text-foreground">{invoice.vendor}</span>
              </td>
              <td className="px-6 py-4">
                <span className="text-sm font-semibold text-foreground">
                  {formatCurrency(invoice.amount)}
                </span>
              </td>
              <td className="px-6 py-4">
                <span className="text-sm text-muted-foreground">{formatDate(invoice.date)}</span>
              </td>
              <td className="px-6 py-4">
                <span className="text-sm text-muted-foreground">{formatDate(invoice.dueDate)}</span>
              </td>
              <td className="px-6 py-4">
                <Badge
                  variant="outline"
                  className={`${statusStyles[invoice.status]} font-medium`}
                >
                  {statusLabels[invoice.status]}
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
    </div>
  );
}
