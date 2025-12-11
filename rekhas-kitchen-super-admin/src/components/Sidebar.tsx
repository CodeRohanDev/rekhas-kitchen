'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { 
  LayoutDashboard, 
  Store, 
  UtensilsCrossed, 
  ShoppingCart, 
  Users, 
  Truck, 
  Tag, 
  BarChart3,
  LogOut,
  ChefHat
} from 'lucide-react';

const menuItems = [
  { name: 'Dashboard', href: '/dashboard', icon: LayoutDashboard },
  { name: 'Outlets', href: '/dashboard/outlets', icon: Store },
  { name: 'Menu', href: '/dashboard/menu', icon: UtensilsCrossed },
  { name: 'Orders', href: '/dashboard/orders', icon: ShoppingCart },
  { name: 'Customers', href: '/dashboard/customers', icon: Users },
  { name: 'Staff', href: '/dashboard/staff', icon: ChefHat },
  { name: 'Delivery Partners', href: '/dashboard/delivery', icon: Truck },
  { name: 'Coupons', href: '/dashboard/coupons', icon: Tag },
  { name: 'Analytics', href: '/dashboard/analytics', icon: BarChart3 },
];

export default function Sidebar() {
  const pathname = usePathname();

  return (
    <aside className="w-64 bg-gradient-to-b from-[#FFFBF7] to-[#FEF7ED] border-r border-amber-200 min-h-screen fixed left-0 top-0 shadow-sm">
      {/* Logo Section */}
      <div className="p-6 border-b border-amber-200 bg-gradient-to-r from-amber-50 to-orange-50">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 bg-gradient-to-br from-amber-500 to-orange-600 rounded-xl flex items-center justify-center shadow-lg">
            <span className="text-white font-bold text-lg">R</span>
          </div>
          <div>
            <h1 className="text-lg font-bold bg-gradient-to-r from-amber-600 to-orange-600 bg-clip-text text-transparent">
              Rekha&apos;s Kitchen
            </h1>
            <p className="text-xs text-amber-700/70">Admin Dashboard</p>
          </div>
        </div>
      </div>
      
      {/* Navigation */}
      <nav className="p-4">
        <ul className="space-y-1">
          {menuItems.map((item) => {
            const isActive = pathname === item.href || 
              (item.href !== '/dashboard' && pathname.startsWith(item.href));
            const Icon = item.icon;
            
            return (
              <li key={item.name}>
                <Link
                  href={item.href}
                  className={`flex items-center gap-3 px-4 py-3 rounded-xl transition-all duration-200 ${
                    isActive
                      ? 'bg-gradient-to-r from-amber-100 to-orange-100 text-amber-800 shadow-sm border-l-4 border-amber-500'
                      : 'text-stone-600 hover:bg-amber-50 hover:text-amber-700'
                  }`}
                >
                  <Icon size={20} className={isActive ? 'text-amber-600' : ''} />
                  <span className="font-medium">{item.name}</span>
                </Link>
              </li>
            );
          })}
        </ul>
      </nav>

      {/* Logout Button */}
      <div className="absolute bottom-0 left-0 right-0 p-4 border-t border-amber-200 bg-gradient-to-r from-amber-50/50 to-orange-50/50">
        <button className="flex items-center gap-3 px-4 py-3 w-full text-stone-600 hover:bg-red-50 hover:text-red-600 rounded-xl transition-all duration-200">
          <LogOut size={20} />
          <span className="font-medium">Logout</span>
        </button>
      </div>
    </aside>
  );
}
