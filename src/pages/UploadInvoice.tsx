import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { DashboardLayout } from "@/components/layout/DashboardLayout";
import { FileUpload } from "@/components/invoices/FileUpload";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { FileText, Zap, Shield } from "lucide-react";
import { supabase } from "@/lib/supabase";
import { useAuth } from "@/contexts/AuthContext";
import { useBusiness } from "@/contexts/BusinessContext";

export default function UploadInvoice() {
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();
  const { user } = useAuth();
  const { activeBusiness } = useBusiness();

  const handleInvoiceUpload = async (file: File) => {
    try {
      setLoading(true);

      const userId = user?.id;
      if (!userId) {
        alert("Please log in first");
        navigate("/login");
        return;
      }

      // Create unique file path
      const filePath = `${userId}/${Date.now()}-${file.name}`;

      // Upload to Supabase Storage
      const { error: uploadError } = await supabase.storage
        .from("invoices")
        .upload(filePath, file);

      if (uploadError) throw uploadError;

      // Insert invoice row (processing state)
      const { data: invoice, error: insertError } = await supabase
        .from("invoices")
        .insert({
          user_id: userId,
          business_id: activeBusiness?.id || null,
          file_path: filePath,
          status: "processing",
          source: "ai",
        })
        .select()
        .single();

      if (insertError) throw insertError;
      if (!invoice) throw new Error("Invoice insert failed");

      // Trigger n8n webhook directly
      const webhookUrl = import.meta.env.VITE_N8N_WEBHOOK_URL || "http://localhost:5678/webhook-test/process-invoice";
      await fetch(webhookUrl, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          invoice_id: invoice.id,
          file_path: filePath,
          user_id: userId,
          business_id: activeBusiness?.id || null,
        }),
      });

      alert("Invoice uploaded & AI processing started 🚀");
      navigate("/dashboard");
    } catch (error) {
      console.error("Upload error:", error);
      alert("Upload failed ❌");
    } finally {
      setLoading(false);
    }
  };

  return (
    <DashboardLayout title="Upload Invoice">
      <div className="mx-auto max-w-3xl space-y-8">
        {/* Header */}
        <div className="text-center">
          <h2 className="text-2xl font-bold text-foreground">
            Upload Your Invoice
          </h2>
          <p className="mt-2 text-muted-foreground">
            Upload a PDF invoice and our AI will extract all the key
            information automatically
            {activeBusiness && ` for ${activeBusiness.name}`}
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
            <FileUpload onUploadComplete={handleInvoiceUpload} />
          </CardContent>
        </Card>

        {/* Features */}
        <div className="grid gap-6 sm:grid-cols-3">
          <div className="flex items-start gap-3 rounded-lg border border-border bg-card p-4">
            <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-primary/10">
              <Zap className="h-5 w-5 text-primary" />
            </div>
            <div>
              <h4 className="font-medium text-foreground">
                Fast Processing
              </h4>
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
              <h4 className="font-medium text-foreground">
                PDF Support
              </h4>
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
              <h4 className="font-medium text-foreground">
                Secure Storage
              </h4>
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