import React, { useState, useEffect } from 'react';
import { Header } from './components/Header';
import { ChatInterface } from './components/ChatInterface';
import { BookingStatePanel } from './components/BookingStatePanel';
import { ConfirmedTicketModal } from './components/ConfirmedTicketModal';
import { BookingHistoryModal } from './components/BookingHistoryModal';
import { InteractiveFormModal } from './components/InteractiveFormModal';
import { BookingData, ChatMessage, ConfirmedBooking, TravelType } from './types';
import {
  auth,
  loginWithGoogle,
  logoutUser,
  saveBookingToFirestore,
  deleteBookingFromFirestore,
  subscribeToBookings,
  testFirestoreConnection,
} from './lib/firebase';
import { onAuthStateChanged, User as FirebaseUser } from 'firebase/auth';

const INITIAL_BOOKING_STATE: BookingData = {
  travelType: null,
  from: null,
  to: null,
  travelDate: null,
  returnDate: null,
  passengersCount: null,
  passengerNames: null,
  classPreference: null,
  budget: null,
  isReadyForConfirmation: false,
  isConfirmed: false,
};

export default function App() {
  const [currentBooking, setCurrentBooking] = useState<BookingData>(INITIAL_BOOKING_STATE);
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [isLoading, setIsLoading] = useState<boolean>(false);
  const [currentUser, setCurrentUser] = useState<FirebaseUser | null>(null);

  // Saved confirmed bookings history
  const [savedBookings, setSavedBookings] = useState<ConfirmedBooking[]>(() => {
    try {
      const stored = localStorage.getItem('ai_ticket_saved_bookings');
      return stored ? JSON.parse(stored) : [];
    } catch {
      return [];
    }
  });

  // Modal states
  const [activeTicket, setActiveTicket] = useState<ConfirmedBooking | null>(null);
  const [showHistoryModal, setShowHistoryModal] = useState<boolean>(false);
  const [showQuickFormModal, setShowQuickFormModal] = useState<boolean>(false);
  const [editFocusField, setEditFocusField] = useState<keyof BookingData | null>(null);

  // Test Firestore Connection on boot
  useEffect(() => {
    testFirestoreConnection();
  }, []);

  // Listen for Auth state
  useEffect(() => {
    const unsubscribeAuth = onAuthStateChanged(auth, (user) => {
      setCurrentUser(user);
    });
    return () => unsubscribeAuth();
  }, []);

  // Subscribe to real-time Firestore bookings
  useEffect(() => {
    const unsubscribeFirestore = subscribeToBookings((firestoreBookings) => {
      if (firestoreBookings && firestoreBookings.length > 0) {
        setSavedBookings(firestoreBookings);
      }
    });

    return () => {
      if (unsubscribeFirestore) unsubscribeFirestore();
    };
  }, [currentUser]);

  // Sync saved bookings with localStorage as client cache fallback
  useEffect(() => {
    try {
      localStorage.setItem('ai_ticket_saved_bookings', JSON.stringify(savedBookings));
    } catch (e) {
      console.error(e);
    }
  }, [savedBookings]);

  // Initial greeting message
  useEffect(() => {
    const greeting: ChatMessage = {
      id: 'msg-0',
      role: 'assistant',
      content: `Hello! I am your AI Ticket Booking Assistant. ✈️🚆🚌

I will help you book your ticket step-by-step. I can assist with Flights, Trains, and Buses!

Where would you like to travel, or what travel mode do you prefer?`,
      timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
    };
    setMessages([greeting]);
  }, []);

  // Send message to AI endpoint
  const handleSendMessage = async (userText: string) => {
    const now = new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
    const userMsg: ChatMessage = {
      id: `user-${Date.now()}`,
      role: 'user',
      content: userText,
      timestamp: now,
    };

    const newMessages = [...messages, userMsg];
    setMessages(newMessages);
    setIsLoading(true);

    try {
      const response = await fetch('/api/chat', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          messages: newMessages.map((m) => ({ role: m.role, content: m.content })),
          currentBooking,
        }),
      });

      const data = await response.json();

      if (data.extractedBooking) {
        const updatedBooking: BookingData = {
          ...currentBooking,
          ...data.extractedBooking,
        };
        setCurrentBooking(updatedBooking);

        // If user confirmed
        if (data.extractedBooking.isConfirmed && !currentBooking.isConfirmed) {
          issueConfirmedTicket(updatedBooking);
        }
      }

      const assistantMsg: ChatMessage = {
        id: `ast-${Date.now()}`,
        role: 'assistant',
        content: data.assistantMessage || 'How else can I assist with your booking?',
        timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
        isSummaryMessage: data.assistantMessage?.includes('Booking Summary:'),
      };

      setMessages((prev) => [...prev, assistantMsg]);
    } catch (error) {
      console.error(error);
      const errorMsg: ChatMessage = {
        id: `err-${Date.now()}`,
        role: 'assistant',
        content: 'I apologize, I encountered a temporary connection issue. Please try again.',
        timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
      };
      setMessages((prev) => [...prev, errorMsg]);
    } finally {
      setIsLoading(false);
    }
  };

  // Explicit confirmation trigger button
  const handleExplicitConfirm = () => {
    handleSendMessage('Confirm');
  };

  // Helper to construct official ticket record and save to Firestore
  const issueConfirmedTicket = async (b: BookingData) => {
    const pnr = Math.random().toString(36).substring(2, 8).toUpperCase();
    const count = b.passengersCount || 1;
    const seatsArray = Array.from({ length: count }, (_, i) => `${12 + i}${['A', 'B', 'C', 'D'][i % 4]}`);

    const newTicket: ConfirmedBooking = {
      ...b,
      id: `ticket-${Date.now()}`,
      pnr,
      bookedAt: new Date().toLocaleString(),
      status: 'CONFIRMED',
      seats: seatsArray,
      totalAmount: b.budget || '$340.00',
      gate: b.travelType === 'Flight' ? 'Terminal 2 • Gate B14' : b.travelType === 'Train' ? 'Platform 4' : 'Bay 7',
      boardingTime: '08:30 AM',
    };

    setSavedBookings((prev) => [newTicket, ...prev]);
    setActiveTicket(newTicket);

    // Save synchronously to Firestore
    await saveBookingToFirestore(newTicket);
  };

  // Reset Session
  const handleNewBooking = () => {
    setCurrentBooking(INITIAL_BOOKING_STATE);
    const greeting: ChatMessage = {
      id: `msg-${Date.now()}`,
      role: 'assistant',
      content: `Session reset! Ready for your next trip. ✈️🚆🚌\n\nWhere would you like to go today?`,
      timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
    };
    setMessages([greeting]);
  };

  // Edit field directly from panel
  const handleEditField = (fieldKey: keyof BookingData) => {
    setEditFocusField(fieldKey);
    setShowQuickFormModal(true);
  };

  const handleUpdateBookingFromForm = (updatedFields: Partial<BookingData>) => {
    const updated = { ...currentBooking, ...updatedFields };
    setCurrentBooking(updated);

    // Prompt assistant to acknowledge changes
    const changeSummary = Object.entries(updatedFields)
      .map(([k, v]) => `${k}: ${v}`)
      .join(', ');

    handleSendMessage(`I updated my details: ${changeSummary}`);
  };

  const handleClearHistory = async () => {
    for (const booking of savedBookings) {
      if (booking.id) {
        await deleteBookingFromFirestore(booking.id);
      }
    }
    setSavedBookings([]);
  };

  return (
    <div className="min-h-screen bg-slate-950 text-slate-100 flex flex-col font-sans selection:bg-indigo-500 selection:text-white">
      {/* Top Header */}
      <Header
        onNewBooking={handleNewBooking}
        onOpenHistory={() => setShowHistoryModal(true)}
        onOpenQuickForm={() => {
          setEditFocusField(null);
          setShowQuickFormModal(true);
        }}
        savedBookingsCount={savedBookings.length}
        currentUser={currentUser}
        onLogin={loginWithGoogle}
        onLogout={logoutUser}
      />

      {/* Main Layout Grid */}
      <main className="flex-1 max-w-7xl w-full mx-auto p-4 sm:p-6 lg:p-8 grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Left / Main: Chat Conversation (7 cols) */}
        <section className="lg:col-span-7 xl:col-span-8">
          <ChatInterface
            messages={messages}
            onSendMessage={handleSendMessage}
            isLoading={isLoading}
            booking={currentBooking}
            onConfirmBooking={handleExplicitConfirm}
          />
        </section>

        {/* Right / Side: Booking Live Tracker & Checklist (5 cols) */}
        <section className="lg:col-span-5 xl:col-span-4 sticky top-20">
          <BookingStatePanel
            booking={currentBooking}
            onEditField={handleEditField}
            onConfirmBooking={handleExplicitConfirm}
            onQuickSelectTravelType={(type: TravelType) => {
              handleSendMessage(`I want to book a ${type}`);
            }}
          />
        </section>
      </main>

      {/* Confirmed E-Ticket Modal */}
      {activeTicket && (
        <ConfirmedTicketModal
          booking={activeTicket}
          onClose={() => setActiveTicket(null)}
        />
      )}

      {/* Booking History Modal */}
      {showHistoryModal && (
        <BookingHistoryModal
          bookings={savedBookings}
          onSelectBooking={(ticket) => {
            setActiveTicket(ticket);
            setShowHistoryModal(false);
          }}
          onClearHistory={handleClearHistory}
          onClose={() => setShowHistoryModal(false)}
        />
      )}

      {/* Interactive Form Editor Modal */}
      {showQuickFormModal && (
        <InteractiveFormModal
          booking={currentBooking}
          onUpdateBooking={handleUpdateBookingFromForm}
          onClose={() => setShowQuickFormModal(false)}
          initialFocusField={editFocusField}
        />
      )}
    </div>
  );
}

