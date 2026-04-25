import Link from 'next/link';
import { ShieldAlert } from 'lucide-react';

export default function UnauthorizedPage() {
  return (
    <div className="min-h-screen bg-gray-50 flex flex-col items-center justify-center p-4 font-['Plus_Jakarta_Sans']">
      <div className="w-full max-w-md bg-white rounded-3xl p-8 shadow-[0_20px_40px_rgba(0,0,0,0.06)] border border-gray-100 text-center">
        <div className="w-20 h-20 bg-red-50 rounded-full flex items-center justify-center mx-auto mb-6">
           <ShieldAlert className="w-10 h-10 text-red-500" />
        </div>
        <h1 className="text-3xl font-black text-[#111827] mb-2 tracking-tight">Access Denied</h1>
        <p className="text-gray-500 font-bold mb-8">You do not possess the required security clearance or role to view this directory.</p>
        
        <div className="flex flex-col gap-3">
           <Link href="/" className="w-full bg-[#111827] text-white py-3.5 rounded-xl font-black text-sm hover:scale-[1.02] transition-transform">
              Return Home
           </Link>
           <Link href="/login" className="w-full bg-gray-100 text-[#111827] py-3.5 rounded-xl font-black text-sm hover:bg-gray-200 transition-colors">
              Login as different user
           </Link>
        </div>
      </div>
    </div>
  );
}
