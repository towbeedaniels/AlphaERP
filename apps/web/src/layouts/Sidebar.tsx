import { NavLink } from 'react-router-dom';
import {
  LayoutDashboard, ClipboardList, Package, ShoppingCart, FileText,
  Bell, Settings, ChevronLeft, Wrench, X, Inbox, CheckSquare, UserCheck,
  Receipt, Truck, Wallet, BookOpen, FileBarChart, Calculator, BarChart3,
} from 'lucide-react';

type NavItem = {
  to: string;
  label: string;
  icon: React.ComponentType<{ className?: string }>;
  roles?: string[];
};

const nav: NavItem[] = [
  { to: '/', label: 'Dashboard', icon: LayoutDashboard },
  { to: '/work-requests', label: 'Work Requests', icon: Inbox },
  { to: '/work-orders', label: 'Work Orders', icon: ClipboardList, roles: ['technician', 'supervisor', 'manager', 'admin', 'client_admin', 'hod', 'md'] },
  { to: '/review-queue', label: 'Review Queue', icon: CheckSquare, roles: ['procurement', 'auditor'] },
  { to: '/approval-queue', label: 'Approval Queue', icon: UserCheck, roles: ['hod', 'md'] },
  { to: '/procurement-queue', label: 'Procurement Queue', icon: Truck, roles: ['procurement'] },
  { to: '/finance-queue', label: 'Finance Queue', icon: Receipt, roles: ['finance'] },
  { to: '/assets', label: 'Assets', icon: Wrench, roles: ['technician', 'supervisor', 'manager', 'admin'] },
  { to: '/procurement', label: 'Procurement', icon: ShoppingCart, roles: ['procurement', 'manager', 'admin'] },
  { to: '/inventory', label: 'Inventory', icon: Package, roles: ['technician', 'supervisor', 'manager', 'admin'] },
  { to: '/contracts', label: 'Contracts', icon: FileText, roles: ['admin', 'manager', 'md'] },
  { to: '/approval-matrix', label: 'Approval Matrix', icon: Settings, roles: ['admin'] },
];

const financeNav: NavItem[] = [
  { to: '/finance', label: 'Overview', icon: BarChart3 },
  { to: '/finance/invoices', label: 'Invoices', icon: Receipt },
  { to: '/finance/accounts', label: 'Chart of Accounts', icon: Wallet },
  { to: '/finance/journals', label: 'Journals', icon: BookOpen },
  { to: '/finance/reports', label: 'Reports', icon: FileBarChart },
  { to: '/finance/tax', label: 'Tax Center', icon: Calculator },
];

function visibleTo(item: NavItem, userRole?: string): boolean {
  if (!item.roles || item.roles.length === 0) return true;
  if (userRole === 'super_admin') return true;
  return item.roles.includes(userRole ?? '');
}

export default function Sidebar({
  collapsed, mobileOpen, onToggle, onMobileClose, userRole,
}: {
  collapsed: boolean;
  mobileOpen: boolean;
  onToggle: () => void;
  onMobileClose: () => void;
  userRole?: string;
}) {
  const visibleNav = nav.filter(item => visibleTo(item, userRole));
  const visibleFinanceNav = userRole === 'super_admin' || userRole === 'finance'
    ? financeNav
    : [];
  const showFinanceSection = visibleFinanceNav.length > 0 && (!collapsed || mobileOpen);

  const content = (
    <div className="flex flex-col h-full">
      <div className="h-14 flex items-center justify-between px-4 border-b border-gray-200">
        {(!collapsed || mobileOpen) && <span className="font-bold text-primary-800 text-lg">AlphaERP</span>}
        {mobileOpen ? (
          <button onClick={onMobileClose} className="p-1.5 rounded-lg hover:bg-gray-100 text-gray-500">
            <X className="w-5 h-5" />
          </button>
        ) : (
          <button onClick={onToggle} className="p-1.5 rounded-lg hover:bg-gray-100 text-gray-500">
            <ChevronLeft className={`w-5 h-5 transition-transform ${collapsed ? 'rotate-180' : ''}`} />
          </button>
        )}
      </div>
      <nav className="flex-1 py-3 px-2 space-y-1 overflow-y-auto">
        {visibleNav.map(({ to, label, icon: Icon }) => (
          <NavLink
            key={to} to={to} end={to === '/'}
            onClick={mobileOpen ? onMobileClose : undefined}
            className={({ isActive }) =>
              `flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium transition
              ${isActive ? 'bg-primary-50 text-primary-700' : 'text-gray-600 hover:bg-gray-100'}`
            }
          >
            <Icon className="w-5 h-5 shrink-0" />
            {(!collapsed || mobileOpen) && <span>{label}</span>}
          </NavLink>
        ))}

        {showFinanceSection && (
          <>
            <div className="pt-4 pb-1 px-3">
              <div className="text-[10px] font-bold text-gray-400 uppercase tracking-wider">Finance</div>
            </div>
            {visibleFinanceNav.map(({ to, label, icon: Icon }) => (
              <NavLink
                key={to} to={to} end={to === '/finance'}
                onClick={mobileOpen ? onMobileClose : undefined}
                className={({ isActive }) =>
                  `flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium transition
                  ${isActive ? 'bg-primary-50 text-primary-700' : 'text-gray-600 hover:bg-gray-100'}`
                }
              >
                <Icon className="w-5 h-5 shrink-0" />
                {(!collapsed || mobileOpen) && <span>{label}</span>}
              </NavLink>
            ))}
          </>
        )}

        <NavLink
          to="/notifications" onClick={mobileOpen ? onMobileClose : undefined}
          className={({ isActive }) =>
            `flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium transition
            ${isActive ? 'bg-primary-50 text-primary-700' : 'text-gray-600 hover:bg-gray-100'}`
          }
        >
          <Bell className="w-5 h-5 shrink-0" />
          {(!collapsed || mobileOpen) && <span>Notifications</span>}
        </NavLink>
      </nav>
      <div className="px-2 py-3 border-t border-gray-200">
        <NavLink
          to="/settings" onClick={mobileOpen ? onMobileClose : undefined}
          className="flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium text-gray-600 hover:bg-gray-100"
        >
          <Settings className="w-5 h-5 shrink-0" />
          {(!collapsed || mobileOpen) && <span>Settings</span>}
        </NavLink>
      </div>
    </div>
  );

  return (
    <>
      <aside className={`hidden md:flex flex-col bg-white border-r border-gray-200 transition-all duration-300 ${collapsed ? 'w-16' : 'w-60'}`}>
        {content}
      </aside>
      {mobileOpen && (
        <div className="md:hidden fixed inset-0 z-50 flex">
          <div className="w-64 bg-white border-r border-gray-200 shadow-xl">{content}</div>
          <div className="flex-1 bg-black/40" onClick={onMobileClose} />
        </div>
      )}
    </>
  );
}
