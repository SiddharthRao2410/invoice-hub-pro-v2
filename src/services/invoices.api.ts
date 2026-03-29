export async function saveInvoice(data: {
  invoiceNumber: string;
  customerName: string;
  invoiceDate: string;
  dueDate?: string;
  totalAmount: string;
  notes?: string;
}) {
  const response = await fetch("/api/invoices", {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
    },
    body: JSON.stringify(data),
  });

  if (!response.ok) {
    throw new Error("Failed to save invoice");
  }

  return response.json();
}
