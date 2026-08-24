import React, { useEffect, useRef, useState } from 'react';
import { MapPin, Calendar, Lock, Unlock, ArrowRight, ShieldAlert, Music } from 'lucide-react';
import { EventItem } from '../types/cms';

const HEX_CHARS = '0123456789ABCDEF#$@%&*XYZ';

interface EventCardProps {
  event: EventItem;
  index?: number;
  isActiveInCarousel?: boolean;
  useGlobalLink?: boolean;
  globalUrl?: string;
  useGlobalLocation?: boolean;
  globalVenue?: string;
  globalCity?: string;
  globalMapsUrl?: string;
}

const EventCard: React.FC<EventCardProps> = ({
  event,
  index = 0,
  isActiveInCarousel = true,
  useGlobalLink = false,
  globalUrl = 'https://passline.com',
  useGlobalLocation = false,
  globalVenue = 'Club Sportivo Sarmiento',
  globalCity = 'Germania',
  globalMapsUrl = ''
}) => {
  const venueTarget = useGlobalLocation
    ? (globalVenue || 'Club Sportivo Sarmiento')
    : (event.idea_3_location_reveal?.venue || 'Club Sportivo Sarmiento');

  const cityTarget = useGlobalLocation
    ? (globalCity || 'Germania')
    : (event.idea_3_location_reveal?.city || 'Germania');

  const finalMapsUrl = useGlobalLocation
    ? (globalMapsUrl || `https://maps.google.com/?q=${encodeURIComponent(`${venueTarget} ${cityTarget}`)}`)
    : (event.idea_3_location_reveal?.maps_url || `https://maps.google.com/?q=${encodeURIComponent(`${venueTarget} ${cityTarget}`)}`);

  const dateTarget = event.date_string || 'Sábado 15 de Agosto';
  const ticketUrl = useGlobalLink ? globalUrl : (event.event_ticket_link || globalUrl);

  const mediaVideo = event.media_management?.card_teaser_video_url || event.media?.card_teaser_video;
  const mediaImage = event.media_management?.card_fallback_image_url || event.media?.card_fallback_image;

  const [revealState, setRevealState] = useState<'locked' | 'deciphering' | 'revealed'>('locked');
  const [displayedText, setDisplayedText] = useState('COORDENADAS: [ ENCRIPTADO ]');
  const [displayedVenue, setDisplayedVenue] = useState('0x7F4A... [ ENCRIPTADO ]');
  const [displayedCity, setDisplayedCity] = useState('0x009E... [ ENCRIPTADO ]');
  const [showStrobe, setShowStrobe] = useState(false);

  const cardRef = useRef<HTMLDivElement>(null);

  const startDecipherAnimation = () => {
    if (revealState !== 'locked') return;
    setRevealState('deciphering');

    const steps = 30;
    const duration = 1800; // 1.8 seconds spec
    const intervalTime = duration / steps;
    let step = 0;

    const interval = setInterval(() => {
      step++;
      const progress = step / steps;

      const newVenue = venueTarget
        .split('')
        .map((char, i) => {
          if (char === ' ') return ' ';
          if (i / venueTarget.length < progress) return char;
          return HEX_CHARS[Math.floor(Math.random() * HEX_CHARS.length)];
        })
        .join('');

      const newCity = cityTarget
        .split('')
        .map((char, i) => {
          if (char === ' ') return ' ';
          if (i / cityTarget.length < progress) return char;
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

        setShowStrobe(true);
        setTimeout(() => setShowStrobe(false), 200);
      }
    }, intervalTime);
  };

  useEffect(() => {
    // 1.5s auto timer fallback
    const autoTimer = setTimeout(() => {
      if (revealState === 'locked' && isActiveInCarousel) {
        startDecipherAnimation();
      }
    }, 1500 + index * 300);

    const element = cardRef.current;
    if (!element) return () => clearTimeout(autoTimer);

    const isMobile = window.innerWidth <= 768;

    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting && revealState === 'locked' && isActiveInCarousel) {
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
    };
  }, [isActiveInCarousel]);

  return (
    <div
      ref={cardRef}
      style={{
        width: '100%',
        maxWidth: '850px',
        margin: '0 auto',
        position: 'relative'
      }}
    >
      {/* Rapid strobe flash overlay */}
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
          padding: '3rem 2rem',
          border: revealState === 'revealed' ? '1px solid var(--brand-red)' : '1px solid rgba(255, 255, 255, 0.1)',
          boxShadow: revealState === 'revealed' ? '0 0 45px rgba(230, 0, 0, 0.3)' : '0 0 25px rgba(0,0,0,0.5)',
          position: 'relative',
          overflow: 'hidden',
          transition: 'all 0.5s ease',
          backdropFilter: revealState === 'locked' ? 'blur(16px)' : 'blur(12px)',
          textAlign: 'center'
        }}
      >
        {/* Optional Media Management Backdrop */}
        {mediaVideo ? (
          <video
            autoPlay
            loop
            muted
            playsInline
            src={mediaVideo}
            style={{
              position: 'absolute',
              inset: 0,
              width: '100%',
              height: '100%',
              objectFit: 'cover',
              opacity: 0.2,
              zIndex: 0,
              pointerEvents: 'none'
            }}
          />
        ) : mediaImage ? (
          <div
            style={{
              position: 'absolute',
              inset: 0,
              backgroundImage: `url(${mediaImage})`,
              backgroundSize: 'cover',
              backgroundPosition: 'center',
              opacity: 0.18,
              zIndex: 0,
              pointerEvents: 'none'
            }}
          />
        ) : null}

        {/* Content Container positioned above backdrop media */}
        <div style={{ position: 'relative', zIndex: 1 }}>
          {/* Blur mystery locked overlay */}
          {revealState === 'locked' && (
            <div
              style={{
                position: 'absolute',
                inset: '-3rem -2rem',
                background: 'rgba(5, 5, 5, 0.88)',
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
                  width: '56px',
                  height: '56px',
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
                <Lock size={26} />
              </div>

              <div style={{ color: 'var(--brand-red)', fontWeight: 800, letterSpacing: '0.2em', fontSize: '1rem' }}>
                {event.event_title || 'UBICACIÓN ENCRIPTADA'}
              </div>

              <div style={{ color: 'var(--text-muted)', fontSize: '0.85rem', maxWidth: '350px' }}>
                Haz click o desliza para iniciar el descifrado alquímico de coordenadas.
              </div>

              <button
                style={{
                  marginTop: '0.5rem',
                  padding: '0.6rem 1.4rem',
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
              marginBottom: '1.5rem',
              textTransform: 'uppercase'
            }}
          >
            {revealState === 'revealed' ? <Unlock size={14} /> : <ShieldAlert size={14} />}
            <span>{displayedText}</span>
          </div>

          {/* Event Title if present */}
          {event.event_title && (
            <h3 style={{ fontSize: '1.5rem', textTransform: 'uppercase', marginBottom: '1rem', letterSpacing: '0.05em' }}>
              {event.event_title}
            </h3>
          )}

          {/* Date Display */}
          <div style={{ marginBottom: '1.5rem' }}>
            <div
              style={{
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                gap: '0.5rem',
                color: 'var(--text-muted)',
                fontSize: '0.85rem',
                letterSpacing: '0.15em',
                marginBottom: '0.4rem'
              }}
            >
              <Calendar size={16} color="var(--brand-red)" />
              <span>FECHA CONFIRMADA</span>
            </div>
            <div
              style={{
                fontFamily: "'Space Mono', monospace",
                fontSize: 'clamp(1.4rem, 3.5vw, 2.2rem)',
                fontWeight: 800,
                color: 'var(--brand-white)'
              }}
            >
              {dateTarget}
            </div>
          </div>

          <hr style={{ border: 'none', borderTop: '1px solid rgba(255, 255, 255, 0.1)', margin: '1.5rem auto', width: '50%' }} />

          {/* Deciphered Venue & City */}
          <div style={{ display: 'flex', flexDirection: 'column', gap: '0.5rem', marginBottom: '2rem' }}>
            <div style={{ color: 'var(--text-muted)', fontSize: '0.8rem', letterSpacing: '0.15em' }}>
              SEDE & CIUDAD OFICIAL
            </div>

            <div
              style={{
                fontFamily: "'Space Mono', monospace",
                fontSize: 'clamp(2rem, 5vw, 3.8rem)',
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
                fontSize: 'clamp(1.4rem, 4vw, 2.4rem)',
                fontWeight: 700,
                color: 'var(--brand-white)',
                letterSpacing: '0.1em'
              }}
            >
              {displayedCity}
            </div>
          </div>

          {/* Line Up Section for this event */}
          {event.line_up && event.line_up.length > 0 && (
            <div style={{ marginBottom: '2rem', padding: '1rem', background: 'rgba(255,255,255,0.03)', borderRadius: '16px' }}>
              <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '0.4rem', color: 'var(--brand-red)', fontSize: '0.75rem', fontWeight: 700, letterSpacing: '0.15em', marginBottom: '0.75rem' }}>
                <Music size={14} /> LINE UP CONFIRMADO
              </div>
              <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.75rem', justifyContent: 'center' }}>
                {event.line_up.map((artist, idx) => (
                  <div key={idx} style={{ padding: '0.4rem 0.9rem', borderRadius: '12px', background: 'rgba(18,18,18,0.8)', border: '1px solid rgba(255,255,255,0.1)', fontSize: '0.9rem', fontWeight: 600 }}>
                    <span style={{ color: 'white' }}>{artist.artist}</span>
                    {artist.type && <span style={{ color: 'var(--brand-red)', fontSize: '0.75rem', marginLeft: '0.4rem' }}>[{artist.type}]</span>}
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Ticket Button & Map Actions */}
          {revealState === 'revealed' && (
            <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '1rem', animation: 'fadeIn 0.5s ease-in' }}>
              <a
                href={ticketUrl}
                target="_blank"
                rel="noopener noreferrer"
                style={{
                  background: 'var(--brand-red)',
                  color: 'white',
                  padding: '1.1rem 2.8rem',
                  borderRadius: '40px',
                  textDecoration: 'none',
                  fontWeight: 900,
                  fontSize: '1rem',
                  display: 'inline-flex',
                  alignItems: 'center',
                  gap: '0.75rem',
                  textTransform: 'uppercase',
                  letterSpacing: '0.15em',
                  boxShadow: '0 0 25px var(--brand-red-glow)',
                  transition: 'transform 0.2s ease, box-shadow 0.2s ease'
                }}
                onMouseOver={(e) => {
                  e.currentTarget.style.transform = 'scale(1.05)';
                  e.currentTarget.style.boxShadow = '0 0 40px var(--brand-red)';
                }}
                onMouseOut={(e) => {
                  e.currentTarget.style.transform = 'scale(1)';
                  e.currentTarget.style.boxShadow = '0 0 25px var(--brand-red-glow)';
                }}
              >
                COMPRAR ENTRADA <ArrowRight size={20} />
              </a>

              <a
                href={finalMapsUrl}
                target="_blank"
                rel="noopener noreferrer"
                style={{
                  display: 'inline-flex',
                  alignItems: 'center',
                  gap: '0.4rem',
                  color: 'var(--text-muted)',
                  textDecoration: 'none',
                  fontSize: '0.8rem',
                  letterSpacing: '0.1em'
                }}
              >
                <MapPin size={14} color="var(--brand-red)" /> Abrir en Google Maps
              </a>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default EventCard;
