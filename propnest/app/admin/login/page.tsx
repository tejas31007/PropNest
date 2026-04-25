'use client';

import React, { useState } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { useForm } from 'react-hook-form';
import { z } from 'zod';
import { zodResolver } from '@hookform/resolvers/zod';
import { Shield, Lock, Eye, EyeOff, Clock, Activity, ArrowLeft, Mail, AlertTriangle } from 'lucide-react';
import { toast } from 'sonner';
import { useAuthStore } from '@/store/auth-store';

const adminLoginSchema = z.object({
  email: z.string().email("Please enter a valid administrator email"),
  password: z.string().min(1, "Password is required")
});

type AdminLoginFormData = z.infer<typeof adminLoginSchema>;

export default function AdminLoginPage() {
  const router = useRouter();
  const { login } = useAuthStore();
  const [showPassword, setShowPassword] = useState(false);
  const [isLoading, setIsLoading] = useState(false);

  const { register, handleSubmit, formState: { errors } } = useForm<AdminLoginFormData>({
    resolver: zodResolver(adminLoginSchema)
  });

  const onSubmit = async (data: AdminLoginFormData) => {
    setIsLoading(true);
    
    // Simulate network delay for security UX
    setTimeout(() => {
      setIsLoading(false);
      if (data.email === "admin@propnest.com") {
        login({
          email: data.email
        });
        toast.success("Authentication successful. Welcome, Admin.");
        router.push('/admin/dashboard');
      } else {
        toast.error("Invalid admin credentials");
      }
    }, 800);
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-[#B1E3FF] to-[#FFE0AE] font-['Plus_Jakarta_Sans'] flex items-center justify-center p-4 md:p-8 relative">
       
       <main className="w-full max-w-6xl min-h-[700px] flex flex-col md:flex-row shadow-[0_20px_40px_rgba(17,24,39,0.08)] rounded-3xl overflow-hidden bg-white z-10 relative">
          
          {/* LEFT SIDE: Identity Box */}
          <section className="w-full md:w-1/2 bg-[#111827] p-8 md:p-16 flex flex-col justify-between relative overflow-hidden">
             {/* Decorative Element */}
             <div className="absolute top-[-10%] right-[-10%] w-64 h-64 bg-[#0087EB]/20 rounded-full blur-3xl point-events-none"></div>
             
             <div className="z-10">
                <span className="text-2xl font-black tracking-tight text-white flex items-center gap-2">
                   <Shield className="w-6 h-6 text-[#0087EB]" /> PropNest Admin
                </span>
             </div>

             <div className="z-10 flex flex-col items-center md:items-start space-y-6 mt-12 mb-12">
                <div className="w-20 h-20 rounded-2xl border border-gray-800 bg-gray-900/50 flex items-center justify-center mb-4 shadow-inner">
                   <Shield className="w-10 h-10 text-white" />
                </div>
                <h1 className="text-4xl md:text-5xl font-black text-white tracking-tight leading-tight">Admin Portal</h1>
                <p className="text-gray-400 text-lg font-bold">Authorized network access only.</p>
                
                <div className="space-y-5 pt-8 w-full border-t border-gray-800/50">
                   <div className="flex items-center space-x-4 text-gray-300">
                      <Lock className="w-5 h-5 text-[#0087EB]" />
                      <span className="text-sm font-bold">256-bit encrypted active session</span>
                   </div>
                   <div className="flex items-center space-x-4 text-gray-300">
                      <Activity className="w-5 h-5 text-[#0087EB]" />
                      <span className="text-sm font-bold">All administrative actions are logged</span>
                   </div>
                   <div className="flex items-center space-x-4 text-gray-300">
                      <Clock className="w-5 h-5 text-[#0087EB]" />
                      <span className="text-sm font-bold">Session expires after 30 minutes of inactivity</span>
                   </div>
                </div>
             </div>

             <div className="z-10">
                <p className="text-gray-600 text-xs font-black tracking-widest uppercase">PropNest v2.1.0 Node</p>
             </div>
          </section>

          {/* RIGHT SIDE: Action Box */}
          <section className="w-full md:w-1/2 bg-white flex flex-col p-8 md:p-16 justify-center relative">
             <div className="max-w-md w-full mx-auto space-y-8">
                
                <header className="space-y-2">
                   <h2 className="text-4xl font-black text-[#111827] tracking-tight">Sign In</h2>
                   <p className="text-gray-500 font-bold">Secure Administration Panel</p>
                </header>

                <div className="bg-amber-50 border border-amber-200 rounded-2xl p-5 flex items-start space-x-4">
                   <AlertTriangle className="w-6 h-6 text-amber-600 shrink-0 mt-0.5" />
                   <p className="text-xs text-amber-800 leading-relaxed font-bold">
                      This portal is restricted to authorized PropNest administrators only. Unauthorized access attempts are actively logged.
                   </p>
                </div>

                <form onSubmit={handleSubmit(onSubmit)} className="space-y-6">
                   <div className="space-y-3">
                      <label className="text-[10px] font-black uppercase tracking-widest text-gray-400 block ml-1">Administrator Email</label>
                      <div className="relative flex items-center">
                         <Mail className="absolute left-5 w-5 h-5 text-gray-400" />
                         <input 
                           type="email" 
                           {...register('email')}
                           className={`w-full pl-14 pr-6 py-4 bg-gray-50 border ${errors.email ? 'border-red-300 bg-red-50' : 'border-transparent'} rounded-2xl focus:ring-4 focus:ring-[#0087EB]/20 focus:bg-white transition-all text-[#111827] font-bold outline-none`}
                           placeholder="admin@propnest.com"
                         />
                      </div>
                      {errors.email && <p className="text-red-500 text-xs font-bold px-2">{errors.email.message}</p>}
                   </div>

                   <div className="space-y-3">
                      <label className="text-[10px] font-black uppercase tracking-widest text-gray-400 block ml-1">Authentication Key</label>
                      <div className="relative flex items-center">
                         <Lock className="absolute left-5 w-5 h-5 text-gray-400" />
                         <input 
                           type={showPassword ? "text" : "password"} 
                           {...register('password')}
                           className={`w-full pl-14 pr-14 py-4 bg-gray-50 border ${errors.password ? 'border-red-300 bg-red-50' : 'border-transparent'} rounded-2xl focus:ring-4 focus:ring-[#0087EB]/20 focus:bg-white transition-all text-[#111827] font-bold outline-none`}
                           placeholder="••••••••"
                         />
                         <button 
                           type="button"
                           onClick={() => setShowPassword(!showPassword)}
                           className="absolute right-5 text-gray-400 hover:text-[#0087EB] transition-colors"
                         >
                            {showPassword ? <EyeOff className="w-5 h-5" /> : <Eye className="w-5 h-5" />}
                         </button>
                      </div>
                      {errors.password && <p className="text-red-500 text-xs font-bold px-2">{errors.password.message}</p>}
                   </div>

                   <div className="flex items-center pt-2">
                      <div className="relative flex items-center justify-center w-6 h-6 bg-gray-100 border border-gray-200 rounded-md overflow-hidden hover:border-[#0087EB] transition-colors">
                         <input type="checkbox" id="remember" className="absolute w-full h-full opacity-0 cursor-pointer peer z-10" />
                         <div className="w-3 h-3 bg-[#0087EB] rounded-[2px] opacity-0 peer-checked:opacity-100 transition-opacity"></div>
                      </div>
                      <label htmlFor="remember" className="ml-3 text-sm font-bold text-gray-500 cursor-pointer select-none">Preserve clearance for 7 days</label>
                   </div>

                   <button 
                     type="submit" 
                     disabled={isLoading}
                     className="w-full py-5 bg-[#0087EB] text-white font-black rounded-2xl shadow-xl shadow-[#0087EB]/20 hover:scale-105 active:scale-95 transition-all text-lg flex items-center justify-center gap-2"
                   >
                       {isLoading ? (
                         <>
                           <div className="w-5 h-5 border-2 border-white border-t-transparent rounded-full animate-spin"></div>
                           Authenticating...
                         </>
                       ) : "Establish Connection"}
                   </button>
                </form>

                <div className="space-y-5 text-center mt-8 pt-8 border-t border-gray-100">
                   <p className="text-xs text-gray-400 font-bold">
                       Forgot administrative password? Contact your systems manager.
                   </p>
                   <Link href="/" className="inline-flex items-center text-sm font-black text-[#0087EB] hover:text-[#0070c4] transition-colors group">
                       <ArrowLeft className="w-4 h-4 mr-2 transition-transform group-hover:-translate-x-1" />
                       Return to PropNest Main
                   </Link>
                </div>

             </div>
          </section>

       </main>

       {/* Footer Overlay */}
       <footer className="fixed bottom-6 w-full text-center px-4 pointer-events-none">
          <p className="text-[#111827]/40 text-xs font-black uppercase tracking-widest">
             © 2025 PropNest Technologies Matrix
          </p>
       </footer>

    </div>
  );
}
