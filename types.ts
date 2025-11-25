export interface Flight {
  id: string;
  airline: string;
  flightNumber: string;
  origin: string;
  destination: string;
  departureTime: string;
  arrivalTime: string;
  duration: string;
  price: number;
  class: string;
  stops: number;
}

export interface SearchParams {
  from: string;
  to: string;
  date: string;
  travelClass: string;
}

export enum AppState {
  INTRO,
  MAIN,
}

export type BookingStep = 'search' | 'details' | 'payment' | 'confirmation';

export type PageType = 'flights' | 'hotels' | 'experiences' | 'membership' | 'signin' | 'mybookings';
