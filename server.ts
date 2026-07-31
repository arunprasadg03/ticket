import express from 'express';
import path from 'path';
import { createServer as createViteServer } from 'vite';
import { GoogleGenAI, Type } from '@google/genai';
import dotenv from 'dotenv';

dotenv.config();

const app = express();
const PORT = 3000;

app.use(express.json());

// Initialize Gemini SDK lazily / safely
let aiClient: GoogleGenAI | null = null;
function getGenAI(): GoogleGenAI | null {
  if (!aiClient && process.env.GEMINI_API_KEY) {
    aiClient = new GoogleGenAI({
      apiKey: process.env.GEMINI_API_KEY,
      httpOptions: {
        headers: {
          'User-Agent': 'aistudio-build',
        },
      },
    });
  }
  return aiClient;
}

// API Health
app.get('/api/health', (req, res) => {
  res.json({ status: 'ok', time: new Date().toISOString() });
});

// Main AI Chat & Extraction Endpoint
app.post('/api/chat', async (req, res) => {
  try {
    const { messages, currentBooking } = req.body;
    const today = new Date().toISOString().split('T')[0]; // Current date e.g. 2026-07-31

    const ai = getGenAI();

    // Context formatting for prompt
    const historyText = messages
      .slice(-10)
      .map((m: any) => `${m.role === 'user' ? 'User' : 'Assistant'}: ${m.content}`)
      .join('\n');

    const currentBookingText = JSON.stringify(currentBooking || {}, null, 2);

    const systemInstruction = `
You are an AI Ticket Booking Assistant.
Current Date: ${today}.

Task:
Help the user book a ticket by collecting all required information and confirming details before booking.

Required Information:
1. Travel type (Flight/Train/Bus)
2. From (Departure City)
3. To (Destination City)
4. Travel Date (Must be on or after ${today})
5. Return Date (Optional/If applicable, e.g. "One-Way" or a date on/after Travel Date)
6. Number of Passengers
7. Passenger Names (Must collect name for each passenger)
8. Seat/Class Preference (e.g., Economy, Business, First Class, AC 1st, Sleeper, Window, Aisle)
9. Budget (Optional, e.g. "$300", "Flexible")

Rules:
- Ask ONLY for missing information. Do NOT ask for information that is already provided in currentBooking or recent messages.
- Never assume missing values.
- Validate dates: reject any travel date before ${today}.
- Be polite and concise.
- Summarize all booking details before confirmation as soon as all required fields are present.

When all required fields (Travel type, From, To, Travel Date, Passengers, Passenger Names, Class) are collected and valid, format your assistantMessage strictly as follows:

Booking Summary:
- Travel Type: [Travel Type]
- From: [Departure City]
- To: [Destination City]
- Date: [Travel Date]
- Return Date: [Return Date or N/A]
- Passengers: [Count] ([Names separated by commas])
- Class: [Class Preference]
- Budget: [Budget or Not specified]

Ask:
"Please confirm these details by replying 'Confirm' or tell me what you'd like to change."

If user explicitly confirms (e.g. says "Confirm", "Yes", "Proceed", "Book it"):
Set isConfirmed to true in extractedBooking, and reply with a warm confirmation message stating the ticket has been officially issued and a boarding pass is generated.

Return a JSON object conforming to the schema.
`;

    if (!ai) {
      // Fallback response generator if GEMINI_API_KEY is missing
      const fallbackExtracted = extractBookingFallback(messages, currentBooking, today);
      return res.json(fallbackExtracted);
    }

    const response = await ai.models.generateContent({
      model: 'gemini-3.6-flash',
      contents: [
        {
          text: `Current Booking State so far:\n${currentBookingText}\n\nConversation History:\n${historyText}\n\nPlease analyze the latest user message, update the extracted booking fields accurately, validate dates, and produce the concise assistant message.`,
        },
      ],
      config: {
        systemInstruction,
        temperature: 0.2,
        responseMimeType: 'application/json',
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            assistantMessage: { type: Type.STRING },
            extractedBooking: {
              type: Type.OBJECT,
              properties: {
                travelType: { type: Type.STRING, description: 'Flight, Train, Bus, or null' },
                from: { type: Type.STRING, description: 'Departure city or null' },
                to: { type: Type.STRING, description: 'Destination city or null' },
                travelDate: { type: Type.STRING, description: 'YYYY-MM-DD or readable date' },
                returnDate: { type: Type.STRING, description: 'YYYY-MM-DD or N/A or null' },
                passengersCount: { type: Type.INTEGER, description: 'Number of passengers' },
                passengerNames: {
                  type: Type.ARRAY,
                  items: { type: Type.STRING },
                  description: 'List of passenger full names',
                },
                classPreference: { type: Type.STRING, description: 'Class or seat preference' },
                budget: { type: Type.STRING, description: 'Budget if specified or Not specified' },
                isReadyForConfirmation: {
                  type: Type.BOOLEAN,
                  description: 'True when all mandatory fields are gathered',
                },
                isConfirmed: {
                  type: Type.BOOLEAN,
                  description: 'True when user confirmed the summary',
                },
                dateValidationError: {
                  type: Type.STRING,
                  description: 'Explanation if a date is invalid (e.g., past date)',
                },
              },
            },
          },
          required: ['assistantMessage', 'extractedBooking'],
        },
      },
    });

    const responseText = response.text || '';
    const parsed = JSON.parse(responseText);

    res.json(parsed);
  } catch (error: any) {
    console.error('Error in /api/chat:', error);
    // Robust fallback
    const fallbackExtracted = extractBookingFallback(
      req.body.messages || [],
      req.body.currentBooking || {},
      new Date().toISOString().split('T')[0]
    );
    res.json(fallbackExtracted);
  }
});

