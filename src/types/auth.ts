export type HotelRole = 'OWNER' | 'FRONT_DESK' | 'KITCHEN';
export type SessionType = 'SUPER_ADMIN' | 'HOTEL_USER' | 'IMPERSONATION';

export interface UserSession {
  userId: string;
  hotelId?: string;
  role?: HotelRole;
  type: SessionType;
  impersonatedBy?: string | null;
}

export interface HotelTenant {
  id: string;
  name: string;
  slug: string;
  pms_type: string;
  pg_type?: string;
  onboarding_step: number;
  is_active: boolean;
  created_at: string;
}
