import { Link, useLocation, useNavigate } from 'react-router-dom';
import {
  LayoutDashboard, FileText, Settings, HelpCircle, LogOut,
  Building2, PlusCircle, Package, Users,
} from 'lucide-react';
import { useAuth } from '@/contexts/AuthContext';
import { useBusiness } from '@/contexts/BusinessContext';

const navItems = [
  { title: 'Dashboard', href: '/dashboard', icon: LayoutDashboard },
  { title: 'Create Invoice', href: '/invoices/create', icon: PlusCircle },
  { title: 'Invoices', href: '/invoices', icon: FileText },
  { title: 'Products', href: '/products', icon: Package },
  { title: 'Clients', href: '/clients', icon: Users },
];

const bottomItems = [
  { title: 'Settings', href: '/settings', icon: Settings },
  { title: 'Help', href: '/help', icon: HelpCircle },
];

export function AppSidebar() {
  const location = useLocation();
  const navigate = useNavigate();
  const { user, signOut } = useAuth();
  const { activeBusiness, businesses, switchBusiness } = useBusiness();

  const handleLogout = async () => { await signOut(); navigate('/login'); };
  const isActive = (href: string) => location.pathname === href;

  return (
    <aside className="fixed left-0 top-0 z-40 h-screen w-64 bg-sidebar text-sidebar-foreground">
      <div className="flex h-full flex-col">
        {/* Logo */}
        <div className="flex h-16 items-center gap-2 border-b border-sidebar-border px-6">
          <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-primary">
            <FileText className="h-4 w-4 text-primary-foreground" />
          </div>
          <span className="text-lg font-semibold">InvoiceAI</span>
        </div>

        {/* Business Selector */}
        {businesses.length > 0 && (
          <div className="border-b border-sidebar-border px-3 py-3">
            <div className="flex items-center gap-2 mb-2 px-1">
              <Building2 className="h-3.5 w-3.5 text-sidebar-muted" />
              <span className="text-xs font-medium uppercase tracking-wider text-sidebar-muted">Business</span>
            </div>
            <select
              value={activeBusiness?.id || ''}
              onChange={(e) => switchBusiness(e.target.value)}
              className="w-full rounded-lg bg-sidebar-accent/50 border border-sidebar-border px-3 py-2 text-sm text-sidebar-foreground focus:outline-none focus:ring-1 focus:ring-primary"
            >
              {businesses.map((biz) => (
                <option key={biz.id} value={biz.id}>{biz.name}</option>
              ))}
            </select>
            <Link
              to="/business/setup"
              className="flex items-center gap-2 mt-2 px-2 py-1.5 text-xs text-sidebar-muted hover:text-sidebar-foreground transition-colors rounded-md hover:bg-sidebar-accent/30"
            >
              <PlusCircle className="h-3 w-3" />
              Add New Business
            </Link>
          </div>
        )}

        {/* Navigation */}
        <nav className="flex-1 space-y-1 px-3 py-4">
          {navItems.map((item) => (
            <Link
              key={item.href}
              to={item.href}
              className={`flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium transition-colors ${isActive(item.href)
                ? 'bg-sidebar-accent text-sidebar-accent-foreground'
                : 'text-sidebar-muted hover:bg-sidebar-accent hover:text-sidebar-accent-foreground'
                }`}
            >
              <item.icon className="h-5 w-5" />
              {item.title}
            </Link>
          ))}
        </nav>

        {/* Bottom */}
        <div className="border-t border-sidebar-border px-3 py-4">
          {user && (
            <div className="mb-3 px-3 py-2">
              <p className="text-sm font-medium text-sidebar-foreground truncate">
                {user.user_metadata?.full_name || user.email?.split('@')[0]}
              </p>
              <p className="text-xs text-sidebar-muted truncate">{user.email}</p>
            </div>
          )}
          {bottomItems.map((item) => (
            <Link
              key={item.href}
              to={item.href}
              className={`flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium transition-colors ${isActive(item.href)
                ? 'bg-sidebar-accent text-sidebar-accent-foreground'
                : 'text-sidebar-muted hover:bg-sidebar-accent hover:text-sidebar-accent-foreground'
                }`}
            >
              <item.icon className="h-5 w-5" />
              {item.title}
            </Link>
          ))}
          <button
            onClick={handleLogout}
            className="flex w-full items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium text-sidebar-muted transition-colors hover:bg-sidebar-accent hover:text-sidebar-accent-foreground"
          >
            <LogOut className="h-5 w-5" /> Logout
          </button>
        </div>
      </div>
    </aside>
  );
}
