'use client';

import React, { useState, useEffect, Suspense, useMemo } from 'react';
import { useSearchParams, useRouter, usePathname } from 'next/navigation';
import { Map, MapPin, ChevronLeft, ChevronRight } from 'lucide-react';
import { PropertyCard } from '@/components/shared/PropertyCard';
import { Footer } from '@/components/shared/Footer';
import { propertyApi } from '@/lib/property-api';

function SearchPageContent() {
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();

  // Initializing state from URL if present
  const [city, setCity] = useState(searchParams.get('city') || '');
  const [priceType, setPriceType] = useState(searchParams.get('priceType') || 'buy');
  
  const typesParam = searchParams.get('type');
  const [selectedTypes, setSelectedTypes] = useState<string[]>(typesParam ? [typesParam] : []);
  
  const [maxPrice, setMaxPrice] = useState(searchParams.get('maxPrice') ? Number(searchParams.get('maxPrice')) : 50000000);
  const [bedrooms, setBedrooms] = useState<number | null>(searchParams.get('bedrooms') ? Number(searchParams.get('bedrooms')) : null);
  
  const [showMap, setShowMap] = useState(false);
  const [properties, setProperties] = useState<any[]>([]);
  const [total, setTotal] = useState(0);
  const [currentPage, setCurrentPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [loading, setLoading] = useState(true);

  // Sync state to URL without reloading
  const updateParams = () => {
    const params = new URLSearchParams();
    if (city) params.set('city', city);
    params.set('priceType', priceType);
    if (selectedTypes.length > 0) params.set('type', selectedTypes.join(','));
    if (maxPrice !== 50000000) params.set('maxPrice', maxPrice.toString());
    if (bedrooms !== null) params.set('bedrooms', bedrooms.toString());
    
    router.replace(`${pathname}?${params.toString()}`);
  };

  const fetchProperties = async () => {
    setLoading(true);
    try {
      const filters: Record<string, any> = {
        priceType,
        page: currentPage,
        limit: 12,
      };
      if (city) filters.city = city;
      if (selectedTypes.length > 0) filters.type = selectedTypes[0];
      if (maxPrice < 50000000) filters.maxPrice = maxPrice;
      if (bedrooms !== null) filters.bedrooms = bedrooms;

      const data = await propertyApi.getProperties(filters);
      if (data.success) {
        setProperties(data.properties || []);
        setTotal(data.total || 0);
        setTotalPages(data.totalPages || 1);
      }
    } catch {
      // If backend is down, show empty state
      setProperties([]);
      setTotal(0);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchProperties();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [city, priceType, selectedTypes, maxPrice, bedrooms, currentPage]);

  const handleApplyFilters = () => {
    setCurrentPage(1);
    updateParams();
  };

  const handleResetFilters = () => {
    setCity('');
    setPriceType('buy');
    setSelectedTypes([]);
    setMaxPrice(50000000);
    setBedrooms(null);
    setCurrentPage(1);
    router.replace(pathname);
  };

  const handleTypeToggle = (type: string) => {
    setSelectedTypes(prev => 
      prev.includes(type) ? prev.filter(t => t !== type) : [...prev, type]
    );
  };

  const formatPrice = (price: number) => {
    return new Intl.NumberFormat('en-IN', {
      style: 'currency',
      currency: 'INR',
      maximumFractionDigits: 0
    }).format(price);
  };

  return (
    <main className="min-h-screen pt-24 pb-12 w-full flex flex-col">
      <div className="max-w-7xl mx-auto w-full px-4 sm:px-6 lg:px-8 flex flex-col lg:flex-row gap-8 flex-1">
        {/* Left Sidebar Filters */}
        <aside className="w-full lg:w-[320px] shrink-0">
          <div className="bg-white/80 dark:bg-slate-900/80 backdrop-blur-2xl rounded-3xl h-fit lg:sticky top-24 p-6 shadow-[0px_20px_40px_rgba(17,24,39,0.06)] flex flex-col gap-6 border border-white/50">
            <div>
              <h2 className="text-lg font-bold text-[#111827] dark:text-white">Filters</h2>
              <p className="text-xs text-[#6B7280] font-medium">Refine your property search</p>
            </div>

            {/* City Search */}
            <div className="relative">
              <MapPin className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400 w-5 h-5" />
              <input 
                type="text" 
                placeholder="Search City (e.g. Pune)" 
                className="w-full pl-10 pr-4 py-3 bg-gray-50/50 border border-transparent rounded-2xl text-sm focus:ring-2 focus:ring-[#0087EB]/20 focus:bg-white focus:border-[#0087EB] outline-none transition-all text-[#111827]"
                value={city}
                onChange={(e) => setCity(e.target.value)}
                onBlur={handleApplyFilters}
                onKeyDown={(e) => e.key === 'Enter' && handleApplyFilters()}
              />
            </div>

            {/* Listing Type Toggle */}
            <div className="bg-gray-100 p-1 rounded-full flex gap-1">
              <button 
                onClick={() => setPriceType('buy')}
                className={`flex-1 py-2 rounded-full text-xs font-bold transition-all ${priceType === 'buy' ? 'bg-[#0087EB] text-white shadow-md' : 'text-[#6B7280] hover:bg-white/50'}`}
              >
                Buy
              </button>
              <button 
                onClick={() => setPriceType('rent')}
                className={`flex-1 py-2 rounded-full text-xs font-bold transition-all ${priceType === 'rent' ? 'bg-[#0087EB] text-white shadow-md' : 'text-[#6B7280] hover:bg-white/50'}`}
              >
                Rent
              </button>
            </div>

            {/* Property Type */}
            <div>
              <span className="text-xs font-bold uppercase tracking-wider text-[#6B7280] mb-3 block">Property Type</span>
              <div className="flex flex-wrap gap-2">
                {['Flat', 'Villa', 'Bungalow', 'Plot', 'Agricultural Land'].map((type) => (
                  <label key={type} className="cursor-pointer">
                    <input 
                      type="checkbox" 
                      className="hidden peer"
                      checked={selectedTypes.includes(type)}
                      onChange={() => handleTypeToggle(type)}
                    />
                    <span className="px-3 py-1.5 rounded-full border border-gray-200 text-xs peer-checked:bg-[#0087EB]/10 peer-checked:border-[#0087EB] peer-checked:text-[#0087EB] transition-all whitespace-nowrap block">
                      {type}
                    </span>
                  </label>
                ))}
              </div>
            </div>

            {/* Price Range Slider */}
            <div>
              <div className="flex justify-between items-center mb-3">
                <span className="text-xs font-bold uppercase tracking-wider text-[#6B7280]">Max Price</span>
                <span className="text-xs font-semibold text-[#0087EB]">{formatPrice(maxPrice)}</span>
              </div>
              <input 
                type="range"
                min="0"
                max={priceType === 'buy' ? "150000000" : "500000"} // 15Cr or 5Lakh based on buy/rent
                step={priceType === 'buy' ? "1000000" : "5000"}
                className="w-full h-2 bg-gray-200 rounded-lg appearance-none cursor-pointer accent-[#0087EB]"
                value={maxPrice}
                onChange={(e) => setMaxPrice(Number(e.target.value))}
                onMouseUp={handleApplyFilters}
                onTouchEnd={handleApplyFilters}
              />
              <div className="flex justify-between text-[10px] text-gray-400 mt-1">
                <span>₹0</span>
                <span>{priceType === 'buy' ? '15Cr+' : '5L+'}</span>
              </div>
            </div>

            {/* Bedrooms */}
            <div>
              <span className="text-xs font-bold uppercase tracking-wider text-[#6B7280] mb-3 block">Bedrooms</span>
              <div className="flex gap-2">
                {[1, 2, 3, 4, 5].map((num) => (
                  <button 
                    key={num}
                    onClick={() => {
                      setBedrooms(bedrooms === num ? null : num);
                    }}
                    className={`flex-1 aspect-square rounded-xl text-sm font-semibold transition-all flex items-center justify-center ${bedrooms === num ? 'bg-[#0087EB] text-white shadow-lg shadow-[#0087EB]/20 border border-transparent' : 'border border-gray-200 text-[#111827] hover:border-[#0087EB] hover:text-[#0087EB] bg-white'}`}
                  >
                    {num === 5 ? '5+' : num}
                  </button>
                ))}
              </div>
            </div>

            <div className="pt-4 flex flex-col gap-3">
              <button 
                onClick={handleApplyFilters}
                className="w-full bg-[#0087EB] hover:bg-[#0073C7] text-white py-3 5 rounded-full font-bold text-sm shadow-xl shadow-[#0087EB]/20 active:scale-95 transition-all"
              >
                Apply Filters
              </button>
              <button 
                onClick={handleResetFilters}
                className="text-center text-[#6B7280] text-xs font-semibold hover:text-[#0087EB] transition-colors"
              >
                Reset all filters
              </button>
            </div>
          </div>
        </aside>

        {/* Right Content Area */}
        <section className="flex-1 pb-16">
          {/* Search Results Top Bar */}
          <div className="flex flex-col sm:flex-row sm:justify-between sm:items-end gap-4 mb-8">
            <div>
              <h1 className="text-3xl font-bold tracking-tight text-[#111827]">
                {loading ? 'Searching...' : `${total} properties found`} {city && `in ${city}`}
              </h1>
              <p className="text-[#6B7280] mt-1">Showing verified broker-free listings</p>
            </div>
            <button 
              onClick={() => setShowMap(!showMap)}
              className={`flex items-center gap-2 px-6 py-3 rounded-full text-sm font-bold transition-all shadow-sm shrink-0 border ${showMap ? 'bg-[#0087EB] text-white border-transparent shadow-[#0087EB]/20' : 'bg-white text-[#111827] border-white/50 hover:shadow-md'}`}
            >
              <Map className={`w-5 h-5 ${showMap ? 'text-white' : 'text-[#0087EB]'}`} />
              {showMap ? 'Hide Map' : 'Map View'}
            </button>
          </div>

          {/* Main Display Area */}
          {showMap ? (
            <div className="w-full h-[600px] bg-gray-200/50 backdrop-blur-sm rounded-3xl border-2 border-dashed border-gray-300 flex items-center justify-center flex-col gap-4 animate-in fade-in zoom-in duration-300">
              <Map className="w-16 h-16 text-gray-400" />
              <div className="text-xl font-bold text-gray-500">Map view coming soon</div>
              <p className="text-gray-400">Interactive map search will be available in the next release.</p>
            </div>
          ) : (
            <>
              {loading ? (
                <div className="w-full py-24 flex items-center justify-center">
                  <div className="font-bold text-xl text-[#0087EB] animate-pulse">Loading properties...</div>
                </div>
              ) : properties.length > 0 ? (
                <>
                  <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-2 gap-8">
                    {properties.map((property: any) => (
                      <PropertyCard key={property._id || property.id} property={{...property, id: property._id || property.id}} />
                    ))}
                  </div>

                  {/* Mock Pagination */}
                  <div className="mt-16 flex items-center justify-center gap-2 sm:gap-4">
                    <button className="w-10 h-10 bg-white/50 rounded-full flex items-center justify-center text-[#6B7280] hover:bg-white hover:text-[#0087EB] transition-all shadow-sm">
                      <ChevronLeft className="w-5 h-5" />
                    </button>
                    <div className="flex items-center gap-2">
                      <button className="w-10 h-10 rounded-full bg-[#0087EB] text-white font-bold shadow-md">1</button>
                      <button className="w-10 h-10 rounded-full bg-white/50 hover:bg-white text-[#6B7280] hover:text-[#0087EB] font-bold transition-all shadow-sm">2</button>
                      <button className="w-10 h-10 rounded-full bg-white/50 hover:bg-white text-[#6B7280] hover:text-[#0087EB] font-bold transition-all shadow-sm">3</button>
                      <span className="text-[#6B7280] px-1">...</span>
                      <button className="w-10 h-10 hidden sm:flex rounded-full bg-white/50 hover:bg-white text-[#6B7280] hover:text-[#0087EB] items-center justify-center font-bold transition-all shadow-sm">12</button>
                    </div>
                    <button className="w-10 h-10 bg-white/50 rounded-full flex items-center justify-center text-[#6B7280] hover:bg-white hover:text-[#0087EB] transition-all shadow-sm">
                      <ChevronRight className="w-5 h-5" />
                    </button>
                  </div>
                </>
              ) : (
                <div className="w-full py-24 bg-white/40 backdrop-blur-sm rounded-3xl border border-white flex items-center justify-center flex-col gap-4 text-center px-4">
                  <div className="w-20 h-20 bg-gray-100 rounded-full flex items-center justify-center mb-2">
                    <MapPin className="w-10 h-10 text-gray-400" />
                  </div>
                  <h3 className="text-2xl font-bold text-[#111827]">No properties found</h3>
                  <p className="text-[#6B7280] max-w-sm">Try adjusting your filters, location, or price range to see more results.</p>
                  <button 
                    onClick={handleResetFilters}
                    className="mt-4 bg-white border border-[#E5E7EB] px-6 py-2.5 rounded-full font-semibold text-[#111827] hover:bg-gray-50 transition-colors shadow-sm"
                  >
                    Clear all filters
                  </button>
                </div>
              )}
            </>
          )}
        </section>
      </div>
      <div className="mt-auto">
        <Footer />
      </div>
    </main>
  );
}

export default function SearchPage() {
  return (
    <Suspense fallback={
      <div className="min-h-screen flex items-center justify-center bg-gradient-to-tr from-[#B1E3FF] to-[#FFE0AE]">
        <div className="font-bold text-xl text-[#0087EB] animate-pulse">Loading Search...</div>
      </div>
    }>
      <SearchPageContent />
    </Suspense>
  );
}
