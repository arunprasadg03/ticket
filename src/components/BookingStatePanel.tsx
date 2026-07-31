import React from 'react';
import { BookingData, TravelType } from '../types';
import {
  Plane,
  Train,
  Bus,
  MapPin,
  Calendar,
  Users,
  Armchair,
  DollarSign,
  CheckCircle2,
  AlertCircle,
  HelpCircle,
  Check,
  Edit2,
  Sparkles,
} from 'lucide-react';

interface BookingStatePanelProps {
  booking: BookingData;
  onEditField: (fieldKey: keyof BookingData) => void;
  onConfirmBooking: () => void;
  onQuickSelectTravelType: (type: TravelType) => void;
}

export const BookingStatePanel: React.FC<BookingStatePanelProps> = ({
  booking,
  onEditField,
  onConfirmBooking,
  onQuickSelectTravelType,
}) => {
  // Required fields count
  const requiredFields = [
    { key: 'travelType', label: 'Travel Type', value: booking.travelType },
    { key: 'from', label: 'Departure (From)', value: booking.from },
    { key: 'to', label: 'Destination (To)', value: booking.to },
    { key: 'travelDate', label: 'Travel Date', value: booking.travelDate },
    { key: 'passengersCount', label: 'Passengers Count', value: booking.passengersCount },
    {
      key: 'passengerNames',
      label: 'Passenger Names',
      value: booking.passengerNames?.length ? booking.passengerNames.join(', ') : null,
    },
    { key: 'classPreference', label: 'Class/Seat Preference', value: booking.classPreference },
  ];

  const filledRequired = requiredFields.filter((f) => f.value !== null && f.value !== undefined && f.value !== '').length;
  const totalRequired = requiredFields.length;
  const progressPercent = Math.round((filledRequired / totalRequired) * 100);

  const isAllRequiredFilled = filledRequired === totalRequired;

  const getTravelIcon = (type: TravelType | null) => {
    switch (type) {
      case 'Flight':
        return <Plane className="w-4 h-4 text-sky-500" />;
      case 'Train':
        return <Train className="w-4 h-4 text-amber-500" />;
      case 'Bus':
        return <Bus className="w-4 h-4 text-emerald-500" />;
      default:
        return <HelpCircle className="w-4 h-4 text-slate-400" />;
    }
  };

  return (
    <div className="bg-slate-900 border border-slate-800 rounded-2xl p-5 text-slate-100 flex flex-col space-y-6 shadow-xl">
      {/* Header & Progress */}
      <div>
        <div className="flex items-center justify-between mb-2">
          <h2 className="text-sm font-bold tracking-wider text-slate-300 uppercase flex items-center gap-2">
            <Sparkles className="w-4 h-4 text-indigo-400" /> Booking Details Progress
          </h2>
          <span className="text-xs font-semibold px-2 py-0.5 rounded-full bg-indigo-500/10 text-indigo-400 border border-indigo-500/20">
            {filledRequired} / {totalRequired} Required
          </span>
        </div>

        {/* Progress Bar */}
        <div className="w-full bg-slate-800 h-2 rounded-full overflow-hidden">
          <div
            className="bg-gradient-to-r from-indigo-500 via-sky-500 to-emerald-400 h-full transition-all duration-500 ease-out"
            style={{ width: `${progressPercent}%` }}
          />
        </div>
      </div>

      {/* Travel Type Select Quick Buttons if empty */}
      {!booking.travelType && (
        <div className="bg-slate-800/60 border border-slate-700/50 rounded-xl p-3">
          <p className="text-xs font-medium text-slate-300 mb-2">Select Travel Mode:</p>
          <div className="grid grid-cols-3 gap-2">
            <button
              onClick={() => onQuickSelectTravelType('Flight')}
              className="flex items-center justify-center space-x-1.5 py-2 px-3 rounded-lg bg-slate-700 hover:bg-sky-600/30 hover:border-sky-500 border border-slate-600/60 text-xs font-semibold text-slate-200 transition-all"
            >
              <Plane className="w-3.5 h-3.5 text-sky-400" />
              <span>Flight</span>
            </button>
            <button
              onClick={() => onQuickSelectTravelType('Train')}
              className="flex items-center justify-center space-x-1.5 py-2 px-3 rounded-lg bg-slate-700 hover:bg-amber-600/30 hover:border-amber-500 border border-slate-600/60 text-xs font-semibold text-slate-200 transition-all"
            >
              <Train className="w-3.5 h-3.5 text-amber-400" />
              <span>Train</span>
            </button>
            <button
              onClick={() => onQuickSelectTravelType('Bus')}
              className="flex items-center justify-center space-x-1.5 py-2 px-3 rounded-lg bg-slate-700 hover:bg-emerald-600/30 hover:border-emerald-500 border border-slate-600/60 text-xs font-semibold text-slate-200 transition-all"
            >
              <Bus className="w-3.5 h-3.5 text-emerald-400" />
              <span>Bus</span>
            </button>
          </div>
        </div>
      )}

      {/* Field checklist */}
      <div className="space-y-2.5">
        <div className="text-xs font-semibold text-slate-400 uppercase tracking-wider mb-1">
          Required Fields Checklist
        </div>

        {/* Travel Type */}
        <div className="flex items-center justify-between p-2.5 rounded-xl bg-slate-800/40 border border-slate-800 hover:border-slate-700 transition-colors">
          <div className="flex items-center space-x-3">
            <div className="p-1.5 rounded-lg bg-slate-800">
              {getTravelIcon(booking.travelType)}
            </div>
            <div>
              <p className="text-xs text-slate-400">Travel Type</p>
              <p className="text-xs font-semibold text-white">
                {booking.travelType || <span className="text-amber-400/90 italic">Missing</span>}
              </p>
            </div>
          </div>
          <button
            onClick={() => onEditField('travelType')}
            className="p-1 text-slate-400 hover:text-white rounded-md hover:bg-slate-700 transition-colors"
            title="Edit Travel Type"
          >
            <Edit2 className="w-3.5 h-3.5" />
          </button>
        </div>

        {/* Departure & Destination */}
        <div className="grid grid-cols-2 gap-2">
          {/* From */}
          <div className="p-2.5 rounded-xl bg-slate-800/40 border border-slate-800 hover:border-slate-700 transition-colors flex items-center justify-between">
            <div>
              <p className="text-[11px] text-slate-400 flex items-center gap-1">
                <MapPin className="w-3 h-3 text-rose-400" /> From
              </p>
              <p className="text-xs font-semibold text-white truncate max-w-[100px]">
                {booking.from || <span className="text-amber-400/90 italic">Missing</span>}
              </p>
            </div>
            <button
              onClick={() => onEditField('from')}
              className="p-1 text-slate-400 hover:text-white rounded-md hover:bg-slate-700"
            >
              <Edit2 className="w-3 h-3" />
            </button>
          </div>

          {/* To */}
          <div className="p-2.5 rounded-xl bg-slate-800/40 border border-slate-800 hover:border-slate-700 transition-colors flex items-center justify-between">
            <div>
              <p className="text-[11px] text-slate-400 flex items-center gap-1">
                <MapPin className="w-3 h-3 text-emerald-400" /> To
              </p>
              <p className="text-xs font-semibold text-white truncate max-w-[100px]">
                {booking.to || <span className="text-amber-400/90 italic">Missing</span>}
              </p>
            </div>
            <button
              onClick={() => onEditField('to')}
              className="p-1 text-slate-400 hover:text-white rounded-md hover:bg-slate-700"
            >
              <Edit2 className="w-3 h-3" />
            </button>
          </div>
        </div>

        {/* Travel Date & Return Date */}
        <div className="grid grid-cols-2 gap-2">
          {/* Travel Date */}
          <div className="p-2.5 rounded-xl bg-slate-800/40 border border-slate-800 hover:border-slate-700 transition-colors flex items-center justify-between">
            <div>
              <p className="text-[11px] text-slate-400 flex items-center gap-1">
                <Calendar className="w-3 h-3 text-indigo-400" /> Travel Date
              </p>
              <p className="text-xs font-semibold text-white">
                {booking.travelDate || <span className="text-amber-400/90 italic">Missing</span>}
              </p>
            </div>
            <button
              onClick={() => onEditField('travelDate')}
              className="p-1 text-slate-400 hover:text-white rounded-md hover:bg-slate-700"
            >
              <Edit2 className="w-3 h-3" />
            </button>
          </div>

          {/* Return Date */}
          <div className="p-2.5 rounded-xl bg-slate-800/40 border border-slate-800 hover:border-slate-700 transition-colors flex items-center justify-between">
            <div>
              <p className="text-[11px] text-slate-400 flex items-center gap-1">
                <Calendar className="w-3 h-3 text-slate-400" /> Return Date
              </p>
              <p className="text-xs font-medium text-slate-300">
                {booking.returnDate || <span className="text-slate-500 italic">Optional (N/A)</span>}
              </p>
            </div>
            <button
              onClick={() => onEditField('returnDate')}
              className="p-1 text-slate-400 hover:text-white rounded-md hover:bg-slate-700"
            >
              <Edit2 className="w-3 h-3" />
            </button>
          </div>
        </div>

        {/* Passengers & Names */}
        <div className="p-2.5 rounded-xl bg-slate-800/40 border border-slate-800 hover:border-slate-700 transition-colors flex items-center justify-between">
          <div>
            <p className="text-[11px] text-slate-400 flex items-center gap-1">
              <Users className="w-3 h-3 text-sky-400" /> Passengers ({booking.passengersCount || 1})
            </p>
            <p className="text-xs font-semibold text-white truncate max-w-[200px]">
              {booking.passengerNames?.length ? (
                booking.passengerNames.join(', ')
              ) : (
                <span className="text-amber-400/90 italic">Names missing</span>
              )}
            </p>
          </div>
          <button
            onClick={() => onEditField('passengerNames')}
            className="p-1 text-slate-400 hover:text-white rounded-md hover:bg-slate-700"
          >
            <Edit2 className="w-3 h-3" />
          </button>
        </div>

        {/* Seat / Class & Budget */}
        <div className="grid grid-cols-2 gap-2">
          {/* Class */}
          <div className="p-2.5 rounded-xl bg-slate-800/40 border border-slate-800 hover:border-slate-700 transition-colors flex items-center justify-between">
            <div>
              <p className="text-[11px] text-slate-400 flex items-center gap-1">
                <Armchair className="w-3 h-3 text-purple-400" /> Class
              </p>
              <p className="text-xs font-semibold text-white truncate max-w-[100px]">
                {booking.classPreference || <span className="text-amber-400/90 italic">Missing</span>}
              </p>
            </div>
            <button
              onClick={() => onEditField('classPreference')}
              className="p-1 text-slate-400 hover:text-white rounded-md hover:bg-slate-700"
            >
              <Edit2 className="w-3 h-3" />
            </button>
          </div>

          {/* Budget (Optional) */}
          <div className="p-2.5 rounded-xl bg-slate-800/40 border border-slate-800 hover:border-slate-700 transition-colors flex items-center justify-between">
            <div>
              <p className="text-[11px] text-slate-400 flex items-center gap-1">
                <DollarSign className="w-3 h-3 text-emerald-400" /> Budget
              </p>
              <p className="text-xs font-medium text-slate-300">
                {booking.budget || <span className="text-slate-500 italic">Optional</span>}
              </p>
            </div>
            <button
              onClick={() => onEditField('budget')}
              className="p-1 text-slate-400 hover:text-white rounded-md hover:bg-slate-700"
            >
              <Edit2 className="w-3 h-3" />
            </button>
          </div>
        </div>
      </div>

      {/* Structured Output Preview Box */}
      {isAllRequiredFilled && (
        <div className="bg-gradient-to-br from-indigo-950/80 to-slate-900 border border-indigo-500/30 rounded-xl p-4 shadow-lg text-xs space-y-2">
          <div className="flex items-center justify-between text-indigo-300 font-bold border-b border-indigo-500/20 pb-2">
            <span className="flex items-center gap-1.5">
              <CheckCircle2 className="w-4 h-4 text-emerald-400" /> Booking Summary Ready
            </span>
            <span className="text-[10px] bg-emerald-500/20 text-emerald-300 px-2 py-0.5 rounded-md uppercase tracking-wider font-semibold">
              Complete
            </span>
          </div>

          <div className="font-mono text-[11px] text-slate-200 space-y-1 bg-slate-950/60 p-3 rounded-lg border border-slate-800/80">
            <p className="font-bold text-sky-400">Booking Summary:</p>
            <p>- Travel Type: {booking.travelType}</p>
            <p>- From: {booking.from}</p>
            <p>- To: {booking.to}</p>
            <p>- Date: {booking.travelDate}</p>
            <p>- Return Date: {booking.returnDate || 'N/A'}</p>
            <p>- Passengers: {booking.passengersCount || 1} ({(booking.passengerNames || []).join(', ')})</p>
            <p>- Class: {booking.classPreference}</p>
            <p>- Budget: {booking.budget || 'Not specified'}</p>
          </div>

          <p className="italic text-slate-400 text-[11px]">
            Ask: "Please confirm these details by replying 'Confirm' or tell me what you'd like to change."
          </p>

          {!booking.isConfirmed && (
            <button
              onClick={onConfirmBooking}
              className="w-full mt-2 py-2.5 px-4 bg-emerald-600 hover:bg-emerald-500 text-white font-bold rounded-lg shadow-md transition-all flex items-center justify-center space-x-2"
            >
              <Check className="w-4 h-4" />
              <span>Confirm & Issue Ticket</span>
            </button>
          )}
        </div>
      )}
    </div>
  );
};
