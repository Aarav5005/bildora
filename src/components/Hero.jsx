import React, { useEffect, useRef } from 'react';
import { ArrowRight } from 'lucide-react';
import RippleDistortion from './RippleDistortion';
import SpecularButton from './SpecularButton';
import { mountBildora } from '../mount';

const WHATSAPP_URL = 'https://wa.me/918604155039?text=Hello%20Bildora';

export default function Hero({ onOpenCalendly }) {
  const heroRef = useRef(null);

  const handleWhatsAppRedirect = () => {
    window.open(WHATSAPP_URL, '_blank', 'noopener,noreferrer');
  };

  useEffect(() => {
    const hero = heroRef.current;
    if (!hero) return undefined;
    return mountBildora(hero, '/Bildora-Overlay-V3.1.html');
  }, []);

  return (
    <section
      ref={heroRef}
      className="relative isolate min-h-[92vh] lg:min-h-[96vh] flex flex-col justify-between pt-28 pb-[240px] sm:pb-[300px] md:pb-[440px] lg:pt-32 lg:pb-10 overflow-hidden bg-[#f9f9fa]"
    >
      {/* 1. Existing Background Layer (z-index 0: RippleDistortion + gradient dissolves stay behind robot) */}
      <div className="absolute inset-0 w-full h-full overflow-hidden z-0 select-none pointer-events-none">
        <div className="absolute inset-0 w-full h-full opacity-25 hover:opacity-40 transition-opacity duration-700 pointer-events-none md:pointer-events-auto">
          <RippleDistortion
            src="https://images.unsplash.com/photo-1618005182384-a83a8bd57fbe?q=80&w=2564&auto=format&fit=crop"
            brushSize={95}
            strength={0.04}
            swirl={0.4}
            rings={2.5}
            spread={3.6}
            fade={2.0}
            spacing={12}
            dispersion={0.02}
            glint={0.12}
            tint="#0052ff"
            tintAmount={0.10}
            grayscale={false}
            highlightColor="#ffffff"
            trigger="both"
            clickStrength={2.0}
            quality="high"
          />
        </div>

        {/* Top & Bottom Dissolves */}
        <div className="absolute inset-x-0 top-0 h-32 bg-gradient-to-b from-[#f9f9fa] via-[#f9f9fa]/70 to-transparent pointer-events-none" />
        <div className="absolute inset-x-0 bottom-0 h-40 bg-gradient-to-t from-[#f9f9fa] via-[#f9f9fa]/85 to-transparent pointer-events-none" />
      </div>

      {/* 2. Main Left-Aligned Editorial Headline (z-index 2: strictly above robot at z-index 1) */}
      <div className="max-w-[1520px] mx-auto px-4 sm:px-6 lg:px-10 xl:px-14 w-full relative z-[2] my-auto lg:my-0 lg:flex-grow lg:flex lg:flex-col py-6 lg:py-0">
        <div className="w-full lg:w-fit lg:max-w-[500px] lg:flex-grow lg:flex lg:flex-col lg:pt-[7vh] lg:pb-[8vh] text-left">
          {/* Crisp Headline — positioned cleanly above the diagonal track */}
          <h1 className="font-serif text-4xl sm:text-6xl lg:text-[62px] xl:text-[68px] font-normal text-[#09090b] tracking-tight leading-[1.06] mb-8 lg:mb-6">
            A system that{' '}
            <mark className="bg-[linear-gradient(104deg,rgba(254,240,138,0)_0.9%,rgba(254,240,138,0.85)_2.4%,rgba(254,240,138,0.72)_5.8%,rgba(254,240,138,0.58)_93%,rgba(254,240,138,0.8)_96%,rgba(254,240,138,0)_98%)] text-inherit rounded-[0.2em] px-1 -mx-1 [box-decoration-break:clone]">
              automates
            </mark>{' '}
            <span className="italic font-serif">
              your{' '}
              <span className="underline decoration-[#09090b]/80 decoration-[2.5px] underline-offset-[6px]">
                manual tasks
              </span>
            </span>
          </h1>

          {/* Action Buttons — nudged slightly left underneath headline, above the diagonal track */}
          <div className="flex flex-col sm:flex-row items-start sm:items-center justify-start lg:pl-12 gap-3.5 w-full">
            <SpecularButton
              size="lg"
              radius={999}
              tint="#09090b"
              tintOpacity={1}
              textColor="#ffffff"
              lineColor="#60a5fa"
              baseColor="#1e293b"
              intensity={1.3}
              shineSize={12}
              shineFade={45}
              thickness={1.2}
              followMouse={true}
              proximity={250}
              onClick={handleWhatsAppRedirect}
            >
              <span>Book a Discovery Call</span>
              <ArrowRight className="w-4 h-4" />
            </SpecularButton>
          </div>
        </div>
      </div>

    </section>
  );
}
