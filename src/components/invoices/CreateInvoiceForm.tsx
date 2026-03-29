import { useState } from "react";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { supabase } from "@/lib/supabase";

/* ================= DEV MODE ================= */
const DEV_USER_ID = "dev-user-001";

type InvoiceStatus = "Draft" | "Sent" | "Paid" | "Overdue";

/* ================= HELPERS ================= */
function generateInvoiceNumber() {
  const year = new Date().getFullYear();
  const key = `invoice_counter_${year}`;
  const last = Number(localStorage.getItem(key) || "0") + 1;
  localStorage.setItem(key, String(last));
  return `INV-${year}-${String(last).padStart(3, "0")}`;
}

/* ================= DB SAVE ================= */
async function saveInvoiceToDB(payload: {
  customerName: string;
  invoiceDate: string;
  invoiceNumber: string;
  items: { name: string; quantity: number; price: number }[];
}) {
  const totalAmount = payload.items.reduce(
    (sum, i) => sum + i.quantity * i.price,
    0
  );

  // 1️⃣ Insert invoice
  const { data: invoice, error: invoiceError } = await supabase
    .from("invoices")
    .insert({
      user_id: DEV_USER_ID,
      vendor_name: payload.customerName,
      invoice_number: payload.invoiceNumber,
      invoice_date: payload.invoiceDate,
      total_amount: totalAmount,
      source: "manual",
      status: "pending",
    })
    .select()
    .single();

  if (invoiceError) throw invoiceError;

  // 2️⃣ Insert items
  const itemsPayload = payload.items.map((item) => ({
    invoice_id: invoice.id,
    user_id: DEV_USER_ID,
    product_name: item.name,
    quantity: item.quantity,
    unit_price: item.price,
    total_price: item.quantity * item.price,
  }));

  const { error: itemsError } = await supabase
    .from("invoice_items")
    .insert(itemsPayload);

  if (itemsError) throw itemsError;

  return invoice.id;
}

