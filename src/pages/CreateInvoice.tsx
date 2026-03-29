import { DashboardLayout } from "@/components/layout/DashboardLayout";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { CreateInvoiceForm } from "@/components/invoices/CreateInvoiceForm";

export default function CreateInvoice() {
  return (
    <DashboardLayout title="Create Invoice">
      <div className="mx-auto max-w-3xl">
        <Card>
          <CardHeader>
            <CardTitle>New Invoice</CardTitle>
            <CardDescription>
              Manually create an invoice record by entering the details below.
            </CardDescription>
          </CardHeader>
          <CardContent>
            <CreateInvoiceForm />
          </CardContent>
        </Card>
      </div>
    </DashboardLayout>
  );
}
