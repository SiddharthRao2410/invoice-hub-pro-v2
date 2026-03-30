import { useState } from 'react';
import { Invoice, InvoiceItem, fetchInvoiceItems, deleteInvoice } from '@/services/api';
import { FileText, MoreHorizontal, Bot, Pencil, ChevronDown, ChevronUp, Download, Trash2, Eye, AlertTriangle } from 'lucide-react';
import { Badge } from '@/components/ui/badge';
import { generateInvoicePDF } from '@/utils/generateInvoicePDF';
import { useBusiness } from '@/contexts/BusinessContext';

interface InvoiceTableProps {
  invoices: Invoice[];
  onRefresh?: () => void;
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

export function InvoiceTable({ invoices, onRefresh }: InvoiceTableProps) {
  const { activeBusiness } = useBusiness();
  const [expandedRow, setExpandedRow] = useState<string | null>(null);
  const [rowItems, setRowItems] = useState<Record<string, InvoiceItem[]>>({});
  const [loadingItems, setLoadingItems] = useState<string | null>(null);
  const [actionMenu, setActionMenu] = useState<string | null>(null);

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

  const isOverdue = (invoice: Invoice) => {
    if (!invoice.due_date || invoice.status === 'processed') return false;
    return new Date(invoice.due_date) < new Date();
  };

  const toggleExpand = async (invoiceId: string) => {
    if (expandedRow === invoiceId) {
      setExpandedRow(null);
      return;
    }

    setExpandedRow(invoiceId);

    if (!rowItems[invoiceId]) {
      setLoadingItems(invoiceId);
      const items = await fetchInvoiceItems(invoiceId);
      setRowItems(prev => ({ ...prev, [invoiceId]: items }));
      setLoadingItems(null);
    }
  };

  const handleDownloadPDF = (invoice: Invoice) => {
    const items = rowItems[invoice.id] || [];
    const subtotal = invoice.subtotal || Number(invoice.total_amount) || 0;
    const taxAmount = invoice.tax_amount || 0;

    generateInvoicePDF({
      invoiceNumber: invoice.invoice_number || 'N/A',
      invoiceDate: invoice.invoice_date || new Date().toISOString().split('T')[0],
      dueDate: invoice.due_date || undefined,
      paymentTerms: invoice.payment_terms || undefined,
      customerName: invoice.vendor_name || 'Customer',
      customerGstin: invoice.customer_gstin || undefined,
      customerEmail: invoice.customer_email || undefined,
      customerPhone: invoice.customer_phone || undefined,
      customerAddress: invoice.customer_address || undefined,
      customerState: invoice.customer_state || undefined,
      items: items.map(i => ({
        name: i.product_name,
        quantity: i.quantity,
        price: i.unit_price,
        hsn_sac_code: i.hsn_sac_code || undefined,
        discount: i.discount || undefined,
        tax_rate: i.tax_rate || undefined,
      })),
      sellerState: invoice.seller_state || activeBusiness?.state || undefined,
      gstRate: invoice.gst_rate || 18,
      subtotal,
      taxAmount,
      discountAmount: invoice.discount_amount || undefined,
      grandTotal: Number(invoice.total_amount) || 0,
      notes: invoice.notes || undefined,
      business: activeBusiness,
    });
    setActionMenu(null);
  };

  const handleDelete = async (invoiceId: string) => {
    if (!confirm('Are you sure you want to delete this invoice?')) return;
    const success = await deleteInvoice(invoiceId);
    if (success && onRefresh) onRefresh();
    setActionMenu(null);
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
      <div className="overflow-x-auto">
        <table className="w-full">
          <thead>
            <tr className="border-b border-border bg-muted/50">
              <th className="px-4 py-4 text-left text-xs font-semibold uppercase tracking-wider text-muted-foreground w-8"></th>
              <th className="px-4 py-4 text-left text-xs font-semibold uppercase tracking-wider text-muted-foreground">
                Invoice
              </th>
              <th className="px-4 py-4 text-left text-xs font-semibold uppercase tracking-wider text-muted-foreground">
                Customer / Vendor
              </th>
              <th className="px-4 py-4 text-left text-xs font-semibold uppercase tracking-wider text-muted-foreground">
                Amount
              </th>
              <th className="px-4 py-4 text-left text-xs font-semibold uppercase tracking-wider text-muted-foreground">
                Tax
              </th>
              <th className="px-4 py-4 text-left text-xs font-semibold uppercase tracking-wider text-muted-foreground">
                Date
              </th>
              <th className="px-4 py-4 text-left text-xs font-semibold uppercase tracking-wider text-muted-foreground">
                Due Date
              </th>
              <th className="px-4 py-4 text-left text-xs font-semibold uppercase tracking-wider text-muted-foreground">
                Terms
              </th>
              <th className="px-4 py-4 text-left text-xs font-semibold uppercase tracking-wider text-muted-foreground">
                Source
              </th>
              <th className="px-4 py-4 text-left text-xs font-semibold uppercase tracking-wider text-muted-foreground">
                Status
              </th>
              <th className="px-4 py-4 text-right text-xs font-semibold uppercase tracking-wider text-muted-foreground">
                Actions
              </th>
            </tr>
          </thead>
          <tbody className="divide-y divide-border">
            {invoices.map((invoice, index) => (
              <>
                <tr
                  key={invoice.id}
                  className={`transition-colors hover:bg-muted/30 ${isOverdue(invoice) ? 'bg-destructive/5' : ''}`}
                  style={{
                    animation: `fadeInUp 0.3s ease-out ${index * 60}ms both`,
                  }}
                >
                  {/* Expand toggle */}
                  <td className="px-4 py-4">
                    <button
                      onClick={() => toggleExpand(invoice.id)}
                      className="rounded-md p-1 text-muted-foreground hover:bg-muted hover:text-foreground transition-colors"
                    >
                      {expandedRow === invoice.id ? (
                        <ChevronUp className="h-4 w-4" />
                      ) : (
                        <ChevronDown className="h-4 w-4" />
                      )}
                    </button>
                  </td>

                  {/* Invoice # */}
                  <td className="px-4 py-4">
                    <div className="flex items-center gap-3">
                      <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-primary/10">
                        <FileText className="h-5 w-5 text-primary" />
                      </div>
                      <div>
                        <span className="text-sm font-medium text-foreground">
                          {invoice.invoice_number || 'No number'}
                        </span>
                        {invoice.file_path && (
                          <p className="text-xs text-muted-foreground truncate max-w-[120px]">
                            {invoice.file_path.split('/').pop()}
                          </p>
                        )}
                      </div>
                    </div>
                  </td>

                  {/* Customer/Vendor */}
                  <td className="px-4 py-4">
                    <div>
                      <span className="text-sm font-medium text-foreground">
                        {invoice.vendor_name || '—'}
                      </span>
                      {invoice.customer_gstin && (
                        <p className="text-xs text-muted-foreground">
                          GSTIN: {invoice.customer_gstin}
                        </p>
                      )}
                    </div>
                  </td>

                  {/* Amount */}
                  <td className="px-4 py-4">
                    <span className="text-sm font-semibold text-foreground">
                      {formatCurrency(invoice.total_amount)}
                    </span>
                    {invoice.subtotal && invoice.subtotal !== invoice.total_amount && (
                      <p className="text-xs text-muted-foreground">
                        Sub: {formatCurrency(invoice.subtotal)}
                      </p>
                    )}
                  </td>

                  {/* Tax */}
                  <td className="px-4 py-4">
                    <span className="text-sm text-muted-foreground">
                      {invoice.tax_amount ? formatCurrency(invoice.tax_amount) : '—'}
                    </span>
                    {invoice.gst_rate && (
                      <p className="text-xs text-muted-foreground">{invoice.gst_rate}% GST</p>
                    )}
                  </td>

                  {/* Invoice Date */}
                  <td className="px-4 py-4">
                    <span className="text-sm text-muted-foreground">
                      {formatDate(invoice.invoice_date || invoice.created_at)}
                    </span>
                  </td>

                  {/* Due Date */}
                  <td className="px-4 py-4">
                    <div className="flex items-center gap-1.5">
                      <span className={`text-sm ${isOverdue(invoice) ? 'text-destructive font-medium' : 'text-muted-foreground'}`}>
                        {formatDate(invoice.due_date)}
                      </span>
                      {isOverdue(invoice) && (
                        <AlertTriangle className="h-3.5 w-3.5 text-destructive" />
                      )}
                    </div>
                  </td>

                  {/* Payment Terms */}
                  <td className="px-4 py-4">
                    <span className="text-sm text-muted-foreground">
                      {invoice.payment_terms || '—'}
                    </span>
                  </td>

                  {/* Source */}
                  <td className="px-4 py-4">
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

                  {/* Status */}
                  <td className="px-4 py-4">
                    <div className="flex flex-col gap-1">
                      <Badge
                        variant="outline"
                        className={`${statusStyles[invoice.status] || statusStyles.pending} font-medium`}
                      >
                        {statusLabels[invoice.status] || invoice.status}
                      </Badge>
                      {isOverdue(invoice) && (
                        <Badge variant="outline" className="bg-destructive/10 text-destructive border-destructive/20 text-[10px]">
                          Overdue
                        </Badge>
                      )}
                    </div>
                  </td>

                  {/* Actions */}
                  <td className="px-4 py-4 text-right">
                    <div className="relative">
                      <button
                        onClick={() => setActionMenu(actionMenu === invoice.id ? null : invoice.id)}
                        className="rounded-lg p-2 text-muted-foreground transition-colors hover:bg-muted hover:text-foreground"
                      >
                        <MoreHorizontal className="h-4 w-4" />
                      </button>

                      {actionMenu === invoice.id && (
                        <div className="absolute right-0 top-10 z-50 w-44 rounded-xl border border-border bg-card p-1 shadow-lg">
                          <button
                            onClick={() => { toggleExpand(invoice.id); setActionMenu(null); }}
                            className="flex w-full items-center gap-2 rounded-lg px-3 py-2 text-sm text-foreground hover:bg-muted transition-colors"
                          >
                            <Eye className="h-4 w-4" /> View Details
                          </button>
                          <button
                            onClick={() => handleDownloadPDF(invoice)}
                            className="flex w-full items-center gap-2 rounded-lg px-3 py-2 text-sm text-foreground hover:bg-muted transition-colors"
                          >
                            <Download className="h-4 w-4" /> Download PDF
                          </button>
                          <div className="my-1 h-px bg-border" />
                          <button
                            onClick={() => handleDelete(invoice.id)}
                            className="flex w-full items-center gap-2 rounded-lg px-3 py-2 text-sm text-destructive hover:bg-destructive/10 transition-colors"
                          >
                            <Trash2 className="h-4 w-4" /> Delete
                          </button>
                        </div>
                      )}
                    </div>
                  </td>
                </tr>

                {/* Expanded Row: Line Items */}
                {expandedRow === invoice.id && (
                  <tr key={`${invoice.id}-expanded`}>
                    <td colSpan={11} className="px-6 py-4 bg-muted/20">
                      {loadingItems === invoice.id ? (
                        <div className="text-sm text-muted-foreground py-4 text-center">Loading items...</div>
                      ) : (rowItems[invoice.id] || []).length === 0 ? (
                        <div className="text-sm text-muted-foreground py-4 text-center">No line items found</div>
                      ) : (
                        <div className="space-y-3">
                          <h4 className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">Line Items</h4>
                          <table className="w-full text-sm">
                            <thead>
                              <tr className="text-xs text-muted-foreground uppercase tracking-wider">
                                <th className="text-left py-2 px-3">Product / Service</th>
                                <th className="text-left py-2 px-3">HSN/SAC</th>
                                <th className="text-right py-2 px-3">Qty</th>
                                <th className="text-right py-2 px-3">Rate</th>
                                <th className="text-right py-2 px-3">Amount</th>
                              </tr>
                            </thead>
                            <tbody>
                              {(rowItems[invoice.id] || []).map((item) => (
                                <tr key={item.id} className="border-t border-border/50">
                                  <td className="py-2 px-3 text-foreground">{item.product_name}</td>
                                  <td className="py-2 px-3 text-muted-foreground">{item.hsn_sac_code || '—'}</td>
                                  <td className="py-2 px-3 text-right text-foreground">{item.quantity}</td>
                                  <td className="py-2 px-3 text-right text-foreground">{formatCurrency(item.unit_price)}</td>
                                  <td className="py-2 px-3 text-right font-medium text-foreground">{formatCurrency(item.total_price)}</td>
                                </tr>
                              ))}
                            </tbody>
                          </table>

                          {/* Invoice details row */}
                          <div className="flex flex-wrap gap-6 pt-3 border-t border-border/50 text-xs text-muted-foreground">
                            {invoice.payment_terms && <span><strong>Terms:</strong> {invoice.payment_terms}</span>}
                            {invoice.customer_gstin && <span><strong>Customer GSTIN:</strong> {invoice.customer_gstin}</span>}
                            {invoice.seller_state && <span><strong>Seller State:</strong> {invoice.seller_state}</span>}
                            {invoice.customer_state && <span><strong>Customer State:</strong> {invoice.customer_state}</span>}
                            {invoice.notes && <span><strong>Notes:</strong> {invoice.notes}</span>}
                          </div>
                        </div>
                      )}
                    </td>
                  </tr>
                )}
              </>
            ))}
          </tbody>
        </table>
      </div>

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
