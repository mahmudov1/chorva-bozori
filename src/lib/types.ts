export type SellerDTO = {
  id: string;
  name: string;
  tgUsername: string;
  phone: string;
  verified: boolean;
  rating: number;
  reviews: number;
  memberSince: number;
};

export type ListingDTO = {
  id: string;
  title: string;
  price: number;
  category: string;
  region: string;
  description: string;
  params: [string, string][];
  images: string[];
  badge: "top" | "zot" | null;
  status: "active" | "moderation";
  views: number;
  timeLabel: string;
  dateLabel: string;
  seller: SellerDTO;
};

export type ListingDetailDTO = ListingDTO & {
  similar: ListingDTO[];
};

export type ServiceDTO = {
  id: string;
  title: string;
  category: string;
  region: string;
  price: number;
  priceUnit: string;
  description: string;
  media: string[];
  badge: "top" | null;
  status: "active" | "moderation";
  views: number;
  timeLabel: string;
  dateLabel: string;
  provider: SellerDTO;
};

export type ServiceDetailDTO = ServiceDTO & {
  similar: ServiceDTO[];
};

export type MeDTO = {
  user: SellerDTO;
  balance: number;
  favoriteIds: string[];
  myAds: ListingDTO[];
  stats: { active: number; views: number; rating: number };
};

export type TransactionDTO = {
  id: string;
  amount: number;
  type: "topup" | "boost";
  note: string;
  createdAt: string;
};

export type MessageDTO = {
  id: string;
  fromMe: boolean;
  text: string;
  createdAt: string;
};

export type ConversationDTO = {
  id: string;
  seller: { name: string; tgUsername: string; verified: boolean };
  listing: { id: string; title: string; category: string; images: string[] } | null;
  lastMessage: MessageDTO | null;
  unread: number;
  updatedAt: string;
};

export type UiSettings = {
  view: "grid" | "list";
  currency: "soʻm" | "UZS";
};
