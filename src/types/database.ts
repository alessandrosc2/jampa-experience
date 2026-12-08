export type UserRole = "tourist" | "moderator" | "admin";

export type AccessStatus = "pending" | "active" | "revoked" | "expired";

export type PriceRange = "economic" | "moderate" | "upscale" | "luxury";

export type PublishStatus = "draft" | "published" | "archived";

export type ReviewStatus = "published" | "hidden" | "removed";

export type ReportReason =
  | "racism_discrimination"
  | "offense_threat"
  | "spam"
  | "fake_fraudulent"
  | "personal_data_exposure"
  | "other";

export interface Profile {
  id: string;
  full_name: string | null;
  email: string;
  avatar_url: string | null;
  role: UserRole;
  created_at: string;
  updated_at: string;
}

export interface UserAccess {
  id: string;
  user_id: string;
  status: AccessStatus;
  granted_at: string | null;
  expires_at: string | null;
  purchase_id: string | null;
}

export interface Category {
  id: string;
  name: string;
  slug: string;
  description: string | null;
  icon_name: string | null;
  display_order: number;
  is_active: boolean;
}

export interface Neighborhood {
  id: string;
  name: string;
  slug: string;
  description: string | null;
  cover_image_url: string | null;
  display_order: number;
  is_active: boolean;
}

export interface Beach {
  id: string;
  name: string;
  slug: string;
  description: string | null;
  cover_image_url: string | null;
  neighborhood_id: string | null;
  is_active: boolean;
}

export interface Establishment {
  id: string;
  name: string;
  slug: string;
  description: string;
  history: string | null;
  primary_category_id: string;
  neighborhood_id: string;
  address: string | null;
  phone: string | null;
  whatsapp: string | null;
  instagram: string | null;
  website: string | null;
  opening_hours: string | null;
  latitude: number | null;
  longitude: number | null;
  price_range: PriceRange | null;
  is_featured: boolean;
  status: PublishStatus;
  average_rating: number;
  reviews_count: number;
  created_at: string;
  updated_at: string;
}

export interface EstablishmentPhoto {
  id: string;
  establishment_id: string;
  url: string;
  caption: string | null;
  is_primary: boolean;
  display_order: number;
}

export interface Review {
  id: string;
  establishment_id: string;
  user_id: string;
  rating: 1 | 2 | 3 | 4 | 5;
  comment: string;
  status: ReviewStatus;
  created_at: string;
  updated_at: string;
}

export interface Tip {
  id: string;
  title: string;
  subtitle: string | null;
  content: string;
  cover_image_url: string | null;
  status: PublishStatus;
  published_at: string | null;
}

export interface Accommodation {
  id: string;
  name: string;
  slug: string;
  type: string;
  description: string;
  neighborhood_id: string;
  address: string | null;
  phone: string | null;
  whatsapp: string | null;
  website: string | null;
  booking_url: string | null;
  price_range: PriceRange | null;
  latitude: number | null;
  longitude: number | null;
  is_featured: boolean;
  status: PublishStatus;
}

export interface EmergencyService {
  id: string;
  name: string;
  service_type: "hospital" | "upa" | "pharmacy_24h" | "emergency";
  address: string;
  phone: string;
  opening_hours: string;
  notes: string | null;
  latitude: number | null;
  longitude: number | null;
  verified_at: string;
}
