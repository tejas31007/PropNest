import React from 'react';
import { Globe, Send } from 'lucide-react';

export const Footer = () => {
  return (
    <footer className="bg-slate-50 dark:bg-slate-950 w-full py-12 border-t border-slate-100 dark:border-slate-800 mt-auto">
      <div className="max-w-7xl mx-auto px-8 grid grid-cols-1 md:grid-cols-4 gap-8">
        <div className="space-y-4">
          <div className="text-lg font-bold text-[#111827] dark:text-white">PropNest</div>
          <p className="text-sm text-[#6B7280] leading-relaxed">
            India's First Broker-Free Platform. Bridging the gap between builders and buyers since 2024.
          </p>
          <div className="flex gap-4">
            <a className="text-[#6B7280] hover:text-[#0087EB] transition-all" href="https://propnest.india" target="_blank" rel="noreferrer">
              <Globe className="w-5 h-5" />
            </a>
          </div>
        </div>
        <div>
          <h4 className="font-bold mb-6 text-[#111827]">Company</h4>
          <ul className="space-y-4 text-sm text-[#6B7280]">
            <li><a className="hover:text-[#111827] hover:underline transition-all" href="#">About</a></li>
            <li><a className="hover:text-[#111827] hover:underline transition-all" href="#">Careers</a></li>
            <li><a className="hover:text-[#111827] hover:underline transition-all" href="#">Press</a></li>
          </ul>
        </div>
        <div>
          <h4 className="font-bold mb-6 text-[#111827]">Support</h4>
          <ul className="space-y-4 text-sm text-[#6B7280]">
            <li><a className="hover:text-[#111827] hover:underline transition-all" href="#">Help Center</a></li>
            <li><a className="hover:text-[#111827] hover:underline transition-all" href="#">Contact Us</a></li>
            <li><a className="hover:text-[#111827] hover:underline transition-all" href="#">Privacy</a></li>
          </ul>
        </div>
        <div>
          <h4 className="font-bold mb-6 text-[#111827]">Subscribe</h4>
          <p className="text-sm text-[#6B7280] mb-4">Get the latest property alerts directly in your inbox.</p>
          <div className="flex gap-2">
            <input 
              suppressHydrationWarning
              className="bg-white border-[#E5E7EB] border rounded-full px-4 py-2 text-sm w-full focus:ring-[#0087EB] focus:border-[#0087EB] outline-none" 
              placeholder="Email" 
              type="email"
            />
            <button suppressHydrationWarning className="bg-[#0087EB] text-white p-2 rounded-full flex items-center justify-center hover:bg-[#0073C7] transition-all">
              <Send className="w-5 h-5" />
            </button>
          </div>
        </div>
      </div>
      <div className="max-w-7xl mx-auto px-8 mt-12 pt-8 border-t border-slate-200 dark:border-slate-800 text-center">
        <p className="text-sm text-[#6B7280]">
          © 2024 PropNest. All rights reserved. India's First Broker-Free Platform.
        </p>
      </div>
    </footer>
  );
};
