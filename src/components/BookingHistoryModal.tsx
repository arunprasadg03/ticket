import React from 'react';
import { ConfirmedBooking } from '../types';
import { X, Ticket, Plane, Train, Bus, ExternalLink, Calendar, Trash2 } from 'lucide-react';

interface BookingHistoryModalProps {
  bookings: ConfirmedBooking[];
  onSelectBooking: (booking: ConfirmedBooking) => void;
  onClearHistory: () => void;
  onClose: () => void;
}

export const BookingHistoryModal: React.FC<BookingHistoryModalProps> = ({
  bookings,
  onSelectBooking,
  onClearHistory,
  onClose,
}) => {
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/80 backdrop-blur-sm animate-fadeIn">
      <div className="bg-slate-900 border border-slate-800 rounded-3xl max-w-2xl w-full p-6 shadow-2xl relative text-slate-100 flex flex-col max-h-[85vh]">
        {/* Modal Header */}
        <div className="flex items-center justify-between border-b border-slate-800 pb-4">
          <div className="flex items-center space-x-2">
            <div className="p-2 rounded-xl bg-sky-500/10 text-sky-400">
              <Ticket className="w-5 h-5" />
            </div>
            <div>
              <h3 className="text-base font-bold text-white">My Confirmed Bookings</h3>
              <p className="text-xs text-slate-400">All saved e-tickets and boarding passes</p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="p-1.5 text-slate-400 hover:text-white rounded-lg hover:bg-slate-800 transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Bookings List */}
        <div className="flex-1 overflow-y-auto py-4 space-y-3">
          {bookings.length === 0 ? (
            <div className="text-center py-12 text-slate-400 space-y-2">
              <Ticket className="w-12 h-12 mx-auto text-slate-600 stroke-[1.5]" />
              <p className="text-sm font-semibold">No Bookings Yet</p>
              <p className="text-xs text-slate-500">
                Complete a booking conversation with the assistant to see your e-tickets here.
              </p>
            </div>
          ) : (
            bookings.map((b) => {
              const getIcon = () => {
                if (b.travelType === 'Flight') return <Plane className="w-4 h-4 text-sky-400" />;
                if (b.travelType === 'Train') return <Train className="w-4 h-4 text-amber-400" />;
                return <Bus className="w-4 h-4 text-emerald-400" />;
              };

              return (
                <div
                  key={b.id}
                  onClick={() => onSelectBooking(b)}
                  className="bg-slate-950/80 hover:bg-slate-800/80 border border-slate-800 hover:border-slate-700 rounded-2xl p-4 transition-all cursor-pointer flex items-center justify-between group"
                >
                  <div className="flex items-center space-x-3">
                    <div className="p-2.5 bg-slate-900 rounded-xl border border-slate-800">
                      {getIcon()}
                    </div>
                    <div>
                      <div className="flex items-center space-x-2">
                        <span className="font-bold text-sm text-white">
                          {b.from} → {b.to}
                        </span>
                        <span className="text-[10px] font-semibold px-2 py-0.5 rounded-md bg-emerald-500/10 text-emerald-400 border border-emerald-500/20">
                          {b.status}
                        </span>
                      </div>
                      <p className="text-xs text-slate-400 mt-0.5">
                        {b.travelType} • {b.travelDate} • {b.classPreference} • {(b.passengerNames || []).join(', ')}
                      </p>
                      <p className="text-[10px] text-slate-500 font-mono mt-0.5">PNR: {b.pnr}</p>
                    </div>
                  </div>

                  <div className="flex items-center space-x-2 text-slate-400 group-hover:text-sky-400 transition-colors">
                    <span className="text-xs font-semibold hidden sm:inline">View Ticket</span>
                    <ExternalLink className="w-4 h-4" />
                  </div>
                </div>
              );
            })
          )}
        </div>

        {/* Footer */}
        {bookings.length > 0 && (
          <div className="border-t border-slate-800 pt-3 flex items-center justify-between text-xs">
            <button
              onClick={onClearHistory}
              className="text-rose-400 hover:text-rose-300 font-medium flex items-center space-x-1"
            >
              <Trash2 className="w-3.5 h-3.5" />
              <span>Clear History</span>
            </button>
            <span className="text-slate-500">{bookings.length} Saved Ticket(s)</span>
          </div>
        )}
      </div>
    </div>
  );
};
