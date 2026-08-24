import React, { useRef, useState, useEffect } from 'react';
import { cmsStore } from '../services/cmsStore';
import EventCard from './EventCard';
import IntrigueMode from './IntrigueMode';

const EventSection: React.FC = () => {
  const config = cmsStore.getConfig();
  const isMultiEventMode = config.multi_event_switch === true;
  const useGlobalLink = config.global_ticket_link_config?.use_single_global_link === true;
  const globalUrl = config.global_ticket_link_config?.global_url || config.passline.url || 'https://passline.com';

  const publishedEvents = (config.events_array || []).filter(e => e.is_published !== false);

  // AUTOMATED PAGE STATES LOGIC
  const nowMs = new Date().getTime();
  const revealTargetMs = config.reveal_target_date ? new Date(config.reveal_target_date).getTime() : 0;
  const isTargetInFuture = revealTargetMs > 0 && nowMs < revealTargetMs;

  const isIntrigueOverride = config.intrigue_mode_override_switch === true;
  const lastEvent = publishedEvents[publishedEvents.length - 1];
  const lastExpirationDate = lastEvent?.expiration_date ? new Date(lastEvent.expiration_date).getTime() : null;
  const isExpired = lastExpirationDate ? nowMs >= lastExpirationDate : false;

  // Intrigue mode is active ONLY if reveal target date is in the future
  const isIntrigueMode = isTargetInFuture && (isIntrigueOverride || isExpired);

  const [isMobile, setIsMobile] = useState(false);
  const carouselRef = useRef<HTMLDivElement>(null);
  const [activeIndex, setActiveIndex] = useState(0);

  useEffect(() => {
    const checkMobile = () => {
      setIsMobile(window.innerWidth <= 768);
    };
    checkMobile();
    window.addEventListener('resize', checkMobile);
    return () => window.removeEventListener('resize', checkMobile);
  }, []);

  const handleScroll = () => {
    if (!carouselRef.current) return;
    const container = carouselRef.current;
    const scrollPosition = container.scrollLeft + container.offsetWidth / 2;
    const children = Array.from(container.children) as HTMLElement[];

    let closestIndex = 0;
    let minDistance = Infinity;

    children.forEach((child, idx) => {
      const childCenter = child.offsetLeft + child.offsetWidth / 2;
      const distance = Math.abs(scrollPosition - childCenter);
      if (distance < minDistance) {
        minDistance = distance;
        closestIndex = idx;
      }
    });

    setActiveIndex(closestIndex);
  };

  const useGlobalLocation = config.global_location_config?.use_single_global_location === true;
  const globalVenue = config.global_location_config?.global_venue || config.event_data.secret_venue || 'Club Sportivo Sarmiento';
  const globalCity = config.global_location_config?.global_city || config.event_data.secret_city || 'Germania';
  const globalMapsUrl = config.global_location_config?.global_maps_url || config.event_data.location_maps_url || '';

  // STATE 2: MODE_INTRIGUE
  if (isIntrigueMode) {
    return (
      <section style={{ width: '100%', padding: '0 1.5rem' }}>
        <IntrigueMode
          revealTargetDate={config.reveal_target_date || '2026-09-01T20:00'}
          onRevealCompleted={() => window.location.reload()}
        />
      </section>
    );
  }

  // MODE 1: Single Event Mode (default / switch == false)
  if (!isMultiEventMode || publishedEvents.length <= 1) {
    const singleEvent = publishedEvents[0] || {
      event_id: 'default_event',
      is_published: true,
      event_title: config.event_data.event_title || 'ALQUIMIA GERMANIA',
      date_string: config.event_data.date_string || 'Sábado 15 de Agosto',
      idea_3_location_reveal: {
        venue: config.event_data.secret_venue || config.event_data.venue || 'Club Sportivo Sarmiento',
        city: config.event_data.secret_city || config.event_data.city || 'Germania'
      },
      line_up: config.lineup || [],
      event_ticket_link: config.event_data.ticket_link || config.passline.url
    };

    return (
      <section style={{ width: '100%', padding: '0 1.5rem' }}>
        <EventCard
          event={singleEvent}
          useGlobalLink={useGlobalLink}
          globalUrl={globalUrl}
          useGlobalLocation={useGlobalLocation}
          globalVenue={globalVenue}
          globalCity={globalCity}
          globalMapsUrl={globalMapsUrl}
        />
      </section>
    );
  }

  // MODE 2: Multi-Event Mode (switch == true)
  return (
    <section style={{ width: '100%', maxWidth: '1200px', margin: '0 auto', padding: '0 1.5rem' }}>
      <div style={{ textAlign: 'center', marginBottom: '2.5rem' }}>
        <span style={{ fontSize: '0.8rem', color: 'var(--brand-red)', fontWeight: 800, letterSpacing: '0.2em', textTransform: 'uppercase' }}>
          PRÓXIMAS FECHAS
        </span>
        <h2 className="text-gradient" style={{ fontSize: 'clamp(2rem, 5vw, 3.5rem)', marginTop: '0.5rem' }}>
          FECHAS ALQUIMIA
        </h2>
      </div>

      {isMobile ? (
        /* Mobile Touch-Swipe Carousel (scroll-snap-type: x mandatory) */
        <div
          ref={carouselRef}
          onScroll={handleScroll}
          style={{
            display: 'flex',
            gap: '1.5rem',
            overflowX: 'auto',
            scrollSnapType: 'x mandatory',
            padding: '1.5rem 5%',
            WebkitOverflowScrolling: 'touch',
            scrollbarWidth: 'none',
            margin: '0 -1.5rem'
          }}
        >
          {publishedEvents.map((event, idx) => {
            const isActive = idx === activeIndex;
            return (
              <div
                key={event.event_id || idx}
                style={{
                  flex: '0 0 90%',
                  scrollSnapAlign: 'center',
                  scrollSnapStop: 'always',
                  transform: isActive ? 'scale(1.02)' : 'scale(0.95)',
                  opacity: isActive ? 1 : 0.8,
                  transition: 'transform 0.3s cubic-bezier(0.25, 1, 0.5, 1), opacity 0.3s ease'
                }}
              >
                <EventCard
                  event={event}
                  index={idx}
                  isActiveInCarousel={isActive}
                  useGlobalLink={useGlobalLink}
                  globalUrl={globalUrl}
                  useGlobalLocation={useGlobalLocation}
                  globalVenue={globalVenue}
                  globalCity={globalCity}
                  globalMapsUrl={globalMapsUrl}
                />
              </div>
            );
          })}
        </div>
      ) : (
        /* Desktop Grid / Stack Layout */
        <div
          style={{
            display: 'flex',
            flexDirection: 'column',
            gap: '3rem'
          }}
        >
          {publishedEvents.map((event, idx) => (
            <EventCard
              key={event.event_id || idx}
              event={event}
              index={idx}
              isActiveInCarousel={true}
              useGlobalLink={useGlobalLink}
              globalUrl={globalUrl}
              useGlobalLocation={useGlobalLocation}
              globalVenue={globalVenue}
              globalCity={globalCity}
              globalMapsUrl={globalMapsUrl}
            />
          ))}
        </div>
      )}
    </section>
  );
};

export default EventSection;
