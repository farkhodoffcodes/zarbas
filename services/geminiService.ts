import { GoogleGenAI, Type } from "@google/genai";
import { Flight, SearchParams } from "../types";

const getClient = () => {
  const apiKey = process.env.API_KEY;
  if (!apiKey) {
    console.error("API_KEY is missing");
    // Return a dummy client or throw, but handled in component
  }
  return new GoogleGenAI({ apiKey: apiKey || "" });
};

export const searchFlights = async (params: SearchParams): Promise<Flight[]> => {
  try {
    const ai = getClient();
    
    const prompt = `
      User wants to book a flight from ${params.from} to ${params.to} on ${params.date} in ${params.travelClass} class.
      Generate 5 realistic flight options with different major airlines, times, and prices.
      Ensure prices are realistic for the route.
      Include a mix of non-stop and 1-stop flights if applicable.
      Format times as HH:MM AM/PM.
    `;

    const response = await ai.models.generateContent({
      model: "gemini-2.5-flash",
      contents: prompt,
      config: {
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.ARRAY,
          items: {
            type: Type.OBJECT,
            properties: {
              id: { type: Type.STRING },
              airline: { type: Type.STRING },
              flightNumber: { type: Type.STRING },
              origin: { type: Type.STRING },
              destination: { type: Type.STRING },
              departureTime: { type: Type.STRING },
              arrivalTime: { type: Type.STRING },
              duration: { type: Type.STRING },
              price: { type: Type.NUMBER },
              class: { type: Type.STRING },
              stops: { type: Type.INTEGER },
            },
            required: ["id", "airline", "flightNumber", "price", "departureTime", "origin", "destination"],
          },
        },
      },
    });

    const text = response.text;
    if (!text) return [];
    return JSON.parse(text) as Flight[];
  } catch (error) {
    console.error("Gemini search failed:", error);
    // Fallback data in case of API failure or quota issues
    return [
      {
        id: "ERR-001",
        airline: "Zabdos Airways",
        flightNumber: "ZB101",
        origin: params.from,
        destination: params.to,
        departureTime: "10:00 AM",
        arrivalTime: "02:30 PM",
        duration: "4h 30m",
        price: 450,
        class: params.travelClass,
        stops: 0
      },
      {
        id: "ERR-002",
        airline: "SkyRunner",
        flightNumber: "SR404",
        origin: params.from,
        destination: params.to,
        departureTime: "06:15 PM",
        arrivalTime: "10:45 PM",
        duration: "4h 30m",
        price: 380,
        class: params.travelClass,
        stops: 1
      }
    ];
  }
};
