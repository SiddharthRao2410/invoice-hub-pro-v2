/**
 * API Service Layer — Supabase queries
 */

import { supabase } from "@/lib/supabase";

// ──────────────────────────────────────
// TYPES
// ──────────────────────────────────────

export interface InvoiceItem {
  id: string;
  invoice_id: string;
  product_name: string;
  quantity: number;
  unit_price: number;
  total_price: number;
  hsn_sac_code: string | null;
  discount: number | null;
  tax_rate: number | null;
  description: string | null;
}

export interface Invoice {
  id: string;
  user_id: string;
  business_id: string | null;
  vendor_name: string | null;
  invoice_number: string | null;
  invoice_date: string | null;
  invoice_time: string | null;
  due_date: string | null;
  total_amount: number | null;
  subtotal: number | null;
  tax_amount: number | null;
  discount_amount: number | null;
  status: "pending" | "processing" | "processed" | "error";
  source: "manual" | "ai";
  file_path: string | null;
  payment_terms: string | null;
  notes: string | null;
  customer_gstin: string | null;
  customer_email: string | null;
  customer_phone: string | null;
  customer_address: string | null;
  seller_state: string | null;
  customer_state: string | null;
  gst_rate: number | null;
  currency: string | null;
  client_id: string | null;
  created_at: string;
  updated_at: string | null;
  items?: InvoiceItem[];
}

export interface Product {
  id: string;
  business_id: string;
  name: string;
  description: string | null;
  default_price: number;
  hsn_sac_code: string | null;
  category: string | null;
  unit: string | null;
  tax_rate: number | null;
  is_active: boolean;
  created_at: string;
  updated_at: string;
}

export interface Client {
  id: string;
  business_id: string;
  name: string;
  gstin: string | null;
  pan: string | null;
  email: string | null;
  phone: string | null;
  address: string | null;
  city: string | null;
  state: string | null;
  pincode: string | null;
  notes: string | null;
  created_at: string;
  updated_at: string;
}

export interface DashboardStats {
  totalInvoices: number;
  pendingReview: number;
  processed: number;
  totalAmount: number;
  overdueCount: number;
}

export interface RevenueData {
  totalRevenue: number;
  invoiceCount: number;
  avgInvoiceValue: number;
}

// ──────────────────────────────────────
// INVOICES
// ──────────────────────────────────────

export const fetchInvoices = async (businessId?: string): Promise<Invoice[]> => {
  let query = supabase
    .from("invoices")
    .select("*")
    .order("created_at", { ascending: false });

  if (businessId) {
    query = query.eq("business_id", businessId);
  }

  const { data, error } = await query;
  if (error) { console.error("Fetch invoices error:", error); return []; }
  return (data as Invoice[]) || [];
};

export const fetchInvoiceItems = async (invoiceId: string): Promise<InvoiceItem[]> => {
  const { data, error } = await supabase
    .from("invoice_items")
    .select("*")
    .eq("invoice_id", invoiceId);

  if (error) { console.error("Fetch invoice items error:", error); return []; }
  return (data as InvoiceItem[]) || [];
};

export function computeStats(invoices: Invoice[]): DashboardStats {
  const now = new Date();
  return {
    totalInvoices: invoices.length,
    processed: invoices.filter((i) => i.status === "processed").length,
    pendingReview: invoices.filter((i) => i.status === "processing" || i.status === "pending").length,
    totalAmount: invoices.reduce((sum, inv) => sum + (Number(inv.total_amount) || 0), 0),
    overdueCount: invoices.filter((i) => {
      if (!i.due_date || i.status === "processed") return false;
      return new Date(i.due_date) < now;
    }).length,
  };
}

export function computeRevenue(invoices: Invoice[], fromDate: Date, toDate: Date): RevenueData {
  const filtered = invoices.filter((inv) => {
    const d = new Date(inv.invoice_date || inv.created_at);
    return d >= fromDate && d <= toDate;
  });
  const totalRevenue = filtered.reduce((sum, inv) => sum + (Number(inv.total_amount) || 0), 0);
  return {
    totalRevenue,
    invoiceCount: filtered.length,
    avgInvoiceValue: filtered.length > 0 ? totalRevenue / filtered.length : 0,
  };
}

