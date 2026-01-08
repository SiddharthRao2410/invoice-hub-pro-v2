import { ReactNode } from 'react';
import { FileText } from 'lucide-react';

interface AuthLayoutProps {
  children: ReactNode;
  title: string;
  subtitle: string;
}

export function AuthLayout({ children, title, subtitle }: AuthLayoutProps) {
  return (
    <div className="flex min-h-screen">
      {/* Left side - Branding */}
      <div className="hidden lg:flex lg:w-1/2 gradient-primary flex-col justify-between p-12">
        <div className="flex items-center gap-3">
          <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-primary-foreground/20">
            <FileText className="h-5 w-5 text-primary-foreground" />
          </div>
          <span className="text-xl font-semibold text-primary-foreground">InvoiceAI</span>
        </div>

        <div className="space-y-6">
          <h1 className="text-4xl font-bold leading-tight text-primary-foreground">
            Streamline your invoice
            <br />
            processing with AI
          </h1>
          <p className="text-lg text-primary-foreground/80">
            Upload, process, and manage your invoices effortlessly. Let AI do the heavy lifting while you focus on growing your business.
          </p>
        </div>

        <div className="flex items-center gap-8 text-primary-foreground/60">
          <div className="text-center">
            <div className="text-2xl font-bold text-primary-foreground">99%</div>
            <div className="text-sm">Accuracy</div>
          </div>
          <div className="h-8 w-px bg-primary-foreground/20" />
          <div className="text-center">
            <div className="text-2xl font-bold text-primary-foreground">10x</div>
            <div className="text-sm">Faster</div>
          </div>
          <div className="h-8 w-px bg-primary-foreground/20" />
          <div className="text-center">
            <div className="text-2xl font-bold text-primary-foreground">24/7</div>
            <div className="text-sm">Processing</div>
          </div>
        </div>
      </div>

      {/* Right side - Form */}
      <div className="flex w-full items-center justify-center p-8 lg:w-1/2">
        <div className="w-full max-w-md space-y-8">
          {/* Mobile logo */}
          <div className="flex items-center gap-3 lg:hidden">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-primary">
              <FileText className="h-5 w-5 text-primary-foreground" />
            </div>
            <span className="text-xl font-semibold">InvoiceAI</span>
          </div>

          <div className="space-y-2">
            <h2 className="text-2xl font-bold text-foreground">{title}</h2>
            <p className="text-muted-foreground">{subtitle}</p>
          </div>

          {children}
        </div>
      </div>
    </div>
  );
}
