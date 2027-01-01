import React, { useState, useEffect, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import { ChevronLeft, ChevronRight, Trophy, Instagram, Send, Play, Headphones } from 'lucide-react';

export default function HeroBannerSlider({ onJoinClick }) {
  const navigate = useNavigate();
  const [currentIndex, setCurrentIndex] = useState(0);
  const [isPaused, setIsPaused] = useState(false);
  const touchStartX = useRef(0);
  const touchEndX = useRef(0);

  const slides = [
    {
      id: 'tournaments',
      title: 'RUSH. SURVIVE. WIN.',
      subtitle: 'BR & CS Solo/Duo · Daily cash lobbies',
      btnText: 'View events',
      stripe: 'rx-stripe-orange',
      icon: Trophy,
      action: () => (onJoinClick ? onJoinClick() : navigate('/tournaments'))
    },
    {
      id: 'instagram',
      title: 'FOLLOW INSTAGRAM',
      subtitle: '@rushx_scrim · Daily updates & highlights',
      btnText: 'Follow now',
      stripe: 'rx-stripe-amber',
      icon: Instagram,
      action: () => window.open('https://www.instagram.com/rushx_scrim/', '_blank', 'noopener,noreferrer')
    },
    {
      id: 'telegram',
      title: 'JOIN TELEGRAM',
      subtitle: 'Instant Room ID & match alerts',
      btnText: 'Join channel',
      stripe: 'rx-stripe-blue',
      icon: Send,
      action: () => window.open('https://t.me/RushXSupport', '_blank', 'noopener,noreferrer')
    },
    {
      id: 'youtube',
      title: 'SUBSCRIBE YOUTUBE',
      subtitle: 'Watch live scrims & winning clips',
      btnText: 'Subscribe',
      stripe: 'rx-stripe-green',
      icon: Play,
      action: () => window.open('https://www.youtube.com/channel/UClkDEDgopkyb1pfZKCPSXAQ', '_blank', 'noopener,noreferrer')
    },
    {
      id: 'contact',
      title: 'NEED HELP?',
      subtitle: 'Contact rushX support team anytime',
      btnText: 'Contact us',
      stripe: 'rx-stripe-orange',
      icon: Headphones,
      action: () => navigate('/contact')
    }
  ];

  useEffect(() => {
    if (isPaused) return;
    const timer = setInterval(() => {
      setCurrentIndex((prev) => (prev + 1) % slides.length);
    }, 4500);
    return () => clearInterval(timer);
  }, [isPaused, slides.length]);

  const goNext = () => setCurrentIndex((prev) => (prev + 1) % slides.length);
  const goPrev = () => setCurrentIndex((prev) => (prev - 1 + slides.length) % slides.length);

  const handleTouchStart = (e) => {
    touchStartX.current = e.touches[0].clientX;
    setIsPaused(true);
  };
  const handleTouchEnd = (e) => {
    touchEndX.current = e.changedTouches[0].clientX;
    const diff = touchStartX.current - touchEndX.current;
    if (Math.abs(diff) > 40) {
      if (diff > 0) goNext();
      else goPrev();
    }
    setIsPaused(false);
  };

  return (
    <div
      className="relative overflow-hidden rounded-2xl"
      onMouseEnter={() => setIsPaused(true)}
      onMouseLeave={() => setIsPaused(false)}
      onTouchStart={handleTouchStart}
      onTouchEnd={handleTouchEnd}
    >
      <div
        className="flex transition-transform duration-500 ease-out"
        style={{ transform: `translateX(-${currentIndex * 100}%)` }}
      >
        {slides.map((slide) => {
          const Icon = slide.icon;
          return (
            <div
              key={slide.id}
              onClick={slide.action}
              className={`${slide.stripe} min-w-full px-5 py-4 flex items-center justify-between gap-3 cursor-pointer`}
            >
              <div className="min-w-0">
                <h3 className="font-black italic text-[#0E1117] text-base sm:text-lg tracking-tight leading-tight">
                  {slide.title}
                </h3>
                <p className="text-[11.5px] font-semibold text-[#0E1117]/80 mt-0.5 truncate">
                  {slide.subtitle}
                </p>
                <span className="inline-block mt-2.5 px-3 py-1 rounded-lg bg-[#0E1117] text-white text-[11px] font-bold">
                  {slide.btnText} →
                </span>
              </div>
              <div className="w-12 h-12 rounded-xl bg-[#0E1117]/10 flex items-center justify-center shrink-0">
                <Icon className="w-6 h-6 text-[#0E1117]" />
              </div>
            </div>
          );
        })}
      </div>

      {/* Arrows */}
      <button
        type="button"
        onClick={(e) => { e.stopPropagation(); goPrev(); }}
        aria-label="Previous slide"
        className="absolute left-1.5 top-1/2 -translate-y-1/2 w-6 h-6 rounded-full bg-[#0E1117]/50 text-white flex items-center justify-center hover:bg-[#0E1117]/80"
      >
        <ChevronLeft className="w-4 h-4" />
      </button>
      <button
        type="button"
        onClick={(e) => { e.stopPropagation(); goNext(); }}
        aria-label="Next slide"
        className="absolute right-1.5 top-1/2 -translate-y-1/2 w-6 h-6 rounded-full bg-[#0E1117]/50 text-white flex items-center justify-center hover:bg-[#0E1117]/80"
      >
        <ChevronRight className="w-4 h-4" />
      </button>

      {/* Dots */}
      <div className="absolute bottom-2 left-1/2 -translate-x-1/2 flex items-center gap-1.5">
        {slides.map((s, idx) => (
          <button
            key={s.id}
            type="button"
            aria-label={`Slide ${idx + 1}`}
            onClick={(e) => { e.stopPropagation(); setCurrentIndex(idx); }}
            className={`h-1.5 rounded-full transition-all ${
              idx === currentIndex ? 'w-5 bg-[#0E1117]' : 'w-1.5 bg-[#0E1117]/40'
            }`}
          />
        ))}
      </div>
    </div>
  );
}
