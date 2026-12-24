// Shapes of the data that the NestJS API returns

export type Role = "admin" | "customer" | "vet";
export type ProfileStatus = "pending" | "approved" | "rejected";
export type ListingType = "sale" | "adoption";
export type PetGender = "male" | "female" | "unknown";
export type PetStatus =
  | "pending_review"
  | "available"
  | "reserved"
  | "in_auction"
  | "sold"
  | "adopted"
  | "rejected"
  | "withdrawn";
export type RequestStatus = "pending" | "accepted" | "rejected" | "cancelled" | "expired";
export type AuctionStatus =
  | "requested"
  | "scheduled"
  | "live"
  | "awaiting_seller"
  | "ended"
  | "unsold"
  | "withdrawn"
  | "rejected"
  | "cancelled";
export type OrderStatus = "pending" | "paid" | "completed" | "cancelled" | "expired";
export type OrderType = "product" | "pet";
export type PaymentMethod = "cash_on_delivery" | "online_simulated";
export type ConsultationMode = "online" | "chamber";
export type ConsultationStatus = "pending" | "confirmed" | "completed" | "cancelled";
export type NotificationType =
  | "outbid"
  | "auction_won"
  | "no_bid_offer"
  | "request_accepted"
  | "request_rejected"
  | "order_expired"
  | "application_reviewed";

export interface User {
  id: string;
  name: string;
  email: string;
  phone: string | null;
  role: Role;
  is_active: boolean;
  created_at: string;
}

export interface Species {
  id: string;
  name: string;
  category: string;
  min_age_weeks: number;
  vaccination_required: boolean;
  is_allowed: boolean;
}

export interface Pet {
  id: string;
  owner_id: string;
  species_id: string;
  title: string;
  breed: string;
  gender: PetGender;
  birth_date: string;
  vaccinated: boolean;
  listing_type: ListingType;
  is_rescue: boolean;
  district: string;
  area: string;
  price: string;
  status: PetStatus;
  photo_path: string | null;
  /** Photos after the main one */
  gallery: string[];
  video_url: string | null;
  created_at: string;
  updated_at: string;
  species?: Species;
}

export interface PetRequest {
  id: string;
  pet_id: string;
  type: "purchase" | "adoption";
  message: string;
  status: RequestStatus;
  decided_at: string | null;
  created_at: string;
  pet: Pet;
}

export interface ReceivedRequest {
  id: string;
  type: "purchase" | "adoption";
  message: string;
  status: RequestStatus;
  decided_at: string | null;
  created_at: string;
  requester: { id: string; name: string; phone: string | null };
}

export interface Product {
  id: string;
  seller_id: string;
  name: string;
  category: string;
  for_species: string | null;
  description: string | null;
  price: string;
  stock: number;
  image_path: string | null;
  /** Photos after the main one */
  gallery: string[];
  video_url: string | null;
  is_active: boolean;
  created_at: string;
}

export interface CartItem {
  id: string;
  product_id: string;
  quantity: number;
  product: Product;
}

export interface Cart {
  id: string;
  items: CartItem[];
  total: number;
}

export interface OrderItem {
  id: string;
  order_id: string;
  seller_id: string;
  product_id: string | null;
  product?: Product | null;
  pet_id: string | null;
  quantity: number;
  unit_price: string;
}

export interface Order {
  id: string;
  buyer_id: string;
  order_type: OrderType;
  source: "cart" | "request" | "auction";
  source_id: string | null;
  total_amount: string;
  status: OrderStatus;
  pay_by: string | null;
  items: OrderItem[];
  created_at: string;
}

export interface Sale extends OrderItem {
  order: Omit<Order, "items">;
}

export interface Payment {
  id: string;
  order_id: string;
  method: PaymentMethod;
  status: "pending" | "paid" | "failed";
  amount: string;
  transaction_ref: string | null;
  paid_at: string | null;
}

export interface Auction {
  id: string;
  pet: Pet;
  round_no: number;
  start_price: number;
  current_highest_bid: number | null;
  minimum_next_bid: number;
  bidder_count: number;
  start_time: string | null;
  end_time: string | null;
  status: AuctionStatus;
}

export interface MyAuction extends Auction {
  offer_price: number | null;
  offer_expires_at: string | null;
  winner_id: string | null;
}

export interface AuctionRequest {
  id: string;
  pet_id: string;
  pet: Pet;
  start_price: string;
  duration_hours: string;
  created_at: string;
}

export interface MyBid {
  id: string;
  auction_id: string;
  pet_title: string;
  my_amount: number;
  edits_left: number;
  is_highest: boolean;
  current_highest_bid: number | null;
  auction_status: AuctionStatus;
  end_time: string | null;
  won: boolean;
}

export interface SellerProfile {
  id: string;
  user_id: string;
  shop_name: string;
  seller_type: "individual" | "shop";
  document_path?: string | null;
  status: ProfileStatus;
  reject_reason: string | null;
  created_at: string;
  user?: User;
}

export interface VetProfile {
  id: string;
  user_id: string;
  registration_no: string;
  specialisation: string;
  district: string;
  upazila: string;
  chamber_address: string;
  fee: string;
  work_start: string;
  work_end: string;
  slot_minutes: number;
  modes: ConsultationMode[];
  status: ProfileStatus;
  reject_reason: string | null;
  created_at: string;
  user?: Partial<User> & { name: string };
}

export interface Consultation {
  id: string;
  vet_id: string;
  user_id: string;
  species_id: string;
  pet_name: string;
  problem_note: string;
  date: string;
  start_time: string;
  end_time: string;
  mode: ConsultationMode;
  status: ConsultationStatus;
  created_at: string;
  vet?: VetProfile;
  species?: Species;
}

export interface BookedSlot {
  start_time: string;
  end_time: string;
}

export interface Reviews {
  average_rating: number;
  total: number;
  reviews: { id: string; rating: number; comment: string | null; reviewer: string | null; created_at: string }[];
}

export interface Notification {
  id: string;
  type: NotificationType;
  message: string;
  auction_id: string | null;
  is_read: boolean;
  created_at: string;
}

export interface AdminSummary {
  total_users: number;
  pending_seller_applications: number;
  pending_vet_applications: number;
  pending_pet_listings: number;
  auction_requests: number;
  live_auctions: number;
  today_consultations: number;
  unpaid_orders: number;
}
