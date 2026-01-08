import { DashboardLayout } from '@/components/layout/DashboardLayout';
import { FileUpload } from '@/components/invoices/FileUpload';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { FileText, Zap, Shield } from 'lucide-react';

export default function UploadInvoice() {
  return (
    <DashboardLayout title="Upload Invoice">
      <div className="mx-auto max-w-3xl space-y-8">
        {/* Header */}
        <div className="text-center">
          <h2 className="text-2xl font-bold text-foreground">Upload Your Invoice</h2>
          <p className="mt-2 text-muted-foreground">
            Upload a PDF invoice and our AI will extract all the key information automatically
          </p>
        </div>

        {/* Upload Card */}
        <Card className="shadow-card">
          <CardHeader>
            <CardTitle>Invoice Upload</CardTitle>
            <CardDescription>
              Drag and drop your PDF invoice or click to browse
            </CardDescription>
          </CardHeader>
          <CardContent>
            <FileUpload />
          </CardContent>
        </Card>

        {/* Features */}
        <div className="grid gap-6 sm:grid-cols-3">
          <div className="flex items-start gap-3 rounded-lg border border-border bg-card p-4">
            <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-primary/10">
              <Zap className="h-5 w-5 text-primary" />
            </div>
            <div>
              <h4 className="font-medium text-foreground">Fast Processing</h4>
              <p className="text-sm text-muted-foreground">
                Extract data in seconds with AI
              </p>
            </div>
          </div>
          <div className="flex items-start gap-3 rounded-lg border border-border bg-card p-4">
            <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-accent/10">
              <FileText className="h-5 w-5 text-accent" />
            </div>
            <div>
              <h4 className="font-medium text-foreground">PDF Support</h4>
              <p className="text-sm text-muted-foreground">
                Upload any PDF invoice format
              </p>
            </div>
          </div>
          <div className="flex items-start gap-3 rounded-lg border border-border bg-card p-4">
            <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-success/10">
              <Shield className="h-5 w-5 text-success" />
            </div>
            <div>
              <h4 className="font-medium text-foreground">Secure Storage</h4>
              <p className="text-sm text-muted-foreground">
                Your data is encrypted and safe
              </p>
            </div>
          </div>
        </div>
      </div>
    </DashboardLayout>
  );
}
