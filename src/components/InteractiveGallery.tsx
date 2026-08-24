import React, { useRef, useState, useEffect } from 'react';
import { Instagram, ExternalLink } from 'lucide-react';
import { cmsStore } from '../services/cmsStore';

interface GalleryCardProps {
  image_url: string;
  caption: string;
  index: number;
}

const Desktop3DCard: React.FC<GalleryCardProps> = ({ image_url, caption }) => {
  const cardRef = useRef<HTMLDivElement>(null);
  const [transform, setTransform] = useState('perspective(1000px) rotateX(0deg) rotateY(0deg) scale3d(1, 1, 1)');
  const [glare, setGlare] = useState({ x: 50, y: 50, opacity: 0 });

  const handleMouseMove = (e: React.MouseEvent<HTMLDivElement>) => {
    const card = cardRef.current;
    if (!card) return;
    const rect = card.getBoundingClientRect();
    const x = e.clientX - rect.left;
    const y = e.clientY - rect.top;
    const centerX = rect.width / 2;
    const centerY = rect.height / 2;

    const rotateX = ((y - centerY) / centerY) * -12; // tilt angle
    const rotateY = ((x - centerX) / centerX) * 12;

    setTransform(`perspective(1000px) rotateX(${rotateX}deg) rotateY(${rotateY}deg) translateZ(20px) scale3d(1.03, 1.03, 1.03)`);
    setGlare({
      x: (x / rect.width) * 100,
      y: (y / rect.height) * 100,
      opacity: 0.3
    });
  };

  const handleMouseLeave = () => {
    setTransform('perspective(1000px) rotateX(0deg) rotateY(0deg) translateZ(0px) scale3d(1, 1, 1)');
    setGlare({ x: 50, y: 50, opacity: 0 });
  };

  return (
    <div
      ref={cardRef}
      onMouseMove={handleMouseMove}
      onMouseLeave={handleMouseLeave}
      style={{
        transform,
        transition: 'transform 0.15s ease-out, box-shadow 0.15s ease-out',
        transformStyle: 'preserve-3d',
        position: 'relative',
        borderRadius: '20px',
        overflow: 'hidden',
        cursor: 'pointer',
        boxShadow: '0 15px 35px rgba(0,0,0,0.5)',
        background: '#121212',
        border: '1px solid rgba(255, 255, 255, 0.1)',
        height: '380px'
      }}
    >
      <img
        src={image_url}
        alt={caption}
        style={{
          width: '100%',
          height: '100%',
          objectFit: 'cover',
          display: 'block'
        }}
      />

      {/* Glare effect overlay */}
      <div
        style={{
          position: 'absolute',
          inset: 0,
          background: `radial-gradient(circle at ${glare.x}% ${glare.y}%, rgba(255,255,255,0.4) 0%, rgba(230,0,0,0) 60%)`,
          opacity: glare.opacity,
          pointerEvents: 'none',
          transition: 'opacity 0.2s ease'
        }}
      />

      {/* Content overlay with Z-translation */}
      <div
        style={{
          position: 'absolute',
          bottom: 0,
          left: 0,
          right: 0,
          padding: '1.5rem',
          background: 'linear-gradient(to top, rgba(5,5,5,0.95), transparent)',
          transform: 'translateZ(30px)',
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'flex-end'
        }}
      >
        <div>
          <span style={{ fontSize: '0.75rem', color: 'var(--brand-red)', letterSpacing: '0.15em', fontWeight: 700 }}>
            ALQUIMIA MOMENT
          </span>
          <h4 style={{ fontSize: '1.25rem', color: 'white', marginTop: '0.25rem', fontWeight: 700 }}>
            {caption}
          </h4>
        </div>
        <div style={{
          padding: '0.5rem',
          borderRadius: '50%',
          background: 'rgba(230, 0, 0, 0.2)',
          color: 'var(--brand-red)'
        }}>
          <Instagram size={20} />
        </div>
      </div>
    </div>
  );
};

