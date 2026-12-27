import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  Trophy,
  Shield,
  Star,
  Newspaper,
  Archive,
  ArrowRight,
  BarChart2,
  Search,
  Heart,
  Clock,
  Play,
  X,
  ChevronLeft,
  ChevronRight,
  Maximize2,
} from 'lucide-react';
import purpleStadiumTrophy from '../assets/purple-stadium-trophy.jpg';
import cricketAction from '../assets/cricket-action-banner.jpg';
import newsWicket from '../assets/news-wicket.jpg';
import newsBatter from '../assets/news-batter.jpg';
import YouTubePlayer from './YouTubePlayer';

const SERIES_LIST = [
  { code: 'T20I', name: 'International T20 Series', sub: 'IND vs AUS • Simulated Live', live: true },
  { code: 'IPL', name: 'Indian Premier League', sub: '10 franchises • T20', chips: ['CSK', 'MI', 'RCB', 'KKR', 'SRH', 'RR', 'DC', 'PBKS', 'GT', 'LSG'] },
  { code: 'BBL', name: 'Big Bash League', sub: '8 clubs • T20', chips: ['SCO', 'SIX', 'HEA', 'STR', 'STA', 'REN', 'HUR', 'THU'] },
  { code: 'TNPL', name: 'Tamil Nadu Premier League', sub: '8 teams • T20', chips: ['LKK', 'NRK', 'DD', 'SMP', 'RTW', 'ITT', 'SS', 'CSG'] },
  { code: 'PSL', name: 'Pakistan Super League', sub: '6 franchises • T20', chips: ['LQ', 'IU', 'MS', 'PZ', 'KK', 'QG'] },
  { code: 'SA20', name: 'SA20 League', sub: '6 clubs • T20', chips: ['MICT', 'DSG', 'JSK', 'PC', 'PR', 'SEC'] },
];

const INTERNATIONAL_TEAMS = [
  { code: 'IND', name: 'India', region: 'Asia' },
  { code: 'AUS', name: 'Australia', region: 'Oceania' },
  { code: 'ENG', name: 'England', region: 'Europe' },
  { code: 'SA', name: 'South Africa', region: 'Africa' },
  { code: 'NZ', name: 'New Zealand', region: 'Oceania' },
  { code: 'PAK', name: 'Pakistan', region: 'Asia' },
  { code: 'SL', name: 'Sri Lanka', region: 'Asia' },
  { code: 'AFG', name: 'Afghanistan', region: 'Asia' },
  { code: 'BAN', name: 'Bangladesh', region: 'Asia' },
  { code: 'WI', name: 'West Indies', region: 'Caribbean' },
];

export const DEMO_NEWS_ARTICLES = [
  {
    id: 'n1',
    category: 'INTERNATIONAL · DEMO FEATURE · TODAY',
    title: 'IND vs AUS T20I: Powerplay pace and death-over execution under Wankhede lights',
    summary: 'A tactical look at how our simulated Wankhede T20I engine models scoring rates, strike rotation, and wicket pressure across 20 overs.',
    img: newsBatter,
  },
  {
    id: 'n2',
    category: 'BOWLING ANALYSIS · DEMO GUIDE · TODAY',
    title: 'Pace attack impact: How wickets shift momentum inside the middle overs',
    summary: 'Fast bowlers in our simulation rotate overs consistently, conceding extras realistically while testing batter strike rotation.',
    img: cricketAction,
  },
  {
    id: 'n3',
    category: 'AI FAN ARENA · DEMO TECH · TODAY',
    title: 'Stump-shattering moments: Tracking every wicket and over prediction lock',
    summary: 'Every unstarted over opens for prediction and locks strictly on its first delivery, including wides and no-balls. Exact hits earn 10 points.',
    img: newsWicket,
  },
  {
    id: 'n4',
    category: 'GLOBAL CRICKET · DEMO UPDATE · TODAY',
    title: 'Global Match Hub: International, T20 Leagues, Domestic, Women & U19',
    summary: 'Browse simulated demo fixtures across IPL, TNPL, Ranji Trophy, WPL, WBBL, and Under-19 tournaments with live countdown timers.',
    img: purpleStadiumTrophy,
  },
];

