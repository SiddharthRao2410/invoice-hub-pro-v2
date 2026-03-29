import { useNavigate } from "react-router-dom";
import { Button } from "@/components/ui/button";

export default function LandingNavbar() {
  const navigate = useNavigate();

  return (
    <nav className="fixed top-0 w-full z-50 bg-white/70 backdrop-blur-md border-b border-white/20 shadow-sm">
      <div className="max-w-7xl mx-auto px-6 h-16 flex justify-between items-center">
        <div className="flex items-center gap-8">
          <div
            className="text-2xl font-bold bg-gradient-to-r from-blue-600 to-indigo-600 bg-clip-text text-transparent cursor-pointer"
            onClick={() => window.scrollTo({ top: 0, behavior: "smooth" })}
          >
            InvoiceHub
          </div>

          <div className="hidden md:flex gap-6 items-center">
            <a href="#how-it-works" className="text-sm font-medium text-slate-600 hover:text-blue-600 transition-colors">
              How it works
            </a>
            <a href="#features" className="text-sm font-medium text-slate-600 hover:text-blue-600 transition-colors">
              Features
            </a>
            <a href="#pricing" className="text-sm font-medium text-slate-600 hover:text-blue-600 transition-colors">
              Pricing
            </a>
          </div>
        </div>

        <div className="flex gap-4 items-center">
          <Button
            variant="ghost"
            onClick={() => navigate("/login")}
            className="text-slate-600 hover:text-slate-900 font-medium hidden sm:flex"
          >
            Login
          </Button>

          <Button
            onClick={() => navigate("/app")}
            className="bg-blue-600 hover:bg-blue-700 text-white shadow-md shadow-blue-500/20 rounded-full px-6 transition-all"
          >
            Try for Free
          </Button>
        </div>
      </div>
    </nav>
  );
}
