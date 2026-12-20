import React, { useEffect, useRef, useState } from 'react';
import { ArrowDown, RotateCcw, Volume2, VolumeX } from 'lucide-react';

const MOBILE_QUERY = '(max-width: 768px), (max-aspect-ratio: 4/5)';

/**
 * Full-viewport intro video hero that plays once per viewport mode
 * (16:9 desktop or 9:16 mobile) and freezes statically on its final brand frame.
 */
export const IntroVideoHero: React.FC = () => {
  const [isMobile, setIsMobile] = useState<boolean>(() =>
    typeof window !== 'undefined' ? window.matchMedia(MOBILE_QUERY).matches : false
  );
  const [hasEnded, setHasEnded] = useState(false);
  const [isMuted, setIsMuted] = useState(true);

  const videoRef = useRef<HTMLVideoElement | null>(null);
  const hasEndedRef = useRef(false);

  useEffect(() => {
    const mql = window.matchMedia(MOBILE_QUERY);
    setIsMobile(mql.matches);

    const handleChange = (e: MediaQueryListEvent) => {
      setIsMobile(e.matches);
    };

    mql.addEventListener('change', handleChange);
    return () => mql.removeEventListener('change', handleChange);
  }, []);

  useEffect(() => {
    const video = videoRef.current;
    if (!video) return;
    video.defaultMuted = true;
    video.muted = isMuted;
  }, [isMuted, isMobile]);

  const freezeAtFinalFrame = (video: HTMLVideoElement) => {
    if (Number.isFinite(video.duration) && video.duration > 0) {
      video.currentTime = Math.max(0, video.duration - 0.05);
    }
    video.pause();
    hasEndedRef.current = true;
    setHasEnded(true);
  };

  const handleLoadedMetadata = () => {
    const video = videoRef.current;
    if (!video) return;

    video.muted = isMuted;
    const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (prefersReduced || (!isMobile && hasEndedRef.current)) {
      freezeAtFinalFrame(video);
      return;
    }

    const playPromise = video.play();
    if (playPromise && typeof playPromise.catch === 'function') {
      playPromise.catch(() => {
        // Autoplay blocked (e.g. iOS Low Power Mode): show static final brand frame cleanly.
        freezeAtFinalFrame(video);
      });
    }
  };

  const handleEnded = () => {
    const video = videoRef.current;
    if (isMobile && video) {
      video.currentTime = 0;
      video.play().catch(() => {});
      return;
    }
    if (video) {
      video.pause();
    }
    hasEndedRef.current = true;
    setHasEnded(true);
  };

  const handleReplay = () => {
    const video = videoRef.current;
    if (!video) return;
    hasEndedRef.current = false;
    setHasEnded(false);
    video.currentTime = 0;
    video.play().catch(() => {
      freezeAtFinalFrame(video);
    });
  };

  const scrollToSection = (sectionId: string) => {
    const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    document
      .getElementById(sectionId)
      ?.scrollIntoView({ behavior: reduce ? 'instant' : 'smooth' });
  };

  return (
    <section
      id="inicio"
      className="intro-hero"
      aria-label="Presentación Maestri Vodnizza"
    >
      <video
        key={isMobile ? 'mobile' : 'desktop'}
        ref={videoRef}
        className="intro-hero-video"
        src={isMobile ? './videos/intro-mobile.mp4?v=2' : './videos/intro-desktop.mp4'}
        autoPlay
        loop={isMobile}
        muted={isMuted}
        playsInline
        preload="auto"
        onLoadedMetadata={handleLoadedMetadata}
        onEnded={handleEnded}
        aria-label="Video de bienvenida Maestri Vodnizza"
      />

      <div className="intro-hero-vignette" aria-hidden="true" />

      <div className={`intro-hero-actions ${hasEnded || isMobile ? 'is-ready' : ''}`}>
        <button
          type="button"
          className="intro-hero-btn-primary"
          onClick={() => scrollToSection('proceso')}
        >
          <span>EXPLORAR COLECCIÓN</span>
          <ArrowDown size={14} strokeWidth={2} />
        </button>

        <button
          type="button"
          className="intro-hero-btn-ghost"
          onClick={() => scrollToSection('catalogo')}
        >
          VER CATÁLOGO
        </button>

        {hasEnded ? (
          <button
            type="button"
            className="intro-hero-util"
            onClick={handleReplay}
            aria-label="Repetir video de inicio"
          >
            <RotateCcw size={13} strokeWidth={2} />
            <span>REPETIR</span>
          </button>
        ) : (
          <button
            type="button"
            className="intro-hero-util"
            onClick={() => setIsMuted((prev) => !prev)}
            aria-label={isMuted ? 'Activar sonido' : 'Silenciar'}
          >
            {isMuted ? (
              <VolumeX size={14} strokeWidth={2} />
            ) : (
              <Volume2 size={14} strokeWidth={2} />
            )}
          </button>
        )}
      </div>
    </section>
  );
};
