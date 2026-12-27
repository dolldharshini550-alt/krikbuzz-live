import purpleStadiumTrophy from '../assets/purple-stadium-trophy.jpg';

export default function StadiumPageHeading({ eyebrow, title, subtitle, rightSlot }) {
  return (
    <div className="relative overflow-hidden rounded-3xl border border-[#2452C7] bg-[#081748] shadow-magenta">
      <img
        src={purpleStadiumTrophy}
        alt=""
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 h-full w-full object-cover object-center opacity-35"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 bg-gradient-to-r from-[#030926]/95 via-[#081748]/85 to-[#030926]/70"
      />
      <div className="relative z-10 flex flex-col gap-3 px-6 py-6 sm:flex-row sm:items-center sm:justify-between sm:px-8">
        <div>
          {eyebrow && (
            <span className="inline-flex items-center gap-1.5 rounded-full border border-[#60A5FA]/40 bg-[#60A5FA]/25 px-3 py-0.5 text-[11px] font-extrabold uppercase tracking-[0.2em] text-[#60A5FA]">
              {eyebrow}
            </span>
          )}
          <h2 className="mt-2 font-display text-2xl font-extrabold tracking-tight text-white sm:text-3xl">
            {title}
          </h2>
          {subtitle && (
            <p className="mt-1 max-w-2xl text-xs font-medium text-slate-300 sm:text-sm">
              {subtitle}
            </p>
          )}
        </div>
        {rightSlot && <div className="relative z-10 shrink-0">{rightSlot}</div>}
      </div>
      <div className="arena-gradient-line relative z-10 h-1.5 w-full" />
    </div>
  );
}
