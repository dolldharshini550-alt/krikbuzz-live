export default function KrikbuzzStadiumLogo({ size = 'lg' }) {
  const isCompact = size === 'sm';

  return (
    <div className="inline-flex select-none flex-col items-center text-center">
      <img
        src="/images/cricket-emblem-clean.png"
        alt="KRIKBUZZ LIVE Cricket Emblem"
        className={`object-contain drop-shadow-[0_0_24px_rgba(34,211,238,0.45)] ${
          isCompact
            ? 'h-28 w-auto max-w-[200px]'
            : 'h-36 w-auto max-w-[230px] min-[1100px]:h-auto min-[1100px]:w-[20vw] min-[1100px]:max-w-[290px]'
        }`}
      />
    </div>
  );
}
