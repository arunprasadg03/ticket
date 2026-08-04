import React from 'react';
import { Plane, Ticket, RotateCcw, Sparkles, SlidersHorizontal, LogIn, LogOut, User } from 'lucide-react';
import { User as FirebaseUser } from 'firebase/auth';

interface HeaderProps {
  onNewBooking: () => void;
  onOpenHistory: () => void;
  onOpenQuickForm: () => void;
  savedBookingsCount: number;
  currentUser: FirebaseUser | null;
  onLogin: () => void;
  onLogout: () => void;
}

export const Header: React.FC<HeaderProps> = ({
  onNewBooking,
  onOpenHistory,
  onOpenQuickForm,
  savedBookingsCount,
  currentUser,
  onLogin,
  onLogout,
}) => {
  return (
    <header className="sticky top-0 z-30 bg-slate-900/95 backdrop-blur-md border-b border-slate-800 text-slate-100 shadow-md">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between">
        {/* Logo & Branding */}
        <div className="flex items-center space-x-3">
          <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-indigo-500 to-sky-500 flex items-center justify-center text-white shadow-lg shadow-indigo-500/20">
            <Plane className="w-5 h-5" />
          </div>
          <div>
            <div className="flex items-center space-x-2">
              <h1 className="text-lg font-bold tracking-tight text-white">AI Ticket Booking Assistant</h1>
              <span className="inline-flex items-center px-2 py-0.5 rounded-full text-xs font-semibold bg-emerald-500/10 text-emerald-400 border border-emerald-500/20">
                <Sparkles className="w-3 h-3 mr-1" /> Firestore Sync
              </span>
            </div>
            <p className="text-xs text-slate-400 hidden sm:block">
              Flights, Trains & Buses • Intelligent Detail Verification
            </p>
          </div>
        </div>

        {/* Action Buttons */}
        <div className="flex items-center space-x-2">
          {currentUser ? (
            <div className="flex items-center space-x-2 mr-2">
              <div className="flex items-center space-x-1.5 px-2.5 py-1 rounded-lg bg-slate-800 border border-slate-700/60 text-xs text-slate-200">
                {currentUser.photoURL ? (
                  <img src={currentUser.photoURL} alt="Avatar" className="w-4 h-4 rounded-full" />
                ) : (
                  <User className="w-3.5 h-3.5 text-indigo-400" />
                )}
                <span className="hidden lg:inline font-medium truncate max-w-[100px]">
                  {currentUser.displayName || currentUser.email || 'User'}
                </span>
              </div>
              <button
                onClick={onLogout}
                className="p-1.5 rounded-lg text-slate-400 hover:text-white bg-slate-800 hover:bg-slate-700 transition-colors border border-slate-700/60"
                title="Sign Out"
              >
                <LogOut className="w-3.5 h-3.5" />
              </button>
            </div>
          ) : (
            <button
              onClick={onLogin}
              className="inline-flex items-center px-3 py-1.5 rounded-lg text-xs font-medium text-slate-200 bg-slate-800 hover:bg-slate-700 transition-colors border border-slate-700/60 mr-1"
            >
              <LogIn className="w-3.5 h-3.5 mr-1.5 text-indigo-400" />
              <span>Sign In</span>
            </button>
          )}

          <button
            onClick={onOpenQuickForm}
            className="hidden md:inline-flex items-center px-3 py-1.5 rounded-lg text-xs font-medium text-slate-300 bg-slate-800 hover:bg-slate-700 hover:text-white transition-colors border border-slate-700/60"
            title="Open Interactive Form Editor"
          >
            <SlidersHorizontal className="w-3.5 h-3.5 mr-1.5" />
            Quick Form
          </button>

          <button
            onClick={onOpenHistory}
            className="relative inline-flex items-center px-3 py-1.5 rounded-lg text-xs font-medium text-slate-300 bg-slate-800 hover:bg-slate-700 hover:text-white transition-colors border border-slate-700/60"
          >
            <Ticket className="w-3.5 h-3.5 mr-1.5 text-sky-400" />
            <span>My Bookings</span>
            {savedBookingsCount > 0 && (
              <span className="ml-1.5 px-1.5 py-0.2 rounded-full text-[10px] font-bold bg-sky-500 text-white">
                {savedBookingsCount}
              </span>
            )}
          </button>

          <button
            onClick={onNewBooking}
            className="inline-flex items-center px-3.5 py-1.5 rounded-lg text-xs font-semibold text-white bg-indigo-600 hover:bg-indigo-500 transition-colors shadow-sm"
          >
            <RotateCcw className="w-3.5 h-3.5 mr-1.5" />
            New Session
          </button>
        </div>
      </div>
    </header>
  );
};