export const VIDEO_ITEMS = [
  {
    id: 'v1',
    title: 'Australia v India, Cricket World Cup 2023 Final highlights',
    category: 'International',
    youtubeId: 'YqKYpgZ9FWU',
    channel: 'ICC Official Highlights',
    duration: '14:20',
  },
  {
    id: 'v2',
    title: "Australia v India, Women's T20 World Cup 2026 highlights",
    category: 'Women',
    youtubeId: 'Uvqo-q_V7P0',
    channel: 'ICC Official Highlights',
    duration: '08:45',
  },
  {
    id: 'v3',
    title: 'The Greatest Chase: India v Australia montage',
    category: 'Women',
    youtubeId: 'j8R2cl8xA70',
    channel: 'ICC Official Highlights',
    duration: '06:18',
  },
  {
    id: 'v4',
    title: 'Perth Scorchers v Sydney Sixers, BBL 15 Final highlights',
    category: 'T20 Leagues',
    youtubeId: 'PCD2IcoDyJs',
    channel: 'BBL Official',
    duration: '10:32',
  },
  {
    id: 'v5',
    title: 'Full match: BBL 01 Final',
    category: 'T20 Leagues',
    youtubeId: 'YRC2-JGAm3k',
    channel: 'BBL Official',
    duration: '18:05',
  },
  {
    id: 'v6',
    title: 'Creating a lasting legacy through hosting the U19 World Cup 2026',
    category: 'Under-19',
    youtubeId: 'l89OFRnux-M',
    channel: 'ICC U19 Official',
    duration: '05:54',
  },
];

export function NewsSection() {
  return (
    <section className="space-y-4">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2">
          <Newspaper className="h-5 w-5 text-[#60A5FA]" strokeWidth={2} />
          <h3 className="font-display text-2xl font-extrabold text-[#030926] dark:text-white">
            Latest Cricket News
          </h3>
        </div>
        <span className="rounded-full bg-[#60A5FA] px-3 py-1 text-[10px] font-bold uppercase text-[#030926]">
          DEMO ARTICLES
        </span>
      </div>

      <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
        {DEMO_NEWS_ARTICLES.map((item) => (
          <article key={item.id} className="arena-card flex flex-col overflow-hidden rounded-2xl transition hover:-translate-y-0.5">
            <div className="h-40 w-full overflow-hidden">
              <img src={item.img} alt={item.title} className="h-full w-full object-cover" />
            </div>
            <div className="flex flex-1 flex-col justify-between p-4">
              <div>
                <p className="text-[10px] font-bold uppercase tracking-wider text-[#60A5FA] dark:text-[#60A5FA]">
                  {item.category}
                </p>
                <h4 className="mt-1.5 font-display text-sm font-bold text-[#030926] dark:text-white">
                  {item.title}
                </h4>
                <p className="mt-1.5 text-xs text-slate-200/80 dark:text-slate-300">
                  {item.summary}
                </p>
              </div>
              <p className="mt-3 text-[11px] font-bold text-[#60A5FA] dark:text-[#60A5FA]">
                Krikbuzz Live Demo Desk
              </p>
            </div>
          </article>
        ))}
      </div>
    </section>
  );
}

