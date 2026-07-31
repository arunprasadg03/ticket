import React from 'react';
import { ConfirmedBooking } from '../types';
import {
  X,
  Plane,
  Train,
  Bus,
  QrCode,
  Download,
  Printer,
  CheckCircle2,
  Calendar,
  User,
  Armchair,
  MapPin,
  Share2,
} from 'lucide-react';

interface ConfirmedTicketModalProps {
  booking: ConfirmedBooking | null;
  onClose: () => void;
}

export const ConfirmedTicketModal: React.FC<ConfirmedTicketModalProps> = ({ booking, onClose }) => {
  if (!booking) return null;

  const getTravelIcon = () => {
    if (booking.travelType === 'Flight') return <Plane className="w-6 h-6 text-sky-400" />;
    if (booking.travelType === 'Train') return <Train className="w-6 h-6 text-amber-400" />;
    return <Bus className="w-6 h-6 text-emerald-400" />;
  };

  const handlePrint = () => {
    window.print();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/80 backdrop-blur-sm animate-fadeIn">
      <div className="bg-slate-900 border border-slate-800 rounded-3xl max-w-xl w-full p-6 shadow-2xl relative overflow-hidden text-slate-100 space-y-6">
        {/* Background glow */}
        <div className="absolute top-0 right-0 w-64 h-64 bg-indigo-500/10 rounded-full blur-3xl pointer-events-none" />

        {/* Modal Top Nav */}
        <div className="flex items-center justify-between border-b border-slate-800 pb-4">
          <div className="flex items-center space-x-2 text-emerald-400 font-bold text-sm">
            <CheckCircle2 className="w-5 h-5" />
            <span>Official Ticket Confirmed & Issued</span>
          </div>
          <button
            onClick={onClose}
            className="p-1.5 text-slate-400 hover:text-white rounded-lg hover:bg-slate-800 transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Boarding Pass Ticket Container */}
        <div className="bg-slate-950 border border-slate-800 rounded-2xl overflow-hidden shadow-inner print:bg-white print:text-slate-900">
          {/* Ticket Header Banner */}
          <div className="bg-gradient-to-r from-indigo-600 via-indigo-700 to-sky-600 p-4 text-white flex items-center justify-between">
            <div className="flex items-center space-x-3">
              <div className="p-2 bg-white/10 rounded-xl backdrop-blur-sm">{getTravelIcon()}</div>
              <div>
                <p className="text-xs font-semibold text-indigo-200 uppercase tracking-widest">
                  {booking.travelType} E-Ticket
                </p>
                <h3 className="text-lg font-bold">
                  {booking.from} → {booking.to}
                </h3>
              </div>
            </div>
            <div className="text-right">
              <p className="text-[10px] text-indigo-200 uppercase font-semibold">PNR / Reference</p>
              <p className="font-mono font-bold text-base tracking-widest text-amber-300">{booking.pnr}</p>
            </div>
          </div>

          {/* Ticket Body Content */}
          <div className="p-5 space-y-5">
            {/* Passenger & Class Info */}
            <div className="grid grid-cols-2 gap-4 pb-4 border-b border-slate-800">
              <div>
                <p className="text-[11px] text-slate-400 uppercase font-semibold flex items-center gap-1">
                  <User className="w-3 h-3 text-sky-400" /> Passenger(s)
                </p>
                <p className="text-xs font-bold text-white mt-1">
                  {(booking.passengerNames || []).join(', ') || 'Valued Traveler'}
                </p>
              </div>

              <div>
                <p className="text-[11px] text-slate-400 uppercase font-semibold flex items-center gap-1">
                  <Armchair className="w-3 h-3 text-purple-400" /> Class / Seat
                </p>
                <p className="text-xs font-bold text-white mt-1">
                  {booking.classPreference || 'Standard'} • Seats: {booking.seats?.join(', ') || 'Assigned at Check-in'}
                </p>
              </div>
            </div>

            {/* Travel Route & Times */}
            <div className="grid grid-cols-3 gap-2 text-center py-2 bg-slate-900/60 rounded-xl p-3 border border-slate-800">
              <div>
                <p className="text-[10px] text-slate-400 uppercase">Departure</p>
                <p className="text-sm font-extrabold text-white">{booking.from}</p>
                <p className="text-[10px] text-sky-400 font-medium">{booking.travelDate}</p>
              </div>

              <div className="flex flex-col items-center justify-center">
                <span className="text-[10px] text-slate-500 font-mono">DIRECT</span>
                <div className="w-full flex items-center my-1">
                  <div className="h-0.5 flex-1 bg-slate-700" />
                  <div className="p-1 rounded-full bg-indigo-600 text-white mx-1">
                    {getTravelIcon()}
                  </div>
                  <div className="h-0.5 flex-1 bg-slate-700" />
                </div>
                <span className="text-[10px] text-emerald-400 font-medium">
                  {booking.returnDate && booking.returnDate !== 'N/A' ? 'Round-Trip' : 'One-Way'}
                </span>
              </div>

              <div>
                <p className="text-[10px] text-slate-400 uppercase">Destination</p>
                <p className="text-sm font-extrabold text-white">{booking.to}</p>
                <p className="text-[10px] text-sky-400 font-medium">
                  {booking.returnDate && booking.returnDate !== 'N/A' ? booking.returnDate : 'Confirmed'}
                </p>
              </div>
            </div>

            {/* Gate / Platform & QR Code */}
            <div className="flex items-center justify-between pt-2">
              <div className="space-y-1 text-xs">
                <p className="text-slate-400">
                  <span className="font-semibold text-slate-200">Terminal/Gate:</span>{' '}
                  {booking.gate || 'T2 - Gate 14B'}
                </p>
                <p className="text-slate-400">
                  <span className="font-semibold text-slate-200">Boarding Time:</span>{' '}
                  {booking.boardingTime || '08:30 AM'}
                </p>
                <p className="text-slate-400">
                  <span className="font-semibold text-slate-200">Status:</span>{' '}
                  <span className="text-emerald-400 font-bold">{booking.status}</span>
                </p>
              </div>

              {/* QR Code graphic */}
              <div className="p-2 bg-white rounded-xl shadow-md border border-slate-300 text-slate-900 flex flex-col items-center">
                <QrCode className="w-12 h-12 text-slate-900" />
                <span className="text-[8px] font-mono mt-1 font-bold text-slate-700">
                  {booking.pnr}
                </span>
              </div>
            </div>
          </div>
        </div>

        {/* Modal Action Buttons */}
        <div className="flex items-center justify-end space-x-3 pt-2">
          <button
            onClick={handlePrint}
            className="px-4 py-2 bg-slate-800 hover:bg-slate-700 text-slate-200 text-xs font-semibold rounded-xl border border-slate-700 flex items-center space-x-2 transition-colors"
          >
            <Printer className="w-4 h-4" />
            <span>Print E-Ticket</span>
          </button>

          <button
            onClick={onClose}
            className="px-5 py-2 bg-indigo-600 hover:bg-indigo-500 text-white text-xs font-bold rounded-xl shadow-lg transition-colors"
          >
            Done
          </button>
        </div>
      </div>
    </div>
  );
};
