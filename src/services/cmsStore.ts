import { LandingPageConfig } from '../types/cms';
import { supabase, isSupabaseConfigured } from './supabaseClient';

export const DEFAULT_CONFIG: LandingPageConfig = {
  project_name: "Fiesta Alquimia - Landing Page Itinerante",
  developer_target: "Antigravity Studio",
  architecture_type: "Headless CMS-ready",
  global_colors: {
    bg_main: "#050505",
    bg_surface: "#121212",
    brand_red: "#E60000",
    brand_white: "#FFFFFF",
    text_muted: "#8A8A8A",
    glass_border: "rgba(255, 255, 255, 0.05)"
  },
  hero_section: {
    main_tagline: "LA FIESTA ITINERANTE QUE REDEFINE TU NOCHE",
    bg_video_url: ""
  },
  multi_event_switch: false,
  intrigue_mode_override_switch: false,
  reveal_target_date: "2026-09-01T20:00",
  global_ticket_link_config: {
    use_single_global_link: false,
    global_url: "https://passline.com"
  },
  global_location_config: {
    use_single_global_location: true,
    global_venue: "Club Sportivo Sarmiento",
    global_city: "Germania",
    global_maps_url: "https://maps.google.com/?q=Club+Sportivo+Sarmiento+Germania"
  },
  events_array: [
    {
      event_id: "germania_day_1",
      is_published: true,
      event_title: "ALQUIMIA CARNAVAL - NOCHE 1",
      date_string: "Sábado 13 de Febrero",
      expiration_date: "2026-02-14T06:00:00Z",
      idea_3_location_reveal: {
        venue: "Club Sportivo Sarmiento",
        city: "Germania",
        animation_trigger: "On Card Active / Viewport Entry",
        effect: "Airport terminal code-flipping text deciphering"
      },
      line_up: [
        { id: "1", artist: "Nico Sueldo DJ", type: "Main Set" },
        { id: "2", artist: "Lucho Vicente", type: "B2B" }
      ],
      event_ticket_link: "https://passline.com",
      media_management: {
        card_teaser_video_url: "",
        card_fallback_image_url: "https://images.unsplash.com/photo-1516450360452-9312f5e86fc7?auto=format&fit=crop&w=1000&q=80"
      }
    },
    {
      event_id: "germania_day_2",
      is_published: true,
      event_title: "ALQUIMIA CARNAVAL - NOCHE 2",
      date_string: "Domingo 14 de Febrero",
      expiration_date: "2026-02-15T06:00:00Z",
      idea_3_location_reveal: {
        venue: "Club Sportivo Sarmiento",
        city: "Germania",
        animation_trigger: "On Card Active / Viewport Entry",
        effect: "Airport terminal code-flipping text deciphering"
      },
      line_up: [
        { id: "3", artist: "DJ FOG", type: "Special Set" },
        { id: "4", artist: "B2B SPECIAL", type: "Closing Set" }
      ],
      event_ticket_link: "https://passline.com",
      media_management: {
        card_teaser_video_url: "",
        card_fallback_image_url: "https://images.unsplash.com/photo-1470225620780-dba8ba36b745?auto=format&fit=crop&w=1000&q=80"
      }
    }
  ],
  event_data: {
    current_edition: 14,
    title: "ALQUIMIA",
    subtitle: "LA FIESTA ITINERANTE",
    event_title: "ALQUIMIA GERMANIA",
    event_name: "ALQUIMIA GERMANIA",
    main_tagline: "LA FIESTA ITINERANTE QUE REDEFINE TU NOCHE",
    date_string: "Sábado 15 de Agosto",
    date: "15 de Agosto",
    secret_venue: "Club Sportivo Sarmiento",
    secret_city: "Germania",
    venue: "Club Sportivo Sarmiento",
    city: "Germania",
    location_name: "Club Sportivo Sarmiento",
    location_city: "Germania",
    location_maps_url: "https://maps.google.com/?q=Club+Sportivo+Sarmiento+Germania",
    ticket_link: "https://passline.com",
    description: "Rompemos la monotonía transformando diferentes clubes y complejos de la región en el epicentro de la noche."
  },
  lineup: [
    { id: "1", artist: "DJ FOG", type: "Main Set" },
    { id: "2", artist: "B2B SPECIAL", type: "Special Guest" }
  ],
  passline: {
    enabled: true,
    url: "https://passline.com",
    button_text: "COMPRAR ENTRADA",
    price_tier: "Lote 1 - $5000",
    sold_out: false
  },
  gallery_title: "ASÍ SE VIVE ALQUIMIA",
  instagram_handle: "@fiestaalquimia",
  gallery: [
    { id: "1", image_url: "https://images.unsplash.com/photo-1516450360452-9312f5e86fc7?auto=format&fit=crop&w=1000&q=80", caption: "Noche Épica - Germania" },
    { id: "2", image_url: "https://images.unsplash.com/photo-1470225620780-dba8ba36b745?auto=format&fit=crop&w=1000&q=80", caption: "Main Stage - DJ Set" },
    { id: "3", image_url: "https://images.unsplash.com/photo-1514525253161-7a46d19cd819?auto=format&fit=crop&w=1000&q=80", caption: "Alquimia Ambience" },
    { id: "4", image_url: "https://images.unsplash.com/photo-1492684223066-81342ee5ff30?auto=format&fit=crop&w=1000&q=80", caption: "Crowd Energy" }
  ]
};

