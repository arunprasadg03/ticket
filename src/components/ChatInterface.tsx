import React, { useState, useRef, useEffect } from 'react';
import { ChatMessage, BookingData } from '../types';
import { QuickActionChips } from './QuickActionChips';
import {
  Send,
  Bot,
  User,
  Volume2,
  VolumeX,
  Mic,
  MicOff,
  Sparkles,
  CheckCircle2,
  AlertCircle,
} from 'lucide-react';

interface ChatInterfaceProps {
  messages: ChatMessage[];
  onSendMessage: (text: string) => void;
  isLoading: boolean;
  booking: BookingData;
  onConfirmBooking: () => void;
}

export const ChatInterface: React.FC<ChatInterfaceProps> = ({
  messages,
  onSendMessage,
  isLoading,
  booking,
  onConfirmBooking,
}) => {
  const [inputText, setInputText] = useState('');
  const [isSpeaking, setIsSpeaking] = useState(false);
  const [isListening, setIsListening] = useState(false);
  const messagesEndRef = useRef<HTMLDivElement>(null);

  // Auto scroll to bottom
  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages, isLoading]);

  // Handle Form Submit
  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!inputText.trim() || isLoading) return;
    onSendMessage(inputText.trim());
    setInputText('');
  };

  // Text-To-Speech for assistant last message
  const handleTTS = (text: string) => {
    if ('speechSynthesis' in window) {
      if (isSpeaking) {
        window.speechSynthesis.cancel();
        setIsSpeaking(false);
        return;
      }
      const utterance = new SpeechSynthesisUtterance(text);
      utterance.onend = () => setIsSpeaking(false);
      utterance.onerror = () => setIsSpeaking(false);
      setIsSpeaking(true);
      window.speechSynthesis.speak(utterance);
    }
  };

  // Voice Input (Speech Recognition)
  const handleMicClick = () => {
    const SpeechRecognition =
      (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition;

    if (!SpeechRecognition) {
      alert('Speech recognition is not supported in your browser.');
      return;
    }

    if (isListening) {
      setIsListening(false);
      return;
    }

    try {
      const recognition = new SpeechRecognition();
      recognition.lang = 'en-US';
      recognition.interimResults = false;

      recognition.onstart = () => setIsListening(true);
      recognition.onresult = (event: any) => {
        const transcript = event.results[0][0].transcript;
        setInputText(transcript);
        setIsListening(false);
      };
      recognition.onerror = () => setIsListening(false);
      recognition.onend = () => setIsListening(false);

      recognition.start();
    } catch (e) {
      console.error(e);
      setIsListening(false);
    }
  };

  return (
    <div className="flex flex-col h-[calc(100vh-5rem)] max-h-[850px] bg-slate-900 border border-slate-800 rounded-2xl shadow-xl overflow-hidden">
      {/* Chat Messages List */}
      <div className="flex-1 overflow-y-auto p-4 sm:p-6 space-y-4 scrollbar-thin scrollbar-thumb-slate-700">
        {messages.map((msg) => {
          const isAssistant = msg.role === 'assistant';
          const isSummary = msg.content.includes('Booking Summary:');

          return (
            <div
              key={msg.id}
              className={`flex items-start space-x-3 ${
                isAssistant ? '' : 'flex-row-reverse space-x-reverse'
              }`}
            >
              {/* Avatar */}
              <div
                className={`w-8 h-8 rounded-full flex items-center justify-center shrink-0 shadow-md ${
                  isAssistant
                    ? 'bg-gradient-to-br from-indigo-500 to-sky-500 text-white'
                    : 'bg-slate-700 text-slate-200'
                }`}
              >
                {isAssistant ? <Bot className="w-4 h-4" /> : <User className="w-4 h-4" />}
              </div>

              {/* Message Bubble */}
              <div
                className={`max-w-[85%] sm:max-w-[75%] rounded-2xl p-4 shadow-sm text-sm ${
                  isAssistant
                    ? isSummary
                      ? 'bg-indigo-950/80 border border-indigo-500/40 text-slate-100'
                      : 'bg-slate-800 border border-slate-700/60 text-slate-100'
                    : 'bg-indigo-600 text-white'
                }`}
              >
                {/* TTS button for assistant */}
                {isAssistant && (
                  <div className="flex items-center justify-between border-b border-slate-700/50 pb-1.5 mb-2">
                    <span className="text-[10px] font-semibold text-indigo-400 uppercase tracking-wider flex items-center gap-1">
                      <Sparkles className="w-3 h-3" /> Ticket Assistant
                    </span>
                    <button
                      onClick={() => handleTTS(msg.content)}
                      className="text-slate-400 hover:text-slate-200 transition-colors"
                      title="Listen to message"
                    >
                      {isSpeaking ? <VolumeX className="w-3.5 h-3.5" /> : <Volume2 className="w-3.5 h-3.5" />}
                    </button>
                  </div>
                )}

                {/* Message Content */}
                <div className="whitespace-pre-wrap leading-relaxed font-sans text-xs sm:text-sm">
                  {msg.content}
                </div>

                {/* Confirm Action Button if Summary */}
                {isAssistant && isSummary && !booking.isConfirmed && (
                  <div className="mt-3 pt-3 border-t border-indigo-500/30 flex flex-col sm:flex-row items-center justify-between gap-2">
                    <p className="text-[11px] text-indigo-300 font-medium italic">
                      Reply "Confirm" to complete booking
                    </p>
                    <button
                      onClick={onConfirmBooking}
                      className="w-full sm:w-auto px-4 py-1.5 bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-bold rounded-lg shadow-sm transition-all"
                    >
                      Confirm Booking
                    </button>
                  </div>
                )}

                <div
                  className={`text-[10px] mt-2 text-right ${
                    isAssistant ? 'text-slate-400' : 'text-indigo-200'
                  }`}
                >
                  {msg.timestamp}
                </div>
              </div>
            </div>
          );
        })}

        {/* Loading Indicator */}
        {isLoading && (
          <div className="flex items-start space-x-3">
            <div className="w-8 h-8 rounded-full bg-indigo-600 text-white flex items-center justify-center animate-pulse">
              <Bot className="w-4 h-4" />
            </div>
            <div className="bg-slate-800 border border-slate-700/60 rounded-2xl p-4 text-xs text-slate-300 flex items-center space-x-2">
              <div className="w-2 h-2 rounded-full bg-indigo-400 animate-bounce" />
              <div
                className="w-2 h-2 rounded-full bg-sky-400 animate-bounce"
                style={{ animationDelay: '0.15s' }}
              />
              <div
                className="w-2 h-2 rounded-full bg-emerald-400 animate-bounce"
                style={{ animationDelay: '0.3s' }}
              />
              <span className="ml-2 text-slate-400 font-medium">Analyzing booking details...</span>
            </div>
          </div>
        )}

        <div ref={messagesEndRef} />
      </div>

      {/* Quick Action Chips Bar */}
      <div className="border-t border-slate-800 bg-slate-950/60 px-4 pt-2">
        <QuickActionChips
          booking={booking}
          onSendChipPrompt={(prompt) => {
            onSendMessage(prompt);
          }}
          isLoading={isLoading}
        />
      </div>

      {/* Input Area */}
      <div className="p-3 sm:p-4 bg-slate-950 border-t border-slate-800">
        <form onSubmit={handleSubmit} className="flex items-center space-x-2">
          {/* Mic Button */}
          <button
            type="button"
            onClick={handleMicClick}
            className={`p-2.5 rounded-xl border transition-colors shrink-0 ${
              isListening
                ? 'bg-rose-600 text-white border-rose-500 animate-pulse'
                : 'bg-slate-800 hover:bg-slate-700 text-slate-300 border-slate-700'
            }`}
            title={isListening ? 'Listening...' : 'Voice Input'}
          >
            {isListening ? <MicOff className="w-4 h-4" /> : <Mic className="w-4 h-4" />}
          </button>

          {/* Textarea / Input */}
          <input
            type="text"
            value={inputText}
            onChange={(e) => setInputText(e.target.value)}
            placeholder="Type your booking details (e.g., 'Flight from NYC to London on August 15th for 2 passengers')..."
            className="flex-1 bg-slate-900 border border-slate-800 focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500 rounded-xl px-4 py-2.5 text-xs sm:text-sm text-slate-100 placeholder-slate-500 outline-none transition-all"
            disabled={isLoading}
          />

          {/* Send Button */}
          <button
            type="submit"
            disabled={!inputText.trim() || isLoading}
            className="p-2.5 bg-indigo-600 hover:bg-indigo-500 disabled:opacity-50 text-white rounded-xl shadow-md transition-colors shrink-0 font-medium"
          >
            <Send className="w-4 h-4" />
          </button>
        </form>
      </div>
    </div>
  );
};
