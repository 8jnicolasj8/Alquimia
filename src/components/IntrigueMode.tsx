import React, { useState, useEffect, useRef } from 'react';
import { Radio, Zap } from 'lucide-react';
import { cmsStore } from '../services/cmsStore';

interface IntrigueModeProps {
  revealTargetDate?: string;
  onRevealCompleted?: () => void;
}

const IntrigueMode: React.FC<IntrigueModeProps> = ({
  revealTargetDate = '2026-09-01T20:00',
  onRevealCompleted
}) => {
  const [timeLeft, setTimeLeft] = useState({
    days: 0,
    hours: 0,
    minutes: 0,
    seconds: 0,
    totalSeconds: 0
  });

  const [progressPercent, setProgressPercent] = useState(0);
  const [showStrobe, setShowStrobe] = useState(false);
  const hasTriggeredRef = useRef(false);

  useEffect(() => {
    const targetTime = new Date(revealTargetDate).getTime();
    const totalSpanMs = 7 * 24 * 60 * 60 * 1000;

    const updateTimer = () => {
      const now = new Date().getTime();
      const difference = targetTime - now;

      if (difference <= 0) {
        if (!hasTriggeredRef.current) {
          hasTriggeredRef.current = true;

          setTimeLeft({ days: 0, hours: 0, minutes: 0, seconds: 0, totalSeconds: 0 });
          setProgressPercent(100);

          // Flash strobe ONCE for 150ms
          setShowStrobe(true);
          setTimeout(() => {
            setShowStrobe(false);
            // Disable intrigue mode override in CMS store so UI switches cleanly to events
            cmsStore.updateConfig({ intrigue_mode_override_switch: false });
            if (onRevealCompleted) onRevealCompleted();
          }, 150);
        }
        return;
      }

      const days = Math.floor(difference / (1000 * 60 * 60 * 24));
      const hours = Math.floor((difference % (1000 * 60 * 60 * 24)) / (1000 * 60 * 60));
      const minutes = Math.floor((difference % (1000 * 60 * 60)) / (1000 * 60));
      const seconds = Math.floor((difference % (1000 * 60)) / 1000);

      setTimeLeft({
        days,
        hours,
        minutes,
        seconds,
        totalSeconds: Math.floor(difference / 1000)
      });

      const elapsed = totalSpanMs - difference;
      const pct = Math.min(100, Math.max(0, (elapsed / totalSpanMs) * 100));
      setProgressPercent(pct);
    };

    updateTimer();
    const interval = setInterval(updateTimer, 1000);

    return () => clearInterval(interval);
  }, [revealTargetDate, onRevealCompleted]);

  const padNumber = (num: number) => String(num).padStart(2, '0');

  return (
    <div
      style={{
        width: '100%',
        maxWidth: '850px',
        margin: '0 auto',
        padding: '3rem 1.5rem',
        textAlign: 'center',
        position: 'relative'
      }}
    >
      {/* Rapid strobe flash effect on 100% completion (0.15s) */}
      {showStrobe && (
        <div
          style={{
            position: 'fixed',
            inset: 0,
            backgroundColor: '#ffffff',
            mixBlendMode: 'difference',
            pointerEvents: 'none',
            zIndex: 9999
          }}
        />
      )}

      <div
        className="glass"
        style={{
          borderRadius: '28px',
          padding: '3.5rem 2rem',
          border: '1px solid rgba(230, 0, 0, 0.4)',
          boxShadow: '0 0 50px rgba(230, 0, 0, 0.25)',
          background: 'rgba(5, 5, 5, 0.95)',
          backdropFilter: 'blur(20px)',
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
          gap: '2rem'
        }}
      >
        {/* Top Status Badge */}
        <div
          style={{
            display: 'inline-flex',
            alignItems: 'center',
            gap: '0.6rem',
            padding: '0.5rem 1.4rem',
            borderRadius: '30px',
            background: 'rgba(230, 0, 0, 0.12)',
            border: '1px solid var(--brand-red)',
            color: 'var(--brand-red)',
            fontSize: '0.85rem',
            fontWeight: 800,
            letterSpacing: '0.2em',
            textTransform: 'uppercase'
          }}
        >
          <Radio size={16} className="animate-pulse" />
          <span>ESTADO: MODO INTRIGA ACTIVO</span>
        </div>

        {/* Main Title */}
        <h2
          className="text-gradient"
          style={{
            fontSize: 'clamp(1.8rem, 4.5vw, 3.2rem)',
            letterSpacing: '0.05em',
            fontFamily: "'Space Grotesk', sans-serif",
            textTransform: 'uppercase',
            lineHeight: 1.2
          }}
        >
          PROCESANDO PRÓXIMA MUTACIÓN...
        </h2>

        {/* Neon Ultra-Thin Horizontal Loading Bar & Percentage */}
        <div style={{ width: '100%', maxWidth: '600px', margin: '1rem 0' }}>
          <div
            style={{
              display: 'flex',
              justify: 'space-between',
              alignItems: 'center',
              marginBottom: '0.6rem',
              fontSize: '0.85rem',
              fontFamily: "'Space Mono', monospace"
            }}
          >
            <span style={{ color: 'var(--text-muted)', letterSpacing: '0.15em' }}>PROGRESO ALQUÍMICO</span>
            <span style={{ color: 'var(--brand-red)', fontWeight: 800 }}>{progressPercent.toFixed(1)}%</span>
          </div>

          {/* Ultra-thin neon progress track */}
          <div
            style={{
              width: '100%',
              height: '4px',
              background: 'rgba(255, 255, 255, 0.1)',
              borderRadius: '10px',
              overflow: 'hidden',
              position: 'relative'
            }}
          >
            <div
              style={{
                width: `${progressPercent}%`,
                height: '100%',
                background: 'var(--brand-red)',
                boxShadow: '0 0 15px var(--brand-red), 0 0 30px var(--brand-red)',
                transition: 'width 0.5s ease-out'
              }}
            />
          </div>
        </div>

        {/* Live Synchronized Countdown Timer (DD : HH : MM : SS) */}
        <div
          style={{
            display: 'flex',
            justify: 'center',
            alignItems: 'center',
            gap: 'clamp(0.75rem, 2.5vw, 1.75rem)',
            flexWrap: 'wrap'
          }}
        >
          <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center' }}>
            <div
              style={{
                fontFamily: "'Space Mono', monospace",
                fontSize: 'clamp(2.2rem, 6vw, 4rem)',
                fontWeight: 900,
                color: 'white',
                background: 'rgba(18, 18, 18, 0.8)',
                border: '1px solid rgba(255, 255, 255, 0.15)',
                borderRadius: '16px',
                padding: '0.5rem 1rem',
                minWidth: '75px',
                textAlign: 'center'
              }}
            >
              {padNumber(timeLeft.days)}
            </div>
            <span style={{ color: 'var(--text-muted)', fontSize: '0.75rem', marginTop: '0.4rem', letterSpacing: '0.15em' }}>
              DÍAS
            </span>
          </div>

          <span style={{ fontSize: '2rem', color: 'var(--brand-red)', fontWeight: 800 }}>:</span>

          <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center' }}>
            <div
              style={{
                fontFamily: "'Space Mono', monospace",
                fontSize: 'clamp(2.2rem, 6vw, 4rem)',
                fontWeight: 900,
                color: 'white',
                background: 'rgba(18, 18, 18, 0.8)',
                border: '1px solid rgba(255, 255, 255, 0.15)',
                borderRadius: '16px',
                padding: '0.5rem 1rem',
                minWidth: '75px',
                textAlign: 'center'
              }}
            >
              {padNumber(timeLeft.hours)}
            </div>
            <span style={{ color: 'var(--text-muted)', fontSize: '0.75rem', marginTop: '0.4rem', letterSpacing: '0.15em' }}>
              HORAS
            </span>
          </div>

          <span style={{ fontSize: '2rem', color: 'var(--brand-red)', fontWeight: 800 }}>:</span>

          <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center' }}>
            <div
              style={{
                fontFamily: "'Space Mono', monospace",
                fontSize: 'clamp(2.2rem, 6vw, 4rem)',
                fontWeight: 900,
                color: 'white',
                background: 'rgba(18, 18, 18, 0.8)',
                border: '1px solid rgba(255, 255, 255, 0.15)',
                borderRadius: '16px',
                padding: '0.5rem 1rem',
                minWidth: '75px',
                textAlign: 'center'
              }}
            >
              {padNumber(timeLeft.minutes)}
            </div>
            <span style={{ color: 'var(--text-muted)', fontSize: '0.75rem', marginTop: '0.4rem', letterSpacing: '0.15em' }}>
              MINUTOS
            </span>
          </div>

          <span style={{ fontSize: '2rem', color: 'var(--brand-red)', fontWeight: 800 }}>:</span>

          <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center' }}>
            <div
              style={{
                fontFamily: "'Space Mono', monospace",
                fontSize: 'clamp(2.2rem, 6vw, 4rem)',
                fontWeight: 900,
                color: 'var(--brand-red)',
                background: 'rgba(18, 18, 18, 0.8)',
                border: '1px solid var(--brand-red)',
                borderRadius: '16px',
                padding: '0.5rem 1rem',
                minWidth: '75px',
                textAlign: 'center',
                boxShadow: '0 0 20px rgba(230,0,0,0.3)'
              }}
            >
              {padNumber(timeLeft.seconds)}
            </div>
            <span style={{ color: 'var(--text-muted)', fontSize: '0.75rem', marginTop: '0.4rem', letterSpacing: '0.15em' }}>
              SEGUNDOS
            </span>
          </div>
        </div>

        {/* Footer Subtext */}
        <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', color: 'var(--text-muted)', fontSize: '0.85rem' }}>
          <Zap size={16} color="var(--brand-red)" />
          <span>Permanecé atento a las historias oficiales en Instagram.</span>
        </div>
      </div>
    </div>
  );
};

export default IntrigueMode;