/* ================= COMPONENT ================= */
export function CreateInvoiceForm() {
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState("");

  /* ---------- Invoice Header ---------- */
  const [formData, setFormData] = useState({
    customerName: "",
    invoiceDate: "",
    dueDate: "",
    notes: "",
  });

  const [status, setStatus] = useState<InvoiceStatus>("Draft");

  /* ---------- Line Items ---------- */
  const [items, setItems] = useState([
    { name: "", quantity: 1, price: 0 },
  ]);

  /* ---------- GST ---------- */
  const [sellerState, setSellerState] = useState("");
  const [customerState, setCustomerState] = useState("");
  const [gstRate, setGstRate] = useState(18);

  /* ---------- Handlers ---------- */
  const handleChange = (
    e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>
  ) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const handleItemChange = (
    index: number,
    field: "name" | "quantity" | "price",
    value: string | number
  ) => {
    const updated = [...items];
    // @ts-ignore
    updated[index][field] = value;
    setItems(updated);
  };

  const addItem = () => {
    setItems([...items, { name: "", quantity: 1, price: 0 }]);
  };

  const removeItem = (index: number) => {
    setItems(items.filter((_, i) => i !== index));
  };

  /* ---------- Calculations ---------- */
  const calculateSubtotal = () =>
    items.reduce((sum, i) => sum + i.quantity * i.price, 0);

  const isIntraState =
    sellerState && customerState && sellerState === customerState;

  const calculateGST = () => (calculateSubtotal() * gstRate) / 100;

  const calculateGrandTotal = () =>
    calculateSubtotal() + calculateGST();

  /* ---------- SUBMIT ---------- */
  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    try {
      setLoading(true);
      setMessage("");

      const invoiceNumber = generateInvoiceNumber();

      const invoiceId = await saveInvoiceToDB({
        customerName: formData.customerName,
        invoiceDate: formData.invoiceDate,
        invoiceNumber,
        items,
      });

      setMessage(`Invoice ${invoiceNumber} created successfully ✅`);
      console.log("Saved Invoice ID:", invoiceId);

    } catch (err) {
      console.error(err);
      setMessage("❌ Failed to create invoice");
    } finally {
      setLoading(false);
    }
  };

  const INDIAN_STATES = [
    "",
    "Andaman and Nicobar Islands", "Andhra Pradesh", "Arunachal Pradesh", "Assam", "Bihar",
    "Chandigarh", "Chhattisgarh", "Dadra and Nagar Haveli and Daman and Diu", "Delhi", "Goa",
    "Gujarat", "Haryana", "Himachal Pradesh", "Jammu and Kashmir", "Jharkhand", "Karnataka",
    "Kerala", "Ladakh", "Lakshadweep", "Madhya Pradesh", "Maharashtra", "Manipur", "Meghalaya",
    "Mizoram", "Nagaland", "Odisha", "Puducherry", "Punjab", "Rajasthan", "Sikkim",
    "Tamil Nadu", "Telangana", "Tripura", "Uttar Pradesh", "Uttarakhand", "West Bengal"
  ];

  /* ================= UI ================= */
  return (
    <form onSubmit={handleSubmit} className="space-y-8">

      {/* Invoice Details Section */}
      <div className="space-y-4 rounded-xl border border-border bg-card p-6 shadow-sm">
        <h3 className="text-lg font-semibold text-foreground border-b pb-2">Invoice Details</h3>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
          <div className="space-y-2">
            <Label className="text-muted-foreground">Invoice Number</Label>
            <Input value="Auto-generated on save" disabled className="bg-muted text-muted-foreground" />
          </div>

          <div className="space-y-2">
            <Label>Customer Name</Label>
            <Input
              name="customerName"
              placeholder="e.g. Acme Corp"
              value={formData.customerName}
              onChange={handleChange}
              required
            />
          </div>

          <div className="space-y-2">
            <Label>Invoice Date</Label>
            <Input
              type="date"
              name="invoiceDate"
              value={formData.invoiceDate}
              onChange={handleChange}
              required
            />
          </div>

          <div className="space-y-2">
            <Label>Due Date</Label>
            <Input
              type="date"
              name="dueDate"
              value={formData.dueDate}
              onChange={handleChange}
            />
          </div>

          <div className="space-y-2">
            <Label>Status</Label>
            <select
              value={status}
              onChange={(e) => setStatus(e.target.value as InvoiceStatus)}
              className="w-full flex h-10 w-full items-center justify-between rounded-md border border-input bg-background px-3 py-2 text-sm ring-offset-background placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-ring focus:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50"
            >
              <option>Draft</option>
              <option>Sent</option>
              <option>Paid</option>
              <option>Overdue</option>
            </select>
          </div>
        </div>
      </div>

      {/* Tax & Demographics Section */}
      <div className="space-y-4 rounded-xl border border-border bg-card p-6 shadow-sm">
        <h3 className="text-lg font-semibold text-foreground border-b pb-2">Tax & Location (GST)</h3>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
          <div className="space-y-2">
            <Label>Seller State</Label>
            <select
              value={sellerState}
              onChange={(e) => setSellerState(e.target.value)}
              className="w-full flex h-10 w-full items-center justify-between rounded-md border border-input bg-background px-3 py-2 text-sm ring-offset-background placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-ring focus:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50"
            >
              {INDIAN_STATES.map(state => (
                <option key={state} value={state}>{state || "Select State"}</option>
              ))}
            </select>
          </div>

          <div className="space-y-2">
            <Label>Customer State</Label>
            <select
              value={customerState}
              onChange={(e) => setCustomerState(e.target.value)}
              className="w-full flex h-10 w-full items-center justify-between rounded-md border border-input bg-background px-3 py-2 text-sm ring-offset-background placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-ring focus:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50"
            >
              {INDIAN_STATES.map(state => (
                <option key={state} value={state}>{state || "Select State"}</option>
              ))}
            </select>
          </div>

          <div className="space-y-2">
            <Label>GST Rate (%)</Label>
            <select
              value={gstRate}
              onChange={(e) => setGstRate(Number(e.target.value))}
              className="w-full flex h-10 w-full items-center justify-between rounded-md border border-input bg-background px-3 py-2 text-sm ring-offset-background placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-ring focus:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50"
            >
              {[0, 5, 12, 18, 28].map((r) => (
                <option key={r} value={r}>{r}%</option>
              ))}
            </select>
          </div>
        </div>
      </div>

      {/* Line Items Section */}
      <div className="space-y-5 rounded-xl border border-border bg-card p-6 shadow-sm">
        <div className="flex items-center justify-between border-b pb-2">
          <h3 className="text-lg font-semibold text-foreground">Line Items</h3>
        </div>

        <div className="space-y-4">
          {items.map((item, i) => (
            <div key={i} className="flex flex-wrap md:flex-nowrap items-end gap-3 rounded-lg border bg-muted/20 p-4">
              <div className="flex-1 min-w-[200px] space-y-2">
                <Label className="text-xs uppercase text-muted-foreground font-semibold tracking-wider">Product / Service</Label>
                <Input
                  placeholder="e.g. Website Design"
                  value={item.name}
                  onChange={(e) => handleItemChange(i, "name", e.target.value)}
                />
              </div>

              <div className="w-24 space-y-2">
                <Label className="text-xs uppercase text-muted-foreground font-semibold tracking-wider">Qty</Label>
                <Input
                  type="number"
                  min={1}
                  value={item.quantity}
                  onChange={(e) => handleItemChange(i, "quantity", Number(e.target.value))}
                />
              </div>

              <div className="w-32 space-y-2">
                <Label className="text-xs uppercase text-muted-foreground font-semibold tracking-wider">Price (₹)</Label>
                <Input
                  type="number"
                  min={0}
                  value={item.price}
                  onChange={(e) => handleItemChange(i, "price", Number(e.target.value))}
                />
              </div>

              <div className="w-28 text-right space-y-2">
                <Label className="text-xs uppercase text-muted-foreground font-semibold tracking-wider">Total</Label>
                <div className="h-10 flex items-center justify-end font-medium text-foreground bg-background rounded-md border px-3">
                  ₹{(item.quantity * item.price).toLocaleString()}
                </div>
              </div>

              {items.length > 1 && (
                <div className="pb-1 text-center">
                  <button
                    type="button"
                    onClick={() => removeItem(i)}
                    className="flex h-10 w-10 items-center justify-center rounded-md border border-destructive/20 bg-destructive/10 text-destructive hover:bg-destructive/20 transition-colors"
                    title="Remove Item"
                  >
                    ✕
                  </button>
                </div>
              )}
            </div>
          ))}
        </div>

        <Button
          type="button"
          onClick={addItem}
          variant="outline"
          className="w-full border-dashed py-6 text-muted-foreground hover:text-foreground"
        >
          + Add New Item
        </Button>
      </div>

      {/* Totals Section */}
      <div className="rounded-xl border border-border bg-card p-6 shadow-sm flex flex-col items-end space-y-3">
        <div className="w-full md:w-72 space-y-2 text-sm">
          <div className="flex justify-between text-muted-foreground">
            <span>Subtotal</span>
            <span className="font-medium text-foreground">₹{calculateSubtotal().toLocaleString()}</span>
          </div>

          {gstRate > 0 && sellerState && customerState && (
            <div className="border-t border-b py-2 my-2 space-y-1">
              {isIntraState ? (
                <>
                  <div className="flex justify-between text-muted-foreground">
                    <span>CGST ({gstRate / 2}%)</span>
                    <span className="font-medium text-foreground">₹{(calculateGST() / 2).toLocaleString()}</span>
                  </div>
                  <div className="flex justify-between text-muted-foreground">
                    <span>SGST ({gstRate / 2}%)</span>
                    <span className="font-medium text-foreground">₹{(calculateGST() / 2).toLocaleString()}</span>
                  </div>
                </>
              ) : (
                <div className="flex justify-between text-muted-foreground">
                  <span>IGST ({gstRate}%)</span>
                  <span className="font-medium text-foreground">₹{calculateGST().toLocaleString()}</span>
                </div>
              )}
            </div>
          )}

          <div className="flex justify-between items-center pt-2">
            <span className="text-base font-semibold">Grand Total</span>
            <span className="text-2xl font-bold text-primary">₹{calculateGrandTotal().toLocaleString()}</span>
          </div>
        </div>
      </div>

      {/* Actions */}
      <div className="flex items-center justify-end gap-4 pt-2">
        {message && (
          <p className={`text-sm font-medium ${message.includes("❌") ? "text-destructive" : "text-success"}`}>
            {message}
          </p>
        )}
        <Button size="lg" type="submit" disabled={loading} className="w-full md:w-auto px-8">
          {loading ? "Saving Invoice..." : "Create Invoice"}
        </Button>
      </div>
    </form>
  );
}
