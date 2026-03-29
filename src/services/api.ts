/**
 * API Service Layer
 * Handles all HTTP requests to the backend
 */

import { supabase } from "@/lib/supabase";

// ──────────────────────────────────────
// Types (matches Supabase `invoices` table)
// ──────────────────────────────────────
export interface Invoice {
  id: string;
  user_id: string;
  vendor_name: string | null;
  invoice_number: string | null;
  invoice_date: string | null;
  due_date: string | null;
  total_amount: number | null;
  status: "pending" | "processing" | "processed" | "error";
  source: "manual" | "ai";
  file_path: string | null;
  created_at: string;
}

export interface DashboardStats {
  totalInvoices: number;
  pendingReview: number;
  processed: number;
  totalAmount: number;
}

// ──────────────────────────────────────
// Fetch all invoices from Supabase
// ──────────────────────────────────────
export const fetchInvoices = async (): Promise<Invoice[]> => {
  const { data, error } = await supabase
    .from("invoices")
    .select("*")
    .order("created_at", { ascending: false });

  if (error) {
    console.error("Error fetching invoices:", error);
    return [];
  }

  return (data as Invoice[]) || [];
};

// ──────────────────────────────────────
// Compute dashboard stats from invoices
// ──────────────────────────────────────
export function computeStats(invoices: Invoice[]): DashboardStats {
  return {
    totalInvoices: invoices.length,
    processed: invoices.filter((i) => i.status === "processed").length,
    pendingReview: invoices.filter(
      (i) => i.status === "processing" || i.status === "pending"
    ).length,
    totalAmount: invoices.reduce(
      (sum, inv) => sum + (Number(inv.total_amount) || 0),
      0
    ),
  };
}

// ──────────────────────────────────────
// Upload helpers (progress simulation for FileUpload component)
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
          resolve({
            success: true,
            data: {
              id: `inv_${Date.now()}`,
              filename: file.name,
            },
          });
        }, 500);
      }
      onProgress?.(Math.min(progress, 100));
    }, 300);
  });
}