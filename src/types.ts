export type TravelType = 'Flight' | 'Train' | 'Bus';

export interface BookingData {
  userId?: string;
  travelType: TravelType | null;
  from: string | null;
  to: string | null;
  travelDate: string | null; // YYYY-MM-DD
  returnDate: string | null; // YYYY-MM-DD or 'N/A' / 'One-Way'
  passengersCount: number | null;
  passengerNames: string[] | null;
  classPreference: string | null; // e.g. Economy, Business, First, AC 1st, Sleeper, Window
  budget: string | null; // e.g. "$300", "Under $500", "Flexible"
  isReadyForConfirmation?: boolean;
  isConfirmed?: boolean;
  bookingId?: string;
  confirmedAt?: string;
  seatNumbers?: string[];
  totalPrice?: string;
}

export interface ChatMessage {
  id: string;
  role: 'user' | 'assistant';
  content: string;
  timestamp: string;
  bookingDataSnapshot?: BookingData;
  isSummaryMessage?: boolean;
}

export interface CityOption {
  city: string;
  code: string;
  country: string;
  airportOrStation: string;
}

export interface ConfirmedBooking extends BookingData {
  id: string;
  pnr: string;
  bookedAt: string;
  status: 'CONFIRMED' | 'CANCELLED';
  gate?: string;
  platform?: string;
  boardingTime?: string;
  seats: string[];
  totalAmount: string;
}
