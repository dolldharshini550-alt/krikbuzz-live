import { useEffect, useState } from 'react';
import KrikbuzzStadiumLogo from './KrikbuzzStadiumLogo';

export default function PhoneIntroOverlay() {
  const [visible, setVisible] = useState(false);
  const [fading, setFading] = useState(false);
  const [videoFailed, setVideoFailed] = useState(false);

  useEffect(() => {
    const isPhone = window.matchMedia('(max-width: 767px)').matches;
    if (!isPhone) return;
    if (sessionStorage.getItem('kbl_intro_seen') === '1') return;

    sessionStorage.setItem('kbl_intro_seen', '1');
    setVisible(true);

    const timer = setTimeout(() => {
      setFading(true);
      setTimeout(() => setVisible(false), 380);
    }, 5000);

    return () => clearTimeout(timer);
  }, []);

  const dismiss = () => {
    setFading(true);
    setTimeout(() => setVisible(false), 320);
  };

  if (!visible) return null;

  return (
    <div
      className={`fixed inset-0 z-[100] flex flex-col items-center justify-center bg-[#030926] transition-opacity duration-300 md:hidden ${
        fading ? 'opacity-0' : 'opacity-100'
      }`}
    >
      {!videoFailed ? (
        <video
          src="/media/intro.mp4"
          autoPlay
          muted
          playsInline
          onEnded={dismiss}
          onError={() => setVideoFailed(true)}
          className="h-full w-full object-cover"
        />
      ) : (
        <div className="relative flex w-full flex-col items-center justify-center overflow-hidden px-6 text-center">
          <div className="animate-float-slow">
            <KrikbuzzStadiumLogo size="lg" />
          </div>
          <div className="relative mt-6 h-8 w-full overflow-hidden">
            <span
              aria-hidden="true"
              className="animate-fly-ball absolute left-0 top-1 inline-block text-2xl"
            >
              🏏
            </span>
          </div>
          <p className="mt-2 font-display text-xs font-bold uppercase tracking-[0.25em] text-[#60A5FA]">
            Entering the Stadium...
          </p>
        </div>
      )}

      <button
        type="button"
        onClick={dismiss}
        className="absolute right-4 top-4 z-10 rounded-full border border-[#60A5FA]/60 bg-[#030926]/85 px-4 py-1.5 text-xs font-black uppercase tracking-wider text-[#60A5FA] backdrop-blur-md"
      >
        Skip
      </button>
    </div>
  );
}
