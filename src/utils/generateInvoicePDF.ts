import jsPDF from 'jspdf';
import autoTable from 'jspdf-autotable';
import type { Business } from '@/contexts/BusinessContext';

interface InvoiceItem {
    name: string;
    quantity: number;
    price: number;
    hsn_sac_code?: string;
    discount?: number;
    tax_rate?: number;
}

interface InvoicePDFData {
    invoiceNumber: string;
    invoiceDate: string;
    dueDate?: string;
    paymentTerms?: string;

    // Customer
    customerName: string;
    customerGstin?: string;
    customerEmail?: string;
    customerPhone?: string;
    customerAddress?: string;
    customerState?: string;

    // Items
    items: InvoiceItem[];

    // Tax
    sellerState?: string;
    gstRate: number;
    subtotal: number;
    taxAmount: number;
    discountAmount?: number;
    grandTotal: number;

    // Notes
    notes?: string;

    // Business (auto-populated)
    business?: Business | null;
}

export function generateInvoicePDF(data: InvoicePDFData) {
    const doc = new jsPDF('p', 'mm', 'a4');
    const pageWidth = doc.internal.pageSize.getWidth();
    const margin = 15;
    let y = 15;

    const biz = data.business;

    // ──── HEADER ────
    doc.setFillColor(24, 24, 27); // zinc-900
    doc.rect(0, 0, pageWidth, 45, 'F');

    doc.setTextColor(255, 255, 255);
    doc.setFontSize(22);
    doc.setFont('helvetica', 'bold');
    doc.text(biz?.name || 'Invoice', margin, y + 12);

    if (biz?.legal_name) {
        doc.setFontSize(9);
        doc.setFont('helvetica', 'normal');
        doc.text(biz.legal_name, margin, y + 18);
    }

    // Invoice number on right
    doc.setFontSize(12);
    doc.setFont('helvetica', 'bold');
    doc.text('INVOICE', pageWidth - margin, y + 8, { align: 'right' });
    doc.setFontSize(10);
    doc.setFont('helvetica', 'normal');
    doc.text(data.invoiceNumber, pageWidth - margin, y + 14, { align: 'right' });

    // Date
    doc.setFontSize(8);
    doc.text(`Date: ${data.invoiceDate}`, pageWidth - margin, y + 20, { align: 'right' });
    if (data.dueDate) {
        doc.text(`Due: ${data.dueDate}`, pageWidth - margin, y + 25, { align: 'right' });
    }

    y = 50;
    doc.setTextColor(0, 0, 0);

    // ──── BUSINESS DETAILS (From) ────
    doc.setFontSize(8);
    doc.setTextColor(120, 120, 120);
    doc.text('FROM', margin, y);
    doc.setFontSize(10);
    doc.setTextColor(0, 0, 0);
    doc.setFont('helvetica', 'bold');
    doc.text(biz?.name || 'Your Business', margin, y + 5);
    doc.setFont('helvetica', 'normal');
    doc.setFontSize(8);

    let fromY = y + 10;
    if (biz?.address_line1) { doc.text(biz.address_line1, margin, fromY); fromY += 4; }
    if (biz?.address_line2) { doc.text(biz.address_line2, margin, fromY); fromY += 4; }
    if (biz?.city || biz?.state || biz?.pincode) {
        doc.text([biz?.city, biz?.state, biz?.pincode].filter(Boolean).join(', '), margin, fromY);
        fromY += 4;
    }
    if (biz?.email) { doc.text(`Email: ${biz.email}`, margin, fromY); fromY += 4; }
    if (biz?.phone) { doc.text(`Phone: ${biz.phone}`, margin, fromY); fromY += 4; }
    if (biz?.gstin) { doc.text(`GSTIN: ${biz.gstin}`, margin, fromY); fromY += 4; }
    if (biz?.pan) { doc.text(`PAN: ${biz.pan}`, margin, fromY); fromY += 4; }

    // ──── CUSTOMER DETAILS (To) ────
    const midX = pageWidth / 2 + 10;
    doc.setFontSize(8);
    doc.setTextColor(120, 120, 120);
    doc.text('BILL TO', midX, y);
    doc.setFontSize(10);
    doc.setTextColor(0, 0, 0);
    doc.setFont('helvetica', 'bold');
    doc.text(data.customerName, midX, y + 5);
    doc.setFont('helvetica', 'normal');
    doc.setFontSize(8);

    let toY = y + 10;
    if (data.customerAddress) { doc.text(data.customerAddress, midX, toY); toY += 4; }
    if (data.customerState) { doc.text(`State: ${data.customerState}`, midX, toY); toY += 4; }
    if (data.customerEmail) { doc.text(`Email: ${data.customerEmail}`, midX, toY); toY += 4; }
    if (data.customerPhone) { doc.text(`Phone: ${data.customerPhone}`, midX, toY); toY += 4; }
    if (data.customerGstin) { doc.text(`GSTIN: ${data.customerGstin}`, midX, toY); toY += 4; }

    y = Math.max(fromY, toY) + 8;

    // ──── INVOICE INFO BAR ────
    doc.setFillColor(245, 245, 245);
    doc.rect(margin, y, pageWidth - margin * 2, 10, 'F');
    doc.setFontSize(7);
    doc.setTextColor(100, 100, 100);
    const infoItems = [
        `Invoice #: ${data.invoiceNumber}`,
        `Date: ${data.invoiceDate}`,
        data.dueDate ? `Due: ${data.dueDate}` : null,
        data.paymentTerms ? `Terms: ${data.paymentTerms}` : null,
    ].filter(Boolean) as string[];

    const infoWidth = (pageWidth - margin * 2) / infoItems.length;
    infoItems.forEach((item, i) => {
        doc.text(item, margin + infoWidth * i + 3, y + 6.5);
    });

    y += 16;

    // ──── LINE ITEMS TABLE ────
    const tableColumns = [
        { header: '#', dataKey: 'sno' },
        { header: 'Item / Service', dataKey: 'name' },
        ...(data.items.some(i => i.hsn_sac_code) ? [{ header: 'HSN/SAC', dataKey: 'hsn' }] : []),
        { header: 'Qty', dataKey: 'qty' },
        { header: 'Rate (₹)', dataKey: 'rate' },
        { header: 'Amount (₹)', dataKey: 'amount' },
    ];

    const tableRows = data.items.map((item, i) => ({
        sno: String(i + 1),
        name: item.name,
        hsn: item.hsn_sac_code || '',
        qty: String(item.quantity),
        rate: item.price.toLocaleString('en-IN'),
        amount: (item.quantity * item.price).toLocaleString('en-IN'),
    }));

    autoTable(doc, {
        startY: y,
        columns: tableColumns,
        body: tableRows,
        theme: 'plain',
        styles: {
            fontSize: 8,
            cellPadding: 4,
            lineColor: [230, 230, 230],
            lineWidth: 0.2,
        },
        headStyles: {
            fillColor: [24, 24, 27],
            textColor: [255, 255, 255],
            fontStyle: 'bold',
            fontSize: 7,
        },
        alternateRowStyles: {
            fillColor: [250, 250, 250],
        },
        margin: { left: margin, right: margin },
    });

    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    y = (doc as any).lastAutoTable.finalY + 10;

    // ──── TOTALS ────
    const totalsX = pageWidth - margin - 80;
    doc.setFontSize(9);
    doc.setTextColor(100, 100, 100);

    const drawTotalLine = (label: string, value: string, bold = false) => {
        if (bold) {
            doc.setFont('helvetica', 'bold');
            doc.setTextColor(0, 0, 0);
            doc.setFontSize(11);
        }
        doc.text(label, totalsX, y);
        doc.text(value, pageWidth - margin, y, { align: 'right' });
        if (bold) {
            doc.setFont('helvetica', 'normal');
            doc.setTextColor(100, 100, 100);
            doc.setFontSize(9);
        }
        y += 6;
    };

    drawTotalLine('Subtotal', `₹${data.subtotal.toLocaleString('en-IN')}`);

    if (data.discountAmount && data.discountAmount > 0) {
        drawTotalLine('Discount', `-₹${data.discountAmount.toLocaleString('en-IN')}`);
    }

    // GST breakdown
    const isIntraState = data.sellerState && data.customerState && data.sellerState === data.customerState;
    if (data.gstRate > 0 && data.taxAmount > 0) {
        if (isIntraState) {
            drawTotalLine(`CGST (${data.gstRate / 2}%)`, `₹${(data.taxAmount / 2).toLocaleString('en-IN')}`);
            drawTotalLine(`SGST (${data.gstRate / 2}%)`, `₹${(data.taxAmount / 2).toLocaleString('en-IN')}`);
        } else {
            drawTotalLine(`IGST (${data.gstRate}%)`, `₹${data.taxAmount.toLocaleString('en-IN')}`);
        }
    }

    // Separator line
    doc.setDrawColor(200, 200, 200);
    doc.line(totalsX, y - 2, pageWidth - margin, y - 2);
    y += 2;

    drawTotalLine('Grand Total', `₹${data.grandTotal.toLocaleString('en-IN')}`, true);

    y += 5;

    // ──── BANK DETAILS ────
    if (biz?.bank_name || biz?.bank_account_number) {
        doc.setFillColor(245, 250, 255);
        const bankBoxHeight = 30;
        doc.rect(margin, y, pageWidth - margin * 2, bankBoxHeight, 'F');

        doc.setFontSize(8);
        doc.setTextColor(60, 60, 60);
        doc.setFont('helvetica', 'bold');
        doc.text('BANK DETAILS', margin + 5, y + 6);
        doc.setFont('helvetica', 'normal');
        doc.setFontSize(7.5);

        let bankY = y + 12;
        if (biz?.bank_name) { doc.text(`Bank: ${biz.bank_name}`, margin + 5, bankY); bankY += 4; }
        if (biz?.bank_account_number) { doc.text(`A/C: ${biz.bank_account_number}`, margin + 5, bankY); bankY += 4; }
        if (biz?.bank_ifsc) { doc.text(`IFSC: ${biz.bank_ifsc}`, margin + 5, bankY); bankY += 4; }
        if (biz?.bank_branch) { doc.text(`Branch: ${biz.bank_branch}`, margin + 5, bankY); }
        if (biz?.bank_upi_id) { doc.text(`UPI: ${biz.bank_upi_id}`, midX, y + 12); }

        y += bankBoxHeight + 5;
    }

    // ──── NOTES ────
    if (data.notes) {
        doc.setFontSize(8);
        doc.setTextColor(100, 100, 100);
        doc.setFont('helvetica', 'bold');
        doc.text('NOTES', margin, y);
        doc.setFont('helvetica', 'normal');
        doc.setFontSize(7.5);
        doc.setTextColor(80, 80, 80);
        const noteLines = doc.splitTextToSize(data.notes, pageWidth - margin * 2);
        doc.text(noteLines, margin, y + 5);
        y += 5 + noteLines.length * 3.5;
    }

    // ──── TERMS & CONDITIONS ────
    const terms = biz?.terms_and_conditions;
    if (terms) {
        y += 3;
        doc.setFontSize(8);
        doc.setTextColor(100, 100, 100);
        doc.setFont('helvetica', 'bold');
        doc.text('TERMS & CONDITIONS', margin, y);
        doc.setFont('helvetica', 'normal');
        doc.setFontSize(7);
        doc.setTextColor(120, 120, 120);
        const termLines = doc.splitTextToSize(terms, pageWidth - margin * 2);
        doc.text(termLines, margin, y + 5);
    }

    // ──── FOOTER ────
    const footerY = doc.internal.pageSize.getHeight() - 10;
    doc.setFontSize(7);
    doc.setTextColor(180, 180, 180);
    doc.text('Generated by InvoiceAI — www.invoiceai.app', pageWidth / 2, footerY, { align: 'center' });

    // Save
    doc.save(`${data.invoiceNumber}.pdf`);
}
