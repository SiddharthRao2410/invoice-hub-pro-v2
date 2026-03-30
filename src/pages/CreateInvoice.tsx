import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { DashboardLayout } from '@/components/layout/DashboardLayout';
import { CreateInvoiceForm } from '@/components/invoices/CreateInvoiceForm';
import { FileUpload } from '@/components/invoices/FileUpload';
import { useBusiness, Business } from '@/contexts/BusinessContext';
import { useAuth } from '@/contexts/AuthContext';
import { supabase } from '@/lib/supabase';
import { Button } from '@/components/ui/button';
import {
  Building2, PlusCircle, ChevronRight, Pencil, Upload, FileText, Zap, Shield,
} from 'lucide-react';

export default function CreateInvoice() {
  const navigate = useNavigate();
  const { user } = useAuth();
  const { activeBusiness, businesses, switchBusiness, loading: bizLoading } = useBusiness();

  const [step, setStep] = useState<'select-business' | 'choose-mode' | 'manual' | 'upload'>('select-business');
  const [uploading, setUploading] = useState(false);

  // If only one business, auto-select and go to choose mode
  useEffect(() => {
    if (!bizLoading && businesses.length === 1 && activeBusiness) {
      setStep('choose-mode');
    } else if (!bizLoading && businesses.length > 1 && activeBusiness) {
      setStep('choose-mode');
    }
  }, [bizLoading, businesses.length, activeBusiness?.id]);

  const handleSelectBusiness = (biz: Business) => {
    switchBusiness(biz.id);
    setStep('choose-mode');
  };

  const handleUpload = async (file: File) => {
    if (!user || !activeBusiness) return;
    try {
      setUploading(true);
      const filePath = `${user.id}/${Date.now()}-${file.name}`;

      const { error: uploadErr } = await supabase.storage.from('invoices').upload(filePath, file);
      if (uploadErr) throw uploadErr;

      const { data: invoice, error: insertErr } = await supabase
        .from('invoices')
        .insert({
          user_id: user.id,
          business_id: activeBusiness.id,
          file_path: filePath,
          status: 'processing',
          source: 'ai',
        })
        .select()
        .single();

      if (insertErr) throw insertErr;
      if (!invoice) throw new Error('Insert failed');

      const webhookUrl = import.meta.env.VITE_N8N_WEBHOOK_URL || 'http://localhost:5678/webhook-test/process-invoice';
      await fetch(webhookUrl, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          invoice_id: invoice.id,
          file_path: filePath,
          user_id: user.id,
          business_id: activeBusiness.id,
        }),
      });

      alert('Invoice uploaded & AI processing started 🚀');
      navigate('/dashboard');
    } catch (err) {
      console.error('Upload error:', err);
      alert('Upload failed ❌');
    } finally {
      setUploading(false);
    }
  };

  return (
    <DashboardLayout title="Create Invoice">
      <div className="mx-auto max-w-4xl space-y-6">

        {/* ── STEP 1: Select Business ── */}
        {step === 'select-business' && (
          <div className="space-y-6">
            <div className="text-center space-y-2 pt-4">
              <div className="flex justify-center">
                <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-primary/10">
                  <Building2 className="h-7 w-7 text-primary" />
                </div>
              </div>
              <h2 className="text-2xl font-bold text-foreground">Which business is this for?</h2>
              <p className="text-muted-foreground">Select the business to create an invoice under</p>
            </div>

            {bizLoading ? (
              <div className="text-center py-12 text-muted-foreground">Loading businesses...</div>
            ) : businesses.length === 0 ? (
              <div className="flex flex-col items-center justify-center rounded-2xl border-2 border-dashed border-border py-16 px-8 text-center bg-card">
                <PlusCircle className="h-12 w-12 text-muted-foreground mb-4" />
                <h3 className="text-lg font-semibold mb-2">No businesses yet</h3>
                <p className="text-muted-foreground mb-6 max-w-sm">Add a business first to start creating invoices.</p>
                <Button onClick={() => navigate('/business/setup')} className="gap-2">
                  <PlusCircle className="h-4 w-4" /> Add Business
                </Button>
              </div>
            ) : (
              <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
                {businesses.map(biz => (
                  <button
                    key={biz.id}
                    onClick={() => handleSelectBusiness(biz)}
                    className="group flex items-center gap-4 rounded-xl border border-border bg-card p-5 text-left hover:border-primary/30 hover:shadow-md transition-all"
                  >
                    <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-primary/10 group-hover:bg-primary/20 transition-colors">
                      <span className="text-lg font-bold text-primary">{biz.name.charAt(0).toUpperCase()}</span>
                    </div>
                    <div className="flex-1 min-w-0">
                      <h4 className="font-semibold text-foreground truncate">{biz.name}</h4>
                      <p className="text-xs text-muted-foreground truncate">
                        {[biz.gstin && `GSTIN: ${biz.gstin}`, biz.city].filter(Boolean).join(' • ') || 'Business'}
                      </p>
                    </div>
                    <ChevronRight className="h-5 w-5 text-muted-foreground shrink-0 group-hover:text-primary transition-colors" />
                  </button>
                ))}
              </div>
            )}
          </div>
        )}

        {/* ── STEP 2: Choose Mode ── */}
        {step === 'choose-mode' && activeBusiness && (
          <div className="space-y-6">
            {/* Business badge + back button */}
            <div className="flex items-center justify-between">
              {businesses.length > 1 && (
                <Button variant="outline" size="sm" onClick={() => setStep('select-business')} className="gap-1.5 text-xs">
                  ← Change Business
                </Button>
              )}
              <div className="flex items-center gap-2 rounded-lg bg-primary/5 border border-primary/10 px-3 py-1.5">
                <Building2 className="h-4 w-4 text-primary" />
                <span className="text-sm font-medium text-foreground">{activeBusiness.name}</span>
              </div>
            </div>

            <div className="text-center space-y-2">
              <h2 className="text-2xl font-bold text-foreground">How would you like to add an invoice?</h2>
              <p className="text-muted-foreground">Choose manual entry or upload a PDF for AI extraction</p>
            </div>

            <div className="grid gap-4 sm:grid-cols-2">
              {/* Manual Entry Card */}
              <button
                onClick={() => setStep('manual')}
                className="group flex flex-col items-center gap-4 rounded-2xl border-2 border-border bg-card p-8 text-center hover:border-primary/30 hover:shadow-lg transition-all"
              >
                <div className="flex h-16 w-16 items-center justify-center rounded-2xl bg-blue-500/10 group-hover:bg-blue-500/20 transition-colors">
                  <Pencil className="h-8 w-8 text-blue-500" />
                </div>
                <div>
                  <h3 className="text-lg font-semibold text-foreground">Create Manually</h3>
                  <p className="text-sm text-muted-foreground mt-1">
                    Enter invoice details, add items from your product catalog, select saved clients
                  </p>
                </div>
                <div className="flex flex-wrap gap-2 justify-center">
                  <span className="rounded-full bg-blue-500/10 px-2.5 py-0.5 text-[10px] font-medium text-blue-600">Quick Add Products</span>
                  <span className="rounded-full bg-blue-500/10 px-2.5 py-0.5 text-[10px] font-medium text-blue-600">Auto Invoice #</span>
                  <span className="rounded-full bg-blue-500/10 px-2.5 py-0.5 text-[10px] font-medium text-blue-600">PDF Download</span>
                </div>
              </button>

              {/* Upload Card */}
              <button
                onClick={() => setStep('upload')}
                className="group flex flex-col items-center gap-4 rounded-2xl border-2 border-border bg-card p-8 text-center hover:border-purple-500/30 hover:shadow-lg transition-all"
              >
                <div className="flex h-16 w-16 items-center justify-center rounded-2xl bg-purple-500/10 group-hover:bg-purple-500/20 transition-colors">
                  <Upload className="h-8 w-8 text-purple-500" />
                </div>
                <div>
                  <h3 className="text-lg font-semibold text-foreground">Upload PDF</h3>
                  <p className="text-sm text-muted-foreground mt-1">
                    Upload a PDF invoice and our AI will extract all the key information automatically
                  </p>
                </div>
                <div className="flex flex-wrap gap-2 justify-center">
                  <span className="rounded-full bg-purple-500/10 px-2.5 py-0.5 text-[10px] font-medium text-purple-600">AI Extraction</span>
                  <span className="rounded-full bg-purple-500/10 px-2.5 py-0.5 text-[10px] font-medium text-purple-600">Fast Processing</span>
                  <span className="rounded-full bg-purple-500/10 px-2.5 py-0.5 text-[10px] font-medium text-purple-600">Secure Storage</span>
                </div>
              </button>
            </div>
          </div>
        )}

        {/* ── STEP 3a: Manual Invoice Form ── */}
        {step === 'manual' && activeBusiness && (
          <div className="space-y-4">
            <div className="flex items-center gap-3">
              <Button variant="ghost" size="sm" onClick={() => setStep('choose-mode')} className="gap-1.5 text-xs">
                ← Back
              </Button>
              <div className="flex items-center gap-2 rounded-lg bg-primary/5 border border-primary/10 px-3 py-1.5">
                <Building2 className="h-4 w-4 text-primary" />
                <span className="text-sm font-medium">{activeBusiness.name}</span>
              </div>
            </div>
            <CreateInvoiceForm />
          </div>
        )}

        {/* ── STEP 3b: PDF Upload ── */}
        {step === 'upload' && activeBusiness && (
          <div className="space-y-6">
            <div className="flex items-center gap-3">
              <Button variant="ghost" size="sm" onClick={() => setStep('choose-mode')} className="gap-1.5 text-xs">
                ← Back
              </Button>
              <div className="flex items-center gap-2 rounded-lg bg-primary/5 border border-primary/10 px-3 py-1.5">
                <Building2 className="h-4 w-4 text-primary" />
                <span className="text-sm font-medium">{activeBusiness.name}</span>
              </div>
            </div>

            <div className="text-center">
              <h2 className="text-xl font-bold text-foreground">Upload Invoice PDF</h2>
              <p className="mt-1 text-muted-foreground text-sm">
                Upload a PDF and our AI will extract the data for <strong>{activeBusiness.name}</strong>
              </p>
            </div>

            <div className="rounded-xl border border-border bg-card p-6 shadow-sm">
              <FileUpload onUploadComplete={handleUpload} />
            </div>

            <div className="grid gap-4 sm:grid-cols-3">
              <div className="flex items-start gap-3 rounded-lg border border-border bg-card p-4">
                <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-primary/10">
                  <Zap className="h-5 w-5 text-primary" />
                </div>
                <div>
                  <h4 className="font-medium text-foreground text-sm">Fast Processing</h4>
                  <p className="text-xs text-muted-foreground">AI extracts data in seconds</p>
                </div>
              </div>
              <div className="flex items-start gap-3 rounded-lg border border-border bg-card p-4">
                <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-blue-500/10">
                  <FileText className="h-5 w-5 text-blue-500" />
                </div>
                <div>
                  <h4 className="font-medium text-foreground text-sm">PDF Support</h4>
                  <p className="text-xs text-muted-foreground">Any PDF invoice format</p>
                </div>
              </div>
              <div className="flex items-start gap-3 rounded-lg border border-border bg-card p-4">
                <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-success/10">
                  <Shield className="h-5 w-5 text-success" />
                </div>
                <div>
                  <h4 className="font-medium text-foreground text-sm">Secure Storage</h4>
                  <p className="text-xs text-muted-foreground">Encrypted & safe</p>
                </div>
              </div>
            </div>
          </div>
        )}
      </div>
    </DashboardLayout>
  );
}
