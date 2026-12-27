import { useState } from 'react';
import { User } from 'lucide-react';

export default function PlayerPhoto({ src, alt, teamLabel, className = '' }) {
  const [missing, setMissing] = useState(false);

  if (missing) {
    return (
      <div
        className={`flex flex-col items-center justify-center rounded-2xl border border-white/25 bg-[#030926]/75 px-4 py-6 text-center backdrop-blur-md ${className}`}
      >
        <User className="h-10 w-10 text-[#60A5FA]" strokeWidth={2} />
        <span className="mt-2 text-xs font-extrabold uppercase tracking-wider text-white">
          {teamLabel}
        </span>
        <span className="mt-0.5 text-[10px] text-white/70">
          Add {src}
        </span>
      </div>
    );
  }

  return (
    <img
      src={src}
      alt={alt}
      onError={() => setMissing(true)}
      className={`object-contain object-bottom drop-shadow-[0_14px_26px_rgba(0,0,0,0.65)] ${className}`}
    />
  );
}