const InteractiveGallery: React.FC = () => {
  const config = cmsStore.getConfig();
  const sectionTitle = config.gallery_title || 'ASÍ SE VIVE ALQUIMIA';
  const instagramHandle = config.instagram_handle || '@fiestaalquimia';
  const instagramUrl = `https://instagram.com/${instagramHandle.replace('@', '')}`;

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

  // Track centered active card on mobile horizontal swipe carousel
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

  return (
    <section
      style={{
        padding: '5rem 1.5rem',
        maxWidth: '1200px',
        margin: '0 auto',
        width: '100%'
      }}
    >
      <div
        style={{
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
          textAlign: 'center',
          marginBottom: '3.5rem'
        }}
      >
        <h2
          className="text-gradient"
          style={{
            fontSize: 'clamp(2.2rem, 5vw, 4rem)',
            letterSpacing: '-0.02em',
            marginBottom: '1rem'
          }}
        >
          {sectionTitle}
        </h2>

        {/* Instagram Embed Fallback Link */}
        <a
          href={instagramUrl}
          target="_blank"
          rel="noopener noreferrer"
          style={{
            display: 'inline-flex',
            alignItems: 'center',
            gap: '0.6rem',
            padding: '0.6rem 1.4rem',
            borderRadius: '30px',
            background: 'rgba(230, 0, 0, 0.12)',
            border: '1px solid var(--brand-red)',
            color: 'var(--brand-white)',
            textDecoration: 'none',
            fontSize: '0.95rem',
            fontWeight: 700,
            letterSpacing: '0.05em',
            transition: 'transform 0.2s ease, box-shadow 0.2s ease'
          }}
          onMouseOver={(e) => {
            e.currentTarget.style.transform = 'translateY(-2px)';
            e.currentTarget.style.boxShadow = '0 0 20px var(--brand-red-glow)';
          }}
          onMouseOut={(e) => {
            e.currentTarget.style.transform = 'translateY(0)';
            e.currentTarget.style.boxShadow = 'none';
          }}
        >
          <Instagram size={18} color="var(--brand-red)" />
          <span>{instagramHandle}</span>
          <ExternalLink size={14} style={{ opacity: 0.7 }} />
        </a>
      </div>

      {isMobile ? (
        /* Mobile: Smooth horizontal touch-swipe carousel with snapping (scroll-snap-type: x mandatory)
           Multi-layered active card scaling up slightly (+5%) when centered in screen */
        <div
          ref={carouselRef}
          onScroll={handleScroll}
          style={{
            display: 'flex',
            gap: '1.25rem',
            overflowX: 'auto',
            scrollSnapType: 'x mandatory',
            padding: '1.5rem 10%',
            WebkitOverflowScrolling: 'touch',
            scrollbarWidth: 'none',
            margin: '0 -1.5rem'
          }}
        >
          {config.gallery.map((item, idx) => {
            const isActive = idx === activeIndex;
            return (
              <div
                key={item.id}
                style={{
                  flex: '0 0 82%',
                  scrollSnapAlign: 'center',
                  scrollSnapStop: 'always',
                  borderRadius: '20px',
                  overflow: 'hidden',
                  position: 'relative',
                  height: '400px',
                  background: '#121212',
                  border: isActive ? '2px solid var(--brand-red)' : '1px solid rgba(255,255,255,0.1)',
                  transform: isActive ? 'scale(1.05)' : 'scale(0.95)',
                  opacity: isActive ? 1 : 0.75,
                  transition: 'transform 0.3s cubic-bezier(0.25, 1, 0.5, 1), opacity 0.3s ease, border 0.3s ease',
                  boxShadow: isActive ? '0 10px 30px rgba(230,0,0,0.3)' : 'none'
                }}
              >
                <img
                  src={item.image_url}
                  alt={item.caption}
                  style={{
                    width: '100%',
                    height: '100%',
                    objectFit: 'cover'
                  }}
                />
                <div
                  style={{
                    position: 'absolute',
                    bottom: 0,
                    left: 0,
                    right: 0,
                    padding: '1.25rem',
                    background: 'linear-gradient(to top, rgba(5,5,5,0.9), transparent)'
                  }}
                >
                  <span style={{ fontSize: '0.7rem', color: 'var(--brand-red)', fontWeight: 700, letterSpacing: '0.15em' }}>
                    {instagramHandle}
                  </span>
                  <h4 style={{ fontSize: '1.1rem', color: 'white', fontWeight: 700, marginTop: '0.2rem' }}>
                    {item.caption}
                  </h4>
                </div>
              </div>
            );
          })}
        </div>
      ) : (
        /* Desktop: 3D Canvas / Z-axis floating cards with Parallax on hover (tilt effect) */
        <div
          style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(auto-fit, minmax(260px, 1fr))',
            gap: '2rem',
            perspective: '1000px'
          }}
        >
          {config.gallery.map((item, idx) => (
            <Desktop3DCard key={item.id} image_url={item.image_url} caption={item.caption} index={idx} />
          ))}
        </div>
      )}
    </section>
  );
};

export default InteractiveGallery;
