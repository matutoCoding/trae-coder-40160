export interface QueueTicket {
  id: string;
  number: string;
  type: 'regular' | 'vip';
  status: 'waiting' | 'calling' | 'served' | 'missed' | 'cancelled';
  customerName: string;
  customerPhone: string;
  estimatedWait: number;
  missCount: number;
  createdAt: string;
  calledAt?: string;
  servedAt?: string;
  sealContent?: string;
  sealType?: string;
}

export interface Artisan {
  id: string;
  name: string;
  title: string;
  avatar: string;
  specialty: string[];
  experience: number;
  rating: number;
  orderCount: number;
  bio: string;
  works: ArtisanWork[];
  priceRange: {
    min: number;
    max: number;
  };
}

export interface ArtisanWork {
  id: string;
  title: string;
  image: string;
  description: string;
}

export interface ScheduleSlot {
  id: string;
  artisanId: string;
  date: string;
  startTime: string;
  endTime: string;
  status: 'available' | 'booked' | 'pending' | 'expired' | 'completed';
  customerName?: string;
  customerPhone?: string;
  bookedAt?: string;
  expiresAt?: string;
  sealContent?: string;
}

export interface StandbyEntry {
  id: string;
  customerName: string;
  customerPhone: string;
  artisanId: string;
  artisanName: string;
  preferredDate: string;
  sealContent: string;
  sealType: string;
  status: 'waiting' | 'notified' | 'confirmed' | 'cancelled';
  position: number;
  createdAt: string;
  notifiedAt?: string;
  expiresAt?: string;
}

export interface SealDraft {
  id: string;
  customerName: string;
  content: string;
  style: string;
  image: string;
  status: 'pending' | 'confirmed' | 'rejected';
  createdAt: string;
  confirmedAt?: string;
  feedback?: string;
}

export interface HistoryRecord {
  id: string;
  type: 'queue' | 'calling' | 'service' | 'missed' | 'schedule' | 'standby' | 'draft';
  title: string;
  detail?: string;
  createdAt: string;
}

export interface CallRecord {
  id: string;
  ticketId: string;
  ticketNumber: string;
  callTime: string;
  result: 'arrived' | 'missed';
  customerName: string;
}
