export interface PopularCity {
  city: string;
  code: string;
  country: string;
}

export const POPULAR_CITIES: PopularCity[] = [
  { city: 'New York', code: 'JFK', country: 'USA' },
  { city: 'London', code: 'LHR', country: 'UK' },
  { city: 'Paris', code: 'CDG', country: 'France' },
  { city: 'Tokyo', code: 'HND', country: 'Japan' },
  { city: 'Singapore', code: 'SIN', country: 'Singapore' },
  { city: 'Dubai', code: 'DXB', country: 'UAE' },
  { city: 'San Francisco', code: 'SFO', country: 'USA' },
  { city: 'Los Angeles', code: 'LAX', country: 'USA' },
  { city: 'Chicago', code: 'ORD', country: 'USA' },
  { city: 'Toronto', code: 'YYZ', country: 'Canada' },
  { city: 'Berlin', code: 'BER', country: 'Germany' },
  { city: 'Sydney', code: 'SYD', country: 'Australia' },
];

export const CLASS_OPTIONS: Record<string, string[]> = {
  Flight: ['Economy', 'Premium Economy', 'Business Class', 'First Class'],
  Train: ['Standard Seat', 'Sleeper', 'AC 1st Class', 'AC Executive Class', 'Business Seat'],
  Bus: ['Standard Express', 'AC Sleeper', 'Luxury Recliner', 'Semi-Sleeper'],
};

export const QUICK_PROMPTS = [
  'Book a flight from New York to London for 2 passengers on August 15th, Business Class',
  'Need a train ticket from Paris to Berlin for 1 passenger on August 10th',
  'Bus from Los Angeles to San Francisco tomorrow for John Doe',
  'Flight from San Francisco to Tokyo on Sept 1, return Sept 15, 2 passengers, budget $1200',
];
