export interface LineupArtist {
  id?: string;
  artist: string;
  type: string; // e.g. "B2B", "Main Set", "Warm Up", "Special Guest"
}

export interface GalleryItem {
  id: number | string;
  image_url: string;
  caption: string;
}

export interface MediaManagement {
  card_teaser_video_url?: string;
  card_fallback_image_url?: string;
}

export interface EventItem {
  event_id: string;
  is_published: boolean;
  event_title: string;
  date_string: string;
  expiration_date?: string;
  idea_3_location_reveal: {
    venue: string;
    city: string;
    maps_url?: string;
    animation_trigger?: string;
    effect?: string;
  };
  line_up: LineupArtist[];
  event_ticket_link?: string;
  media?: {
    card_teaser_video?: string;
    card_fallback_image?: string;
  };
  media_management?: MediaManagement;
}

export interface GlobalLocationConfig {
  use_single_global_location: boolean;
  global_venue: string;
  global_city: string;
  global_maps_url?: string;
}

export interface LandingPageConfig {
  project_name: string;
  developer_target: string;
  architecture_type: string;
  global_colors: {
    bg_main: string;
    bg_surface: string;
    brand_red: string;
    brand_white: string;
    text_muted: string;
    glass_border: string;
  };
  hero_section?: {
    main_tagline: string;
    bg_video_url?: string;
  };
  multi_event_switch: boolean;
  intrigue_mode_override_switch?: boolean;
  reveal_target_date?: string;
  global_ticket_link_config: {
    use_single_global_link: boolean;
    global_url: string;
  };
  global_location_config: GlobalLocationConfig;
  events_array: EventItem[];
  event_data: {
    current_edition: number;
    title: string;
    subtitle: string;
    event_title?: string;
    main_tagline?: string;
    bg_video_url?: string;
    date: string;
    date_string?: string;
    event_name?: string;
    secret_venue?: string;
    secret_city?: string;
    venue?: string;
    city?: string;
    location_name: string;
    location_city: string;
    location_maps_url: string;
    ticket_link?: string;
    description: string;
  };
  lineup: LineupArtist[];
  passline: {
    enabled: boolean;
    url: string;
    button_text: string;
    price_tier: string;
    sold_out: boolean;
  };
  gallery: GalleryItem[];
  gallery_title?: string;
  instagram_handle?: string;
}

export interface VipLead {
  id?: string;
  name: string;
  phone: string;
  instagram: string;
  status: "pending" | "approved" | "rejected";
  created_at?: string;
}
