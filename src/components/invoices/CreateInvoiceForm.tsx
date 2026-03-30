import { useEffect, useState } from 'react';
import { useBusiness } from '@/contexts/BusinessContext';
import { useAuth } from '@/contexts/AuthContext';
import { supabase } from '@/lib/supabase';
import { Product, Client, fetchProducts, fetchClients, getNextInvoiceNumber } from '@/services/api';
import { generateInvoicePDF } from '@/utils/generateInvoicePDF';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import {
  PlusCircle, Trash2, Download, Printer, Search, CheckCircle, Package, Users,
} from 'lucide-react';
import { useToast } from '@/hooks/use-toast';

interface LineItem {
  name: string;
  quantity: number;
  price: number;
  hsn_sac_code: string;
  discount: number;
  tax_rate: number;
}

const INDIAN_STATES = [
  '', 'Andhra Pradesh', 'Arunachal Pradesh', 'Assam', 'Bihar', 'Chhattisgarh', 'Delhi', 'Goa',
  'Gujarat', 'Haryana', 'Himachal Pradesh', 'Jharkhand', 'Karnataka', 'Kerala', 'Madhya Pradesh',
  'Maharashtra', 'Manipur', 'Meghalaya', 'Mizoram', 'Nagaland', 'Odisha', 'Punjab', 'Rajasthan',
  'Sikkim', 'Tamil Nadu', 'Telangana', 'Tripura', 'Uttar Pradesh', 'Uttarakhand', 'West Bengal',
];

