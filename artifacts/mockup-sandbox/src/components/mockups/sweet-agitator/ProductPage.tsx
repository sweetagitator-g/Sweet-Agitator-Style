import React, { useState } from 'react';
import { Truck, RefreshCw, Zap, Plus, Minus } from 'lucide-react';

export default function ProductPage() {
  const [selectedSize, setSelectedSize] = useState('L');
  const [storyOpen, setStoryOpen] = useState(false);
  const [activeIndex, setActiveIndex] = useState(0);

  const thumbnails = [
    '/__mockup/images/sa-product-1.jpg',
    '/__mockup/images/sa-product-2.jpg',
    '/__mockup/images/sa-product-1.jpg',
    '/__mockup/images/sa-product-1.jpg'
  ];

  return (
    <div className="min-h-screen bg-[#0A0A0A] text-white selection:bg-[#E00000] selection:text-white">
      
      {/* Top Section: Split Screen */}
      <div className="flex flex-col lg:flex-row w-full relative">
        
        {/* Left Panel - Image Gallery */}
        <div className="w-full lg:w-[55%] flex flex-col bg-[#0A0A0A]">
          <div className="relative w-full h-[70vh] lg:h-[85vh] bg-neutral-900">
            <img 
              src={thumbnails[activeIndex]} 
              alt="The Juggler" 
              className="w-full h-full object-cover" 
            />
            {/* Badges */}
            <div className="absolute top-6 left-6 bg-[#E00000] text-white font-['Space_Mono'] text-xs px-4 py-1.5 uppercase tracking-wider rounded-full shadow-lg">
              #NOKINGS
            </div>
            <div className="absolute top-6 right-6 bg-white text-black font-['Space_Mono'] text-xs px-3 py-1.5 uppercase tracking-wider font-bold shadow-lg">
              NEW ARRIVAL
            </div>
          </div>
          
          {/* Thumbnails */}
          <div className="grid grid-cols-4 gap-1 p-1 bg-[#0A0A0A]">
            {thumbnails.map((thumb, idx) => (
              <button 
                key={idx} 
                onClick={() => setActiveIndex(idx)}
                className={`relative aspect-[3/4] bg-neutral-900 overflow-hidden border ${activeIndex === idx ? 'border-[#E00000]' : 'border-transparent opacity-60 hover:opacity-100'} transition-all`}
              >
                <img src={thumb} alt={`Thumbnail ${idx + 1}`} className="w-full h-full object-cover" />
              </button>
            ))}
          </div>
        </div>

        {/* Right Panel - Story & Cart */}
        <div className="w-full lg:w-[45%] lg:sticky lg:top-0 lg:h-screen overflow-y-auto [&::-webkit-scrollbar]:hidden [-ms-overflow-style:none] [scrollbar-width:none] p-6 lg:p-12 xl:p-16 flex flex-col bg-[#0A0A0A] lg:border-l lg:border-neutral-900">
          
          <div className="text-[#E00000] font-['Space_Mono'] text-sm mb-4 tracking-widest uppercase font-bold">
            #NOKINGS — SEASON 1
          </div>
          
          <h1 className="font-['Fjalla_One'] text-6xl lg:text-7xl xl:text-8xl uppercase leading-none mb-4 text-white">
            The Juggler
          </h1>
          
          <h2 className="font-['Space_Mono'] text-base lg:text-lg text-neutral-400 mb-8 uppercase tracking-wide">
            John Roberts — Chief Justice of the United States
          </h2>

          <div className="w-full h-px bg-[#E00000] mb-8" />

          <div className="flex flex-wrap items-end gap-4 mb-8">
            <div className="font-['Fjalla_One'] text-4xl lg:text-5xl text-white leading-none">
              $35.00
            </div>
            <div className="bg-[#E00000] text-white font-['Space_Mono'] text-xs px-2 py-1 uppercase font-bold tracking-wider mb-1">
              Made to order
            </div>
          </div>

          <p className="font-['Space_Mono'] text-sm lg:text-base leading-relaxed text-neutral-300 mb-10">
            Chief Justice John Roberts has spent years choreographing the appearance of impartiality while dismantling its substance. This tee names it. Wear the accountability he's avoided.
          </p>

          {/* Size Selector */}
          <div className="mb-10">
            <div className="flex justify-between items-center mb-4">
              <span className="font-['Space_Mono'] text-sm text-neutral-400 uppercase tracking-widest">Select Size</span>
              <button className="font-['Space_Mono'] text-xs text-neutral-400 hover:text-white transition-colors underline underline-offset-4">VIEW SIZE GUIDE →</button>
            </div>
            <div className="flex gap-2">
              {['XS', 'S', 'M', 'L', 'XL', '2XL'].map(size => (
                <button 
                  key={size}
                  onClick={() => setSelectedSize(size)}
                  className={`h-12 flex-1 flex items-center justify-center font-['Space_Mono'] text-sm transition-all border font-bold ${
                    selectedSize === size 
                      ? 'bg-[#E00000] border-[#E00000] text-white' 
                      : 'bg-black border-[#E00000] text-white hover:bg-[#1A0000]'
                  }`}
                >
                  {size}
                </button>
              ))}
            </div>
          </div>

          <button className="w-full bg-[#E00000] hover:bg-[#ff1a1a] text-white font-['Space_Mono'] font-bold text-lg py-5 uppercase tracking-widest transition-colors mb-10 border border-[#E00000] shadow-[0_0_15px_rgba(224,0,0,0.3)] hover:shadow-[0_0_25px_rgba(224,0,0,0.5)]">
            ADD TO CART
          </button>

          <div className="w-full h-px bg-neutral-800 mb-8" />

          <div className="flex flex-col gap-6 mb-8">
            <div className="flex items-start gap-4 group">
              <Truck className="w-5 h-5 text-[#E00000] shrink-0 mt-0.5 group-hover:scale-110 transition-transform" />
              <span className="font-['Space_Mono'] text-sm text-neutral-300 group-hover:text-white transition-colors">Ships in 5–8 days. Free on orders over $60.</span>
            </div>
            <div className="flex items-start gap-4 group">
              <RefreshCw className="w-5 h-5 text-[#E00000] shrink-0 mt-0.5 group-hover:scale-110 transition-transform" />
              <span className="font-['Space_Mono'] text-sm text-neutral-300 group-hover:text-white transition-colors">Made to order. No restocks once the drop closes.</span>
            </div>
            <div className="flex items-start gap-4 group">
              <Zap className="w-5 h-5 text-[#E00000] shrink-0 mt-0.5 group-hover:scale-110 transition-transform" />
              <span className="font-['Space_Mono'] text-sm text-neutral-300 group-hover:text-white transition-colors">Printed with purpose. Fair-wage production.</span>
            </div>
          </div>

          <div className="w-full h-px bg-neutral-800 mb-8" />

          {/* Collapsible Story */}
          <div className="mb-12">
            <button 
              onClick={() => setStoryOpen(!storyOpen)}
              aria-expanded={storyOpen}
              aria-controls="story-content"
              className="w-full flex items-center justify-between font-['Space_Mono'] text-sm uppercase tracking-widest hover:text-[#E00000] transition-colors py-2 font-bold"
            >
              <span>THE STORY BEHIND THIS PIECE</span>
              {storyOpen ? <Minus className="w-4 h-4" aria-hidden="true" /> : <Plus className="w-4 h-4" aria-hidden="true" />}
            </button>
            
            <div id="story-content" className={`grid transition-all duration-300 ease-in-out ${storyOpen ? 'grid-rows-[1fr] opacity-100 mt-6' : 'grid-rows-[0fr] opacity-0'}`}>
              <div className="overflow-hidden">
                <div className="font-['Space_Mono'] text-sm text-neutral-400 leading-relaxed border-l-2 border-[#E00000] pl-5">
                  <p>
                    The Supreme Court operates behind a veneer of untouchable prestige. Chief Justice John Roberts is the master of this illusion—a juggler keeping the scales of justice in the air while the foundation crumbles.
                  </p>
                  <p className="mt-4">
                    This design uses the circus motif to highlight the absurdity of lifelong appointments without accountability. By wearing this, you refuse to pretend the show is just business as usual. The #NOKINGS collection demands a supreme court bound by the same ethical laws as the citizens it judges.
                  </p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Below the Fold: Related Products */}
      <div className="w-full bg-[#0A0A0A] py-24 px-6 lg:px-12 border-t border-neutral-900">
        <h3 className="font-['Fjalla_One'] text-4xl lg:text-5xl text-white mb-16 text-center uppercase tracking-wide">
          You Might Also Wear
        </h3>
        
        <div className="grid grid-cols-1 md:grid-cols-3 gap-8 lg:gap-12 max-w-[1400px] mx-auto">
          {/* Product 1 */}
          <a href="#" className="group block">
            <div className="relative aspect-[3/4] bg-neutral-900 mb-6 overflow-hidden border border-transparent group-hover:border-[#E00000] transition-all duration-300">
              <img src="/__mockup/images/sa-acrobat.jpg" alt="The Acrobat" className="w-full h-full object-cover grayscale group-hover:grayscale-0 group-hover:scale-105 transition-all duration-700" />
              <div className="absolute top-4 left-4 bg-black px-3 py-1.5 font-['Space_Mono'] text-xs text-white uppercase border border-neutral-800 group-hover:border-[#E00000] transition-colors font-bold">
                #NOKINGS
              </div>
            </div>
            <h4 className="font-['Big_Shoulders_Display'] text-3xl lg:text-4xl font-bold text-white uppercase group-hover:text-[#E00000] transition-colors">The Acrobat</h4>
            <p className="font-['Space_Mono'] text-neutral-400 text-sm mt-2">$33.50</p>
          </a>
          
          {/* Product 2 */}
          <a href="#" className="group block">
            <div className="relative aspect-[3/4] bg-neutral-900 mb-6 overflow-hidden border border-transparent group-hover:border-[#E00000] transition-all duration-300">
              <img src="/__mockup/images/sa-dress.jpg" alt="The Trapeze" className="w-full h-full object-cover grayscale group-hover:grayscale-0 group-hover:scale-105 transition-all duration-700" />
            </div>
            <h4 className="font-['Big_Shoulders_Display'] text-3xl lg:text-4xl font-bold text-white uppercase group-hover:text-[#E00000] transition-colors">The Trapeze</h4>
            <p className="font-['Space_Mono'] text-neutral-400 text-sm mt-2">$30.00</p>
          </a>
          
          {/* Product 3 */}
          <a href="#" className="group block">
            <div className="relative aspect-[3/4] bg-neutral-900 mb-6 overflow-hidden border border-transparent group-hover:border-[#E00000] transition-all duration-300">
              <img src="/__mockup/images/sa-product-3.jpg" alt="Gorsuch Edition" className="w-full h-full object-cover grayscale group-hover:grayscale-0 group-hover:scale-105 transition-all duration-700" />
            </div>
            <h4 className="font-['Big_Shoulders_Display'] text-3xl lg:text-4xl font-bold text-white uppercase group-hover:text-[#E00000] transition-colors">Gorsuch Edition</h4>
            <p className="font-['Space_Mono'] text-neutral-400 text-sm mt-2">$20.00</p>
          </a>
        </div>
      </div>
    </div>
  );
}
