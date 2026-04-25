'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import Image from 'next/image';
import { useRouter } from 'next/navigation';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import * as z from 'zod';
import { Mail, Lock, Eye, EyeOff, Home, Star, MapPin, ShieldCheck, ArrowRight } from 'lucide-react';
import { toast } from 'sonner';
import { useAuthStore } from '@/store/auth-store';

const loginSchema = z.object({
  email: z.string().email('Please enter a valid email address'),
  password: z.string().min(1, 'Password is required'),
});

type LoginFormValues = z.infer<typeof loginSchema>;

export default function LoginPage() {
  const router = useRouter();
  const { login } = useAuthStore();
  const [showPassword, setShowPassword] = useState(false);

  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<LoginFormValues>({
    resolver: zodResolver(loginSchema),
    defaultValues: {
      email: '',
      password: '',
    },
  });

  const onSubmit = async (data: LoginFormValues) => {
    try {
      await login({ email: data.email, password: data.password });
      toast.success('Login successful!');
      
      // Read the user from the store after login resolves
      const currentUser = useAuthStore.getState().user;
      if (currentUser?.role === 'buyer') {
        router.push('/search');
      } else if (currentUser?.role === 'builder') {
        router.push('/builder/dashboard');
      } else if (currentUser?.role === 'admin') {
        router.push('/admin/dashboard');
      } else {
        router.push('/search');
      }
    } catch (error: any) {
      toast.error(error.message || 'Invalid credentials');
    }
  };

  return (
    <main className="min-h-screen flex flex-col md:flex-row -mt-16 pt-16">
      {/* Left Column: Branding & Featured Property */}
      <section className="md:w-1/2 bg-gradient-to-tr from-[#B1E3FF] to-[#FFE0AE] min-h-[400px] md:min-h-[calc(100vh-4rem)] relative flex flex-col items-center justify-center p-8 md:p-12 overflow-hidden">
        {/* Floating Glassmorphism Card */}
        <div className="bg-white/80 backdrop-blur-xl p-4 rounded-3xl shadow-[0px_20px_40px_rgba(17,24,39,0.06)] max-w-sm w-full transition-transform hover:scale-[1.02] duration-500 z-10 border border-white/50">
          <div className="relative overflow-hidden rounded-2xl aspect-[4/3] mb-4">
            <Image 
              src="https://images.unsplash.com/photo-1600596542815-ffad4c1539a9?w=800&q=80" 
              alt="Luxury Sunrise Villa in Pune"
              fill sizes="(max-width: 768px) 100vw, (max-width: 1200px) 50vw, 33vw"
              className="object-cover"
            />
            <div className="absolute top-3 left-3 flex gap-2">
              <span className="bg-[#10B981] text-white text-[10px] font-bold px-2.5 py-1 rounded-full flex items-center gap-1 uppercase tracking-wider shadow-sm">
                <MapPin className="w-3 h-3" />
                9.2/10
              </span>
              <span className="bg-[#0087EB] text-white text-[10px] font-bold px-2.5 py-1 rounded-full flex items-center gap-1 uppercase tracking-wider shadow-sm">
                <ShieldCheck className="w-3 h-3" />
                Verified Builder
              </span>
            </div>
          </div>
          <div className="px-2">
            <h3 className="text-xl font-bold text-[#111827] leading-tight mb-1">Sunrise Villa, Pune</h3>
            <p className="text-[#0087EB] font-extrabold text-lg">₹1.2 Cr</p>
          </div>
        </div>

        {/* Trust Pills */}
        <div className="mt-12 flex flex-wrap justify-center gap-3 z-10">
          <div className="bg-white/40 backdrop-blur-md px-5 py-2.5 rounded-full text-sm font-semibold text-[#111827] flex items-center gap-2 border border-white/40 shadow-sm">
            <Lock className="w-4 h-4 text-[#EF4444]" />
            No Brokers
          </div>
          <div className="bg-white/40 backdrop-blur-md px-5 py-2.5 rounded-full text-sm font-semibold text-[#111827] flex items-center gap-2 border border-white/40 shadow-sm">
            <ShieldCheck className="w-4 h-4 text-[#10B981]" />
            Verified Builders
          </div>
          <div className="bg-white/40 backdrop-blur-md px-5 py-2.5 rounded-full text-sm font-semibold text-[#111827] flex items-center gap-2 border border-white/40 shadow-sm">
            <Star className="w-4 h-4 text-[#F59E0B] fill-[#F59E0B]" />
            4.8 Rated
          </div>
        </div>
        
        {/* Atmospheric Gradients Overlay (Subtle) */}
        <div className="absolute bottom-0 right-0 w-64 h-64 bg-white/20 blur-[100px] rounded-full"></div>
      </section>

      {/* Right Column: Login Form */}
      <section className="md:w-1/2 bg-white flex items-center justify-center p-8 md:p-16 lg:p-24 relative min-h-[calc(100vh-4rem)]">
        <div className="max-w-md w-full relative z-10">
          <div className="mb-10 text-center md:text-left">
            <h1 className="text-[40px] md:text-[56px] font-extrabold tracking-tight text-[#111827] leading-none mb-4">Welcome back</h1>
            <p className="text-[#6B7280] text-lg font-medium">Sign in to your PropNest account</p>
          </div>
          
          <form onSubmit={handleSubmit(onSubmit)} className="space-y-6">
            {/* Email Field */}
            <div className="space-y-2">
              <label className="text-xs font-bold text-[#111827] ml-1 uppercase tracking-widest opacity-70">Email Address</label>
              <div className="relative group">
                <Mail className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400 group-focus-within:text-[#0087EB] transition-colors w-5 h-5" />
                <input 
                  {...register('email')}
                  className={`w-full pl-12 pr-4 py-4 bg-gray-50 border ${errors.email ? 'border-red-500' : 'border-transparent'} rounded-xl focus:ring-2 focus:ring-[#0087EB]/20 focus:border-[#0087EB] focus:bg-white transition-all text-[#111827] placeholder:text-gray-400 outline-none`} 
                  placeholder="name@example.com" 
                  type="email"
                  autoComplete="email"
                />
              </div>
              {errors.email && <p className="text-red-500 text-sm ml-1">{errors.email.message}</p>}
            </div>

            {/* Password Field */}
            <div className="space-y-2">
              <div className="flex justify-between items-center px-1">
                <label className="text-xs font-bold text-[#111827] uppercase tracking-widest opacity-70">Password</label>
                <Link className="text-sm font-semibold text-[#0087EB] hover:underline transition-all" href="#">Forgot Password?</Link>
              </div>
              <div className="relative group">
                <Lock className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400 group-focus-within:text-[#0087EB] transition-colors w-5 h-5" />
                <input 
                  {...register('password')}
                  className={`w-full pl-12 pr-12 py-4 bg-gray-50 border ${errors.password ? 'border-red-500' : 'border-transparent'} rounded-xl focus:ring-2 focus:ring-[#0087EB]/20 focus:border-[#0087EB] focus:bg-white transition-all text-[#111827] placeholder:text-gray-400 outline-none`} 
                  placeholder="••••••••" 
                  type={showPassword ? 'text' : 'password'}
                />
                <button 
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="absolute right-4 top-1/2 -translate-y-1/2 text-gray-400 hover:text-[#111827] transition-colors"
                >
                  {showPassword ? <EyeOff className="w-5 h-5" /> : <Eye className="w-5 h-5" />}
                </button>
              </div>
              {errors.password && <p className="text-red-500 text-sm ml-1">{errors.password.message}</p>}
            </div>

            {/* Sign In Button */}
            <button 
              type="submit"
              disabled={isSubmitting}
              className="w-full py-4 rounded-full bg-[#0087EB] hover:bg-[#0073C7] text-white font-bold text-lg shadow-[0px_8px_20px_rgba(0,135,235,0.25)] hover:scale-[1.02] active:scale-[0.98] transition-all disabled:opacity-70 disabled:hover:scale-100"
            >
              {isSubmitting ? 'Signing in...' : 'Sign In'}
            </button>

            {/* Divider */}
            <div className="relative py-4">
              <div className="absolute inset-0 flex items-center"><div className="w-full border-t border-gray-100"></div></div>
              <div className="relative flex justify-center text-sm"><span className="bg-white px-4 text-gray-400 font-medium">or</span></div>
            </div>

            {/* Google Button */}
            <button className="w-full py-4 rounded-full border border-gray-200 bg-white text-[#111827] font-bold text-md flex items-center justify-center gap-3 hover:bg-gray-50 transition-colors shadow-sm" type="button">
              <svg className="w-5 h-5" viewBox="0 0 24 24">
                <path d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z" fill="#4285F4"></path>
                <path d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z" fill="#34A853"></path>
                <path d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l3.66-2.84z" fill="#FBBC05"></path>
                <path d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z" fill="#EA4335"></path>
              </svg>
              Continue with Google
            </button>
          </form>

          {/* Registration Links */}
          <div className="mt-8 space-y-3">
            <Link className="flex items-center justify-between p-4 rounded-xl bg-gray-50 hover:bg-gray-100 transition-colors group border border-transparent hover:border-gray-200" href="/buyer/registration">
              <span className="font-bold text-[#111827] text-sm">New here? Register as Buyer</span>
              <ArrowRight className="w-5 h-5 text-[#0087EB] group-hover:translate-x-1 transition-transform" />
            </Link>
            <Link className="flex items-center justify-between p-4 rounded-xl bg-gray-50 hover:bg-gray-100 transition-colors group border border-transparent hover:border-gray-200" href="/builder/registration">
              <span className="font-bold text-[#111827] text-sm">Are you a builder? Register as Builder</span>
              <ArrowRight className="w-5 h-5 text-[#0087EB] group-hover:translate-x-1 transition-transform" />
            </Link>
          </div>

          {/* Admin Link */}
          <div className="mt-8 text-center pb-8 md:pb-0">
            <Link className="text-sm font-bold text-gray-500 hover:text-[#111827] transition-colors inline-flex items-center justify-center gap-1 group" href="/admin/login">
              Admin? Login here
              <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
            </Link>
          </div>
        </div>

        {/* Subtle brand texture background */}
        <div className="absolute top-0 right-0 p-12 opacity-[0.02] pointer-events-none select-none hidden lg:block">
          <span className="text-[240px] font-black leading-none tracking-tighter">P</span>
        </div>
      </section>
    </main>
  );
}
