import React, { useState } from 'react';
import { cmsStore } from '../services/cmsStore';
import { Shield, Plus, Trash2, Save, ArrowLeft, CheckCircle2, ToggleLeft, ToggleRight, Music, MapPin, Video, Image as ImageIcon } from 'lucide-react';
import { LandingPageConfig, EventItem } from '../types/cms';
import HybridMediaInput from './HybridMediaInput';

interface AdminDashboardProps {
  onClose: () => void;
}

const ADMIN_PASSCODE = 'alquimia2026';

const AdminDashboard: React.FC<AdminDashboardProps> = ({ onClose }) => {
  const [authenticated, setAuthenticated] = useState(
    sessionStorage.getItem('alquimia_admin_auth') === 'true'
  );
  const [passcode, setPasscode] = useState('');
  const [errorMsg, setErrorMsg] = useState('');
  const [successMsg, setSuccessMsg] = useState('');

  const [formConfig, setFormConfig] = useState<LandingPageConfig>(() => cmsStore.getConfig());

  const handleLogin = (e: React.FormEvent) => {
    e.preventDefault();
    if (passcode === ADMIN_PASSCODE) {
      setAuthenticated(true);
      sessionStorage.setItem('alquimia_admin_auth', 'true');
      setErrorMsg('');
    } else {
      setErrorMsg('Código de acceso incorrecto');
    }
  };

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    cmsStore.publishNewEvent(formConfig);
    setSuccessMsg('¡NUEVAS JODAS PUBLICADAS CON ÉXITO! La landing ha actualizado sus configuraciones.');
    setTimeout(() => setSuccessMsg(''), 4000);
  };

  // Multi-Event Management Handlers
  const addEventItem = () => {
    const newEvent: EventItem = {
      event_id: `event_${Date.now()}`,
      is_published: true,
      event_title: `ALQUIMIA CARNAVAL - NOCHE #${(formConfig.events_array || []).length + 1}`,
      date_string: 'Sábado 13 de Febrero',
      idea_3_location_reveal: {
        venue: 'Club Social y Deportivo',
        city: 'Germania',
        animation_trigger: 'On Card Active / Viewport Entry',
        effect: 'Airport terminal code-flipping text deciphering'
      },
      line_up: [
        { id: '1', artist: 'Nico Sueldo DJ', type: 'Main Set' }
      ],
      event_ticket_link: 'https://passline.com',
      media_management: {
        card_teaser_video_url: '',
        card_fallback_image_url: ''
      }
    };

    setFormConfig({
      ...formConfig,
      events_array: [...(formConfig.events_array || []), newEvent]
    });
  };

  const removeEventItem = (index: number) => {
    const updated = [...(formConfig.events_array || [])];
    updated.splice(index, 1);
    setFormConfig({ ...formConfig, events_array: updated });
  };

  const updateEventItem = (index: number, updatedFields: Partial<EventItem>) => {
    const updated = [...(formConfig.events_array || [])];
    updated[index] = { ...updated[index], ...updatedFields };
    setFormConfig({ ...formConfig, events_array: updated });
  };

  const updateEventLocation = (index: number, venue: string, city: string, maps_url?: string) => {
    const updated = [...(formConfig.events_array || [])];
    const currentReveal = updated[index].idea_3_location_reveal || {};
    updated[index] = {
      ...updated[index],
      idea_3_location_reveal: {
        ...currentReveal,
        venue,
        city,
        maps_url: maps_url !== undefined ? maps_url : currentReveal.maps_url
      }
    };
    setFormConfig({ ...formConfig, events_array: updated });
  };

  const updateEventMedia = (index: number, field: 'card_teaser_video_url' | 'card_fallback_image_url', value: string) => {
    const updated = [...(formConfig.events_array || [])];
    const currentMedia = updated[index].media_management || {};
    updated[index] = {
      ...updated[index],
      media_management: {
        ...currentMedia,
        [field]: value
      }
    };
    setFormConfig({ ...formConfig, events_array: updated });
  };

  const addArtistToEvent = (eventIndex: number) => {
    const updatedEvents = [...(formConfig.events_array || [])];
    const event = updatedEvents[eventIndex];
    const updatedLineup = [...(event.line_up || []), { id: String(Date.now()), artist: '', type: 'DJ Set' }];
    updatedEvents[eventIndex] = { ...event, line_up: updatedLineup };
    setFormConfig({ ...formConfig, events_array: updatedEvents });
  };

  const removeArtistFromEvent = (eventIndex: number, artistIndex: number) => {
    const updatedEvents = [...(formConfig.events_array || [])];
    const event = updatedEvents[eventIndex];
    const updatedLineup = [...(event.line_up || [])];
    updatedLineup.splice(artistIndex, 1);
    updatedEvents[eventIndex] = { ...event, line_up: updatedLineup };
    setFormConfig({ ...formConfig, events_array: updatedEvents });
  };

  const updateArtistInEvent = (eventIndex: number, artistIndex: number, field: 'artist' | 'type', value: string) => {
    const updatedEvents = [...(formConfig.events_array || [])];
    const event = updatedEvents[eventIndex];
    const updatedLineup = [...(event.line_up || [])];
    updatedLineup[artistIndex] = { ...updatedLineup[artistIndex], [field]: value };
    updatedEvents[eventIndex] = { ...event, line_up: updatedLineup };
    setFormConfig({ ...formConfig, events_array: updatedEvents });
  };

  const addGalleryItem = () => {
    const newItem = {
      id: String(Date.now()),
      image_url: 'https://images.unsplash.com/photo-1516450360452-9312f5e86fc7?auto=format&fit=crop&w=1000&q=80',
      caption: 'Nuevo Momento Alquimia'
    };
    setFormConfig({
      ...formConfig,
      gallery: [...(formConfig.gallery || []), newItem]
    });
  };

  const removeGalleryItem = (index: number) => {
    const updated = [...(formConfig.gallery || [])];
    updated.splice(index, 1);
    setFormConfig({ ...formConfig, gallery: updated });
  };

  const updateGalleryItem = (index: number, field: 'image_url' | 'caption', value: string) => {
    const updated = [...(formConfig.gallery || [])];
    updated[index] = { ...updated[index], [field]: value };
    setFormConfig({ ...formConfig, gallery: updated });
  };

  if (!authenticated) {
    return (
      <div style={{
        minHeight: '100vh',
        background: '#050505',
        color: 'white',
        display: 'flex',
        justifyContent: 'center',
        alignItems: 'center',
        padding: '2rem',
        fontFamily: "'Space Grotesk', sans-serif"
      }}>
        <form onSubmit={handleLogin} className="glass" style={{
          padding: '3rem 2.5rem',
          borderRadius: '24px',
          width: '100%',
          maxWidth: '420px',
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
          gap: '1.5rem',
          border: '1px solid rgba(230,0,0,0.3)'
        }}>
          <div style={{
            width: '60px',
            height: '60px',
            borderRadius: '50%',
            background: 'rgba(230, 0, 0, 0.15)',
            color: 'var(--brand-red)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center'
          }}>
            <Shield size={32} />
          </div>

          <h2 style={{ fontSize: '1.5rem', textAlign: 'center' }}>PANEL ADMIN ALQUIMIA</h2>
          <p style={{ color: 'var(--text-muted)', fontSize: '0.85rem', textAlign: 'center' }}>
            Acceso exclusivo para la gestión de eventos e itinerancia.
          </p>

          <div style={{ width: '100%' }}>
            <label style={{ fontSize: '0.8rem', color: 'var(--text-muted)', display: 'block', marginBottom: '0.4rem' }}>
              CÓDIGO DE ACCESO
            </label>
            <input
              type="password"
              value={passcode}
              onChange={(e) => setPasscode(e.target.value)}
              placeholder="••••••••"
              style={{
                width: '100%',
                padding: '0.85rem 1rem',
                borderRadius: '12px',
                background: '#121212',
                border: '1px solid rgba(255, 255, 255, 0.15)',
                color: 'white',
                fontSize: '1rem',
                outline: 'none'
              }}
            />
          </div>

          {errorMsg && (
            <div style={{ color: 'var(--brand-red)', fontSize: '0.85rem' }}>
              {errorMsg}
            </div>
          )}

          <button type="submit" style={{
            width: '100%',
            padding: '1rem',
            borderRadius: '12px',
            background: 'var(--brand-red)',
            color: 'white',
            fontWeight: 800,
            border: 'none',
            cursor: 'pointer',
            fontSize: '0.95rem',
            letterSpacing: '0.1em'
          }}>
            INGRESAR AL PANEL
          </button>

          <button type="button" onClick={onClose} style={{
            background: 'transparent',
            border: 'none',
            color: 'var(--text-muted)',
            cursor: 'pointer',
            fontSize: '0.85rem',
            display: 'flex',
            alignItems: 'center',
            gap: '0.4rem'
          }}>
            <ArrowLeft size={14} /> Volver a la Landing
          </button>
        </form>
      </div>
    );
  }

  const useSingleGlobalLink = formConfig.global_ticket_link_config?.use_single_global_link === true;
  const useSingleGlobalLocation = formConfig.global_location_config?.use_single_global_location === true;

  return (
    <div style={{
      minHeight: '100vh',
      background: '#050505',
      color: 'white',
      padding: '2rem 1.5rem 5rem 1.5rem',
      fontFamily: "'Space Grotesk', sans-serif"
    }}>
      <div style={{ maxWidth: '950px', margin: '0 auto' }}>
        {/* Header bar */}
        <div style={{
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
          marginBottom: '2.5rem',
          paddingBottom: '1.5rem',
          borderBottom: '1px solid rgba(255, 255, 255, 0.1)'
        }}>
          <div>
            <div style={{ color: 'var(--brand-red)', fontWeight: 800, fontSize: '0.85rem', letterSpacing: '0.15em' }}>
              ALQUIMIA CMS ADMIN
            </div>
            <h1 style={{ fontSize: '2rem', textTransform: 'uppercase', marginTop: '0.25rem' }}>
              PANEL DE CONTROL
            </h1>
          </div>

          <button
            onClick={onClose}
            style={{
              display: 'flex',
              alignItems: 'center',
              gap: '0.5rem',
              padding: '0.6rem 1.2rem',
              borderRadius: '20px',
              background: 'rgba(255,255,255,0.08)',
              border: '1px solid rgba(255,255,255,0.15)',
              color: 'white',
              cursor: 'pointer',
              fontWeight: 600,
              fontSize: '0.85rem'
            }}
          >
            <ArrowLeft size={16} /> Ver Landing
          </button>
        </div>

        {successMsg && (
          <div className="glass" style={{
            padding: '1.25rem',
            borderRadius: '16px',
            background: 'rgba(0, 200, 80, 0.15)',
            border: '1px solid rgba(0, 200, 80, 0.4)',
            color: '#4ef081',
            display: 'flex',
            alignItems: 'center',
            gap: '0.75rem',
            marginBottom: '2rem',
            fontWeight: 700
          }}>
            <CheckCircle2 size={24} /> {successMsg}
          </div>
        )}

        <form onSubmit={handleSave} style={{ display: 'flex', flexDirection: 'column', gap: '2rem' }}>
          {/* GLOBAL CONTROLS SECTION */}
          <div className="glass" style={{ padding: '2rem', borderRadius: '20px', border: '1px solid rgba(230,0,0,0.4)' }}>
            <h3 style={{ fontSize: '1.2rem', color: 'var(--brand-red)', marginBottom: '1.5rem' }}>
              1. CONTROLES GLOBALES & SWITCHES
            </h3>

            {/* Switch: Intrigue Mode Override */}
            <div style={{
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between',
              padding: '1.25rem',
              borderRadius: '16px',
              background: '#121212',
              border: '1px solid rgba(255,255,255,0.1)',
              marginBottom: '1.5rem'
            }}>
              <div>
                <div style={{ fontWeight: 700, fontSize: '1rem', color: 'white' }}>
                  Forzar "Modo Intriga" Manualmente (Misterio Instagram)
                </div>
                <div style={{ fontSize: '0.8rem', color: 'var(--text-muted)', marginTop: '0.2rem' }}>
                  {formConfig.intrigue_mode_override_switch
                    ? 'ON: La landing ocultará las jodas activas y mostrará la barra neon y la cuenta regresiva.'
                    : 'OFF (DEFAULT): La landing mostrará las tarjetas de eventos activas normalmente.'}
                </div>
              </div>

              <button
                type="button"
                onClick={() => setFormConfig({ ...formConfig, intrigue_mode_override_switch: !formConfig.intrigue_mode_override_switch })}
                style={{
                  background: 'transparent',
                  border: 'none',
                  color: formConfig.intrigue_mode_override_switch ? 'var(--brand-red)' : 'var(--text-muted)',
                  cursor: 'pointer'
                }}
              >
                {formConfig.intrigue_mode_override_switch ? <ToggleRight size={44} /> : <ToggleLeft size={44} />}
              </button>
            </div>

            {/* Reveal Target Date Control */}
            <div style={{
              padding: '1.25rem',
              borderRadius: '16px',
              background: '#121212',
              border: '1px solid rgba(255,255,255,0.1)',
              marginBottom: '1.5rem'
            }}>
              <label style={{ display: 'block', fontSize: '0.85rem', fontWeight: 700, color: 'white', marginBottom: '0.4rem' }}>
                Fecha y Hora Exacta del Anuncio / Reveal (Cuenta Regresiva & Barra Neon al 100%)
              </label>
              <input
                type="datetime-local"
                value={formConfig.reveal_target_date || ''}
                onChange={(e) => setFormConfig({ ...formConfig, reveal_target_date: e.target.value })}
                style={{
                  width: '100%',
                  padding: '0.8rem',
                  borderRadius: '10px',
                  background: '#1a1a1a',
                  border: '1px solid #333',
                  color: 'white',
                  fontSize: '0.95rem'
                }}
              />
            </div>

            {/* Switch: Multi-Event Mode */}
            <div style={{
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between',
              padding: '1.25rem',
              borderRadius: '16px',
              background: '#121212',
              border: '1px solid rgba(255,255,255,0.1)',
              marginBottom: '1.5rem'
            }}>
              <div>
                <div style={{ fontWeight: 700, fontSize: '1rem', color: 'white' }}>
                  Activar Modo Múltiples Jodas (Formato Carrusel)
                </div>
                <div style={{ fontSize: '0.8rem', color: 'var(--text-muted)', marginTop: '0.2rem' }}>
                  {formConfig.multi_event_switch
                    ? 'ON: La landing mostrará un carrusel móvil / grid con múltiples fechas.'
                    : 'OFF (DEFAULT): La landing mostrará únicamente el primer evento en la tarjeta principal.'}
                </div>
              </div>

              <button
                type="button"
                onClick={() => setFormConfig({ ...formConfig, multi_event_switch: !formConfig.multi_event_switch })}
                style={{
                  background: 'transparent',
                  border: 'none',
                  color: formConfig.multi_event_switch ? 'var(--brand-red)' : 'var(--text-muted)',
                  cursor: 'pointer'
                }}
              >
                {formConfig.multi_event_switch ? <ToggleRight size={44} /> : <ToggleLeft size={44} />}
              </button>
            </div>

            {/* Global Ticket Link Config */}
            <div style={{
              padding: '1.25rem',
              borderRadius: '16px',
              background: '#121212',
              border: '1px solid rgba(255,255,255,0.1)',
              marginBottom: '1.5rem'
            }}>
              <label style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', cursor: 'pointer', marginBottom: '1rem' }}>
                <input
                  type="checkbox"
                  checked={useSingleGlobalLink}
                  onChange={(e) => setFormConfig({
                    ...formConfig,
                    global_ticket_link_config: {
                      ...formConfig.global_ticket_link_config,
                      use_single_global_link: e.target.checked
                    }
                  })}
                  style={{ width: '18px', height: '18px', accentColor: 'var(--brand-red)' }}
                />
                <span style={{ fontWeight: 700, fontSize: '0.95rem' }}>
                  Usar un único link de entradas para todas las fechas
                </span>
              </label>

              <div>
                <label style={{ display: 'block', fontSize: '0.8rem', color: 'var(--text-muted)', marginBottom: '0.4rem' }}>
                  URL Global de Entradas
                </label>
                <input
                  type="url"
                  value={formConfig.global_ticket_link_config?.global_url || ''}
                  onChange={(e) => setFormConfig({
                    ...formConfig,
                    global_ticket_link_config: {
                      ...formConfig.global_ticket_link_config,
                      global_url: e.target.value
                    }
                  })}
                  placeholder="https://passline.com"
                  style={{
                    width: '100%',
                    padding: '0.8rem',
                    borderRadius: '10px',
                    background: '#1a1a1a',
                    border: '1px solid #333',
                    color: 'white',
                    opacity: useSingleGlobalLink ? 1 : 0.6
                  }}
                />
              </div>
            </div>

            {/* Global Location Config */}
            <div style={{
              padding: '1.25rem',
              borderRadius: '16px',
              background: '#121212',
              border: '1px solid rgba(255,255,255,0.1)'
            }}>
              <label style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', cursor: 'pointer', marginBottom: '1rem' }}>
                <input
                  type="checkbox"
                  checked={useSingleGlobalLocation}
                  onChange={(e) => setFormConfig({
                    ...formConfig,
                    global_location_config: {
                      ...formConfig.global_location_config,
                      use_single_global_location: e.target.checked
                    }
                  })}
                  style={{ width: '18px', height: '18px', accentColor: 'var(--brand-red)' }}
                />
                <span style={{ fontWeight: 700, fontSize: '0.95rem' }}>
                  Mismo lugar/complejo para todas las jodas de esta edición
                </span>
              </label>

              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(250px, 1fr))', gap: '1rem' }}>
                <div>
                  <label style={{ display: 'block', fontSize: '0.8rem', color: 'var(--text-muted)', marginBottom: '0.4rem' }}>
                    Venue Global (Lugar/Complejo)
                  </label>
                  <input
                    type="text"
                    disabled={!useSingleGlobalLocation}
                    value={formConfig.global_location_config?.global_venue || ''}
                    onChange={(e) => setFormConfig({
                      ...formConfig,
                      global_location_config: {
                        ...formConfig.global_location_config,
                        global_venue: e.target.value
                      }
                    })}
                    placeholder="Ej: Predio del Ferrocarril"
                    style={{
                      width: '100%',
                      padding: '0.8rem',
                      borderRadius: '10px',
                      background: '#1a1a1a',
                      border: '1px solid #333',
                      color: 'white',
                      opacity: useSingleGlobalLocation ? 1 : 0.5
                    }}
                  />
                </div>

                <div>
                  <label style={{ display: 'block', fontSize: '0.8rem', color: 'var(--text-muted)', marginBottom: '0.4rem' }}>
                    Ciudad Global
                  </label>
                  <input
                    type="text"
                    disabled={!useSingleGlobalLocation}
                    value={formConfig.global_location_config?.global_city || ''}
                    onChange={(e) => setFormConfig({
                      ...formConfig,
                      global_location_config: {
                        ...formConfig.global_location_config,
                        global_city: e.target.value
                      }
                    })}
                    placeholder="Ej: General Pinto"
                    style={{
                      width: '100%',
                      padding: '0.8rem',
                      borderRadius: '10px',
                      background: '#1a1a1a',
                      border: '1px solid #333',
                      color: 'white',
                      opacity: useSingleGlobalLocation ? 1 : 0.5
                    }}
                  />
                </div>

                <div style={{ gridColumn: '1 / -1' }}>
                  <label style={{ display: 'block', fontSize: '0.8rem', color: 'var(--text-muted)', marginBottom: '0.4rem' }}>
                    URL de Google Maps (Global)
                  </label>
                  <input
                    type="url"
                    disabled={!useSingleGlobalLocation}
                    value={formConfig.global_location_config?.global_maps_url || ''}
                    onChange={(e) => setFormConfig({
                      ...formConfig,
                      global_location_config: {
                        ...formConfig.global_location_config,
                        global_maps_url: e.target.value
                      }
                    })}
                    placeholder="https://maps.google.com/?q=..."
                    style={{
                      width: '100%',
                      padding: '0.8rem',
                      borderRadius: '10px',
                      background: '#1a1a1a',
                      border: '1px solid #333',
                      color: 'white',
                      opacity: useSingleGlobalLocation ? 1 : 0.5
                    }}
                  />
                </div>
              </div>
            </div>
          </div>

          {/* DYNAMIC EVENTS SCHEMA SECTION */}
          <div className="glass" style={{ padding: '2rem', borderRadius: '20px' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1.5rem' }}>
              <div>
                <h3 style={{ fontSize: '1.2rem', color: 'var(--brand-red)' }}>
                  2. FECHAS Y EVENTOS ({ (formConfig.events_array || []).length })
                </h3>
                <span style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>
                  {!formConfig.multi_event_switch && 'Modo evento único activo: Solo se mostrará la primera tarjeta en la landing.'}
                </span>
              </div>

              <button
                type="button"
                onClick={addEventItem}
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  gap: '0.4rem',
                  padding: '0.6rem 1.2rem',
                  borderRadius: '12px',
                  background: 'var(--brand-red)',
                  color: 'white',
                  border: 'none',
                  fontWeight: 700,
                  cursor: 'pointer',
                  fontSize: '0.85rem'
                }}
              >
                <Plus size={16} /> Añadir Fecha
              </button>
            </div>

            <div style={{ display: 'flex', flexDirection: 'column', gap: '2rem' }}>
              {(formConfig.events_array || []).map((event, idx) => (
                <div
                  key={event.event_id || idx}
                  style={{
                    padding: '1.5rem',
                    borderRadius: '16px',
                    background: '#121212',
                    border: '1px solid rgba(255,255,255,0.1)',
                    position: 'relative'
                  }}
                >
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1.25rem' }}>
                    <div style={{ fontWeight: 800, color: 'var(--brand-red)', fontSize: '0.9rem', letterSpacing: '0.1em' }}>
                      EVENTO #{idx + 1} {idx === 0 && '(FEATURED)'}
                    </div>

                    <button
                      type="button"
                      onClick={() => removeEventItem(idx)}
                      disabled={(formConfig.events_array || []).length <= 1}
                      style={{
                        padding: '0.4rem 0.8rem',
                        borderRadius: '8px',
                        background: 'rgba(230,0,0,0.2)',
                        border: '1px solid var(--brand-red)',
                        color: 'var(--brand-red)',
                        cursor: (formConfig.events_array || []).length <= 1 ? 'not-allowed' : 'pointer',
                        fontSize: '0.8rem',
                        display: 'flex',
                        alignItems: 'center',
                        gap: '0.4rem'
                      }}
                    >
                      <Trash2 size={14} /> Eliminar
                    </button>
                  </div>

                  <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(260px, 1fr))', gap: '1rem', marginBottom: '1.25rem' }}>
                    <div>
                      <label style={{ display: 'block', fontSize: '0.8rem', color: 'var(--text-muted)', marginBottom: '0.3rem' }}>
                        Título del Evento
                      </label>
                      <input
                        type="text"
                        value={event.event_title}
                        onChange={(e) => updateEventItem(idx, { event_title: e.target.value })}
                        placeholder="ALQUIMIA CARNAVAL - NOCHE 1"
                        style={{ width: '100%', padding: '0.75rem', borderRadius: '10px', background: '#1a1a1a', border: '1px solid #333', color: 'white' }}
                      />
                    </div>

                    <div>
                      <label style={{ display: 'block', fontSize: '0.8rem', color: 'var(--text-muted)', marginBottom: '0.3rem' }}>
                        Fecha String
                      </label>
                      <input
                        type="text"
                        value={event.date_string}
                        onChange={(e) => updateEventItem(idx, { date_string: e.target.value })}
                        placeholder="Sábado 13 de Febrero"
                        style={{ width: '100%', padding: '0.75rem', borderRadius: '10px', background: '#1a1a1a', border: '1px solid #333', color: 'white' }}
                      />
                    </div>

                    <div>
                      <label style={{ display: 'block', fontSize: '0.8rem', color: 'var(--text-muted)', marginBottom: '0.3rem' }}>
                        Fecha de Expiración (Fin del Evento)
                      </label>
                      <input
                        type="datetime-local"
                        value={event.expiration_date ? event.expiration_date.substring(0, 16) : ''}
                        onChange={(e) => updateEventItem(idx, { expiration_date: e.target.value })}
                        style={{ width: '100%', padding: '0.75rem', borderRadius: '10px', background: '#1a1a1a', border: '1px solid #333', color: 'white' }}
                      />
                    </div>

                    <div>
                      <label style={{ display: 'block', fontSize: '0.8rem', color: 'var(--text-muted)', marginBottom: '0.3rem' }}>
                        Venue Secreto {useSingleGlobalLocation && '(Bloqueado: Usando Ubicación Global)'}
                      </label>
                      <input
                        type="text"
                        disabled={useSingleGlobalLocation}
                        value={useSingleGlobalLocation ? (formConfig.global_location_config?.global_venue || '') : (event.idea_3_location_reveal?.venue || '')}
                        onChange={(e) => updateEventLocation(idx, e.target.value, event.idea_3_location_reveal?.city || '')}
                        placeholder="Ej: Club Social y Deportivo"
                        style={{
                          width: '100%',
                          padding: '0.75rem',
                          borderRadius: '10px',
                          background: '#1a1a1a',
                          border: '1px solid #333',
                          color: 'white',
                          opacity: useSingleGlobalLocation ? 0.5 : 1
                        }}
                      />
                    </div>

                    <div>
                      <label style={{ display: 'block', fontSize: '0.8rem', color: 'var(--text-muted)', marginBottom: '0.3rem' }}>
                        Ciudad Secreta {useSingleGlobalLocation && '(Bloqueada: Usando Ubicación Global)'}
                      </label>
                      <input
                        type="text"
                        disabled={useSingleGlobalLocation}
                        value={useSingleGlobalLocation ? (formConfig.global_location_config?.global_city || '') : (event.idea_3_location_reveal?.city || '')}
                        onChange={(e) => updateEventLocation(idx, event.idea_3_location_reveal?.venue || '', e.target.value)}
                        placeholder="Ej: Germania"
                        style={{
                          width: '100%',
                          padding: '0.75rem',
                          borderRadius: '10px',
                          background: '#1a1a1a',
                          border: '1px solid #333',
                          color: 'white',
                          opacity: useSingleGlobalLocation ? 0.5 : 1
                        }}
                      />
                    </div>

                    <div style={{ gridColumn: '1 / -1' }}>
                      <label style={{ display: 'block', fontSize: '0.8rem', color: 'var(--text-muted)', marginBottom: '0.3rem' }}>
                        URL de Google Maps {useSingleGlobalLocation && '(Bloqueada: Usando Ubicación Global)'}
                      </label>
                      <input
                        type="url"
                        disabled={useSingleGlobalLocation}
                        value={useSingleGlobalLocation ? (formConfig.global_location_config?.global_maps_url || '') : (event.idea_3_location_reveal?.maps_url || '')}
                        onChange={(e) => updateEventLocation(idx, event.idea_3_location_reveal?.venue || '', event.idea_3_location_reveal?.city || '', e.target.value)}
                        placeholder="https://maps.google.com/?q=..."
                        style={{
                          width: '100%',
                          padding: '0.75rem',
                          borderRadius: '10px',
                          background: '#1a1a1a',
                          border: '1px solid #333',
                          color: 'white',
                          opacity: useSingleGlobalLocation ? 0.5 : 1
                        }}
                      />
                    </div>

                    <div style={{ gridColumn: '1 / -1' }}>
                      <label style={{ display: 'block', fontSize: '0.8rem', color: 'var(--text-muted)', marginBottom: '0.3rem' }}>
                        Link de Entradas Independiente {useSingleGlobalLink && '(Deshabilitado: Usando Link Global)'}
                      </label>
                      <input
                        type="url"
                        disabled={useSingleGlobalLink}
                        value={useSingleGlobalLink ? (formConfig.global_ticket_link_config?.global_url || '') : (event.event_ticket_link || '')}
                        onChange={(e) => updateEventItem(idx, { event_ticket_link: e.target.value })}
                        placeholder="https://passline.com"
                        style={{
                          width: '100%',
                          padding: '0.75rem',
                          borderRadius: '10px',
                          background: '#1a1a1a',
                          border: '1px solid #333',
                          color: 'white',
                          opacity: useSingleGlobalLink ? 0.5 : 1
                        }}
                      />
                    </div>
                  </div>

                  {/* MEDIA MANAGEMENT SECTION FOR THIS EVENT */}
                  <div style={{ background: '#181818', padding: '1.25rem', borderRadius: '14px', marginBottom: '1.25rem' }}>
                    <div style={{ fontSize: '0.85rem', fontWeight: 700, color: 'var(--brand-red)', marginBottom: '1rem', display: 'flex', alignItems: 'center', gap: '0.4rem' }}>
                      <Video size={16} /> GESTIÓN DE RECURSOS VISUALES (MEDIA HÍBRIDA)
                    </div>
                    <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(300px, 1fr))', gap: '1rem' }}>
                      <HybridMediaInput
                        label="Video de Fondo de la Tarjeta (Archivo MP4 o Link de URL externa)"
                        value={event.media_management?.card_teaser_video_url || ''}
                        onChange={(val) => updateEventMedia(idx, 'card_teaser_video_url', val)}
                        mediaType="video"
                        placeholder="https://cdn.alquimia.com/video_noche1.mp4"
                      />

                      <HybridMediaInput
                        label="Flyer o Imagen de Respaldo (Archivo JPG/PNG o Link de URL externa)"
                        value={event.media_management?.card_fallback_image_url || ''}
                        onChange={(val) => updateEventMedia(idx, 'card_fallback_image_url', val)}
                        mediaType="image"
                        placeholder="https://images.unsplash.com/photo..."
                      />
                    </div>
                  </div>

                  {/* Line up for this specific event */}
                  <div style={{ background: '#181818', padding: '1rem', borderRadius: '12px' }}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '0.75rem' }}>
                      <span style={{ fontSize: '0.8rem', fontWeight: 700, color: 'var(--brand-red)', display: 'flex', alignItems: 'center', gap: '0.4rem' }}>
                        <Music size={14} /> LINE UP DE ESTA FECHA
                      </span>
                      <button
                        type="button"
                        onClick={() => addArtistToEvent(idx)}
                        style={{
                          padding: '0.3rem 0.7rem',
                          borderRadius: '8px',
                          background: 'rgba(230,0,0,0.2)',
                          border: '1px solid var(--brand-red)',
                          color: 'var(--brand-red)',
                          fontSize: '0.75rem',
                          cursor: 'pointer',
                          fontWeight: 700
                        }}
                      >
                        + DJ
                      </button>
                    </div>

                    <div style={{ display: 'flex', flexDirection: 'column', gap: '0.5rem' }}>
                      {(event.line_up || []).map((artist, aIdx) => (
                        <div key={aIdx} style={{ display: 'flex', gap: '0.5rem', alignItems: 'center' }}>
                          <input
                            type="text"
                            value={artist.artist}
                            onChange={(e) => updateArtistInEvent(idx, aIdx, 'artist', e.target.value)}
                            placeholder="Nombre del DJ"
                            style={{ flex: 2, padding: '0.5rem', borderRadius: '8px', background: '#121212', border: '1px solid #333', color: 'white', fontSize: '0.85rem' }}
                          />
                          <input
                            type="text"
                            value={artist.type}
                            onChange={(e) => updateArtistInEvent(idx, aIdx, 'type', e.target.value)}
                            placeholder="Main Set / B2B"
                            style={{ flex: 1, padding: '0.5rem', borderRadius: '8px', background: '#121212', border: '1px solid #333', color: 'white', fontSize: '0.85rem' }}
                          />
                          <button
                            type="button"
                            onClick={() => removeArtistFromEvent(idx, aIdx)}
                            style={{ padding: '0.5rem', background: 'transparent', border: 'none', color: 'var(--brand-red)', cursor: 'pointer' }}
                          >
                            <Trash2 size={16} />
                          </button>
                        </div>
                      ))}
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* GALLERY SECTION */}
          <div className="glass" style={{ padding: '2rem', borderRadius: '20px' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1.5rem' }}>
              <div>
                <h3 style={{ fontSize: '1.2rem', color: 'var(--brand-red)' }}>
                  3. GALERÍA DE FOTOS (ASÍ SE VIVE ALQUIMIA) ({ (formConfig.gallery || []).length })
                </h3>
                <span style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>
                  Administra las imágenes y epígrafes del carrusel visual de la landing.
                </span>
              </div>

              <button
                type="button"
                onClick={addGalleryItem}
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  gap: '0.4rem',
                  padding: '0.6rem 1.2rem',
                  borderRadius: '12px',
                  background: 'var(--brand-red)',
                  color: 'white',
                  border: 'none',
                  fontWeight: 700,
                  cursor: 'pointer',
                  fontSize: '0.85rem'
                }}
              >
                <Plus size={16} /> Añadir Foto
              </button>
            </div>

            <div style={{ marginBottom: '1.5rem' }}>
              <label style={{ display: 'block', fontSize: '0.8rem', color: 'var(--text-muted)', marginBottom: '0.3rem' }}>
                Título de la Sección de Galería
              </label>
              <input
                type="text"
                value={formConfig.gallery_title || ''}
                onChange={(e) => setFormConfig({ ...formConfig, gallery_title: e.target.value })}
                placeholder="ASÍ SE VIVE ALQUIMIA"
                style={{ width: '100%', padding: '0.75rem', borderRadius: '10px', background: '#1a1a1a', border: '1px solid #333', color: 'white' }}
              />
            </div>

            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(280px, 1fr))', gap: '1.25rem' }}>
              {(formConfig.gallery || []).map((item, gIdx) => (
                <div
                  key={item.id || gIdx}
                  style={{
                    padding: '1.25rem',
                    borderRadius: '14px',
                    background: '#121212',
                    border: '1px solid rgba(255,255,255,0.1)',
                    display: 'flex',
                    flexDirection: 'column',
                    gap: '0.85rem'
                  }}
                >
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                    <span style={{ fontSize: '0.8rem', fontWeight: 700, color: 'var(--brand-red)' }}>
                      FOTO #{gIdx + 1}
                    </span>
                    <button
                      type="button"
                      onClick={() => removeGalleryItem(gIdx)}
                      style={{
                        padding: '0.3rem 0.6rem',
                        borderRadius: '6px',
                        background: 'rgba(230,0,0,0.2)',
                        border: '1px solid var(--brand-red)',
                        color: 'var(--brand-red)',
                        cursor: 'pointer',
                        fontSize: '0.75rem',
                        display: 'flex',
                        alignItems: 'center',
                        gap: '0.3rem'
                      }}
                    >
                      <Trash2 size={12} /> Eliminar
                    </button>
                  </div>

                  {item.image_url && (
                    <div style={{ height: '140px', borderRadius: '10px', overflow: 'hidden', background: '#000' }}>
                      <img
                        src={item.image_url}
                        alt={item.caption}
                        style={{ width: '100%', height: '100%', objectFit: 'cover' }}
                      />
                    </div>
                  )}

                  <HybridMediaInput
                    label="Imagen de la Galería (Archivo o Link Externo)"
                    value={item.image_url}
                    onChange={(val) => updateGalleryItem(gIdx, 'image_url', val)}
                    mediaType="image"
                    placeholder="https://images.unsplash.com/..."
                  />

                  <div>
                    <label style={{ display: 'block', fontSize: '0.75rem', color: 'var(--text-muted)', marginBottom: '0.2rem' }}>
                      Epígrafe / Leyenda (Caption)
                    </label>
                    <input
                      type="text"
                      value={item.caption}
                      onChange={(e) => updateGalleryItem(gIdx, 'caption', e.target.value)}
                      placeholder="Ej: Noche Épica - Germania"
                      style={{ width: '100%', padding: '0.6rem', borderRadius: '8px', background: '#1a1a1a', border: '1px solid #333', color: 'white', fontSize: '0.85rem' }}
                    />
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* SUBMIT BUTTON */}
          <button
            type="submit"
            style={{
              padding: '1.25rem 2rem',
              borderRadius: '30px',
              background: 'var(--brand-red)',
              color: 'white',
              fontSize: '1.1rem',
              fontWeight: 900,
              border: 'none',
              cursor: 'pointer',
              letterSpacing: '0.15em',
              textTransform: 'uppercase',
              boxShadow: '0 0 30px var(--brand-red-glow)',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              gap: '0.75rem'
            }}
          >
            <Save size={22} /> PUBLICAR CAMBIOS / NUEVA JODA
          </button>
        </form>
      </div>
    </div>
  );
};

export default AdminDashboard;
