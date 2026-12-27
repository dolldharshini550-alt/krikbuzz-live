import { useState } from 'react';
import { ImagePlus } from 'lucide-react';

export default function LogoShowcase() {
  const [logoLoaded, setLogoLoaded] = useState(true);

  return (
    <section className="relative mx-auto max-w-4xl px-4 pb-16 pt-2 sm:px-6 lg:px-8">
      <div className="relative flex flex-col items-center justify-center">
        {/* Subtle ambient gradient lighting */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute h-72 w-72 rounded-full bg-gradient-to-tr from-[#00E5FF]/20 via-[#00D6A0]/15 to-[#A78BFA]/20 blur-3xl sm:h-80 sm:w-80"
        />

        {/* Floating accent particles */}
        <span
          aria-hidden="true"
          className="animate-float-slow absolute left-1/4 top-6 h-2.5 w-2.5 rounded-full bg-[#00E5FF]/70 blur-[1px]"
        />
        <span
          aria-hidden="true"
          className="animate-float-slow absolute right-1/4 bottom-8 h-3 w-3 rounded-full bg-[#00D6A0]/70 blur-[1px]"
          style={{ animationDelay: '1.5s' }}
        />
        <span
          aria-hidden="true"
          className="animate-float-slow absolute right-1/3 top-10 h-2 w-2 rounded-full bg-[#FF914D]/80"
          style={{ animationDelay: '2.5s' }}
        />

        {/* Glowing futuristic circular frame */}
        <div className="animate-float-slow relative rounded-full bg-gradient-to-br from-[#00E5FF] via-[#00D6A0] to-[#A78BFA] p-[2px] shadow-lime">
          <div className="flex h-52 w-52 items-center justify-center overflow-hidden rounded-full bg-[#182438]/95 p-6 backdrop-blur-xl sm:h-64 sm:w-64">
            {logoLoaded ? (
              <img
                src="/krikbuzz-logo.png"
                alt="Krikbuzz Live Official Logo"
                onError={() => setLogoLoaded(false)}
                className="h-full w-full object-contain drop-shadow-[0_0_18px_rgba(0,229,255,0.35)]"
              />
            ) : (
              <div className="flex flex-col items-center text-center">
                <div className="flex h-14 w-14 items-center justify-center rounded-2xl border border-[#00E5FF]/30 bg-[#101827] text-[#00E5FF]">
                  <ImagePlus className="h-7 w-7" />
                </div>
                <p className="mt-3 font-display text-sm font-bold text-[#F5F7FF]">
                  Krikbuzz Live Logo
                </p>
                <p className="mt-1 text-[11px] leading-snug text-[#AAB7CC]">
                  Attach or place <code className="text-[#00E5FF]">public/krikbuzz-logo.png</code>
                </p>
              </div>
            )}
          </div>
        </div>
      </div>
    </section>
  );
}