const readSavedIds = (key) => {
  try {
    const raw = localStorage.getItem(key);
    const parsed = raw ? JSON.parse(raw) : [];
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
};

export function VideosSection() {
  const [videos, setVideos] = useState(VIDEO_ITEMS);
  const [selectedCat, setSelectedCat] = useState('All');
  const [searchQuery, setSearchQuery] = useState('');
  const [favourites, setFavourites] = useState(() => readSavedIds('krikbuzz_video_favourites'));
  const [watchLater, setWatchLater] = useState(() => readSavedIds('krikbuzz_video_watch_later'));
  const [currentVideo, setCurrentVideo] = useState(VIDEO_ITEMS[0]);
  const [isInlinePlaying, setIsInlinePlaying] = useState(false);
  const [modalOpen, setModalOpen] = useState(false);

  useEffect(() => {
    let active = true;
    const base = import.meta.env.VITE_API_URL || '/api';
    fetch(`${base}/videos`)
      .then((r) => (r.ok ? r.json() : null))
      .then((data) => {
        if (active && Array.isArray(data?.videos) && data.videos.length > 0) {
          setVideos(data.videos);
        }
      })
      .catch(() => {});
    return () => {
      active = false;
    };
  }, []);

  const toggleSaved = (id, key, setter) => {
    setter((prev) => {
      const next = prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id];
      try {
        localStorage.setItem(key, JSON.stringify(next));
      } catch {
        // Ignore storage quota errors
      }
      return next;
    });
  };

  const categories = ['All', 'Favourites', 'Watch Later', 'International', 'Women', 'T20 Leagues', 'Under-19'];

  const filtered = videos.filter((v) => {
    const matchesCat =
      selectedCat === 'All'
        ? true
        : selectedCat === 'Favourites'
          ? favourites.includes(v.id)
          : selectedCat === 'Watch Later'
            ? watchLater.includes(v.id)
            : v.category === selectedCat;
    const q = searchQuery.trim().toLowerCase();
    const matchesQuery =
      !q ||
      v.title.toLowerCase().includes(q) ||
      v.category.toLowerCase().includes(q) ||
      v.channel.toLowerCase().includes(q);
    return matchesCat && matchesQuery;
  });

  const activeList = filtered.length > 0 ? filtered : videos;
  const activeVideo = activeList.find((v) => v.id === currentVideo.id) || activeList[0];
  const upNext = activeList.filter((v) => v.id !== activeVideo.id);
  const currentIdx = activeList.findIndex((v) => v.id === activeVideo.id);

  const handleOpenVideo = (video) => {
    setCurrentVideo(video);
    setIsInlinePlaying(true);
    setModalOpen(true);
  };

  const handlePlayInline = (video) => {
    setCurrentVideo(video);
    setIsInlinePlaying(true);
  };

  const handlePrev = () => {
    const prevIdx = (currentIdx - 1 + activeList.length) % activeList.length;
    setCurrentVideo(activeList[prevIdx]);
  };

  const handleNext = () => {
    const nextIdx = (currentIdx + 1) % activeList.length;
    setCurrentVideo(activeList[nextIdx]);
  };

  useEffect(() => {
    if (!modalOpen) return undefined;
    const onKeyDown = (e) => {
      if (e.key === 'Escape') setModalOpen(false);
      if (e.key === 'ArrowLeft') handlePrev();
      if (e.key === 'ArrowRight') handleNext();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [modalOpen, currentIdx, activeList.length]);

  const isFav = (id) => favourites.includes(id);
  const isWatchLater = (id) => watchLater.includes(id);

  return (
    <section className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <h3 className="font-display text-2xl font-extrabold text-white">
          Match Videos &amp; Previews
        </h3>
        <span className="rounded-full bg-[#60A5FA] px-3 py-1 text-[11px] font-black text-[#030926]">
          {filtered.length} videos · In-App Player
        </span>
      </div>

      {/* Search + Category / Playlist Chips */}
      <div className="space-y-3">
        <div className="relative">
          <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-[#60A5FA]" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search match highlights, teams, or tournaments..."
            aria-label="Search match videos"
            className="w-full rounded-2xl border border-[#2452C7] bg-[#081748] py-2.5 pl-10 pr-4 text-sm text-white placeholder:text-slate-400 outline-none transition focus:border-[#60A5FA]"
          />
        </div>

        <div className="flex flex-wrap gap-2">
          {categories.map((cat) => (
            <button
              key={cat}
              type="button"
              onClick={() => setSelectedCat(cat)}
              className={`rounded-full px-3.5 py-1.5 text-xs font-bold transition ${
                selectedCat === cat
                  ? 'bg-[#60A5FA] font-black text-[#030926]'
                  : 'border border-[#2452C7] bg-[#081748] text-white/85 hover:border-[#60A5FA]'
              }`}
            >
              {cat}
              {cat === 'Favourites' && favourites.length > 0 ? ` (${favourites.length})` : ''}
              {cat === 'Watch Later' && watchLater.length > 0 ? ` (${watchLater.length})` : ''}
            </button>
          ))}
        </div>
      </div>

      {filtered.length === 0 ? (
        <div className="arena-card rounded-3xl p-8 text-center">
          <p className="font-display text-base font-bold text-white">No matching videos found</p>
          <p className="mt-1 text-xs text-slate-300">
            Try clearing your search or switching to All videos.
          </p>
        </div>
      ) : (
        <div className="grid gap-6 lg:grid-cols-12">
          {/* Featured Card: 100% width 16:9 player with Play/Pause + Fullscreen controls */}
          <div className="arena-card min-w-0 w-full overflow-hidden rounded-3xl p-4 lg:col-span-8">
            <YouTubePlayer
              videoId={activeVideo.youtubeId}
              title={activeVideo.title}
              duration={activeVideo.duration}
              mp4Url={activeVideo.mp4Url}
              isPlaying={isInlinePlaying && !modalOpen}
              onPlay={() => handlePlayInline(activeVideo)}
              onExpand={() => handleOpenVideo(activeVideo)}
              onNext={handleNext}
            />
            <div className="mt-4 flex flex-wrap items-start justify-between gap-3">
              <div className="min-w-0 flex-1">
                <span className="rounded-full bg-[#60A5FA] px-2.5 py-0.5 text-[10px] font-bold uppercase text-[#030926]">
                  {activeVideo.category}
                </span>
                <h4 className="mt-2 font-display text-lg font-bold text-white">
                  {activeVideo.title}
                </h4>
                <p className="mt-0.5 text-xs text-slate-200/70 dark:text-slate-400">
                  {activeVideo.channel} · {activeVideo.duration}
                </p>
              </div>

              <div className="flex flex-wrap items-center gap-2">
                <button
                  type="button"
                  onClick={() => toggleSaved(activeVideo.id, 'krikbuzz_video_favourites', setFavourites)}
                  aria-label="Toggle Favourite"
                  className={`inline-flex items-center gap-1.5 rounded-full border px-3 py-1.5 text-xs font-bold transition ${
                    isFav(activeVideo.id)
                      ? 'border-[#60A5FA] bg-[#60A5FA]/20 text-[#60A5FA]'
                      : 'border-[#2452C7] bg-[#081748] text-white/85 hover:border-[#60A5FA]'
                  }`}
                >
                  <Heart className={`h-3.5 w-3.5 ${isFav(activeVideo.id) ? 'fill-current' : ''}`} />
                  Favourite
                </button>
                <button
                  type="button"
                  onClick={() => toggleSaved(activeVideo.id, 'krikbuzz_video_watch_later', setWatchLater)}
                  aria-label="Toggle Watch Later"
                  className={`inline-flex items-center gap-1.5 rounded-full border px-3 py-1.5 text-xs font-bold transition ${
                    isWatchLater(activeVideo.id)
                      ? 'border-[#60A5FA] bg-[#60A5FA]/20 text-[#60A5FA]'
                      : 'border-[#2452C7] bg-[#081748] text-white/85 hover:border-[#60A5FA]'
                  }`}
                >
                  <Clock className="h-3.5 w-3.5" />
                  Watch Later
                </button>
                <button
                  type="button"
                  onClick={() => handleOpenVideo(activeVideo)}
                  className="inline-flex items-center gap-1.5 rounded-full bg-[#60A5FA] px-3.5 py-1.5 text-xs font-black text-[#030926] transition hover:brightness-105"
                >
                  <Maximize2 className="h-3.5 w-3.5" />
                  Play Fullscreen
                </button>
              </div>
            </div>
          </div>

          {/* Up Next List with Large Thumbnails, Glowing Play Button & Duration */}
          <div className="arena-card min-w-0 w-full overflow-hidden rounded-3xl p-4 lg:col-span-4">
            <div className="flex items-center justify-between">
              <h4 className="font-display text-sm font-bold uppercase tracking-wider text-[#60A5FA]">
                Up next
              </h4>
              <span className="text-[11px] font-semibold text-slate-400">
                {upNext.length} queued
              </span>
            </div>
            <div className="mt-3 space-y-3">
              {upNext.map((v) => (
                <div
                  key={v.id}
                  className="group rounded-2xl border border-[#2452C7]/60 bg-[#081748]/70 p-2.5 transition hover:border-[#60A5FA]"
                >
                  <button
                    type="button"
                    onClick={() => handlePlayInline(v)}
                    className="block w-full text-left"
                  >
                    <div className="player-wrapper rounded-xl">
                      <img
                        src={`https://i.ytimg.com/vi/${v.youtubeId}/maxresdefault.jpg`}
                        alt={v.title}
                        onError={(e) => {
                          if (!e.currentTarget.dataset.fb) {
                            e.currentTarget.dataset.fb = '1';
                            e.currentTarget.src = `https://i.ytimg.com/vi/${v.youtubeId}/mqdefault.jpg`;
                          }
                        }}
                        className="h-full w-full object-cover"
                      />
                      <div className="absolute inset-0 bg-gradient-to-t from-[#030926]/80 via-transparent to-transparent" />
                      <span className="absolute bottom-2 right-2 rounded-md bg-[#030926]/90 px-2 py-0.5 text-[10px] font-bold text-white ring-1 ring-[#60A5FA]/40">
                        {v.duration}
                      </span>
                      <span className="absolute left-1/2 top-1/2 flex h-10 w-10 -translate-x-1/2 -translate-y-1/2 items-center justify-center rounded-full bg-[#60A5FA] text-[#030926] shadow-[0_0_20px_rgba(198,244,50,0.75)] transition group-hover:bg-[#60A5FA] group-hover:text-white">
                        <Play className="ml-0.5 h-4 w-4 fill-current" />
                      </span>
                    </div>
                    <p className="mt-2 line-clamp-2 text-xs font-bold text-white group-hover:text-[#60A5FA]">
                      {v.title}
                    </p>
                  </button>
                  <div className="mt-2 flex items-center justify-between gap-2">
                    <span className="truncate text-[10px] text-slate-400">
                      {v.category} · {v.channel}
                    </span>
                    <div className="flex items-center gap-1.5">
                      <button
                        type="button"
                        onClick={() => toggleSaved(v.id, 'krikbuzz_video_favourites', setFavourites)}
                        aria-label={`Favourite ${v.title}`}
                        className={`rounded-full p-1 transition ${
                          isFav(v.id) ? 'text-[#60A5FA]' : 'text-slate-400 hover:text-[#60A5FA]'
                        }`}
                      >
                        <Heart className={`h-3.5 w-3.5 ${isFav(v.id) ? 'fill-current' : ''}`} />
                      </button>
                      <button
                        type="button"
                        onClick={() => toggleSaved(v.id, 'krikbuzz_video_watch_later', setWatchLater)}
                        aria-label={`Watch later ${v.title}`}
                        className={`rounded-full p-1 transition ${
                          isWatchLater(v.id) ? 'text-[#60A5FA]' : 'text-slate-400 hover:text-[#60A5FA]'
                        }`}
                      >
                        <Clock className="h-3.5 w-3.5" />
                      </button>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* In-App Full-Screen Video Popup with Close, Previous & Next Controls */}
      {modalOpen && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label={activeVideo.title}
          onClick={() => setModalOpen(false)}
          className="fixed inset-0 z-[100] flex items-center justify-center bg-[#0B0414]/95 p-2 backdrop-blur-xl sm:p-6"
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="flex w-full max-w-[min(96vw,calc((100vh-10rem)*16/9))] flex-col overflow-hidden rounded-3xl border border-[#2452C7] bg-[#030926] shadow-2xl"
          >
            {/* Top Bar */}
            <div className="flex items-center justify-between gap-3 border-b border-[#2452C7] px-4 py-3">
              <div className="min-w-0">
                <span className="rounded-full bg-[#60A5FA] px-2 py-0.5 text-[10px] font-black uppercase text-[#030926]">
                  {activeVideo.category}
                </span>
                <h4 className="mt-1 truncate font-display text-sm font-bold text-white sm:text-base">
                  {activeVideo.title}
                </h4>
              </div>
              <div className="flex shrink-0 items-center gap-2">
                <button
                  type="button"
                  onClick={() => toggleSaved(activeVideo.id, 'krikbuzz_video_favourites', setFavourites)}
                  aria-label="Toggle Favourite in player"
                  className={`flex h-9 w-9 items-center justify-center rounded-full border transition ${
                    isFav(activeVideo.id)
                      ? 'border-[#60A5FA] bg-[#60A5FA]/20 text-[#60A5FA]'
                      : 'border-[#2452C7] bg-[#081748] text-white hover:border-[#60A5FA]'
                  }`}
                >
                  <Heart className={`h-4 w-4 ${isFav(activeVideo.id) ? 'fill-current' : ''}`} />
                </button>
                <button
                  type="button"
                  onClick={() => toggleSaved(activeVideo.id, 'krikbuzz_video_watch_later', setWatchLater)}
                  aria-label="Toggle Watch Later in player"
                  className={`flex h-9 w-9 items-center justify-center rounded-full border transition ${
                    isWatchLater(activeVideo.id)
                      ? 'border-[#60A5FA] bg-[#60A5FA]/20 text-[#60A5FA]'
                      : 'border-[#2452C7] bg-[#081748] text-white hover:border-[#60A5FA]'
                  }`}
                >
                  <Clock className="h-4 w-4" />
                </button>
                <button
                  type="button"
                  onClick={() => setModalOpen(false)}
                  aria-label="Close video popup"
                  className="flex h-9 w-9 items-center justify-center rounded-full border border-[#2452C7] bg-[#081748] text-white transition hover:border-[#60A5FA] hover:bg-[#60A5FA]"
                >
                  <X className="h-4 w-4" />
                </button>
              </div>
            </div>

            {/* 16:9 Full-Display Embed Player with Play/Pause + Fullscreen */}
            <YouTubePlayer
              videoId={activeVideo.youtubeId}
              title={activeVideo.title}
              duration={activeVideo.duration}
              mp4Url={activeVideo.mp4Url}
              isPlaying
              showControls
              className="rounded-none"
            />

            {/* Bottom Controls: Previous / Counter / Next */}
            <div className="flex items-center justify-between gap-3 border-t border-[#2452C7] px-4 py-3">
              <button
                type="button"
                onClick={handlePrev}
                className="inline-flex items-center gap-1.5 rounded-full border border-[#2452C7] bg-[#081748] px-4 py-2 text-xs font-bold text-white transition hover:border-[#60A5FA] hover:text-[#60A5FA]"
              >
                <ChevronLeft className="h-4 w-4" />
                Previous
              </button>
              <span className="text-xs font-bold text-slate-300">
                {currentIdx + 1} / {activeList.length} · {activeVideo.duration}
              </span>
              <button
                type="button"
                onClick={handleNext}
                className="inline-flex items-center gap-1.5 rounded-full bg-[#60A5FA] px-4 py-2 text-xs font-black text-[#030926] transition hover:brightness-105"
              >
                Next
                <ChevronRight className="h-4 w-4" />
              </button>
            </div>
          </div>
        </div>
      )}
    </section>
  );
}

export function SeriesSection() {
  return (
    <section className="space-y-4">
      <div className="flex items-center justify-between">
        <h3 className="font-display text-2xl font-extrabold text-[#030926] dark:text-white">
          Cricket Series &amp; Leagues
        </h3>
        <Trophy className="h-6 w-6 text-[#60A5FA]" strokeWidth={2} />
      </div>
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {SERIES_LIST.map((s) => (
          <div key={s.code} className="arena-card rounded-2xl p-5">
            <span className="text-[11px] font-extrabold uppercase tracking-wider text-[#60A5FA]">
              {s.code}
            </span>
            <h4 className="mt-1 font-display text-base font-bold text-[#030926] dark:text-white">
              {s.name}
            </h4>
            <p className="mt-0.5 text-xs text-slate-200/70 dark:text-slate-400">{s.sub}</p>
            {s.chips && (
              <div className="mt-3 flex flex-wrap gap-1.5">
                {s.chips.map((c) => (
                  <span
                    key={c}
                    className="rounded-lg border border-[#60A5FA]/25 bg-[#60A5FA]/10 px-2 py-0.5 text-[10px] font-bold text-[#60A5FA] dark:text-[#60A5FA]"
                  >
                    {c}
                  </span>
                ))}
              </div>
            )}
            {s.live && (
              <Link
                to="/dashboard#live-matches"
                className="arena-btn-primary mt-3 inline-flex items-center gap-1.5 rounded-xl px-3.5 py-1.5 text-xs font-bold"
              >
                Open Live Match
                <ArrowRight className="h-3.5 w-3.5" strokeWidth={2} />
              </Link>
            )}
          </div>
        ))}
      </div>
    </section>
  );
}

export function TeamsSection() {
  const [followed, setFollowed] = useState(['IND', 'AUS']);
  const toggleFollow = (code) =>
    setFollowed((prev) => (prev.includes(code) ? prev.filter((c) => c !== code) : [...prev, code]));

  return (
    <section className="space-y-4">
      <div className="flex items-center justify-between">
        <h3 className="font-display text-2xl font-extrabold text-[#030926] dark:text-white">
          Global Cricket Teams
        </h3>
        <Shield className="h-6 w-6 text-[#60A5FA]" strokeWidth={2} />
      </div>
      <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
        {INTERNATIONAL_TEAMS.map((t) => {
          const isFollowing = followed.includes(t.code);
          return (
            <div key={t.code} className="arena-card flex items-center justify-between gap-3 rounded-2xl p-4">
              <div className="min-w-0">
                <div className="flex items-center gap-2">
                  <span className="inline-flex h-7 w-9 items-center justify-center rounded-md bg-[#60A5FA]/15 text-[11px] font-black text-[#60A5FA] dark:text-[#60A5FA]">
                    {t.code}
                  </span>
                  <span className="truncate font-display text-sm font-bold text-[#030926] dark:text-white">
                    {t.name}
                  </span>
                </div>
                <p className="mt-1 text-[11px] text-slate-200/70 dark:text-slate-400">
                  {t.region}
                </p>
              </div>
              <button
                type="button"
                onClick={() => toggleFollow(t.code)}
                className={`inline-flex shrink-0 items-center gap-1 rounded-xl px-2.5 py-1.5 text-[11px] font-bold transition ${
                  isFollowing
                    ? 'arena-btn-primary'
                    : 'border border-[#60A5FA]/30 text-[#60A5FA] dark:text-[#60A5FA]'
                }`}
              >
                <Star className={`h-3 w-3 ${isFollowing ? 'fill-current' : ''}`} strokeWidth={2} />
                {isFollowing ? 'Following' : 'Follow'}
              </button>
            </div>
          );
        })}
      </div>
    </section>
  );
}

export function ArchivesSection({ completedMatches = [] }) {
  return (
    <section className="space-y-4">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2">
          <Archive className="h-5 w-5 text-[#60A5FA]" strokeWidth={2} />
          <h3 className="font-display text-2xl font-extrabold text-[#030926] dark:text-white">
            Match Archives
          </h3>
        </div>
        <span className="rounded-full bg-[#60A5FA] px-3 py-1 text-[10px] font-bold uppercase text-[#030926]">
          SIMULATED RESULTS
        </span>
      </div>

      <div className="grid gap-4 md:grid-cols-2">
        {completedMatches.map((m) => (
          <div key={m.id} className="arena-card rounded-2xl p-4">
            <div className="flex items-center justify-between gap-2">
              <span className="text-[11px] font-bold uppercase text-slate-200/70 dark:text-slate-400">
                {m.series || 'Match Archive'}
              </span>
              <span className="rounded-full bg-[#60A5FA] px-2 py-0.5 text-[10px] font-bold text-[#030926]">
                SIMULATED
              </span>
            </div>
            <p className="mt-2 font-display text-base font-bold text-[#030926] dark:text-white">
              {m.teamA} vs {m.teamB}
            </p>
            <p className="mt-1 text-xs font-semibold text-[#60A5FA] dark:text-[#60A5FA]">
              {m.resultText || 'Simulated match result (demo data)'}
            </p>
            <p className="mt-1 text-[11px] text-slate-200/70 dark:text-slate-400">{m.venue}</p>
          </div>
        ))}
      </div>
    </section>
  );
}

export function RankingsSection() {
  const rankings = [
    { rank: 1, team: 'India', code: 'IND', rating: 268, format: 'T20I' },
    { rank: 2, team: 'Australia', code: 'AUS', rating: 259, format: 'T20I' },
    { rank: 3, team: 'England', code: 'ENG', rating: 254, format: 'T20I' },
    { rank: 4, team: 'South Africa', code: 'SA', rating: 249, format: 'T20I' },
    { rank: 5, team: 'New Zealand', code: 'NZ', rating: 244, format: 'T20I' },
  ];

  return (
    <section className="space-y-4">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2">
          <BarChart2 className="h-5 w-5 text-[#60A5FA]" strokeWidth={2} />
          <h3 className="font-display text-2xl font-extrabold text-[#030926] dark:text-white">
            Team Rankings (Demo Snapshot)
          </h3>
        </div>
        <span className="rounded-full bg-[#60A5FA] px-3 py-1 text-[10px] font-bold uppercase text-[#030926]">
          DEMO
        </span>
      </div>
      <div className="arena-card overflow-x-auto rounded-2xl p-5">
        <table className="w-full text-left text-sm">
          <thead>
            <tr className="border-b border-[#2452C7] text-xs uppercase text-slate-200/70 dark:border-[#2452C7] dark:text-slate-400">
              <th className="py-2 pr-4">Pos</th>
              <th className="py-2 pr-4">Team</th>
              <th className="py-2 pr-4">Format</th>
              <th className="py-2 text-right">Rating</th>
            </tr>
          </thead>
          <tbody>
            {rankings.map((r) => (
              <tr key={r.team} className="border-b border-[#2452C7]/50 dark:border-[#2452C7]/50">
                <td className="py-2.5 pr-4 font-bold text-[#60A5FA]">#{r.rank}</td>
                <td className="py-2.5 pr-4 font-semibold">{r.team} ({r.code})</td>
                <td className="py-2.5 pr-4 text-xs text-slate-200/70">{r.format}</td>
                <td className="py-2.5 text-right font-mono font-bold">{r.rating}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </section>
  );
}