export function CreateInvoiceForm() {
  const { toast } = useToast();
  const { user } = useAuth();
  const { activeBusiness } = useBusiness();

  // ── Catalogs ──
  const [products, setProducts] = useState<Product[]>([]);
  const [clients, setClients] = useState<Client[]>([]);
  const [productSearch, setProductSearch] = useState('');
  const [showProductPicker, setShowProductPicker] = useState(false);

  // ── Invoice Header ──
  const [invoiceNumber, setInvoiceNumber] = useState('');
  const now = new Date();
  const [invoiceDate] = useState(now.toISOString().split('T')[0]);
  const [invoiceTime] = useState(now.toLocaleTimeString('en-IN', { hour: '2-digit', minute: '2-digit' }));
  const [dueDate, setDueDate] = useState('');
  const [paymentTerms, setPaymentTerms] = useState('Due on Receipt');

  // ── Customer ──
  const [selectedClientId, setSelectedClientId] = useState('');
  const [customerName, setCustomerName] = useState('');
  const [customerGstin, setCustomerGstin] = useState('');
  const [customerEmail, setCustomerEmail] = useState('');
  const [customerPhone, setCustomerPhone] = useState('');
  const [customerAddress, setCustomerAddress] = useState('');
  const [customerState, setCustomerState] = useState('');

  // ── Line Items ──
  const [items, setItems] = useState<LineItem[]>([{ name: '', quantity: 1, price: 0, hsn_sac_code: '', discount: 0, tax_rate: activeBusiness?.gstin ? 18 : 0 }]);

  // ── Notes ──
  const [notes, setNotes] = useState('');
  const [termsAndConditions, setTermsAndConditions] = useState('');

  // ── State ──
  const [saving, setSaving] = useState(false);
  const [savedInvoiceData, setSavedInvoiceData] = useState<{ id: string; number: string } | null>(null);

  // Load catalogs + auto-increment
  useEffect(() => {
    if (!activeBusiness) return;
    fetchProducts(activeBusiness.id).then(setProducts);
    fetchClients(activeBusiness.id).then(setClients);
    getNextInvoiceNumber(activeBusiness.id).then(setInvoiceNumber);
    if (activeBusiness.terms_and_conditions) setTermsAndConditions(activeBusiness.terms_and_conditions);
  }, [activeBusiness?.id]);

  // Client selection
  const handleSelectClient = (id: string) => {
    setSelectedClientId(id);
    if (!id) { setCustomerName(''); setCustomerGstin(''); setCustomerEmail(''); setCustomerPhone(''); setCustomerAddress(''); setCustomerState(''); return; }
    const c = clients.find(cl => cl.id === id);
    if (c) {
      setCustomerName(c.name);
      setCustomerGstin(c.gstin || '');
      setCustomerEmail(c.email || '');
      setCustomerPhone(c.phone || '');
      setCustomerAddress([c.address, c.city, c.pincode].filter(Boolean).join(', ') || '');
      setCustomerState(c.state || '');
    }
  };

  // Quick-add product to line items
  const handleAddProduct = (p: Product) => {
    setItems(prev => [...prev, {
      name: p.name,
      quantity: 1,
      price: p.default_price,
      hsn_sac_code: p.hsn_sac_code || '',
      discount: 0,
      tax_rate: p.tax_rate || 18,
    }]);
    setShowProductPicker(false);
    setProductSearch('');
  };

  // Item CRUD
  const updateItem = (index: number, field: keyof LineItem, value: string | number) => {
    setItems(prev => prev.map((item, i) => i === index ? { ...item, [field]: value } : item));
  };
  const removeItem = (index: number) => { if (items.length > 1) setItems(prev => prev.filter((_, i) => i !== index)); };
  const addEmptyItem = () => setItems(prev => [...prev, { name: '', quantity: 1, price: 0, hsn_sac_code: '', discount: 0, tax_rate: activeBusiness?.gstin ? 18 : 0 }]);

  // Calculations
  const subtotal = items.reduce((sum, item) => sum + (item.quantity * item.price - item.discount), 0);
  const avgTaxRate = items.length > 0 ? items.reduce((sum, item) => sum + item.tax_rate, 0) / items.length : 18;
  const taxAmount = items.reduce((sum, item) => {
    const lineTotal = item.quantity * item.price - item.discount;
    return sum + (lineTotal * item.tax_rate / 100);
  }, 0);
  const grandTotal = subtotal + taxAmount;

  // Save
  const handleSave = async () => {
    if (!user || !activeBusiness) return;
    if (!customerName.trim()) { toast({ variant: 'destructive', title: 'Customer name required' }); return; }
    if (items.some(i => !i.name.trim())) { toast({ variant: 'destructive', title: 'All items must have a name' }); return; }

    setSaving(true);
    try {
      const { data: inv, error } = await supabase.from('invoices').insert({
        user_id: user.id,
        business_id: activeBusiness.id,
        vendor_name: customerName,
        invoice_number: invoiceNumber,
        invoice_date: invoiceDate,
        invoice_time: invoiceTime,
        due_date: dueDate || null,
        total_amount: grandTotal,
        subtotal,
        tax_amount: taxAmount,
        discount_amount: items.reduce((s, i) => s + i.discount, 0),
        status: 'processed',
        source: 'manual',
        payment_terms: paymentTerms,
        notes: notes || null,
        customer_gstin: customerGstin || null,
        customer_email: customerEmail || null,
        customer_phone: customerPhone || null,
        customer_address: customerAddress || null,
        seller_state: activeBusiness.state || null,
        customer_state: customerState || null,
        gst_rate: avgTaxRate,
        currency: 'INR',
        client_id: selectedClientId || null,
      }).select().single();

      if (error) { console.error('Save invoice error:', error); toast({ variant: 'destructive', title: 'Failed to save', description: error.message }); return; }

      // Save line items
      const itemRows = items.map(item => ({
        invoice_id: inv.id,
        user_id: user.id,
        product_name: item.name,
        quantity: item.quantity,
        unit_price: item.price,
        total_price: item.quantity * item.price,
        hsn_sac_code: item.hsn_sac_code || null,
        discount: item.discount,
        tax_rate: item.tax_rate,
        description: null,
      }));

      await supabase.from('invoice_items').insert(itemRows);

      setSavedInvoiceData({ id: inv.id, number: invoiceNumber });
      toast({ title: '✅ Invoice Saved!', description: `${invoiceNumber} — ₹${grandTotal.toLocaleString('en-IN')}` });
    } catch (err) {
      console.error(err);
      toast({ variant: 'destructive', title: 'Something went wrong' });
    } finally {
      setSaving(false);
    }
  };

  // PDF
  const handleDownloadPDF = () => {
    generateInvoicePDF({
      invoiceNumber,
      invoiceDate,
      dueDate: dueDate || undefined,
      paymentTerms,
      customerName,
      customerGstin: customerGstin || undefined,
      customerEmail: customerEmail || undefined,
      customerPhone: customerPhone || undefined,
      customerAddress: customerAddress || undefined,
      customerState: customerState || undefined,
      items: items.map(i => ({ name: i.name, quantity: i.quantity, price: i.price, hsn_sac_code: i.hsn_sac_code })),
      sellerState: activeBusiness?.state || undefined,
      gstRate: avgTaxRate,
      subtotal,
      taxAmount,
      discountAmount: items.reduce((s, i) => s + i.discount, 0),
      grandTotal,
      notes: notes || undefined,
      business: activeBusiness,
    });
  };

  const handlePrint = () => { handleDownloadPDF(); };

  const filteredProducts = products.filter(p => p.name.toLowerCase().includes(productSearch.toLowerCase()));
  const selectClass = "w-full flex h-10 items-center rounded-md border border-input bg-background px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-ring";

  // ── SUCCESS VIEW ──
  if (savedInvoiceData) {
    return (
      <div className="flex flex-col items-center justify-center py-20 space-y-6 text-center">
        <div className="flex h-20 w-20 items-center justify-center rounded-full bg-success/10">
          <CheckCircle className="h-10 w-10 text-success" />
        </div>
        <div>
          <h2 className="text-2xl font-bold text-foreground">Invoice Created!</h2>
          <p className="text-muted-foreground mt-1">{savedInvoiceData.number} — ₹{grandTotal.toLocaleString('en-IN')}</p>
        </div>
        <div className="flex gap-3">
          <Button onClick={handleDownloadPDF} variant="outline" className="gap-2">
            <Download className="h-4 w-4" /> Download PDF
          </Button>
          <Button onClick={handlePrint} variant="outline" className="gap-2">
            <Printer className="h-4 w-4" /> Print
          </Button>
          <Button onClick={() => {
            setSavedInvoiceData(null);
            setItems([{ name: '', quantity: 1, price: 0, hsn_sac_code: '', discount: 0, tax_rate: activeBusiness?.gstin ? 18 : 0 }]);
            setCustomerName(''); setCustomerGstin(''); setCustomerEmail(''); setCustomerPhone(''); setCustomerAddress(''); setCustomerState('');
            setSelectedClientId(''); setNotes('');
            getNextInvoiceNumber(activeBusiness!.id).then(setInvoiceNumber);
          }}>
            Create Another
          </Button>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* ── HEADER: Invoice # + Date/Time ── */}
      <div className="flex flex-col sm:flex-row sm:items-end sm:justify-between gap-4 rounded-xl border border-border bg-card p-5">
        <div className="flex items-center gap-4">
          <div>
            <Label className="text-xs text-muted-foreground">Invoice Number</Label>
            <Input value={invoiceNumber} onChange={(e) => setInvoiceNumber(e.target.value)} className="mt-1 font-mono text-lg font-bold max-w-[220px]" />
          </div>
        </div>
        <div className="flex items-center gap-4 text-sm text-muted-foreground">
          <div className="text-right">
            <p className="text-xs text-muted-foreground">Date</p>
            <p className="font-semibold text-foreground">{invoiceDate}</p>
          </div>
          <div className="text-right">
            <p className="text-xs text-muted-foreground">Time</p>
            <p className="font-semibold text-foreground">{invoiceTime}</p>
          </div>
        </div>
      </div>

      {/* ── CUSTOMER (with quick-select) ── */}
      <div className="rounded-xl border border-border bg-card p-5 space-y-4">
        <div className="flex items-center gap-2">
          <Users className="h-4 w-4 text-muted-foreground" />
          <h3 className="text-sm font-semibold uppercase tracking-wider text-muted-foreground">Customer / Bill To</h3>
        </div>

        {clients.length > 0 && (
          <div className="space-y-2">
            <Label>Quick Select Saved Client</Label>
            <select value={selectedClientId} onChange={(e) => handleSelectClient(e.target.value)} className={selectClass}>
              <option value="">— Type manually —</option>
              {clients.map(c => <option key={c.id} value={c.id}>{c.name}{c.gstin ? ` (${c.gstin})` : ''}</option>)}
            </select>
          </div>
        )}

        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <div className="space-y-2">
            <Label>Customer Name *</Label>
            <Input value={customerName} onChange={(e) => setCustomerName(e.target.value)} placeholder="Customer / Company name" />
          </div>
          <div className="space-y-2">
            <Label>GSTIN</Label>
            <Input value={customerGstin} onChange={(e) => setCustomerGstin(e.target.value)} placeholder="22AAAAA0000A1Z5" maxLength={15} />
          </div>
          <div className="space-y-2">
            <Label>State</Label>
            <select value={customerState} onChange={(e) => setCustomerState(e.target.value)} className={selectClass}>
              {INDIAN_STATES.map(s => <option key={s} value={s}>{s || 'Select'}</option>)}
            </select>
          </div>
          <div className="space-y-2">
            <Label>Email</Label>
            <Input type="email" value={customerEmail} onChange={(e) => setCustomerEmail(e.target.value)} />
          </div>
          <div className="space-y-2">
            <Label>Phone</Label>
            <Input value={customerPhone} onChange={(e) => setCustomerPhone(e.target.value)} />
          </div>
          <div className="space-y-2">
            <Label>Address</Label>
            <Input value={customerAddress} onChange={(e) => setCustomerAddress(e.target.value)} />
          </div>
        </div>
      </div>

      {/* ── LINE ITEMS (with product picker) ── */}
      <div className="rounded-xl border border-border bg-card p-5 space-y-4">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Package className="h-4 w-4 text-muted-foreground" />
            <h3 className="text-sm font-semibold uppercase tracking-wider text-muted-foreground">Items</h3>
          </div>
          <div className="flex gap-2">
            {products.length > 0 && (
              <Button variant="outline" size="sm" onClick={() => setShowProductPicker(!showProductPicker)} className="gap-1.5 text-xs">
                <Search className="h-3.5 w-3.5" /> From Catalog
              </Button>
            )}
            <Button variant="outline" size="sm" onClick={addEmptyItem} className="gap-1.5 text-xs">
              <PlusCircle className="h-3.5 w-3.5" /> Add Row
            </Button>
          </div>
        </div>

        {/* Quick product picker */}
        {showProductPicker && (
          <div className="rounded-lg border border-primary/20 bg-primary/5 p-4 space-y-3">
            <Input placeholder="Search products..." value={productSearch} onChange={(e) => setProductSearch(e.target.value)} className="bg-background" autoFocus />
            <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-2 max-h-40 overflow-y-auto">
              {filteredProducts.map(p => (
                <button
                  key={p.id}
                  onClick={() => handleAddProduct(p)}
                  className="flex flex-col items-start rounded-lg border border-border bg-background p-2.5 text-left hover:border-primary/30 hover:bg-primary/5 transition-colors"
                >
                  <span className="text-sm font-medium text-foreground truncate w-full">{p.name}</span>
                  <span className="text-xs text-muted-foreground">₹{Number(p.default_price).toLocaleString('en-IN')}</span>
                </button>
              ))}
              {filteredProducts.length === 0 && <p className="col-span-full text-sm text-muted-foreground text-center py-4">No products match</p>}
            </div>
          </div>
        )}

        {/* Items table */}
        <div className="space-y-2">
          {/* Header */}
          <div className="hidden md:grid grid-cols-[2fr_80px_100px_80px_100px_40px] gap-2 px-2 text-xs font-semibold uppercase text-muted-foreground">
            <span>Item</span><span>Qty</span><span>Price (₹)</span><span>Tax %</span><span>Total</span><span></span>
          </div>

          {items.map((item, idx) => (
            <div key={idx} className="grid grid-cols-1 md:grid-cols-[2fr_80px_100px_80px_100px_40px] gap-2 items-center rounded-lg border border-border px-2 py-2.5">
              <Input value={item.name} onChange={(e) => updateItem(idx, 'name', e.target.value)} placeholder="Item name" className="text-sm" />
              <Input type="number" min={1} value={item.quantity} onChange={(e) => updateItem(idx, 'quantity', Number(e.target.value))} className="text-sm" />
              <Input type="number" min={0} value={item.price} onChange={(e) => updateItem(idx, 'price', Number(e.target.value))} className="text-sm" />
              <Input type="number" min={0} value={item.tax_rate} onChange={(e) => updateItem(idx, 'tax_rate', Number(e.target.value))} className="text-sm" />
              <div className="text-sm font-semibold text-foreground px-2">
                ₹{((item.quantity * item.price - item.discount) * (1 + item.tax_rate / 100)).toLocaleString('en-IN', { maximumFractionDigits: 2 })}
              </div>
              <button onClick={() => removeItem(idx)} className="text-muted-foreground hover:text-destructive transition-colors p-1">
                <Trash2 className="h-4 w-4" />
              </button>
            </div>
          ))}
        </div>

        {/* Totals */}
        <div className="ml-auto max-w-xs space-y-2 text-sm">
          <div className="flex justify-between"><span className="text-muted-foreground">Subtotal</span><span className="font-medium">₹{subtotal.toLocaleString('en-IN')}</span></div>
          <div className="flex justify-between"><span className="text-muted-foreground">Tax</span><span className="font-medium">₹{taxAmount.toLocaleString('en-IN', { maximumFractionDigits: 2 })}</span></div>
          <div className="flex justify-between border-t border-border pt-2 text-base font-bold"><span>Total</span><span>₹{grandTotal.toLocaleString('en-IN', { maximumFractionDigits: 2 })}</span></div>
        </div>
      </div>

      {/* ── TERMS / NOTES / PAYMENT ── */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <div className="space-y-2">
          <Label>Payment Terms</Label>
          <select value={paymentTerms} onChange={(e) => setPaymentTerms(e.target.value)} className={selectClass}>
            <option>Due on Receipt</option><option>Net 15</option><option>Net 30</option><option>Net 45</option><option>Net 60</option><option>Net 90</option>
          </select>
        </div>
        <div className="space-y-2">
          <Label>Due Date</Label>
          <Input type="date" value={dueDate} onChange={(e) => setDueDate(e.target.value)} />
        </div>
        <div className="space-y-2">
          <Label>Notes</Label>
          <Textarea rows={2} value={notes} onChange={(e) => setNotes(e.target.value)} placeholder="Thank you for your business!" />
        </div>
      </div>

      {/* ── ACTIONS ── */}
      <div className="flex flex-wrap gap-3 justify-end">
        <Button variant="outline" onClick={handleDownloadPDF} className="gap-2"><Download className="h-4 w-4" /> Preview PDF</Button>
        <Button onClick={handleSave} disabled={saving} className="gap-2">
          {saving ? 'Saving...' : 'Save & Generate Invoice'}
        </Button>
      </div>
    </div>
  );
}
