'use client';

import React from 'react';
import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import { 
  Building2, LayoutDashboard, Home, PlusCircle, 
  MessageSquare, Settings, LogOut, ArrowUpRight
} from 'lucide-react';
import { useAuthStore } from '@/store/auth-store';

export default function BuilderSidebar() {
  const pathname = usePathname();
  const router = useRouter();
  const { logout } = useAuthStore();

  const handleLogout = () => {
    logout();
    router.push('/login');
  };

  const navItems = [
    { name: 'Dashboard', icon: LayoutDashboard, href: '/builder/dashboard' },
    { name: 'My Properties', icon: Home, href: '/builder/properties' },
    { name: 'Add Property', icon: PlusCircle, href: '/builder/property/new' },
    { name: 'Deal Rooms', icon: MessageSquare, href: '/builder/deal/1' }, // Default hook to a deal room
    { name: 'AI Pricing Tools', icon: ArrowUpRight, href: '/builder/ai-pricing' },
    { name: 'Profile Summary', icon: Settings, href: '/builder/profile' },
  ];

  return (
    <>
    <aside className="hidden md:flex fixed left-0 top-0 h-full w-[260px] bg-white border-r border-[#E2E8F0] flex-col py-8 z-50">
      <div className="px-8 mb-10 flex items-center gap-3">
        <div className="w-10 h-10 bg-[#0087EB] rounded-xl flex items-center justify-center shadow-lg shadow-[#0087EB]/20">
          <Building2 className="text-white w-5 h-5" />
        </div>
        <div>
          <h1 className="text-xl font-black text-[#0A0F29] tracking-tight leading-none">PropNest<span className="text-[#0087EB]">.</span></h1>
          <p className="text-[10px] uppercase tracking-widest text-[#64748B] font-bold mt-1">Builder Hub</p>
        </div>
      </div>
      
      <nav className="flex-1 space-y-1.5 px-4">
        {navItems.map((item) => {
          const isActive = pathname === item.href || (pathname.startsWith('/builder/deal/') && item.href.includes('/deal')) || (pathname.startsWith('/builder/property/') && item.name === 'My Properties' && item.href !== '/builder/property/new');

          return (
            <Link 
              key={item.name} 
              href={item.href}
              className={`flex items-center gap-3 px-4 py-3.5 rounded-2xl transition-all font-bold ${isActive ? 'bg-[#0A0F29] text-white shadow-lg shadow-[#0A0F29]/10' : 'text-[#64748B] hover:text-[#0A0F29] hover:bg-[#F8FAFC]'}`}
            >
              <item.icon className="w-5 h-5" />
              <span className="text-sm">{item.name}</span>
            </Link>
          );
        })}
      </nav>

      <div className="px-6 mt-auto pt-4 border-t border-[#E2E8F0] space-y-2">
        <button 
          onClick={handleLogout}
          className="flex items-center w-full gap-3 px-4 py-3 text-[#64748B] hover:text-red-500 font-bold text-sm transition-colors rounded-xl"
        >
          <LogOut className="w-5 h-5" /> Log Out Workspace
        </button>
      </div>
    </aside>

    {/* Mobile Nav */}
    <nav className="md:hidden fixed bottom-0 left-0 w-full bg-white border-t border-[#E2E8F0] z-50 flex justify-around p-2 pb-safe select-none shadow-[0_-5px_20px_rgba(0,0,0,0.05)]">
       {navItems.slice(0, 5).map((item) => {
          const isActive = pathname === item.href || (pathname.startsWith('/builder/deal/') && item.href.includes('/deal')) || (pathname.startsWith('/builder/property/') && item.name === 'My Properties' && item.href !== '/builder/property/new');
          return (
             <Link key={item.name} href={item.href} className={`flex flex-col items-center p-2 rounded-xl transition-all ${isActive ? 'text-[#0087EB]' : 'text-gray-400'}`}>
                <item.icon className="w-6 h-6 mb-1" />
                <span className="text-[9px] font-bold tracking-tight">{item.name.split(' ')[0]}</span>
             </Link>
          );
       })}
    </nav>
    </>
  );
}
