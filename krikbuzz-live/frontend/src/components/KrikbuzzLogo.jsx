export default function KrikbuzzLogo({
  size = 'md',
  centered = false,
  subtitle = '',
  tagline = '',
}) {
  const sizes = {
    sm: { frame: 'h-9 w-9', svg: 'h-9 w-9', title: 'text-base', ribbon: 'text-[10px] px-2 py-0.5', sub: 'text-[9px]', tag: 'text-[10px]' },
    md: { frame: 'h-11 w-11', svg: 'h-11 w-11', title: 'text-lg', ribbon: 'text-[11px] px-2.5 py-0.5', sub: 'text-[10px]', tag: 'text-xs' },
    hero: { frame: 'h-24 w-24 sm:h-32 sm:w-32', svg: 'h-24 w-24 sm:h-32 sm:w-32', title: 'text-3xl sm:text-5xl', ribbon: 'text-xs sm:text-sm px-3 py-1', sub: 'text-xs', tag: 'text-sm' },
  };

  const current = sizes[size] || sizes.md;

  return (
    <div
      className={`inline-flex select-none items-center ${
        centered ? 'flex-col gap-3 text-center' : 'gap-2.5'
      }`}
    >
      <div className={`${current.frame} relative flex shrink-0 items-center justify-center drop-shadow-[0_4px_12px_rgba(0,102,255,0.45)]`}>
        <svg viewBox="0 0 120 120" className={current.svg} fill="none" aria-hidden="true">
          <path d="M18 70C38 42 70 28 96 32" stroke="#E2E8F0" strokeWidth="5" strokeLinecap="round" />
          <path d="M26 82C48 56 76 42 98 44" stroke="#22D3EE" strokeWidth="3.5" strokeLinecap="round" />
          <circle cx="94" cy="36" r="14" fill="#F8FAFC" stroke="#0066FF" strokeWidth="3" />
          <path d="M84 30C90 34 96 38 103 42" stroke="#0F172A" strokeWidth="2.2" strokeDasharray="2.5 2" strokeLinecap="round" />
          <path d="M24 94L58 58L66 66L32 102Z" fill="#2452C7" stroke="#22D3EE" strokeWidth="1.5" />
        </svg>
      </div>

      <div className="leading-none">
        <div className={`flex items-center gap-2 font-display font-black italic tracking-tight ${current.title}`}>
          <span className="text-[#F8FAFC]">KRIKBUZZ</span>
          <span
            className={`inline-block -skew-x-12 rounded-md border border-[#22D3EE]/60 bg-gradient-to-r from-[#0066FF] to-[#06B6D4] font-black not-italic uppercase tracking-wider text-white shadow ${current.ribbon}`}
          >
            LIVE
          </span>
        </div>
        {subtitle && (
          <div className={`mt-1 font-bold uppercase tracking-[0.2em] text-cyan-200 ${current.sub}`}>
            {subtitle}
          </div>
        )}
        {tagline && (
          <p className={`mt-1.5 font-medium text-slate-200 ${current.tag}`}>
            {tagline}
          </p>
        )}
      </div>
    </div>
  );
}
