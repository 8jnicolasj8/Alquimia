import React, { useState, useRef } from 'react';
import { Upload, Link as LinkIcon, Trash2, Check, Loader2 } from 'lucide-react';
import { supabase, isSupabaseConfigured } from '../services/supabaseClient';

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
  const [uploadError, setUploadError] = useState('');
  const fileInputRef = useRef<HTMLInputElement>(null);

  const isDataUrl = value && value.startsWith('data:');
  const isVideo = mediaType === 'video' || (value && (value.endsWith('.mp4') || value.startsWith('data:video')));

  // Compress images client-side before uploading (max 1920px, 80% quality JPEG)
  const compressImage = (file: File): Promise<Blob> => {
    return new Promise((resolve, reject) => {
      // If it's a video, don't compress
      if (file.type.startsWith('video/')) {
        resolve(file);
        return;
      }

      const img = new Image();
      const canvas = document.createElement('canvas');
      const ctx = canvas.getContext('2d');

      img.onload = () => {
        const MAX_SIZE = 1920;
        let { width, height } = img;

        if (width > MAX_SIZE || height > MAX_SIZE) {
          if (width > height) {
            height = Math.round((height * MAX_SIZE) / width);
            width = MAX_SIZE;
          } else {
            width = Math.round((width * MAX_SIZE) / height);
            height = MAX_SIZE;
          }
        }

        canvas.width = width;
        canvas.height = height;
        ctx?.drawImage(img, 0, 0, width, height);

        canvas.toBlob(
          (blob) => {
            if (blob) {
              resolve(blob);
            } else {
              resolve(file); // fallback to original if compression fails
            }
          },
          'image/jpeg',
          0.80
        );
      };

      img.onerror = () => reject(new Error('No se pudo leer la imagen para comprimirla.'));
      img.src = URL.createObjectURL(file);
    });
  };

  const handleFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    setUploading(true);
    setUploadError('');

    // If Supabase is configured, compress + upload to Storage bucket
    if (isSupabaseConfigured && supabase) {
      try {
        // Compress image before uploading
        const processedFile = file.type.startsWith('image/')
          ? await compressImage(file)
          : file;

        const ext = file.type.startsWith('image/') ? 'jpg' : (file.name.split('.').pop() || 'bin');
        const uniqueName = `${Date.now()}_${Math.random().toString(36).substring(2, 8)}.${ext}`;
        const filePath = `uploads/${uniqueName}`;

        const { error: uploadErr } = await supabase.storage
          .from('alquimia-media')
          .upload(filePath, processedFile, {
            cacheControl: '31536000',
            upsert: false,
            contentType: file.type.startsWith('image/') ? 'image/jpeg' : file.type
          });

        if (uploadErr) {
          throw uploadErr;
        }

        // Get public URL
        const { data: urlData } = supabase.storage
          .from('alquimia-media')
          .getPublicUrl(filePath);

        if (urlData?.publicUrl) {
          onChange(urlData.publicUrl);
        } else {
          throw new Error('No se pudo obtener la URL pública del archivo.');
        }
      } catch (err: any) {
        console.error('Supabase Storage upload error:', err);
        setUploadError(err.message || 'Error al subir el archivo a Supabase Storage. Revisá la consola (F12) para más detalles.');
        // DO NOT fallback to base64 — it bloats localStorage and crashes the app
      }
    } else {
      setUploadError('Supabase no está configurado. Usá el modo "Link URL Externa" para pegar un link.');
    }

    setUploading(false);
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
          <Upload size={12} /> Subir Archivo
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
              cursor: uploading ? 'wait' : 'pointer',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              gap: '0.5rem',
              opacity: uploading ? 0.6 : 1
            }}
          >
            {uploading ? (
              <>
                <Loader2 size={16} color="var(--brand-red)" style={{ animation: 'spin 1s linear infinite' }} />
                <span>Subiendo a Supabase Storage...</span>
              </>
            ) : (
              <>
                <Upload size={16} color="var(--brand-red)" />
                <span>{value && !isDataUrl ? 'Cambiar Archivo' : 'Seleccionar Archivo'}</span>
              </>
            )}
          </button>
        </div>
      )}

      {/* Upload Error */}
      {uploadError && (
        <div style={{ marginTop: '0.4rem', fontSize: '0.75rem', color: '#ff6b6b', padding: '0.4rem 0.6rem', borderRadius: '6px', background: 'rgba(255,0,0,0.1)' }}>
          ⚠️ {uploadError}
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
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.6rem', overflow: 'hidden', flex: 1 }}>
            {isVideo ? (
              <video
                src={value}
                muted
                loop
                autoPlay
                playsInline
                style={{ width: '45px', height: '45px', objectFit: 'cover', borderRadius: '6px', background: '#000', flexShrink: 0 }}
              />
            ) : (
              <img
                src={value}
                alt="Vista previa"
                style={{ width: '45px', height: '45px', objectFit: 'cover', borderRadius: '6px', background: '#000', flexShrink: 0 }}
              />
            )}

            <div style={{ overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap', flex: 1 }}>
              <div style={{ fontSize: '0.75rem', color: '#4ef081', fontWeight: 700, display: 'flex', alignItems: 'center', gap: '0.3rem' }}>
                <Check size={12} />
                {isDataUrl ? 'Archivo Local (Solo en este navegador)' : 'URL Pública (Visible para todos)'}
              </div>
              <div style={{ fontSize: '0.7rem', color: 'var(--text-muted)', overflow: 'hidden', textOverflow: 'ellipsis' }}>
                {isDataUrl ? 'Solo funciona localmente — conectá Supabase para que se suba a la nube' : value}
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
              cursor: 'pointer',
              flexShrink: 0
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
