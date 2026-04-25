'use client';

import React, { useState, useEffect } from 'react';
import Link from 'next/link';
import { useAuthStore } from '@/store/auth-store';
import { Home, Bell, Heart, User, LogOut, Menu, X, LayoutDashboard, List } from 'lucide-react';

export const Navbar = () => {
  const { user, isAuthenticated, logout, checkSession } = useAuthStore();
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const [isProfileOpen, setIsProfileOpen] = useState(false);

  useEffect(() => {
    checkSession();
  }, [checkSession]);

  return (
    <nav className="sticky top-0 z-50 w-full bg-white/70 backdrop-blur-md border-b border-gray-100">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex justify-between h-16 items-center">
          {/* Logo */}
          <Link href="/" className="flex items-center gap-2 group">
            <div className="bg-[#0087EB] text-white p-2 rounded-lg group-hover:bg-[#0073C7] transition-colors">
              <Home className="w-5 h-5" />
            </div>
            <span className="font-bold text-xl text-[#111827] tracking-tight">PropNest</span>
          </Link>

          {/* Desktop Navigation */}
          <div className="hidden md:flex items-center gap-8">
            <Link href="/" className="text-[#6B7280] hover:text-[#0087EB] font-medium transition-colors">Home</Link>
            <Link href="/search" className="text-[#6B7280] hover:text-[#0087EB] font-medium transition-colors">Browse Properties</Link>
            <a href="#how-it-works" className="text-[#6B7280] hover:text-[#0087EB] font-medium transition-colors">How it Works</a>
            <Link href="/builder/registration" className="text-[#6B7280] hover:text-[#0087EB] font-medium transition-colors">List Your Property</Link>
          </div>

          {/* Desktop Right Nav bg-white border border-[#E5E7EB] dark text */}
          <div className="hidden md:flex items-center gap-4">
            {!isAuthenticated ? (
              <>
                <Link href="/login" className="px-5 py-2 rounded-full bg-white border border-[#E5E7EB] text-[#111827] font-medium hover:bg-gray-50 transition-colors">
                  Login
                </Link>
                <Link href="/buyer/registration" className="px-5 py-2 rounded-full bg-[#0087EB] text-white font-medium hover:bg-[#0073C7] transition-colors">
                  Register
                </Link>
              </>
            ) : (
              <div className="flex items-center gap-4">
                <Link href={user?.role === 'buyer' ? '/buyer/notifications' : '/builder/notifications'} className="p-2 text-gray-500 hover:text-[#0087EB] hover:bg-gray-100 rounded-full transition-colors relative">
                  <Bell className="w-5 h-5" />
                  <span className="absolute top-1.5 right-1.5 w-2 h-2 bg-red-500 rounded-full border-2 border-white"></span>
                </Link>
                
                {user?.role === 'buyer' && (
                  <Link href="/buyer/saved" className="p-2 text-gray-500 hover:text-[#EF4444] hover:bg-gray-100 rounded-full transition-colors">
                    <Heart className="w-5 h-5" />
                  </Link>
                )}

                {/* Profile Dropdown */}
                <div className="relative">
                  <button 
                    onClick={() => setIsProfileOpen(!isProfileOpen)}
                    onBlur={() => setTimeout(() => setIsProfileOpen(false), 200)}
                    className="flex items-center gap-2 p-1 border border-gray-200 rounded-full hover:bg-gray-50 transition-colors"
                  >
                    <div className="w-8 h-8 bg-[#0087EB]/10 rounded-full flex items-center justify-center text-[#0087EB]">
                      <User className="w-5 h-5" />
                    </div>
                  </button>

                  {isProfileOpen && (
                    <div className="absolute right-0 mt-2 w-48 bg-white rounded-xl shadow-[0_4px_24px_rgba(0,0,0,0.06)] border border-[#E5E7EB] py-1 z-50">
                      <div className="px-4 py-2 border-b border-gray-100 mb-1">
                        <p className="text-sm font-semibold text-[#111827] truncate">{user?.name}</p>
                        <p className="text-xs text-[#6B7280] truncate">{user?.email}</p>
                      </div>
                      
                      {user?.role === 'buyer' ? (
                        <>
                          <Link href="/buyer/profile" className="flex items-center gap-2 px-4 py-2 text-sm text-gray-700 hover:bg-gray-50 hover:text-[#0087EB]">
                            <User className="w-4 h-4" /> Profile
                          </Link>
                          <Link href="/buyer/deals" className="flex items-center gap-2 px-4 py-2 text-sm text-gray-700 hover:bg-gray-50 hover:text-[#0087EB]">
                            <LayoutDashboard className="w-4 h-4" /> My Deals
                          </Link>
                          <Link href="/buyer/saved" className="flex items-center gap-2 px-4 py-2 text-sm text-gray-700 hover:bg-gray-50 hover:text-[#0087EB]">
                            <Heart className="w-4 h-4" /> Saved Properties
                          </Link>
                        </>
                      ) : (
                        <>
                          <Link href="/builder/dashboard" className="flex items-center gap-2 px-4 py-2 text-sm text-gray-700 hover:bg-gray-50 hover:text-[#0087EB]">
                            <LayoutDashboard className="w-4 h-4" /> Dashboard
                          </Link>
                          <Link href="/builder/listings" className="flex items-center gap-2 px-4 py-2 text-sm text-gray-700 hover:bg-gray-50 hover:text-[#0087EB]">
                            <List className="w-4 h-4" /> My Listings
                          </Link>
                          <Link href="/builder/profile" className="flex items-center gap-2 px-4 py-2 text-sm text-gray-700 hover:bg-gray-50 hover:text-[#0087EB]">
                            <User className="w-4 h-4" /> Profile
                          </Link>
                        </>
                      )}
                      
                      <div className="border-t border-gray-100 mt-1 pt-1">
                        <button 
                          onClick={() => {
                            logout();
                            setIsProfileOpen(false);
                          }}
                          className="flex items-center gap-2 px-4 py-2 text-sm text-[#EF4444] hover:bg-red-50 w-full text-left"
                        >
                          <LogOut className="w-4 h-4" /> Logout
                        </button>
                      </div>
                    </div>
                  )}
                </div>
              </div>
            )}
          </div>

          {/* Mobile Menu Button */}
          <div className="md:hidden flex items-center">
            <button 
              onClick={() => setIsMenuOpen(!isMenuOpen)}
              className="text-gray-500 hover:text-[#0087EB] p-2"
            >
              {isMenuOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
            </button>
          </div>
        </div>
      </div>

      {/* Mobile Menu Slide-down */}
      {isMenuOpen && (
        <div className="md:hidden bg-white/95 backdrop-blur-md border-b border-gray-100 absolute w-full left-0 top-16 max-h-[calc(100vh-4rem)] overflow-y-auto">
          <div className="px-4 py-4 space-y-3 shadow-[0_4px_24px_rgba(0,0,0,0.06)]">
            <Link href="/" onClick={() => setIsMenuOpen(false)} className="block px-3 py-2 rounded-lg text-base font-medium text-[#111827] hover:bg-gray-50 hover:text-[#0087EB]">Home</Link>
            <Link href="/search" onClick={() => setIsMenuOpen(false)} className="block px-3 py-2 rounded-lg text-base font-medium text-[#111827] hover:bg-gray-50 hover:text-[#0087EB]">Browse Properties</Link>
            <a href="#how-it-works" onClick={() => setIsMenuOpen(false)} className="block px-3 py-2 rounded-lg text-base font-medium text-[#111827] hover:bg-gray-50 hover:text-[#0087EB]">How it Works</a>
            <Link href="/builder/registration" onClick={() => setIsMenuOpen(false)} className="block px-3 py-2 rounded-lg text-base font-medium text-[#111827] hover:bg-gray-50 hover:text-[#0087EB]">List Your Property</Link>
            
            <div className="border-t border-gray-100 pt-3">
              {!isAuthenticated ? (
                <div className="grid grid-cols-2 gap-3">
                  <Link href="/login" onClick={() => setIsMenuOpen(false)} className="flex justify-center px-4 py-2 border border-[#E5E7EB] rounded-full text-sm font-medium text-[#111827] bg-white hover:bg-gray-50">
                    Login
                  </Link>
                  <Link href="/buyer/registration" onClick={() => setIsMenuOpen(false)} className="flex justify-center px-4 py-2 border border-transparent rounded-full text-sm font-medium text-white bg-[#0087EB] hover:bg-[#0073C7]">
                    Register
                  </Link>
                </div>
              ) : (
                <div className="space-y-3">
                  <div className="flex items-center gap-3 px-3 pb-2 border-b border-gray-100">
                    <div className="w-10 h-10 bg-[#0087EB]/10 rounded-full flex items-center justify-center text-[#0087EB]">
                      <User className="w-6 h-6" />
                    </div>
                    <div>
                      <p className="text-sm font-medium text-[#111827]">{user?.name}</p>
                      <p className="text-xs text-[#6B7280]">{user?.email}</p>
                    </div>
                  </div>
                  
                  <div className="grid grid-cols-1 gap-1">
                    {user?.role === 'buyer' ? (
                      <>
                        <Link href="/buyer/profile" onClick={() => setIsMenuOpen(false)} className="flex items-center gap-3 px-3 py-2 rounded-lg text-sm font-medium text-[#6B7280] hover:bg-gray-50 hover:text-[#0087EB]">
                          <User className="w-5 h-5" /> Profile
                        </Link>
                        <Link href="/buyer/deals" onClick={() => setIsMenuOpen(false)} className="flex items-center gap-3 px-3 py-2 rounded-lg text-sm font-medium text-[#6B7280] hover:bg-gray-50 hover:text-[#0087EB]">
                          <LayoutDashboard className="w-5 h-5" /> My Deals
                        </Link>
                        <Link href="/buyer/saved" onClick={() => setIsMenuOpen(false)} className="flex items-center gap-3 px-3 py-2 rounded-lg text-sm font-medium text-[#6B7280] hover:bg-gray-50 hover:text-[#0087EB]">
                          <Heart className="w-5 h-5" /> Saved Properties
                        </Link>
                        <Link href="/buyer/notifications" onClick={() => setIsMenuOpen(false)} className="flex items-center gap-3 px-3 py-2 rounded-lg text-sm font-medium text-[#6B7280] hover:bg-gray-50 hover:text-[#0087EB]">
                          <Bell className="w-5 h-5" /> Notifications
                        </Link>
                      </>
                    ) : (
                      <>
                        <Link href="/builder/dashboard" onClick={() => setIsMenuOpen(false)} className="flex items-center gap-3 px-3 py-2 rounded-lg text-sm font-medium text-[#6B7280] hover:bg-gray-50 hover:text-[#0087EB]">
                          <LayoutDashboard className="w-5 h-5" /> Dashboard
                        </Link>
                        <Link href="/builder/listings" onClick={() => setIsMenuOpen(false)} className="flex items-center gap-3 px-3 py-2 rounded-lg text-sm font-medium text-[#6B7280] hover:bg-gray-50 hover:text-[#0087EB]">
                          <List className="w-5 h-5" /> My Listings
                        </Link>
                        <Link href="/builder/profile" onClick={() => setIsMenuOpen(false)} className="flex items-center gap-3 px-3 py-2 rounded-lg text-sm font-medium text-[#6B7280] hover:bg-gray-50 hover:text-[#0087EB]">
                          <User className="w-5 h-5" /> Profile
                        </Link>
                        <Link href="/builder/notifications" onClick={() => setIsMenuOpen(false)} className="flex items-center gap-3 px-3 py-2 rounded-lg text-sm font-medium text-[#6B7280] hover:bg-gray-50 hover:text-[#0087EB]">
                          <Bell className="w-5 h-5" /> Notifications
                        </Link>
                      </>
                    )}
                    <button 
                      onClick={() => {
                        logout();
                        setIsMenuOpen(false);
                      }}
                      className="flex items-center gap-3 px-3 py-2 rounded-lg text-sm font-medium text-[#EF4444] hover:bg-red-50 w-full text-left mt-2"
                    >
                      <LogOut className="w-5 h-5" /> Logout
                    </button>
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>
      )}
    </nav>
  );
};
