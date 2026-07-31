import React, { useState } from 'react';
import { BookingData, TravelType } from '../types';
import { POPULAR_CITIES, CLASS_OPTIONS } from '../data/popularData';
import { X, SlidersHorizontal, Calendar, Users, DollarSign, Check, MapPin } from 'lucide-react';

interface InteractiveFormModalProps {
  booking: BookingData;
  onUpdateBooking: (updated: Partial<BookingData>) => void;
  onClose: () => void;
  initialFocusField?: keyof BookingData | null;
}

export const InteractiveFormModal: React.FC<InteractiveFormModalProps> = ({
  booking,
  onUpdateBooking,
  onClose,
  initialFocusField,
}) => {
  const [formData, setFormData] = useState<BookingData>({
    travelType: booking.travelType || 'Flight',
    from: booking.from || '',
    to: booking.to || '',
    travelDate: booking.travelDate || '',
    returnDate: booking.returnDate || '',
    passengersCount: booking.passengersCount || 1,
    passengerNames: booking.passengerNames || [''],
    classPreference: booking.classPreference || 'Economy',
    budget: booking.budget || '',
  });

  const [dateError, setDateError] = useState<string | null>(null);

  const todayIso = new Date().toISOString().split('T')[0];

  const handlePassengerNameChange = (index: number, val: string) => {
    const updated = [...(formData.passengerNames || [])];
    updated[index] = val;
    setFormData({ ...formData, passengerNames: updated });
  };

  const handlePassengersCountChange = (count: number) => {
    const newCount = Math.max(1, count);
    const currentNames = [...(formData.passengerNames || [])];

    while (currentNames.length < newCount) {
      currentNames.push('');
    }
    const trimmedNames = currentNames.slice(0, newCount);

    setFormData({
      ...formData,
      passengersCount: newCount,
      passengerNames: trimmedNames,
    });
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();

    // Validate travelDate if filled
    if (formData.travelDate && formData.travelDate < todayIso) {
      setDateError(`Travel date cannot be in the past (must be on or after ${todayIso}).`);
      return;
    }

    setDateError(null);
    onUpdateBooking(formData);
    onClose();
  };

  const availableClasses = CLASS_OPTIONS[formData.travelType || 'Flight'] || CLASS_OPTIONS['Flight'];

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/80 backdrop-blur-sm animate-fadeIn">
      <div className="bg-slate-900 border border-slate-800 rounded-3xl max-w-lg w-full p-6 shadow-2xl relative text-slate-100 flex flex-col max-h-[90vh]">
        {/* Header */}
        <div className="flex items-center justify-between border-b border-slate-800 pb-4">
          <div className="flex items-center space-x-2">
            <div className="p-2 rounded-xl bg-indigo-500/10 text-indigo-400">
              <SlidersHorizontal className="w-5 h-5" />
            </div>
            <div>
              <h3 className="text-base font-bold text-white">Direct Field Editor</h3>
              <p className="text-xs text-slate-400">Specify or update your booking details directly</p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="p-1.5 text-slate-400 hover:text-white rounded-lg hover:bg-slate-800 transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Form Body */}
        <form onSubmit={handleSubmit} className="flex-1 overflow-y-auto py-4 space-y-4 pr-1">
          {/* Date Error Warning */}
          {dateError && (
            <div className="p-3 rounded-xl bg-rose-500/10 border border-rose-500/30 text-rose-300 text-xs font-semibold">
              {dateError}
            </div>
          )}

          {/* Travel Type */}
          <div>
            <label className="block text-xs font-semibold text-slate-300 mb-1.5">
              Travel Type
            </label>
            <div className="grid grid-cols-3 gap-2">
              {(['Flight', 'Train', 'Bus'] as TravelType[]).map((type) => (
                <button
                  type="button"
                  key={type}
                  onClick={() => setFormData({ ...formData, travelType: type, classPreference: CLASS_OPTIONS[type][0] })}
                  className={`py-2 px-3 rounded-xl text-xs font-semibold border transition-all ${
                    formData.travelType === type
                      ? 'bg-indigo-600 border-indigo-500 text-white shadow-md'
                      : 'bg-slate-800 border-slate-700 text-slate-300 hover:bg-slate-700'
                  }`}
                >
                  {type}
                </button>
              ))}
            </div>
          </div>

          {/* From & To */}
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-semibold text-slate-300 mb-1">
                Departure City (From)
              </label>
              <input
                type="text"
                list="popular-cities"
                placeholder="e.g. New York"
                value={formData.from || ''}
                onChange={(e) => setFormData({ ...formData, from: e.target.value })}
                className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3 py-2 text-xs text-white placeholder-slate-500 focus:border-indigo-500 outline-none"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-300 mb-1">
                Destination City (To)
              </label>
              <input
                type="text"
                list="popular-cities"
                placeholder="e.g. London"
                value={formData.to || ''}
                onChange={(e) => setFormData({ ...formData, to: e.target.value })}
                className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3 py-2 text-xs text-white placeholder-slate-500 focus:border-indigo-500 outline-none"
              />
            </div>

            <datalist id="popular-cities">
              {POPULAR_CITIES.map((c) => (
                <option key={c.code} value={c.city} />
              ))}
            </datalist>
          </div>

          {/* Travel Date & Return Date */}
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-semibold text-slate-300 mb-1">
                Travel Date
              </label>
              <input
                type="date"
                min={todayIso}
                value={formData.travelDate || ''}
                onChange={(e) => setFormData({ ...formData, travelDate: e.target.value })}
                className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3 py-2 text-xs text-white outline-none focus:border-indigo-500"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-300 mb-1">
                Return Date (Optional)
              </label>
              <input
                type="date"
                min={formData.travelDate || todayIso}
                value={formData.returnDate || ''}
                onChange={(e) => setFormData({ ...formData, returnDate: e.target.value })}
                className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3 py-2 text-xs text-white outline-none focus:border-indigo-500"
              />
            </div>
          </div>

          {/* Passengers Count & Names */}
          <div>
            <div className="flex items-center justify-between mb-1.5">
              <label className="text-xs font-semibold text-slate-300">
                Passengers
              </label>
              <div className="flex items-center space-x-2">
                <button
                  type="button"
                  onClick={() => handlePassengersCountChange((formData.passengersCount || 1) - 1)}
                  className="w-6 h-6 rounded-lg bg-slate-800 border border-slate-700 hover:bg-slate-700 text-xs font-bold"
                >
                  -
                </button>
                <span className="text-xs font-bold text-sky-400">
                  {formData.passengersCount || 1}
                </span>
                <button
                  type="button"
                  onClick={() => handlePassengersCountChange((formData.passengersCount || 1) + 1)}
                  className="w-6 h-6 rounded-lg bg-slate-800 border border-slate-700 hover:bg-slate-700 text-xs font-bold"
                >
                  +
                </button>
              </div>
            </div>

            {/* Names inputs */}
            <div className="space-y-2">
              {(formData.passengerNames || ['']).map((name, idx) => (
                <input
                  key={idx}
                  type="text"
                  placeholder={`Passenger ${idx + 1} Full Name`}
                  value={name}
                  onChange={(e) => handlePassengerNameChange(idx, e.target.value)}
                  className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3 py-2 text-xs text-white placeholder-slate-500 focus:border-indigo-500 outline-none"
                />
              ))}
            </div>
          </div>

          {/* Class Preference */}
          <div>
            <label className="block text-xs font-semibold text-slate-300 mb-1">
              Class / Seat Preference
            </label>
            <select
              value={formData.classPreference || availableClasses[0]}
              onChange={(e) => setFormData({ ...formData, classPreference: e.target.value })}
              className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3 py-2 text-xs text-white outline-none focus:border-indigo-500"
            >
              {availableClasses.map((cls) => (
                <option key={cls} value={cls}>
                  {cls}
                </option>
              ))}
            </select>
          </div>

          {/* Budget */}
          <div>
            <label className="block text-xs font-semibold text-slate-300 mb-1">
              Budget (Optional)
            </label>
            <input
              type="text"
              placeholder="e.g. $500, Flexible"
              value={formData.budget || ''}
              onChange={(e) => setFormData({ ...formData, budget: e.target.value })}
              className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3 py-2 text-xs text-white placeholder-slate-500 focus:border-indigo-500 outline-none"
            />
          </div>

          {/* Submit Action */}
          <div className="pt-2">
            <button
              type="submit"
              className="w-full py-2.5 bg-indigo-600 hover:bg-indigo-500 text-white text-xs font-bold rounded-xl shadow-md transition-colors flex items-center justify-center space-x-2"
            >
              <Check className="w-4 h-4" />
              <span>Apply Changes to Booking State</span>
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};
