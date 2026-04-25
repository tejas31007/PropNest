import Link from 'next/link';
import { Ghost } from 'lucide-react';

export default function NotFoundPage() {
  return (
    <div className="min-h-screen bg-gray-50 flex flex-col items-center justify-center p-4 font-['Plus_Jakarta_Sans']">
      <div className="text-center">
        <Ghost className="w-20 h-20 text-gray-300 mx-auto mb-8 animate-bounce" />
        <h1 className="text-8xl font-black text-[#111827] tracking-tighter mb-4">404</h1>
        <p className="text-2xl text-gray-400 font-black tracking-tight mb-8">Page Not Found</p>
        
        <Link href="/" className="px-8 py-4 bg-[#0087EB] text-white rounded-full font-black tracking-widest uppercase hover:scale-[1.02] shadow-lg shadow-[#0087EB]/20 transition-all text-sm inline-block">
            Return to Root
        </Link>
      </div>
    </div>
  );
}
