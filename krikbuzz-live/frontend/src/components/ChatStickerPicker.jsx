import { useState } from 'react';

export const STICKER_CATALOG = {
  emojis: [
    { id: 'emoji-laughing', label: 'Laughing', img: '/stickers/emojis/laughing.png' },
    { id: 'emoji-angry', label: 'Angry', img: '/stickers/emojis/angry.png' },
    { id: 'emoji-shocked', label: 'Shocked', img: '/stickers/emojis/shocked.png' },
    { id: 'emoji-love', label: 'Love', img: '/stickers/emojis/love.png' },
    { id: 'emoji-crying', label: 'Crying', img: '/stickers/emojis/crying.png' },
    { id: 'emoji-clapping', label: 'Clapping', img: '/stickers/emojis/clapping.png' },
  ],
  cricket: [
    { id: 'cricket-six', label: 'SIX', bg: 'from-[#60A5FA] to-[#60A5FA]', text: '6', sub: 'MAXIMUM' },
    { id: 'cricket-four', label: 'FOUR', bg: 'from-[#2452C7] to-[#60A5FA]', text: '4', sub: 'BOUNDARY' },
    { id: 'cricket-single', label: 'SINGLE', bg: 'from-[#0F766E] to-[#60A5FA]', text: '1', sub: 'RUN' },
    { id: 'cricket-out', label: 'OUT', bg: 'from-[#60A5FA] to-[#991B1B]', text: 'OUT', sub: 'WICKET' },
    { id: 'cricket-century', label: 'Century', bg: 'from-[#60A5FA] to-[#60A5FA]', text: '100', sub: 'CENTURY' },
    { id: 'cricket-wickets', label: 'Wickets', bg: 'from-[#60A5FA] to-[#60A5FA]', text: '3W', sub: 'WICKETS' },
    { id: 'cricket-trophy', label: 'Trophy', bg: 'from-[#60A5FA] to-[#60A5FA]', text: 'CUP', sub: 'TROPHY' },
  ],
  gaming: [
    { id: 'emote-fire', label: 'Fire', bg: 'from-[#60A5FA] to-[#60A5FA]', text: 'FIRE', sub: 'ON FIRE' },
    { id: 'emote-rage', label: 'Rage', bg: 'from-[#991B1B] to-[#60A5FA]', text: 'RAGE', sub: 'INTENSE' },
    { id: 'emote-victory', label: 'Victory', bg: 'from-[#60A5FA] to-[#60A5FA]', text: 'WIN', sub: 'VICTORY' },
    { id: 'emote-gg', label: 'GG', bg: 'from-[#2452C7] to-[#60A5FA]', text: 'GG', sub: 'GOOD GAME' },
    { id: 'emote-celebration', label: 'Celebration', bg: 'from-[#60A5FA] to-[#60A5FA]', text: 'PARTY', sub: 'CHEERS' },
    { id: 'emote-wow', label: 'Wow', bg: 'from-[#60A5FA] to-[#60A5FA]', text: 'WOW', sub: 'UNREAL' },
    { id: 'emote-hype', label: 'Hype', bg: 'from-[#60A5FA] to-[#60A5FA]', text: 'HYPE', sub: 'ARENA' },
  ],
};

const ALL_STICKERS = [
  ...STICKER_CATALOG.emojis,
  ...STICKER_CATALOG.cricket,
  ...STICKER_CATALOG.gaming,
];

export function StickerArtwork({ sticker, size = 'md' }) {
  if (!sticker) return null;
  const dims = size === 'sm' ? 'h-12 w-12' : 'h-16 w-16';

  if (sticker.img) {
    return (
      <img
        src={sticker.img}
        alt={sticker.label}
        className={`${dims} object-contain drop-shadow-[0_4px_10px_rgba(34,211,238,0.28)]`}
      />
    );
  }

  return (
    <div
      className={`flex ${dims} flex-col items-center justify-center rounded-2xl bg-gradient-to-br ${sticker.bg} px-1.5 text-center text-white shadow-md ring-1 ring-white/30`}
    >
      <span className="font-display text-sm font-black leading-none tracking-tight">
        {sticker.text}
      </span>
      <span className="mt-1 text-[8px] font-extrabold uppercase tracking-wider opacity-90">
        {sticker.sub}
      </span>
    </div>
  );
}

export function renderMessageWithStickers(text) {
  const match = /^\[sticker:([a-z0-9-]+)\]$/i.exec((text || '').trim());
  if (match) {
    const found = ALL_STICKERS.find((s) => s.id === match[1]);
    if (found) {
      return (
        <div className="mt-1 flex flex-col items-start gap-1">
          <StickerArtwork sticker={found} size="md" />
          <span className="text-[10px] font-bold uppercase tracking-wider text-[#60A5FA]">
            {found.label}
          </span>
        </div>
      );
    }
  }
  return <p className="mt-0.5 break-words">{text}</p>;
}

export default function ChatStickerPicker({ onSelect }) {
  const [tab, setTab] = useState('emojis');

  const tabs = [
    { id: 'emojis', label: '3D Emojis' },
    { id: 'cricket', label: 'Cricket Stickers' },
    { id: 'gaming', label: 'Gaming Emotes' },
  ];

  const items = STICKER_CATALOG[tab] || [];

  return (
    <div className="mb-2 rounded-2xl border border-[#2452C7] bg-[#030926]/95 p-3 text-white shadow-xl backdrop-blur-md">
      <div className="mb-3 flex flex-wrap gap-1.5 border-b border-[#2452C7] pb-2">
        {tabs.map((t) => (
          <button
            key={t.id}
            type="button"
            onClick={() => setTab(t.id)}
            className={`rounded-lg px-3 py-1.5 text-xs font-bold transition ${
              tab === t.id
                ? 'bg-gradient-to-r from-[#60A5FA] to-[#60A5FA] text-white'
                : 'bg-[#081748] text-slate-300 hover:text-white'
            }`}
          >
            {t.label}
          </button>
        ))}
      </div>

      <div className="grid grid-cols-3 gap-2 sm:grid-cols-6">
        {items.map((item) => (
          <button
            key={item.id}
            type="button"
            onClick={() => onSelect(`[sticker:${item.id}]`)}
            className="flex flex-col items-center gap-1.5 rounded-xl p-2 transition hover:bg-[#081748]"
          >
            <StickerArtwork sticker={item} size="sm" />
            <span className="truncate text-[11px] font-semibold text-slate-200">{item.label}</span>
          </button>
        ))}
      </div>
    </div>
  );
}
