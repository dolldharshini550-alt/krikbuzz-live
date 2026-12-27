import { useEffect, useRef, useState } from 'react';
import { MessageSquare, Send, Users, AlertCircle, ShieldAlert, ChevronUp, Smile } from 'lucide-react';
import { phase3Service } from '../services/phase3Service';
import { useAuth } from '../hooks/useAuth';
import ChatStickerPicker, { renderMessageWithStickers } from './ChatStickerPicker';
import stadiumLightHero from '../assets/stadium-light-hero.jpg';

export default function LiveFanChat({ matchId, liveEvent }) {
  const { user } = useAuth();
  const [messages, setMessages] = useState([]);
  const [hasMore, setHasMore] = useState(false);
  const [nextCursor, setNextCursor] = useState(null);
  const [onlineUsers, setOnlineUsers] = useState(1);
  const [input, setInput] = useState('');
  const [sending, setSending] = useState(false);
  const [pickerOpen, setPickerOpen] = useState(false);
  const [error, setError] = useState('');
  const bottomRef = useRef(null);

  useEffect(() => {
    if (!matchId) return;
    let active = true;
    phase3Service
      .getChatMessages(matchId, { limit: 20 })
      .then((res) => {
        if (!active) return;
        setMessages(res.messages || []);
        setHasMore(Boolean(res.hasMore));
        setNextCursor(res.nextCursor || null);
        if (res.onlineUsers) setOnlineUsers(res.onlineUsers);
        setError('');
      })
      .catch((err) => {
        if (active) setError(err.response?.data?.message || 'Unable to load fan chat.');
      });
    return () => {
      active = false;
    };
  }, [matchId]);

  useEffect(() => {
    if (!liveEvent) return;
    if (liveEvent.type === 'CHAT_MESSAGE' && liveEvent.chatMessage) {
      setMessages((prev) => {
        if (prev.some((m) => m.id === liveEvent.chatMessage.id)) return prev;
        return [...prev, liveEvent.chatMessage];
      });
      setTimeout(() => bottomRef.current?.scrollIntoView({ behavior: 'smooth' }), 60);
    } else if (liveEvent.type === 'ONLINE_COUNT' && typeof liveEvent.onlineUsers === 'number') {
      setOnlineUsers(liveEvent.onlineUsers);
    }
  }, [liveEvent]);

  const handleLoadOlder = async () => {
    if (!matchId || !nextCursor) return;
    try {
      const res = await phase3Service.getChatMessages(matchId, {
        beforeId: nextCursor,
        limit: 20,
      });
      setMessages((prev) => [...(res.messages || []), ...prev]);
      setHasMore(Boolean(res.hasMore));
      setNextCursor(res.nextCursor || null);
    } catch {
      // Ignore
    }
  };

  const sendTextOrSticker = async (rawText) => {
    setError('');
    const trimmed = (rawText || '').trim();
    if (!trimmed) {
      setError('Please enter a message before sending.');
      return;
    }

    try {
      setSending(true);
      const saved = await phase3Service.postChatMessage(matchId, trimmed);
      if (rawText === input) setInput('');
      setPickerOpen(false);
      setMessages((prev) => {
        if (prev.some((m) => m.id === saved.id)) return prev;
        return [...prev, saved];
      });
      setTimeout(() => bottomRef.current?.scrollIntoView({ behavior: 'smooth' }), 60);
    } catch (err) {
      setError(err.response?.data?.message || 'Unable to send message.');
    } finally {
      setSending(false);
    }
  };

  return (
    <div className="relative flex min-h-[520px] flex-col overflow-hidden rounded-3xl border border-[#2452C7] bg-[#030926] p-5 text-white shadow-royal sm:p-6">
      {/* Cricket Stadium Crowd Background */}
      <img
        src={stadiumLightHero}
        alt=""
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 h-full w-full object-cover opacity-35"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 bg-[#030926]/55"
      />

      <div className="arena-gradient-line absolute inset-x-0 top-0 z-10 h-[3px]" />

      {/* Header */}
      <div className="relative z-10 flex items-center justify-between rounded-2xl bg-[#030926]/90 px-4 py-3">
        <div className="flex items-center gap-2.5">
          <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#60A5FA] text-white">
            <MessageSquare className="h-5 w-5" strokeWidth={2} />
          </span>
          <div>
            <h3 className="font-display text-lg font-bold text-white">
              Live Fan Chat
            </h3>
            <p className="text-[11px] text-white/75">
              AI Moderated • Saved History • Stickers &amp; Emotes
            </p>
          </div>
        </div>

        <span className="inline-flex items-center gap-1.5 rounded-full bg-[#60A5FA] px-3 py-1 text-xs font-bold text-white">
          <Users className="h-3.5 w-3.5" strokeWidth={2} />
          {onlineUsers} Online
        </span>
      </div>

      {/* Messages Feed with Solid Chat Bubbles */}
      <div className="relative z-10 mt-3 max-h-[340px] flex-1 space-y-3 overflow-y-auto pr-1">
        {hasMore && (
          <button
            type="button"
            onClick={handleLoadOlder}
            className="mx-auto flex items-center gap-1 rounded-full bg-[#081748] px-3 py-1 text-[11px] font-bold text-[#60A5FA]"
          >
            <ChevronUp className="h-3.5 w-3.5" />
            Load older messages
          </button>
        )}

        {messages.length === 0 ? (
          <div className="mx-auto max-w-xs rounded-2xl bg-[#081748] px-4 py-6 text-center text-xs text-white/85">
            No messages yet. Send a message or sticker to cheer for your team!
          </div>
        ) : (
          messages.map((msg) => {
            const isOwn = msg.user?.id === user?.id;
            const initials = (msg.user?.name || 'F')
              .split(' ')
              .map((p) => p[0])
              .join('')
              .slice(0, 2)
              .toUpperCase();
            const time = new Date(msg.createdAt).toLocaleTimeString([], {
              hour: '2-digit',
              minute: '2-digit',
            });

            return (
              <div key={msg.id} className={`flex items-start gap-2.5 ${isOwn ? 'flex-row-reverse text-right' : ''}`}>
                <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-[#60A5FA] text-[11px] font-bold text-white shadow">
                  {initials}
                </span>
                <div
                  className={`max-w-[78%] rounded-2xl px-4 py-2.5 text-xs shadow-lg sm:text-sm ${
                    isOwn
                      ? 'bg-[#60A5FA] text-white'
                      : 'border border-[#2452C7] bg-[#081748] text-white'
                  }`}
                >
                  <div className="flex items-center gap-2 text-[10px] font-bold uppercase tracking-wider">
                    <span className="text-[#60A5FA]">{msg.user?.name || 'Fan'}</span>
                    <span className="text-white/70">{time}</span>
                  </div>
                  {renderMessageWithStickers(msg.message)}
                </div>
              </div>
            );
          })
        )}
        <div ref={bottomRef} />
      </div>

      {error && (
        <div className="relative z-10 mt-2 flex items-center gap-2 rounded-xl bg-[#60A5FA] px-3 py-2 text-xs font-semibold text-white">
          {error.toLowerCase().includes('blocked') ? (
            <ShieldAlert className="h-4 w-4 shrink-0" />
          ) : (
            <AlertCircle className="h-4 w-4 shrink-0" />
          )}
          <span>{error}</span>
        </div>
      )}

      <div className="relative z-10">
        {pickerOpen && <ChatStickerPicker onSelect={(token) => sendTextOrSticker(token)} />}
      </div>

      {/* Message Input (>= 44px tall) */}
      <form
        onSubmit={(e) => {
          e.preventDefault();
          sendTextOrSticker(input);
        }}
        className="relative z-10 mt-3 flex gap-2"
      >
        <button
          type="button"
          onClick={() => setPickerOpen((p) => !p)}
          aria-label="Open 3D Emojis, Cricket Stickers and Gaming Emotes"
          className={`inline-flex min-h-[44px] items-center gap-1.5 rounded-xl border px-3 text-xs font-bold transition ${
            pickerOpen
              ? 'border-[#60A5FA] bg-[#60A5FA] text-white'
              : 'border-[#2452C7] bg-[#081748] text-[#60A5FA] hover:border-[#60A5FA]'
          }`}
        >
          <Smile className="h-4 w-4" strokeWidth={2} />
          <span className="hidden sm:inline">Stickers</span>
        </button>

        <input
          type="text"
          value={input}
          onChange={(e) => {
            setInput(e.target.value);
            if (error) setError('');
          }}
          placeholder="Discuss the match live..."
          maxLength={500}
          className="min-h-[44px] flex-1 rounded-xl border border-[#2452C7] bg-[#081748] px-4 py-2.5 text-sm text-white placeholder:text-white/50 outline-none focus:border-[#60A5FA]"
        />
        <button
          type="submit"
          disabled={sending}
          className="arena-btn-primary inline-flex min-h-[44px] items-center gap-1.5 rounded-xl px-4 py-2.5 text-sm font-bold text-white disabled:opacity-60"
        >
          <Send className="h-4 w-4" strokeWidth={2} />
          <span className="hidden sm:inline">Send</span>
        </button>
      </form>
    </div>
  );
}
