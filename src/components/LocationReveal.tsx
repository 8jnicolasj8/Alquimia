import React, { useEffect, useRef, useState } from 'react';
import { MapPin, Navigation, Calendar, Lock, Unlock, ArrowRight, ShieldAlert } from 'lucide-react';
import { cmsStore } from '../services/cmsStore';

const HEX_CHARS = '0123456789ABCDEF#$@%&*XYZ';

interface LocationRevealProps {
  onRevealed?: () => void;
}

const LocationReveal: React.FC<LocationRevealProps> = ({ onRevealed }) => {
  const config = cmsStore.getConfig();
  const venueTarget = config.event_data.secret_venue || config.event_data.venue || 'Club Sportivo Sarmiento';
  const cityTarget = config.event_data.secret_city || config.event_data.city || 'Germania';
  const dateTarget = config.event_data.date_string || 'Sábado 15 de Agosto';
  const ticketUrl = config.event_data.ticket_link || config.passline.url || 'https://passline.com';

  // State workflow: 'locked' -> 'deciphering' -> 'revealed'
  const [revealState, setRevealState] = useState<'locked' | 'deciphering' | 'revealed'>('locked');
  const [displayedText, setDisplayedText] = useState('COORDENADAS: [ ENCRIPTADO ]');
  const [displayedVenue, setDisplayedVenue] = useState('0x7F4A... [ ENCRIPTADO ]');
  const [displayedCity, setDisplayedCity] = useState('0x009E... [ ENCRIPTADO ]');
  const [showStrobe, setShowStrobe] = useState(false);

  const containerRef = useRef<HTMLDivElement>(null);
  const animTimerRef = useRef<NodeJS.Timeout | null>(null);

  const startDecipherAnimation = () => {
    if (revealState !== 'locked') return;
    setRevealState('deciphering');

    const steps = 30;
    const duration = 1800; // 1.8 seconds as requested in spec
    const intervalTime = duration / steps;
    let step = 0;

    const interval = setInterval(() => {
      step++;
      const progress = step / steps;

      // Decipher venue text
      const newVenue = venueTarget
        .split('')
        .map((char, index) => {
          if (char === ' ') return ' ';
          if (index / venueTarget.length < progress) return char;
          return HEX_CHARS[Math.floor(Math.random() * HEX_CHARS.length)];
        })
        .join('');

      // Decipher city text
      const newCity = cityTarget
        .split('')
        .map((char, index) => {
          if (char === ' ') return ' ';
          if (index / cityTarget.length < progress) return char;
          return HEX_CHARS[Math.floor(Math.random() * HEX_CHARS.length)];
        })
        .join('');

      setDisplayedVenue(newVenue);
      setDisplayedCity(newCity);
      setDisplayedText(`DESENCRIPTANDO... ${Math.floor(progress * 100)}%`);

      if (step >= steps) {
        clearInterval(interval);
        setDisplayedVenue(venueTarget);
        setDisplayedCity(cityTarget);
        setDisplayedText(`${cityTarget} - ${venueTarget}`);
        setRevealState('revealed');

        // Trigger 0.15s strobe flash effect upon reveal
        setShowStrobe(true);
        setTimeout(() => setShowStrobe(false), 200);

        // Save revealed state in sessionStorage
        sessionStorage.setItem('alquimia_location_revealed', 'true');
        if (onRevealed) onRevealed();
      }
    }, intervalTime);
  };

  useEffect(() => {
    // 1.5s automatic fallback timer after Hero load or on initial scroll
    const autoTimer = setTimeout(() => {
      if (revealState === 'locked') {
        startDecipherAnimation();
      }
    }, 1500);

    const element = containerRef.current;
    if (!element) return () => clearTimeout(autoTimer);

    const isMobile = window.innerWidth <= 768;

    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting && revealState === 'locked') {
            startDecipherAnimation();
          }
        });
      },
      { threshold: isMobile ? 0.05 : 0.25 }
    );

    observer.observe(element);

    return () => {
      clearTimeout(autoTimer);
      observer.disconnect();
      if (animTimerRef.current) clearTimeout(animTimerRef.current);
    };
  }, []);

  return (
    <div
      ref={containerRef}
      style={{
        width: '100%',
        maxWidth: '900px',
        margin: '4rem auto',
        padding: '0 1.5rem',
        textAlign: 'center',
        position: 'relative'
      }}
    >
      {/* Rapid strobe flash overlay on reveal */}
      {showStrobe && (
        <div
          style={{
            position: 'fixed',
            inset: 0,
            backgroundColor: '#ffffff',
            mixBlendMode: 'difference',
            pointerEvents: 'none',
            zIndex: 9999,
            animation: 'strobeFlash 0.15s linear infinite'
          }}
        />
      )}

      <div
        className="glass"
        style={{
          borderRadius: '24px',
          padding: '3.5rem 2rem',
          border: revealState === 'revealed' ? '1px solid var(--brand-red)' : '1px solid rgba(255, 255, 255, 0.1)',
          boxShadow: revealState === 'revealed' ? '0 0 50px rgba(230, 0, 0, 0.3)' : '0 0 30px rgba(0,0,0,0.5)',
          position: 'relative',
          overflow: 'hidden',
          transition: 'all 0.5s ease',
          backdropFilter: revealState === 'locked' ? 'blur(16px)' : 'blur(12px)'
        }}
      >
        {/* Blurred mystery overlay when locked */}
        {revealState === 'locked' && (
          <div
            style={{
              position: 'absolute',
              inset: 0,
              background: 'rgba(5, 5, 5, 0.85)',
              backdropFilter: 'blur(12px)',
              zIndex: 10,
              display: 'flex',
              flexDirection: 'column',
              justifyContent: 'center',
              alignItems: 'center',
              padding: '2rem',
              gap: '1rem',
              cursor: 'pointer'
            }}
            onClick={startDecipherAnimation}
          >
            <div
              style={{
                width: '60px',
                height: '60px',
                borderRadius: '50%',
                background: 'rgba(230, 0, 0, 0.15)',
                border: '1px solid var(--brand-red)',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                color: 'var(--brand-red)',
                animation: 'pulse 2s infinite'
              }}
            >
              <Lock size={28} />
            </div>

            <div style={{ color: 'var(--brand-red)', fontWeight: 800, letterSpacing: '0.2em', fontSize: '1.1rem' }}>
              UBICACIÓN ENCRIPTADA
            </div>

            <div style={{ color: 'var(--text-muted)', fontSize: '0.9rem', maxWidth: '350px' }}>
              Haz click o desplázate hacia abajo para iniciar el descifrado alquímico de la ubicación.
            </div>

            <button
              style={{
                marginTop: '1rem',
                padding: '0.6rem 1.5rem',
                borderRadius: '20px',
                background: 'var(--brand-red)',
                color: 'white',
                border: 'none',
                fontWeight: 700,
                cursor: 'pointer',
                letterSpacing: '0.1em',
                fontSize: '0.85rem'
              }}
            >
              REVELAR COORDENADAS
            </button>
          </div>
        )}

        {/* Dynamic header badge */}
        <div
          style={{
            display: 'inline-flex',
            alignItems: 'center',
            gap: '0.5rem',
            padding: '0.4rem 1.2rem',
            borderRadius: '20px',
            background: revealState === 'revealed' ? 'rgba(230, 0, 0, 0.15)' : 'rgba(255, 255, 255, 0.05)',
            border: revealState === 'revealed' ? '1px solid var(--brand-red)' : '1px solid rgba(255,255,255,0.1)',
            color: revealState === 'revealed' ? 'var(--brand-red)' : 'var(--text-muted)',
            fontSize: '0.85rem',
            fontWeight: 700,
            letterSpacing: '0.15em',
            marginBottom: '2rem',
            textTransform: 'uppercase'
          }}
        >
          {revealState === 'revealed' ? <Unlock size={14} /> : <ShieldAlert size={14} />}
          <span>{displayedText}</span>
        </div>

        {/* Date Display */}
        <div style={{ marginBottom: '2rem' }}>
          <div
            style={{
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              gap: '0.5rem',
              color: 'var(--text-muted)',
              fontSize: '0.95rem',
              letterSpacing: '0.15em',
              marginBottom: '0.5rem'
            }}
          >
            <Calendar size={18} color="var(--brand-red)" />
            <span>FECHA DEL EVENTO</span>
          </div>
          <div
            style={{
              fontFamily: "'Space Mono', monospace",
              fontSize: 'clamp(1.5rem, 4vw, 2.5rem)',
              fontWeight: 800,
              color: 'var(--brand-white)'
            }}
          >
            {dateTarget}
          </div>
        </div>

        <hr style={{ border: 'none', borderTop: '1px solid rgba(255, 255, 255, 0.1)', margin: '2rem auto', width: '50%' }} />

        {/* Venue & City Decipher Display */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem', marginBottom: '2.5rem' }}>
          <div style={{ color: 'var(--text-muted)', fontSize: '0.85rem', letterSpacing: '0.15em' }}>
            SEDE & CIUDAD OFICIAL
          </div>

          <div
            style={{
              fontFamily: "'Space Mono', monospace",
              fontSize: 'clamp(2.2rem, 6vw, 4.2rem)',
              fontWeight: 900,
              lineHeight: 1.1,
              color: revealState === 'revealed' ? 'var(--brand-red)' : '#888',
              textShadow: revealState === 'revealed' ? '0 0 30px rgba(230, 0, 0, 0.6)' : 'none',
              letterSpacing: '0.05em'
            }}
          >
            {displayedVenue}
          </div>

          <div
            style={{
              fontFamily: "'Space Mono', monospace",
              fontSize: 'clamp(1.5rem, 5vw, 2.8rem)',
              fontWeight: 700,
              color: 'var(--brand-white)',
              letterSpacing: '0.1em'
            }}
          >
            {displayedCity}
          </div>
        </div>

        {/* Revealed Ticket Link & Location Maps Actions */}
        {revealState === 'revealed' && (
          <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '1.25rem', animation: 'fadeIn 0.5s ease-in' }}>
            <a
              href={ticketUrl}
              target="_blank"
              rel="noopener noreferrer"
              style={{
                background: 'var(--brand-red)',
                color: 'white',
                padding: '1.2rem 3rem',
                borderRadius: '40px',
                textDecoration: 'none',
                fontWeight: 900,
                fontSize: '1.1rem',
                display: 'inline-flex',
                alignItems: 'center',
                gap: '0.75rem',
                textTransform: 'uppercase',
                letterSpacing: '0.15em',
                boxShadow: '0 0 30px var(--brand-red-glow)',
                transition: 'transform 0.2s ease, box-shadow 0.2s ease'
              }}
              onMouseOver={(e) => {
                e.currentTarget.style.transform = 'scale(1.06)';
                e.currentTarget.style.boxShadow = '0 0 45px var(--brand-red)';
              }}
              onMouseOut={(e) => {
                e.currentTarget.style.transform = 'scale(1)';
                e.currentTarget.style.boxShadow = '0 0 30px var(--brand-red-glow)';
              }}
            >
              COMPRAR ENTRADA <ArrowRight size={22} />
            </a>

            <a
              href={config.event_data.location_maps_url}
              target="_blank"
              rel="noopener noreferrer"
              style={{
                display: 'inline-flex',
                alignItems: 'center',
                gap: '0.5rem',
                color: 'var(--text-muted)',
                textDecoration: 'none',
                fontSize: '0.85rem',
                letterSpacing: '0.1em'
              }}
            >
              <MapPin size={14} color="var(--brand-red)" /> Abrir en Google Maps
            </a>
          </div>
        )}
      </div>
    </div>
  );
};

export default LocationReveal;
