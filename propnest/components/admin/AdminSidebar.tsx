'use client';

import React from 'react';
import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import { 
  Building2, LayoutDashboard, ClipboardCheck, Home, 
  Users, Flag, BrainCircuit, UserCircle, LogOut 
} from 'lucide-react';
import { useAuthStore } from '@/store/auth-store';

export default function AdminSidebar() {
  const pathname = usePathname();
  const router = useRouter();
  const { logout } = useAuthStore();

  const handleLogout = () => {
    logout();
    router.push('/admin/login');
  };

  const navItems = [
    { name: 'Dashboard', icon: LayoutDashboard, href: '/admin/dashboard' },
    { name: 'Listing Approvals', icon: ClipboardCheck, href: '/admin/approvals', badge: '12' },
    { name: 'All Properties', icon: Home, href: '/admin/properties' },
    { name: 'User Management', icon: Users, href: '/admin/users' },
    { name: 'Reports & Flags', icon: Flag, href: '/admin/reports' },
    { name: 'AI Control Panel', icon: BrainCircuit, href: '/admin/ai-settings' },
  ];

  return (
    <>
    {/* Desktop Sidebar */}
    <aside className="hidden md:flex fixed left-0 top-0 h-full w-[260px] bg-[#111827] flex-col py-8 z-50 shadow-2xl">
      <div className="px-8 mb-10 flex items-center gap-3">
        <div className="w-10 h-10 bg-[#0087EB] rounded-xl flex items-center justify-center shadow-lg">
          <Building2 className="text-white w-6 h-6" />
        </div>
        <div>
          <h1 className="text-xl font-black text-white tracking-tight leading-none">PropNest</h1>
          <p className="text-[10px] uppercase tracking-widest text-[#0087EB] font-bold mt-1">Admin Console</p>
        </div>
      </div>
      
      <nav className="flex-1 space-y-1.5 px-3">
        {navItems.map((item) => {
          const isActive = pathname === item.href;
          return (
            <Link 
              key={item.name} 
              href={item.href}
              className={`flex items-center justify-between px-4 py-3.5 rounded-xl transition-all font-bold ${isActive ? 'bg-gray-800 border-l-4 border-[#0087EB] text-white' : 'text-gray-400 hover:text-white hover:bg-gray-800/50'}`}
            >
              <div className="flex items-center gap-3 w-full">
                <item.icon className={`w-5 h-5 ${isActive ? 'text-[#0087EB]' : ''}`} />
                <span className="text-sm">{item.name}</span>
              </div>
              {item.badge && (
                <span className="px-2 py-0.5 bg-amber-500 text-white text-[10px] rounded-full shadow-sm">
                  {item.badge}
                </span>
              )}
            </Link>
          );
        })}
      </nav>

      <div className="px-5 mt-auto pt-4 border-t border-gray-800">
        <div className="flex items-center gap-3 px-4 py-3 text-gray-400 font-bold">
          <UserCircle className="w-5 h-5" />
          <span className="text-sm">Admin Profile</span>
        </div>
        <button 
          onClick={handleLogout}
          className="flex items-center w-full gap-3 px-4 py-3 text-gray-500 hover:text-red-400 font-bold text-sm transition-colors"
        >
          <LogOut className="w-5 h-5" /> Log Out
        </button>
      </div>
    </aside>

    {/* Mobile Bottom Nav */}
    <nav className="md:hidden fixed bottom-0 left-0 w-full bg-[#111827] border-t border-gray-800 z-50 flex justify-around p-2 pb-safe shadow-lg">
       {navItems.map((item) => {
          const isActive = pathname === item.href;
          return (
             <Link key={item.name} href={item.href} className={`flex flex-col items-center p-2 rounded-lg ${isActive ? 'text-[#0087EB]' : 'text-gray-400'}`}>
                <item.icon className="w-6 h-6 mb-1" />
                <span className="text-[10px] font-bold">{item.name.split(' ')[0]}</span>
             </Link>
          );
       })}
    </nav>
    </>
  );
}
