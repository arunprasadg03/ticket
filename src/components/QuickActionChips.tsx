import React from 'react';
import { BookingData, TravelType } from '../types';
import { QUICK_PROMPTS, POPULAR_CITIES, CLASS_OPTIONS } from '../data/popularData';
import { Sparkles, Send, Check } from 'lucide-react';

interface QuickActionChipsProps {
  booking: BookingData;
  onSendChipPrompt: (promptText: string) => void;
  isLoading: boolean;
}

export const QuickActionChips: React.FC<QuickActionChipsProps> = ({
  booking,
  onSendChipPrompt,
  isLoading,
}) => {
  const today = new Date();
  const tomorrow = new Date(today);
  tomorrow.setDate(tomorrow.getDate() + 1);

  const formatIso = (d: Date) => d.toISOString().split('T')[0];

  const chips: { label: string; prompt: string; color?: string }[] = [];

  // Ready for confirmation?
  if (booking.travelType && booking.from && booking.to && booking.travelDate && booking.passengerNames?.length && booking.classPreference) {
    chips.push({ label: ' Confirm Booking', prompt: 'Confirm', color: 'bg-emerald-600 hover:bg-emerald-500 text-white font-bold' });
    chips.push({ label: '✏️ Change Travel Date', prompt: 'I want to change my travel date' });
    chips.push({ label: '🔁 Add Return Date', prompt: 'Add a return date' });
    chips.push({ label: '💺 Upgrade Class', prompt: 'Change class preference to Business Class' });
  } else {
    // Missing Travel Type
    if (!booking.travelType) {
      chips.push({ label: '✈️ Flight', prompt: 'I would like to book a Flight' });
      chips.push({ label: '🚆 Train', prompt: 'I would like to book a Train ticket' });
      chips.push({ label: '🚌 Bus', prompt: 'I would like to book a Bus ticket' });
    }

    // Missing Cities
    if (!booking.from || !booking.to) {
      chips.push({ label: '🗽 New York → London', prompt: 'Departure city New York, Destination London' });
      chips.push({ label: '🗼 Paris → Berlin', prompt: 'From Paris to Berlin' });
      chips.push({ label: '🌴 Los Angeles → San Francisco', prompt: 'From Los Angeles to San Francisco' });
      chips.push({ label: '🌸 Tokyo → Singapore', prompt: 'From Tokyo to Singapore' });
    }

    // Missing Dates
    if (!booking.travelDate) {
      chips.push({ label: `📅 Tomorrow (${formatIso(tomorrow)})`, prompt: `Travel date is ${formatIso(tomorrow)}` });
      const nextWeek = new Date(today);
      nextWeek.setDate(nextWeek.getDate() + 7);
      chips.push({ label: `📅 Next Week (${formatIso(nextWeek)})`, prompt: `Travel date is ${formatIso(nextWeek)}` });
    }

    // Missing Passengers
    if (!booking.passengersCount || !booking.passengerNames?.length) {
      chips.push({ label: '👤 1 Passenger (John Doe)', prompt: '1 passenger, name is John Doe' });
      chips.push({ label: '👥 2 Passengers (John Doe, Jane Smith)', prompt: '2 passengers, names are John Doe and Jane Smith' });
    }

    // Missing Class
    if (!booking.classPreference) {
      if (booking.travelType === 'Flight') {
        chips.push({ label: '💺 Economy', prompt: 'Economy class' });
        chips.push({ label: '💎 Business Class', prompt: 'Business Class' });
      } else if (booking.travelType === 'Train') {
        chips.push({ label: '🚆 Standard Seat', prompt: 'Standard Seat' });
        chips.push({ label: '🛌 Sleeper / AC 1st Class', prompt: 'AC 1st Class' });
      } else {
        chips.push({ label: '🚌 Standard Express', prompt: 'Standard Express' });
        chips.push({ label: '🛌 Luxury Sleeper', prompt: 'AC Sleeper' });
      }
    }
  }

  // Quick prompt presets if blank
  const isInitial = !booking.travelType && !booking.from;

  return (
    <div className="py-2 px-1">
      <div className="flex items-center space-x-1.5 mb-1.5 text-[11px] font-semibold text-slate-400 uppercase tracking-wider">
        <Sparkles className="w-3 h-3 text-sky-400" />
        <span>Quick Suggestions</span>
      </div>

      <div className="flex items-center space-x-2 overflow-x-auto pb-1 scrollbar-none">
        {chips.map((chip, idx) => (
          <button
            key={idx}
            disabled={isLoading}
            onClick={() => onSendChipPrompt(chip.prompt)}
            className={`whitespace-nowrap px-3 py-1.5 rounded-full text-xs font-medium border transition-all duration-150 shrink-0 flex items-center space-x-1 ${
              chip.color
                ? chip.color
                : 'bg-slate-800 hover:bg-slate-700 text-slate-200 border-slate-700/80 hover:border-slate-600'
            }`}
          >
            <span>{chip.label}</span>
          </button>
        ))}

        {isInitial && (
          <button
            disabled={isLoading}
            onClick={() => onSendChipPrompt(QUICK_PROMPTS[0])}
            className="whitespace-nowrap px-3 py-1.5 rounded-full text-xs font-medium bg-indigo-900/40 hover:bg-indigo-800/60 text-indigo-300 border border-indigo-700/50 shrink-0"
          >
            Example: Flight NYC to London
          </button>
        )}
      </div>
    </div>
  );
};
