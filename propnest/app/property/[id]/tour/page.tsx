
'use client';
import { use } from 'react';


import React, { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import Image from 'next/image';
import Link from 'next/link';
import { X, Image as ImageIcon, Video, MousePointer2, Smartphone, Handshake, Share2, Maximize2, ChevronDown } from 'lucide-react';
import { mockProperties } from '@/lib/mock-data';
import { useAuthStore } from '@/store/auth-store';

declare global {
  namespace JSX {
    interface IntrinsicElements {
      'a-scene': any;
      'a-sky': any;
      'a-camera': any;
      'a-cursor': any;
    }
  }
}

const AScene = 'a-scene' as any;
const ASky = 'a-sky' as any;
const ACamera = 'a-camera' as any;

type Props = { params: Promise<{ id: string }> };

export default function VirtualTourPage({ params }: Props) {
  const { id } = use(params);
  const router = useRouter();
  const { user } = useAuthStore();
  const [isMobile, setIsMobile] = useState(false);
  const [aframeLoaded, setAframeLoaded] = useState(false);

  const property = mockProperties.find(p => p.id === id);

  useEffect(() => {
    // Check device type
    const checkMobile = () => {
      const userAgent = navigator.userAgent || navigator.vendor || (window as any).opera;
      if (/android|webos|iphone|ipad|ipod|blackberry|iemobile|opera mini/i.test(userAgent.toLowerCase())) {
        setIsMobile(true);
      } else {
        setIsMobile(false);
      }
    };

    checkMobile();

    // Dynamically inject A-Frame script
    if (typeof window !== 'undefined' && !window.hasOwnProperty('AFRAME')) {
      const script = document.createElement('script');
      script.src = 'https://aframe.io/releases/1.4.0/aframe.min.js';
      script.async = true;
      script.onload = () => setAframeLoaded(true);
      document.head.appendChild(script);

      return () => {
        // Cleanup if necessary, though A-frame attaches globally
      };
    } else {
      setAframeLoaded(true);
    }
  }, []);

  if (!property) {
    return (
      <div className="h-screen bg-[#0A0F1A] flex flex-col items-center justify-center text-white">
        Property not found
        <button onClick={() => router.push('/search')} className="mt-4 bg-[#0087EB] px-4 py-2 rounded-full">Back</button>
      </div>
    );
  }

  const handleEnterDealRoom = () => {
    if (!user) {
      router.push(`/login?redirect=/property/${property.id}`);
      return;
    }
    if (user.role === 'buyer' || user.role === 'builder') {
      router.push(`/buyer/deal/deal_1`);
    }
  };

  const formatPrice = (price: number) => {
    return new Intl.NumberFormat('en-IN', {
      style: 'currency',
      currency: 'INR',
      maximumFractionDigits: 1,
      notation: "compact"
    }).format(price);
  };

  return (
    <div className="bg-[#0A0F1A] font-body text-white overflow-hidden h-screen w-screen selection:bg-blue-500/30">
      {/* Top Header */}
      <header className="fixed top-0 w-full z-50 flex flex-wrap gap-4 justify-between items-center px-4 md:px-8 py-4 bg-gradient-to-b from-black/80 to-transparent">
        <div className="flex items-center gap-2">
          <span className="text-xl font-bold tracking-tight text-white">PropNest</span>
        </div>
        <div className="hidden md:block absolute left-1/2 -translate-x-1/2">
          <h1 className="text-sm md:text-lg font-semibold tracking-tight text-white opacity-90">{property.title}</h1>
        </div>
        <button
          onClick={() => router.push(`/property/${property.id}`)}
          className="flex items-center gap-2 px-4 md:px-6 py-2 border border-white/20 rounded-full hover:bg-white/10 transition-all duration-300 backdrop-blur-md shrink-0"
        >
          <X className="w-4 h-4" />
          <span className="text-xs md:text-sm font-semibold uppercase tracking-wider hidden sm:block">Exit Tour</span>
        </button>
      </header>

      {/* Main Immersive Viewer */}
      <main className="relative w-full h-full flex items-center justify-center overflow-hidden pt-16 pb-24 md:pb-0">

        {/* Virtual Environment Canvas Container */}
        <div className="relative w-full h-full md:w-[85%] md:h-[80%] md:rounded-2xl overflow-hidden bg-slate-900 shadow-2xl group border border-white/5">

          {/* A-Frame Scene */}
          {aframeLoaded ? (
            <AScene embedded className="absolute inset-0 w-full h-full" vr-mode-ui="enabled: false">
              <ASky src="https://upload.wikimedia.org/wikipedia/commons/thumb/b/b9/Above_Gotham.jpg/1280px-Above_Gotham.jpg" rotation="0 -130 0"></ASky>
              {/* Optional: Add custom camera to limit pitch if needed */}
              <ACamera position="0 1.6 0" wasd-controls-enabled="false" look-controls="reverseMouseDrag: true"></ACamera>
            </AScene>
          ) : (
            <div className="absolute inset-0 flex items-center justify-center bg-slate-900">
              <div className="animate-pulse flex flex-col items-center">
                <div className="w-12 h-12 border-4 border-[#0087EB] border-t-transparent rounded-full animate-spin mb-4"></div>
                <div className="text-white/60 font-medium tracking-widest text-sm uppercase">Loading Reality Engine...</div>
              </div>
            </div>
          )}

          {/* Vignette Overlay */}
          <div className="absolute inset-0 pointer-events-none" style={{
            background: 'radial-gradient(circle, transparent 40%, rgba(10, 15, 26, 0.8) 100%)'
          }}></div>

          {/* Compass Indicator */}
          <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-32 h-32 border border-white/20 rounded-full flex items-center justify-center pointer-events-none opacity-50 md:opacity-100 hidden md:flex">
            <div className="relative w-full h-full">
              <span className="absolute top-1 left-1/2 -translate-x-1/2 text-[10px] font-bold text-white/40">N</span>
              <span className="absolute bottom-1 left-1/2 -translate-x-1/2 text-[10px] font-bold text-white/40">S</span>
              <span className="absolute left-1 top-1/2 -translate-y-1/2 text-[10px] font-bold text-white/40">W</span>
              <span className="absolute right-1 top-1/2 -translate-y-1/2 text-[10px] font-bold text-white/40">E</span>
              <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-1 h-12 bg-[#0087EB] rounded-full shadow-[0_0_10px_#0087EB]"></div>
            </div>
          </div>

          {/* Pseudo Hotspots over the canvas */}
          <div className="absolute top-[40%] left-[30%] group cursor-pointer hover:z-10 animate-pulse hover:animate-none">
            <div className="relative flex flex-col items-center">
              <div className="w-8 h-8 rounded-full bg-white/20 flex items-center justify-center">
                <div className="w-3 h-3 bg-[#0087EB] rounded-full shadow-[0_0_8px_#0087EB]"></div>
              </div>
              <div className="mt-2 bg-white/10 backdrop-blur-md px-3 py-1 rounded-full border border-white/20 text-[10px] font-bold uppercase tracking-widest text-white transition-all group-hover:bg-[#0087EB]">
                Living Room
              </div>
            </div>
          </div>

          <div className="absolute top-[55%] left-[70%] group cursor-pointer hover:z-10 animate-pulse hover:animate-none">
            <div className="relative flex flex-col items-center">
              <div className="w-8 h-8 rounded-full bg-white/20 flex items-center justify-center">
                <div className="w-3 h-3 bg-[#0087EB] rounded-full shadow-[0_0_8px_#0087EB]"></div>
              </div>
              <div className="mt-2 bg-white/10 backdrop-blur-md px-3 py-1 rounded-full border border-white/20 text-[10px] font-bold uppercase tracking-widest text-white transition-all group-hover:bg-[#0087EB]">
                Master Bedroom
              </div>
            </div>
          </div>

          {/* Floating Info Card (Top Left) */}
          <div className="absolute top-4 left-4 md:top-8 md:left-8 z-20 hidden sm:block">
            <div className="bg-white/10 backdrop-blur-xl border border-white/20 rounded-2xl p-6 shadow-2xl max-w-xs pointer-events-none">
              <div className="flex items-center gap-2 mb-3">
                <span className="px-2 py-0.5 bg-[#0087EB]/20 text-[#0087EB] text-[10px] font-bold uppercase tracking-tighter border border-[#0087EB]/30 rounded">Virtual Tour</span>
              </div>
              <h2 className="text-xl md:text-2xl font-bold tracking-tight text-white mb-1 leading-tight">{property.title}</h2>
              <p className="text-lg md:text-xl font-medium text-[#0087EB] mb-5">{formatPrice(property.price)}</p>

              <div className="flex gap-4">
                <div className="flex flex-col">
                  <span className="text-[10px] text-white/50 uppercase tracking-widest">Sq. Ft.</span>
                  <span className="font-semibold text-sm md:text-base">{property.area}</span>
                </div>
                <div className="flex flex-col border-l border-white/10 pl-4">
                  <span className="text-[10px] text-white/50 uppercase tracking-widest">Beds</span>
                  <span className="font-semibold text-sm md:text-base">{property.bedrooms}</span>
                </div>
                <div className="flex flex-col border-l border-white/10 pl-4">
                  <span className="text-[10px] text-white/50 uppercase tracking-widest">Type</span>
                  <span className="font-semibold text-sm md:text-base">{property.type}</span>
                </div>
              </div>
            </div>
          </div>

          {/* Interaction Hint (Bottom) */}
          <div className="absolute bottom-6 left-1/2 -translate-x-1/2 z-20 flex flex-col items-center gap-3 w-[90%] md:w-auto">
            <div className="bg-black/40 backdrop-blur-md border border-white/10 rounded-full px-4 md:px-6 py-2.5 flex items-center justify-center gap-4 md:gap-6 shadow-2xl">
              <div className="flex items-center gap-2">
                {isMobile ? (
                  <>
                    <Smartphone className="w-4 h-4 text-white/60" />
                    <span className="text-[10px] md:text-xs font-medium tracking-wide text-white/80">Tilt phone to explore</span>
                  </>
                ) : (
                  <>
                    <MousePointer2 className="w-4 h-4 text-white/60" />
                    <span className="text-[10px] md:text-xs font-medium tracking-wide text-white/80">Click & drag to look around</span>
                  </>
                )}
              </div>
            </div>
            <div className="animate-bounce mt-1">
              <ChevronDown className="w-5 h-5 text-[#0087EB]" />
            </div>
          </div>

        </div>
      </main>

      {/* Bottom Control Bar */}
      <footer className="fixed bottom-0 left-0 w-full z-50 bg-slate-950/90 backdrop-blur-2xl flex flex-wrap md:flex-nowrap justify-between items-center px-4 md:px-6 py-3 border-t border-white/5 pb-safe">

        {/* Left: Property Context */}
        <div className="hidden md:flex items-center gap-4">
          <div className="w-12 h-12 rounded-full border-2 border-[#0087EB]/30 overflow-hidden shrink-0">
            <Image src={property.photos[0] || "https://images.unsplash.com/photo-1600596542815-ffad4c1539a9?w=400&q=80"} alt="exterior profile" width={48} height={48} className="w-full h-full object-cover" />
          </div>
          <div className="flex flex-col">
            <span className="text-sm font-bold text-white tracking-tight line-clamp-1">{property.title}</span>
            <span className="text-[10px] text-white/50 uppercase tracking-widest">{property.city}, {property.state}</span>
          </div>
        </div>

        {/* Center: Media Controls */}
        <nav className="flex items-center gap-1 bg-white/5 p-1 rounded-full border border-white/10 mx-auto md:mx-0 shrink-0">
          <Link href={`/property/${property.id}`} className="flex items-center gap-2 text-white/60 hover:text-white px-4 md:px-5 py-2 transition-all rounded-full hover:bg-white/5">
            <ImageIcon className="w-4 h-4 md:w-5 md:h-5" />
            <span className="text-[10px] md:text-[12px] font-semibold uppercase tracking-wider hidden sm:inline">Photos</span>
          </Link>
          <button className="flex items-center gap-2 text-white/60 hover:text-white px-4 md:px-5 py-2 transition-all rounded-full hover:bg-white/5">
            <Video className="w-4 h-4 md:w-5 md:h-5" />
            <span className="text-[10px] md:text-[12px] font-semibold uppercase tracking-wider hidden sm:inline">Video</span>
          </button>
          <button className="flex items-center gap-2 bg-[#0087EB] text-white px-5 md:px-6 py-2 transition-all rounded-full shadow-[0_0_20px_rgba(0,135,235,0.4)]">
            <span className="font-bold text-base md:text-lg">360°</span>
            <span className="text-[10px] md:text-[12px] font-semibold uppercase tracking-wider">Tour</span>
          </button>
        </nav>

        {/* Right: Actions */}
        <div className="flex items-center justify-between md:justify-end gap-4 w-full md:w-auto mt-4 md:mt-0">
          <div className="flex sm:hidden items-center gap-2 text-white border-l border-white/10 pl-4">
            <div className="flex flex-col">
              <span className="text-xs font-bold text-white line-clamp-1">{property.title}</span>
              <span className="text-[10px] text-white/50 uppercase tracking-widest">{property.city}</span>
            </div>
          </div>

          <div className="hidden sm:flex items-center gap-2">
            <button className="p-2.5 text-white/60 hover:text-white hover:bg-white/5 rounded-full transition-colors">
              <Share2 className="w-5 h-5" />
            </button>
            <button className="p-2.5 text-white/60 hover:text-white hover:bg-white/5 rounded-full transition-colors">
              <Maximize2 className="w-5 h-5" />
            </button>
          </div>
          <button
            onClick={handleEnterDealRoom}
            className="flex items-center gap-2 bg-[#0087EB] text-white px-5 md:px-6 py-2.5 md:py-3 rounded-full font-bold text-xs md:text-sm tracking-tight hover:scale-105 active:scale-95 transition-all shadow-[0_4px_20px_rgba(0,135,235,0.4)] ml-auto"
          >
            <Handshake className="w-4 h-4 md:w-5 md:h-5" />
            Enter Deal Room
          </button>
        </div>

        {/* Experience Disclaimer */}
        <div className="absolute bottom-full mb-2 left-1/2 -translate-x-1/2 text-[9px] text-white/30 tracking-widest uppercase pointer-events-none whitespace-nowrap hidden lg:block">
          For best experience, use Chrome or Safari. On mobile, allow motion sensor access.
        </div>
      </footer>
    </div>
  );
}
