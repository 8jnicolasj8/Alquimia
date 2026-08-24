import React, { useState, useRef } from 'react';
import { Upload, Link as LinkIcon, Trash2, Video, Image as ImageIcon, Check } from 'lucide-react';

interface HybridMediaInputProps {
  label: string;
  value: string;
  onChange: (newValue: string) => void;
  mediaType?: 'video' | 'image' | 'both';
  placeholder?: string;
}

const HybridMediaInput: React.FC<HybridMediaInputProps> = ({
  label,
  value,
  onChange,
  mediaType = 'image',
  placeholder = 'https://domain.com/recurso.mp4'
}) => {
  const [mode, setMode] = useState<'upload' | 'url'>('url');
  const [uploading, setUploading] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const isDataUrl = value && value.startsWith('data:');
  const isVideo = mediaType === 'video' || (value && (value.endsWith('.mp4') || value.startsWith('data:video')));

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    setUploading(true);
    const reader = new FileReader();

    reader.onload = (event) => {
      const result = event.target?.result as string;
      if (result) {
        onChange(result);
      }
      setUploading(false);
    };

    reader.onerror = () => {
      alert('Error al leer el archivo local.');
      setUploading(false);
    };

    reader.readAsDataURL(file);
  };

  return (
    <div style={{ marginBottom: '1rem' }}>
      <label style={{ display: 'block', fontSize: '0.75rem', color: 'var(--text-muted)', marginBottom: '0.4rem', fontWeight: 600 }}>
        {label}
      </label>

      {/* Input Mode Selector Bar */}
      <div style={{ display: 'flex', gap: '0.5rem', marginBottom: '0.6rem' }}>
        <button
          type="button"
          onClick={() => setMode('url')}
          style={{
            flex: 1,
            padding: '0.4rem 0.8rem',
            borderRadius: '8px',
            background: mode === 'url' ? 'rgba(230,0,0,0.2)' : '#1a1a1a',
            border: mode === 'url' ? '1px solid var(--brand-red)' : '1px solid #333',
            color: mode === 'url' ? 'var(--brand-red)' : 'var(--text-muted)',
            fontSize: '0.75rem',
            fontWeight: 700,
            cursor: 'pointer',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            gap: '0.4rem'
          }}
        >
          <LinkIcon size={12} /> Link URL Externa
        </button>

        <button
          type="button"
          onClick={() => setMode('upload')}
          style={{
            flex: 1,
            padding: '0.4rem 0.8rem',
            borderRadius: '8px',
            background: mode === 'upload' ? 'rgba(230,0,0,0.2)' : '#1a1a1a',
            border: mode === 'upload' ? '1px solid var(--brand-red)' : '1px solid #333',
            color: mode === 'upload' ? 'var(--brand-red)' : 'var(--text-muted)',
            fontSize: '0.75rem',
            fontWeight: 700,
            cursor: 'pointer',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            gap: '0.4rem'
          }}
        >
          <Upload size={12} /> Subir Archivo Local
        </button>
      </div>

      {/* Input Box */}
      {mode === 'url' ? (
        <input
          type="url"
          value={isDataUrl ? '' : value}
          onChange={(e) => onChange(e.target.value)}
          placeholder={placeholder}
          style={{
            width: '100%',
            padding: '0.65rem 0.8rem',
            borderRadius: '8px',
            background: '#121212',
            border: '1px solid #333',
            color: 'white',
            fontSize: '0.85rem'
          }}
        />
      ) : (
        <div style={{ display: 'flex', gap: '0.5rem', alignItems: 'center' }}>
          <input
            ref={fileInputRef}
            type="file"
            accept={mediaType === 'video' ? 'video/mp4,video/*' : 'image/jpeg,image/png,image/webp,image/*'}
            onChange={handleFileChange}
            style={{ display: 'none' }}
          />

          <button
            type="button"
            onClick={() => fileInputRef.current?.click()}
            disabled={uploading}
            style={{
              width: '100%',
              padding: '0.75rem',
              borderRadius: '8px',
              background: '#121212',
              border: '1px dashed var(--brand-red)',
              color: 'white',
              fontSize: '0.85rem',
              cursor: 'pointer',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              gap: '0.5rem'
            }}
          >
            <Upload size={16} color="var(--brand-red)" />
            <span>{uploading ? 'Cargando archivo...' : isDataUrl ? 'Archivo Cargado (Cambiar)' : 'Seleccionar Archivo Local'}</span>
          </button>
        </div>
      )}

      {/* Media Preview & Status */}
      {value && (
        <div
          style={{
            marginTop: '0.6rem',
            padding: '0.6rem',
            borderRadius: '10px',
            background: '#181818',
            border: '1px solid rgba(255,255,255,0.1)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            gap: '0.75rem'
          }}
        >
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.6rem', overflow: 'hidden' }}>
            {isVideo ? (
              <video
                src={value}
                muted
                loop
                autoPlay
                playsInline
                style={{ width: '45px', height: '45px', objectFit: 'cover', borderRadius: '6px', background: '#000' }}
              />
            ) : (
              <img
                src={value}
                alt="Vista previa"
                style={{ width: '45px', height: '45px', objectFit: 'cover', borderRadius: '6px', background: '#000' }}
              />
            )}

            <div style={{ overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
              <div style={{ fontSize: '0.75rem', color: '#4ef081', fontWeight: 700, display: 'flex', alignItems: 'center', gap: '0.3rem' }}>
                <Check size={12} /> {isDataUrl ? 'Archivo Local Almacenado' : 'Link Externo Válido'}
              </div>
              <div style={{ fontSize: '0.7rem', color: 'var(--text-muted)', overflow: 'hidden', textOverflow: 'ellipsis' }}>
                {isDataUrl ? 'Data Base64 String' : value}
              </div>
            </div>
          </div>

          <button
            type="button"
            onClick={() => onChange('')}
            style={{
              padding: '0.4rem',
              background: 'transparent',
              border: 'none',
              color: 'var(--brand-red)',
              cursor: 'pointer'
            }}
            title="Eliminar recurso"
          >
            <Trash2 size={16} />
          </button>
        </div>
      )}
    </div>
  );
};

export default HybridMediaInput;