export async function deleteInvoice(invoiceId: string): Promise<boolean> {
  await supabase.from("invoice_items").delete().eq("invoice_id", invoiceId);
  const { error } = await supabase.from("invoices").delete().eq("id", invoiceId);
  if (error) { console.error("Delete invoice error:", error); return false; }
  return true;
}

// Get next invoice number and increment
export async function getNextInvoiceNumber(businessId: string): Promise<string> {
  const { data, error } = await supabase
    .from("businesses")
    .select("invoice_prefix, next_invoice_number")
    .eq("id", businessId)
    .single();

  if (error || !data) return `INV-${Date.now()}`;

  const prefix = data.invoice_prefix || "INV";
  const num = data.next_invoice_number || 1;
  const year = new Date().getFullYear();
  const invoiceNumber = `${prefix}-${year}-${String(num).padStart(4, "0")}`;

  // Increment counter
  await supabase
    .from("businesses")
    .update({ next_invoice_number: num + 1 })
    .eq("id", businessId);

  return invoiceNumber;
}

// ──────────────────────────────────────
// PRODUCTS
// ──────────────────────────────────────

export async function fetchProducts(businessId: string): Promise<Product[]> {
  const { data, error } = await supabase
    .from("products")
    .select("*")
    .eq("business_id", businessId)
    .order("name", { ascending: true });

  if (error) { console.error("Fetch products error:", error); return []; }
  return (data as Product[]) || [];
}

export async function createProduct(product: Omit<Product, "id" | "created_at" | "updated_at">): Promise<Product | null> {
  const { data, error } = await supabase.from("products").insert(product).select().single();
  if (error) { console.error("Create product error:", error); return null; }
  return data as Product;
}

export async function updateProduct(id: string, updates: Partial<Product>): Promise<boolean> {
  const { error } = await supabase.from("products").update(updates).eq("id", id);
  if (error) { console.error("Update product error:", error); return false; }
  return true;
}

export async function deleteProduct(id: string): Promise<boolean> {
  const { error } = await supabase.from("products").delete().eq("id", id);
  if (error) { console.error("Delete product error:", error); return false; }
  return true;
}

// ──────────────────────────────────────
// CLIENTS
// ──────────────────────────────────────

export async function fetchClients(businessId: string): Promise<Client[]> {
  const { data, error } = await supabase
    .from("clients")
    .select("*")
    .eq("business_id", businessId)
    .order("name", { ascending: true });

  if (error) { console.error("Fetch clients error:", error); return []; }
  return (data as Client[]) || [];
}

export async function createClient(client: Omit<Client, "id" | "created_at" | "updated_at">): Promise<Client | null> {
  const { data, error } = await supabase.from("clients").insert(client).select().single();
  if (error) { console.error("Create client error:", error); return null; }
  return data as Client;
}

export async function updateClient(id: string, updates: Partial<Client>): Promise<boolean> {
  const { error } = await supabase.from("clients").update(updates).eq("id", id);
  if (error) { console.error("Update client error:", error); return false; }
  return true;
}

export async function deleteClient(id: string): Promise<boolean> {
  const { error } = await supabase.from("clients").delete().eq("id", id);
  if (error) { console.error("Delete client error:", error); return false; }
  return true;
}

// ──────────────────────────────────────
// UPLOAD HELPER
// ──────────────────────────────────────

export async function uploadInvoice(
  file: File,
  onProgress?: (progress: number) => void
): Promise<{ data?: { id: string; filename: string }; error?: string; success: boolean }> {
  return new Promise((resolve) => {
    let progress = 0;
    const interval = setInterval(() => {
      progress += Math.random() * 20;
      if (progress >= 100) {
        progress = 100;
        clearInterval(interval);
        setTimeout(() => {
          resolve({ success: true, data: { id: `inv_${Date.now()}`, filename: file.name } });
        }, 500);
      }
      onProgress?.(Math.min(progress, 100));
    }, 300);
  });
}