type Subscriber = () => void;

class CMSStore {
  private config: LandingPageConfig;
  private subscribers: Set<Subscriber> = new Set();

  constructor() {
    // 1. Initial local cache load for instant zero-latency start
    const saved = localStorage.getItem('alquimia_cms_config');
    if (saved) {
      try {
        // Check if stored data is bloated (>1MB = likely has base64 images stuck)
        if (saved.length > 1_000_000) {
          console.warn('LocalStorage config is bloated (' + (saved.length / 1024 / 1024).toFixed(1) + 'MB). Cleaning base64 data...');
          localStorage.removeItem('alquimia_cms_config');
          this.config = DEFAULT_CONFIG;
        } else {
          const parsed = JSON.parse(saved);
          this.config = this.mergeConfig(parsed);
        }
      } catch (e) {
        localStorage.removeItem('alquimia_cms_config');
        this.config = DEFAULT_CONFIG;
      }
    } else {
      this.config = DEFAULT_CONFIG;
    }

    // 2. Async Supabase Sync if configured
    if (isSupabaseConfigured && supabase) {
      this.initSupabaseSync();
    }
  }

  private mergeConfig(parsed: Partial<LandingPageConfig>): LandingPageConfig {
    return {
      ...DEFAULT_CONFIG,
      ...parsed,
      global_ticket_link_config: {
        ...DEFAULT_CONFIG.global_ticket_link_config,
        ...(parsed.global_ticket_link_config || {})
      },
      global_location_config: {
        ...DEFAULT_CONFIG.global_location_config,
        ...(parsed.global_location_config || {})
      },
      events_array: parsed.events_array || DEFAULT_CONFIG.events_array,
      gallery: parsed.gallery || DEFAULT_CONFIG.gallery
    };
  }

  private async initSupabaseSync() {
    if (!supabase) return;

    try {
      // Initial fetch from Supabase
      const { data, error } = await supabase
        .from('alquimia_cms_config')
        .select('config')
        .eq('id', 'main_config')
        .single();

      if (data && data.config) {
        this.config = this.mergeConfig(data.config);
        try {
          localStorage.setItem('alquimia_cms_config', JSON.stringify(this.config));
        } catch (e) {}
        this.notify();
      } else if (error && error.code === 'PGRST116') {
        // Row doesn't exist yet: initialize Supabase with current config
        await supabase
          .from('alquimia_cms_config')
          .upsert({ id: 'main_config', config: this.config, updated_at: new Date().toISOString() });
      }

      // Live Web-Socket Realtime Subscription
      supabase
        .channel('public:alquimia_cms_config')
        .on(
          'postgres_changes',
          { event: '*', schema: 'public', table: 'alquimia_cms_config', filter: 'id=eq.main_config' },
          (payload) => {
            const newConfig = (payload.new as { config?: Partial<LandingPageConfig> })?.config;
            if (newConfig) {
              this.config = this.mergeConfig(newConfig);
              try {
                localStorage.setItem('alquimia_cms_config', JSON.stringify(this.config));
              } catch (e) {}
              this.notify();
            }
          }
        )
        .subscribe();
    } catch (e) {
      console.warn('Supabase sync warning:', e);
    }
  }

  getConfig(): LandingPageConfig {
    return this.config;
  }

  async updateConfig(newConfig: Partial<LandingPageConfig>) {
    this.config = this.mergeConfig({ ...this.config, ...newConfig });
    try {
      localStorage.setItem('alquimia_cms_config', JSON.stringify(this.config));
    } catch (e) {
      console.warn('LocalStorage limit exceeded, skipping local cache update.');
    }
    this.notify();

    if (isSupabaseConfigured && supabase) {
      try {
        await supabase
          .from('alquimia_cms_config')
          .upsert({
            id: 'main_config',
            config: this.config,
            updated_at: new Date().toISOString()
          });
      } catch (err) {
        console.error('Error saving config to Supabase:', err);
      }
    }
  }

  async publishNewEvent(data: Partial<LandingPageConfig>) {
    sessionStorage.removeItem('alquimia_location_revealed');
    localStorage.removeItem('alquimia_location_revealed');
    await this.updateConfig(data);
  }

  subscribe(callback: Subscriber) {
    this.subscribers.add(callback);
    return () => this.subscribers.delete(callback);
  }

  private notify() {
    this.subscribers.forEach(sub => sub());
  }
}

export const cmsStore = new CMSStore();