// Helper programmatically parsing rule fallback
function extractBookingFallback(messages: any[], current: any, today: string) {
  const lastUserMsg = [...messages].reverse().find((m) => m.role === 'user')?.content || '';
  const lowerMsg = lastUserMsg.toLowerCase();

  const booking = {
    travelType: current.travelType || null,
    from: current.from || null,
    to: current.to || null,
    travelDate: current.travelDate || null,
    returnDate: current.returnDate || null,
    passengersCount: current.passengersCount || null,
    passengerNames: current.passengerNames || null,
    classPreference: current.classPreference || null,
    budget: current.budget || null,
    isReadyForConfirmation: false,
    isConfirmed: false,
    dateValidationError: null as string | null,
  };

  // Detect Travel Type
  if (lowerMsg.includes('flight') || lowerMsg.includes('fly') || lowerMsg.includes('plane')) {
    booking.travelType = 'Flight';
  } else if (lowerMsg.includes('train') || lowerMsg.includes('rail')) {
    booking.travelType = 'Train';
  } else if (lowerMsg.includes('bus') || lowerMsg.includes('coach')) {
    booking.travelType = 'Bus';
  }

  // Detect Confirmation
  if (
    lowerMsg === 'confirm' ||
    lowerMsg.includes('yes confirm') ||
    lowerMsg.includes('confirm booking') ||
    lowerMsg.includes('proceed with booking')
  ) {
    if (booking.travelType && booking.from && booking.to && booking.travelDate && booking.passengerNames?.length) {
      booking.isConfirmed = true;
      return {
        assistantMessage: `🎉 Great news! Your booking has been confirmed successfully.\n\nTicket & Boarding Pass issued!\nBooking Reference (PNR): ${Math.random().toString(36).substring(2, 9).toUpperCase()}\n\nThank you for booking with AI Ticket Assistant! Have a safe journey!`,
        extractedBooking: booking,
      };
    }
  }

  // Detect missing fields list
  const missing: string[] = [];
  if (!booking.travelType) missing.push('Travel type (Flight/Train/Bus)');
  if (!booking.from) missing.push('Departure city (From)');
  if (!booking.to) missing.push('Destination city (To)');
  if (!booking.travelDate) missing.push('Travel date');
  if (!booking.passengersCount || !booking.passengerNames || booking.passengerNames.length === 0) {
    missing.push('Number of passengers and passenger names');
  }
  if (!booking.classPreference) missing.push('Seat/Class preference (e.g. Economy, Business, AC 1st Class)');

  if (missing.length === 0) {
    booking.isReadyForConfirmation = true;
    const namesStr = (booking.passengerNames || []).join(', ');
    const reply = `Booking Summary:
- Travel Type: ${booking.travelType}
- From: ${booking.from}
- To: ${booking.to}
- Date: ${booking.travelDate}
- Return Date: ${booking.returnDate || 'N/A'}
- Passengers: ${booking.passengersCount || 1} (${namesStr})
- Class: ${booking.classPreference}
- Budget: ${booking.budget || 'Not specified'}

Ask:
"Please confirm these details by replying 'Confirm' or tell me what you'd like to change."`;

    return {
      assistantMessage: reply,
      extractedBooking: booking,
    };
  }

  // Ask for missing info
  const askText = `Hello! I would be happy to help you book your ticket. Could you please provide the following details: ${missing.join(', ')}?`;
  return {
    assistantMessage: askText,
    extractedBooking: booking,
  };
}

async function startServer() {
  if (process.env.NODE_ENV !== 'production') {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), 'dist');
    app.use(express.static(distPath));
    app.get('*', (req, res) => {
      res.sendFile(path.join(distPath, 'index.html'));
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`Server running on http://0.0.0.0:${PORT}`);
  });
}

startServer();
