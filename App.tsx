import React, { useState, useRef } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Search, Calendar, MapPin, Plane, ArrowRight, CreditCard, ShieldCheck, Clock, Cloud, Loader2, User, CheckCircle, ChevronLeft, Star, Briefcase, Crown, LogOut, History, Lock } from "lucide-react";
import { searchFlights } from "./services/geminiService";
import { Flight, SearchParams, AppState, BookingStep, PageType } from "./types";

// --- Shared Components ---

const GlassCard = ({ children, className = "" }: { children?: React.ReactNode, className?: string }) => (
  <div className={`bg-white/5 backdrop-blur-xl border border-white/10 shadow-xl ${className}`}>
    {children}
  </div>
);

// --- Checkout Helper Components ---

const CheckoutSteps = ({ step }: { step: BookingStep }) => {
  const steps = [
    { id: 'details', label: 'Passenger' },
    { id: 'payment', label: 'Payment' },
    { id: 'confirmation', label: 'Ticket' }
  ];

  const activeIndex = steps.findIndex(s => s.id === step);

  return (
    <div className="flex items-center justify-center w-full mb-8">
      {steps.map((s, i) => (
        <div key={s.id} className="flex items-center">
          <div className={`flex items-center justify-center w-10 h-10 rounded-full font-bold transition-all ${
             i <= activeIndex ? 'bg-blue-600 text-white shadow-[0_0_15px_rgba(37,99,235,0.5)]' : 'bg-slate-800 text-gray-500'
          }`}>
            {i + 1}
          </div>
          <span className={`ml-3 mr-6 font-medium hidden md:block ${i <= activeIndex ? 'text-white' : 'text-gray-600'}`}>
            {s.label}
          </span>
          {i < steps.length - 1 && (
            <div className={`w-12 h-1 mr-6 rounded-full ${i < activeIndex ? 'bg-blue-600' : 'bg-slate-800'}`} />
          )}
        </div>
      ))}
    </div>
  );
};

const FlightCard: React.FC<{ flight: Flight; index: number; onSelect: (f: Flight) => void }> = ({ flight, index, onSelect }) => (
  <motion.div
    initial={{ opacity: 0, y: 20 }}
    animate={{ opacity: 1, y: 0 }}
    transition={{ delay: index * 0.1 }}
    className="bg-white/5 backdrop-blur-md border border-white/10 p-6 rounded-2xl text-white hover:bg-white/10 transition-colors duration-300 cursor-pointer group border-l-4 border-transparent hover:border-blue-500"
    onClick={() => onSelect(flight)}
  >
    <div className="flex flex-col md:flex-row justify-between items-center gap-6">
      <div className="flex items-center gap-4 w-full md:w-1/4">
        <div className="w-12 h-12 rounded-full bg-gradient-to-br from-blue-400 to-blue-600 flex items-center justify-center text-xl font-bold shadow-lg">
          {flight.airline.charAt(0)}
        </div>
        <div>
          <h3 className="font-bold text-lg">{flight.airline}</h3>
          <p className="text-sm text-gray-400">{flight.flightNumber}</p>
        </div>
      </div>

      <div className="flex-1 flex items-center justify-center gap-4 w-full">
        <div className="text-right">
          <p className="text-2xl font-bold font-mono">{flight.departureTime}</p>
          <p className="text-sm text-gray-400">{flight.origin}</p>
        </div>
        <div className="flex flex-col items-center w-32">
          <p className="text-xs text-gray-400 mb-1">{flight.duration}</p>
          <div className="w-full h-[2px] bg-gray-600 relative">
            <div className="absolute w-2 h-2 bg-blue-500 rounded-full left-0 -top-[3px]"></div>
            <div className="absolute w-2 h-2 bg-blue-500 rounded-full right-0 -top-[3px]"></div>
            <Plane className="w-4 h-4 text-blue-400 absolute top-1/2 left-1/2 transform -translate-x-1/2 -translate-y-1/2 rotate-90" />
          </div>
          <p className="text-xs text-blue-400 mt-1">{flight.stops === 0 ? "Non-stop" : `${flight.stops} stop`}</p>
        </div>
        <div className="text-left">
          <p className="text-2xl font-bold font-mono">{flight.arrivalTime}</p>
          <p className="text-sm text-gray-400">{flight.destination}</p>
        </div>
      </div>

      <div className="flex flex-col items-end justify-center w-full md:w-auto">
        <p className="text-3xl font-bold text-blue-400">${flight.price}</p>
        <p className="text-xs text-gray-400 mb-3">{flight.class}</p>
        <button 
          onClick={(e) => {
            e.stopPropagation();
            onSelect(flight);
          }}
          className="px-6 py-2 bg-blue-600 hover:bg-blue-500 rounded-full font-semibold text-sm transition-all shadow-[0_0_15px_rgba(59,130,246,0.5)] group-hover:shadow-[0_0_25px_rgba(59,130,246,0.8)]"
        >
          Select
        </button>
      </div>
    </div>
  </motion.div>
);

// --- Page Components ---

const HotelsPage = () => (
  <motion.div 
    initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
    className="pt-24 pb-12 min-h-screen px-6"
  >
    <div className="relative h-[60vh] rounded-3xl overflow-hidden mb-12">
        <img src="https://images.unsplash.com/photo-1542314831-068cd1dbfeeb?q=80&w=2070&auto=format&fit=crop" className="w-full h-full object-cover" alt="Luxury Hotel" />
        <div className="absolute inset-0 bg-gradient-to-t from-slate-950 via-slate-950/40 to-transparent flex flex-col justify-end p-12">
            <h1 className="text-5xl font-bold mb-4">Find Your Sanctuary</h1>
            <p className="text-xl text-gray-300 max-w-2xl">Discover handpicked luxury accommodations worldwide. From urban retreats to secluded island resorts.</p>
        </div>
    </div>

    <div className="container mx-auto">
        <GlassCard className="p-6 rounded-2xl -mt-24 relative z-10 flex flex-col md:flex-row gap-4 mb-16">
            <div className="flex-1 relative">
                <MapPin className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400" />
                <input type="text" placeholder="Where are you going?" className="w-full bg-slate-800/50 border border-slate-700 rounded-xl pl-12 py-4 text-white focus:border-blue-500 outline-none" />
            </div>
            <div className="flex-1 relative">
                <Calendar className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400" />
                <input type="text" placeholder="Check-in - Check-out" className="w-full bg-slate-800/50 border border-slate-700 rounded-xl pl-12 py-4 text-white focus:border-blue-500 outline-none" />
            </div>
            <div className="relative w-48">
                <User className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400" />
                <input type="text" placeholder="2 Guests" className="w-full bg-slate-800/50 border border-slate-700 rounded-xl pl-12 py-4 text-white focus:border-blue-500 outline-none" />
            </div>
            <button className="px-8 py-4 bg-blue-600 hover:bg-blue-500 rounded-xl font-bold shadow-lg transition-all">Search Hotels</button>
        </GlassCard>

        <h2 className="text-3xl font-bold mb-8">Trending Destinations</h2>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            {[
                { name: "The Royal Atlantis", loc: "Dubai", img: "https://images.unsplash.com/photo-1566073771259-6a8506099945?q=80&w=2070&auto=format&fit=crop", price: "$450" },
                { name: "Santorini Grace", loc: "Greece", img: "https://images.unsplash.com/photo-1602343168117-bb8ffe3e2e9f?q=80&w=1925&auto=format&fit=crop", price: "$820" },
                { name: "Kyoto Ryokan", loc: "Japan", img: "https://images.unsplash.com/photo-1493976040374-85c8e12f0c0e?q=80&w=2070&auto=format&fit=crop", price: "$390" }
            ].map((hotel, i) => (
                <div key={i} className="group relative rounded-2xl overflow-hidden aspect-[4/5] cursor-pointer">
                    <img src={hotel.img} alt={hotel.name} className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-110" />
                    <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/20 to-transparent flex flex-col justify-end p-6">
                        <h3 className="text-2xl font-bold">{hotel.name}</h3>
                        <div className="flex justify-between items-center mt-2">
                            <p className="text-gray-300 flex items-center gap-1"><MapPin size={14} />{hotel.loc}</p>
                            <p className="font-bold text-blue-400">{hotel.price}<span className="text-xs text-white font-normal">/night</span></p>
                        </div>
                    </div>
                </div>
            ))}
        </div>
    </div>
  </motion.div>
);

const ExperiencesPage = () => (
    <motion.div 
      initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
      className="pt-24 pb-12 min-h-screen px-6"
    >
        <div className="container mx-auto">
            <div className="text-center mb-16">
                <h1 className="text-5xl font-bold mb-6 bg-clip-text text-transparent bg-gradient-to-r from-purple-400 to-pink-400">Unforgettable Journeys</h1>
                <p className="text-xl text-gray-400 max-w-2xl mx-auto">Curated experiences that go beyond sightseeing. Immerse yourself in local culture, adventure, and history.</p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
                {[
                    { title: "Northern Lights", cat: "Adventure", img: "https://images.unsplash.com/photo-1579033461380-adb47c3eb938?q=80&w=1964&auto=format&fit=crop" },
                    { title: "Underwater Museum", cat: "Diving", img: "https://images.unsplash.com/photo-1582967788606-a171f1080cae?q=80&w=2070&auto=format&fit=crop" },
                    { title: "Desert Safari", cat: "Expedition", img: "https://images.unsplash.com/photo-1547234935-80c7142ee969?q=80&w=2074&auto=format&fit=crop" },
                    { title: "Swiss Alps Skiing", cat: "Sports", img: "https://images.unsplash.com/photo-1551698618-1dfe5d97d256?q=80&w=2070&auto=format&fit=crop" }
                ].map((exp, i) => (
                    <div key={i} className="bg-slate-900 rounded-2xl overflow-hidden group hover:-translate-y-2 transition-transform duration-300 border border-white/5">
                        <div className="h-64 overflow-hidden">
                            <img src={exp.img} alt={exp.title} className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-500" />
                        </div>
                        <div className="p-6">
                            <span className="text-xs font-bold tracking-wider text-blue-400 uppercase">{exp.cat}</span>
                            <h3 className="text-xl font-bold mt-2 mb-4">{exp.title}</h3>
                            <button className="text-sm font-semibold flex items-center gap-2 text-gray-300 group-hover:text-white">Explore <ArrowRight size={14} /></button>
                        </div>
                    </div>
                ))}
            </div>
        </div>
    </motion.div>
);

const MembershipPage = () => (
    <motion.div 
        initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
        className="pt-32 pb-12 min-h-screen px-6 relative overflow-hidden"
    >
        {/* Background effects */}
        <div className="absolute top-0 left-0 w-full h-full bg-[radial-gradient(ellipse_at_top,_var(--tw-gradient-stops))] from-blue-900/20 via-slate-950 to-slate-950 z-0"></div>
        
        <div className="container mx-auto relative z-10 text-center">
            <Crown className="w-16 h-16 text-yellow-500 mx-auto mb-6" />
            <h1 className="text-5xl md:text-6xl font-black mb-6">Zabdos <span className="text-yellow-500">Elite</span></h1>
            <p className="text-xl text-gray-400 max-w-2xl mx-auto mb-16">Elevate your travel experience. Unlock exclusive lounge access, priority boarding, and 24/7 concierge service.</p>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-8 max-w-6xl mx-auto">
                {[
                    { name: "Silver", price: "Free", color: "from-gray-400 to-gray-600", features: ["Earn Miles", "Standard Support", "Web Check-in"] },
                    { name: "Gold", price: "$99/mo", color: "from-yellow-400 to-yellow-600", features: ["2x Miles", "Lounge Access", "Priority Boarding", "Free Cancellation"] },
                    { name: "Platinum", price: "$299/mo", color: "from-slate-700 via-slate-800 to-black border-white/20", features: ["Unlimited Lounge", "Private Transfer", "Dedicated Concierge", "Free Upgrades", "Partner Status"] }
                ].map((tier, i) => (
                    <div key={i} className={`relative p-1 rounded-3xl ${i === 1 ? 'transform md:-translate-y-8' : ''} bg-gradient-to-b ${tier.color === 'from-slate-700 via-slate-800 to-black border-white/20' ? 'from-blue-400 to-purple-600' : 'from-white/10 to-white/5'}`}>
                        <div className="bg-slate-950 h-full rounded-[22px] p-8 flex flex-col items-center">
                             <h3 className={`text-2xl font-bold bg-gradient-to-br ${tier.color} bg-clip-text text-transparent`}>{tier.name}</h3>
                             <div className="text-4xl font-bold text-white mt-4 mb-8">{tier.price}</div>
                             <ul className="space-y-4 mb-8 w-full text-left pl-4">
                                 {tier.features.map((f, j) => (
                                     <li key={j} className="flex items-center gap-3 text-gray-300 text-sm">
                                         <CheckCircle size={16} className="text-green-500" /> {f}
                                     </li>
                                 ))}
                             </ul>
                             <button className={`w-full py-3 rounded-xl font-bold mt-auto transition-transform hover:scale-105 ${i === 2 ? 'bg-gradient-to-r from-blue-600 to-purple-600 text-white' : 'bg-white/10 text-white hover:bg-white/20'}`}>
                                 {i === 0 ? 'Current Plan' : 'Upgrade Now'}
                             </button>
                        </div>
                    </div>
                ))}
            </div>
        </div>
    </motion.div>
);

const SignInPage: React.FC<{ onSignIn: () => void }> = ({ onSignIn }) => (
    <motion.div 
        initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }}
        className="pt-32 min-h-screen flex items-center justify-center px-6"
    >
        <div className="w-full max-w-md">
            <GlassCard className="p-8 rounded-3xl">
                <div className="text-center mb-8">
                    <div className="w-12 h-12 bg-blue-600 rounded-xl flex items-center justify-center mx-auto mb-4">
                        <span className="font-bold text-xl italic text-white">Z</span>
                    </div>
                    <h2 className="text-2xl font-bold">Welcome Back</h2>
                    <p className="text-gray-400 text-sm">Sign in to access your personalized itinerary</p>
                </div>

                <form className="space-y-4" onSubmit={(e) => { e.preventDefault(); onSignIn(); }}>
                    <div className="space-y-2">
                        <label className="text-xs font-bold text-gray-500 uppercase tracking-wider">Email</label>
                        <input type="email" className="w-full bg-slate-800/50 border border-slate-700 rounded-xl px-4 py-3 text-white focus:border-blue-500 outline-none" placeholder="name@example.com" />
                    </div>
                    <div className="space-y-2">
                        <label className="text-xs font-bold text-gray-500 uppercase tracking-wider">Password</label>
                        <input type="password" className="w-full bg-slate-800/50 border border-slate-700 rounded-xl px-4 py-3 text-white focus:border-blue-500 outline-none" placeholder="••••••••" />
                    </div>
                    <button className="w-full py-4 bg-blue-600 hover:bg-blue-500 rounded-xl font-bold text-white shadow-lg shadow-blue-900/50 transition-all mt-4">
                        Sign In
                    </button>
                </form>
                
                <div className="mt-6 text-center">
                    <p className="text-sm text-gray-500">Don't have an account? <span className="text-blue-400 cursor-pointer hover:underline">Join Zabdos Elite</span></p>
                </div>
            </GlassCard>
        </div>
    </motion.div>
);

const MyBookingsPage = () => (
    <motion.div 
        initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
        className="pt-24 pb-12 min-h-screen px-6 container mx-auto max-w-4xl"
    >
        <h1 className="text-3xl font-bold mb-8 flex items-center gap-3">
            <History className="text-blue-500" /> My Bookings
        </h1>

        <div className="space-y-6">
            {/* Past Booking Item */}
            <div className="bg-slate-900 border border-slate-800 rounded-2xl p-6 opacity-60 hover:opacity-100 transition-opacity">
                <div className="flex justify-between items-start mb-4">
                    <div className="flex items-center gap-3">
                         <div className="w-10 h-10 rounded-full bg-gray-700 flex items-center justify-center text-white font-bold">DL</div>
                         <div>
                             <h3 className="font-bold">Delta Airlines</h3>
                             <p className="text-xs text-gray-400">DL104 • Completed</p>
                         </div>
                    </div>
                    <span className="bg-gray-800 text-gray-300 px-3 py-1 rounded-full text-xs font-bold">Past</span>
                </div>
                <div className="flex items-center justify-between">
                    <div>
                        <div className="text-2xl font-bold">JFK</div>
                        <div className="text-sm text-gray-500">New York</div>
                    </div>
                    <div className="flex-1 mx-8 flex flex-col items-center">
                        <div className="text-xs text-gray-500 mb-1">6h 30m</div>
                        <div className="w-full h-[1px] bg-gray-700 relative"></div>
                    </div>
                    <div className="text-right">
                        <div className="text-2xl font-bold">LHR</div>
                        <div className="text-sm text-gray-500">London</div>
                    </div>
                </div>
                <div className="mt-4 pt-4 border-t border-slate-800 flex justify-between text-sm text-gray-400">
                    <span>Oct 12, 2023</span>
                    <span className="flex items-center gap-1 hover:text-blue-400 cursor-pointer">View Receipt <ArrowRight size={12} /></span>
                </div>
            </div>

             {/* Upcoming Mock */}
             <div className="bg-slate-800 border border-blue-500/30 rounded-2xl p-6 shadow-[0_0_30px_rgba(59,130,246,0.1)]">
                <div className="flex justify-between items-start mb-4">
                    <div className="flex items-center gap-3">
                         <div className="w-10 h-10 rounded-full bg-blue-600 flex items-center justify-center text-white font-bold">BA</div>
                         <div>
                             <h3 className="font-bold">British Airways</h3>
                             <p className="text-xs text-blue-300">BA178 • Confirmed</p>
                         </div>
                    </div>
                    <span className="bg-blue-600 text-white px-3 py-1 rounded-full text-xs font-bold shadow-lg shadow-blue-600/20">Upcoming</span>
                </div>
                <div className="flex items-center justify-between">
                    <div>
                        <div className="text-2xl font-bold">LHR</div>
                        <div className="text-sm text-gray-400">London</div>
                    </div>
                    <div className="flex-1 mx-8 flex flex-col items-center">
                        <div className="text-xs text-gray-400 mb-1">12h 45m</div>
                        <div className="w-full h-[2px] bg-slate-600 relative">
                             <Plane className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-4 h-4 text-white rotate-90" />
                        </div>
                    </div>
                    <div className="text-right">
                        <div className="text-2xl font-bold">HND</div>
                        <div className="text-sm text-gray-400">Tokyo</div>
                    </div>
                </div>
                <div className="mt-6 flex gap-3">
                    <button className="flex-1 py-2 bg-white/10 rounded-lg text-sm font-semibold hover:bg-white/20 transition-colors">Manage Booking</button>
                    <button className="flex-1 py-2 bg-blue-600/20 text-blue-400 rounded-lg text-sm font-semibold hover:bg-blue-600/30 transition-colors">Check In</button>
                </div>
            </div>
        </div>
    </motion.div>
);

// --- Checkout Flow Components ---

const PassengerDetails: React.FC<{ flight: Flight, onNext: () => void, onBack: () => void }> = ({ flight, onNext, onBack }) => (
    <motion.div 
      initial={{ opacity: 0, x: 20 }} 
      animate={{ opacity: 1, x: 0 }}
      exit={{ opacity: 0, x: -20 }}
      className="max-w-4xl mx-auto"
    >
       <button onClick={onBack} className="mb-6 flex items-center text-gray-400 hover:text-white transition-colors">
          <ChevronLeft className="w-5 h-5 mr-1" /> Back to Search
       </button>

       <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
          {/* Summary Card */}
          <div className="md:col-span-1 order-2 md:order-1">
             <div className="bg-white/5 backdrop-blur-lg border border-white/10 p-6 rounded-2xl sticky top-24">
                <h3 className="text-lg font-bold mb-4 text-gray-200">Trip Summary</h3>
                <div className="space-y-4">
                   <div className="flex justify-between items-center">
                      <span className="text-gray-400">Airline</span>
                      <span className="font-semibold">{flight.airline}</span>
                   </div>
                   <div className="flex justify-between items-center">
                      <span className="text-gray-400">Flight</span>
                      <span className="font-semibold">{flight.flightNumber}</span>
                   </div>
                   <div className="border-t border-white/10 my-4"></div>
                   <div className="flex items-center justify-between text-sm">
                      <div>
                          <div className="font-bold text-lg">{flight.departureTime}</div>
                          <div className="text-gray-500">{flight.origin}</div>
                      </div>
                      <ArrowRight className="text-gray-600 w-4 h-4" />
                      <div className="text-right">
                          <div className="font-bold text-lg">{flight.arrivalTime}</div>
                          <div className="text-gray-500">{flight.destination}</div>
                      </div>
                   </div>
                   <div className="border-t border-white/10 my-4 pt-4 flex justify-between items-end">
                       <span className="text-gray-400">Total Price</span>
                       <span className="text-3xl font-bold text-blue-400">${flight.price}</span>
                   </div>
                </div>
             </div>
          </div>

          {/* Form */}
          <div className="md:col-span-2 order-1 md:order-2">
              <h2 className="text-3xl font-bold mb-6">Passenger Details</h2>
              <div className="bg-white/5 backdrop-blur-lg border border-white/10 p-8 rounded-2xl space-y-6">
                  <div className="grid grid-cols-2 gap-6">
                      <div className="space-y-2">
                          <label className="text-sm text-gray-400">First Name</label>
                          <input type="text" className="w-full bg-slate-800/50 border border-slate-700 rounded-xl px-4 py-3 focus:outline-none focus:border-blue-500 text-white" placeholder="John" />
                      </div>
                      <div className="space-y-2">
                          <label className="text-sm text-gray-400">Last Name</label>
                          <input type="text" className="w-full bg-slate-800/50 border border-slate-700 rounded-xl px-4 py-3 focus:outline-none focus:border-blue-500 text-white" placeholder="Doe" />
                      </div>
                  </div>
                  
                  <div className="space-y-2">
                      <label className="text-sm text-gray-400">Email Address</label>
                      <div className="relative">
                         <User className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-500 w-5 h-5" />
                         <input type="email" className="w-full bg-slate-800/50 border border-slate-700 rounded-xl pl-12 pr-4 py-3 focus:outline-none focus:border-blue-500 text-white" placeholder="john@example.com" />
                      </div>
                  </div>

                  <div className="space-y-2">
                      <label className="text-sm text-gray-400">Passport Number</label>
                      <input type="text" className="w-full bg-slate-800/50 border border-slate-700 rounded-xl px-4 py-3 focus:outline-none focus:border-blue-500 text-white" placeholder="A12345678" />
                  </div>

                  <button 
                    onClick={onNext}
                    className="w-full py-4 mt-4 bg-blue-600 hover:bg-blue-500 rounded-xl font-bold shadow-lg shadow-blue-900/50 transition-all"
                  >
                    Continue to Payment
                  </button>
              </div>
          </div>
       </div>
    </motion.div>
);

const PaymentScreen: React.FC<{ flight: Flight, onNext: () => void, onBack: () => void }> = ({ flight, onNext, onBack }) => (
    <motion.div 
        initial={{ opacity: 0, x: 20 }} 
        animate={{ opacity: 1, x: 0 }}
        exit={{ opacity: 0, x: -20 }}
        className="max-w-2xl mx-auto"
    >
        <button onClick={onBack} className="mb-6 flex items-center text-gray-400 hover:text-white transition-colors">
           <ChevronLeft className="w-5 h-5 mr-1" /> Back to Details
        </button>

        <h2 className="text-3xl font-bold mb-6 text-center">Secure Payment</h2>
        
        <div className="bg-white/5 backdrop-blur-lg border border-white/10 p-8 rounded-3xl relative overflow-hidden">
            <div className="absolute top-0 left-0 w-full h-2 bg-gradient-to-r from-blue-500 via-purple-500 to-blue-500"></div>
            
            <div className="flex justify-between items-center mb-8 pb-8 border-b border-white/10">
                <div>
                    <p className="text-gray-400 text-sm">Total Amount</p>
                    <p className="text-4xl font-bold text-white">${flight.price}</p>
                </div>
                <div className="flex gap-2">
                    <div className="w-10 h-6 bg-white rounded flex items-center justify-center"><div className="w-6 h-4 bg-red-500 rounded-sm opacity-80"></div></div>
                    <div className="w-10 h-6 bg-white rounded flex items-center justify-center"><div className="w-6 h-4 bg-yellow-500 rounded-sm opacity-80"></div></div>
                </div>
            </div>

            <form className="space-y-6" onSubmit={(e) => { e.preventDefault(); onNext(); }}>
                <div className="space-y-2">
                    <label className="text-sm text-gray-400">Card Number</label>
                    <div className="relative">
                        <CreditCard className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-500 w-5 h-5" />
                        <input type="text" className="w-full bg-slate-800/50 border border-slate-700 rounded-xl pl-12 pr-4 py-3 focus:outline-none focus:border-blue-500 text-white font-mono" placeholder="0000 0000 0000 0000" />
                    </div>
                </div>
                
                <div className="grid grid-cols-2 gap-6">
                     <div className="space-y-2">
                        <label className="text-sm text-gray-400">Expiry Date</label>
                        <input type="text" className="w-full bg-slate-800/50 border border-slate-700 rounded-xl px-4 py-3 focus:outline-none focus:border-blue-500 text-white text-center" placeholder="MM/YY" />
                    </div>
                    <div className="space-y-2">
                        <label className="text-sm text-gray-400">CVV</label>
                        <input type="text" className="w-full bg-slate-800/50 border border-slate-700 rounded-xl px-4 py-3 focus:outline-none focus:border-blue-500 text-white text-center" placeholder="123" />
                    </div>
                </div>

                <div className="space-y-2">
                    <label className="text-sm text-gray-400">Cardholder Name</label>
                    <input type="text" className="w-full bg-slate-800/50 border border-slate-700 rounded-xl px-4 py-3 focus:outline-none focus:border-blue-500 text-white" placeholder="NAME ON CARD" />
                </div>

                <button type="submit" className="w-full py-4 bg-gradient-to-r from-blue-600 to-blue-500 hover:from-blue-500 hover:to-blue-400 rounded-xl font-bold shadow-lg shadow-blue-900/50 transition-all transform active:scale-95 mt-4">
                    Pay ${flight.price} & Book
                </button>
                
                <div className="flex items-center justify-center gap-2 text-xs text-gray-500 mt-4">
                    <ShieldCheck className="w-4 h-4" />
                    <span>Payments are secure and encrypted</span>
                </div>
            </form>
        </div>
    </motion.div>
);

const Confirmation: React.FC<{ flight: Flight, onHome: () => void }> = ({ flight, onHome }) => (
    <motion.div 
        initial={{ opacity: 0, scale: 0.9 }} 
        animate={{ opacity: 1, scale: 1 }}
        className="max-w-md mx-auto text-center"
    >
        <div className="w-20 h-20 bg-green-500 rounded-full flex items-center justify-center mx-auto mb-6 shadow-[0_0_30px_rgba(34,197,94,0.6)]">
            <CheckCircle className="w-10 h-10 text-white" />
        </div>
        <h2 className="text-3xl font-bold mb-2">Booking Confirmed!</h2>
        <p className="text-gray-400 mb-8">Your ticket has been sent to your email.</p>

        {/* Ticket Visual */}
        <div className="bg-white text-slate-900 rounded-3xl overflow-hidden shadow-2xl mb-8 relative">
            <div className="bg-blue-600 p-4 flex justify-between items-center text-white">
                <span className="font-bold tracking-widest">ZABDOS</span>
                <span className="text-sm opacity-80">{flight.class}</span>
            </div>
            <div className="p-6 relative">
                 {/* Perforated Circles */}
                 <div className="absolute top-[-12px] left-[-12px] w-6 h-6 bg-slate-950 rounded-full"></div>
                 <div className="absolute top-[-12px] right-[-12px] w-6 h-6 bg-slate-950 rounded-full"></div>

                 <div className="flex justify-between items-end mb-4">
                     <div className="text-left">
                         <div className="text-4xl font-black">{flight.origin.substring(0,3).toUpperCase()}</div>
                         <div className="text-xs text-gray-500">{flight.origin}</div>
                     </div>
                     <Plane className="text-blue-500 w-6 h-6 mb-2 rotate-90" />
                     <div className="text-right">
                         <div className="text-4xl font-black">{flight.destination.substring(0,3).toUpperCase()}</div>
                         <div className="text-xs text-gray-500">{flight.destination}</div>
                     </div>
                 </div>
                 
                 <div className="grid grid-cols-3 gap-2 text-left text-xs text-gray-500 bg-gray-100 p-3 rounded-xl">
                     <div>
                         <p>Date</p>
                         <p className="font-bold text-slate-900">Today</p>
                     </div>
                     <div>
                         <p>Time</p>
                         <p className="font-bold text-slate-900">{flight.departureTime}</p>
                     </div>
                     <div>
                         <p>Flight</p>
                         <p className="font-bold text-slate-900">{flight.flightNumber}</p>
                     </div>
                     <div className="col-span-3 mt-2 pt-2 border-t border-gray-200">
                         <p>Passenger</p>
                         <p className="font-bold text-slate-900 text-sm">John Doe</p>
                     </div>
                 </div>
                 
                 <div className="mt-6">
                     <div className="w-full h-12 bg-slate-900 rounded-lg flex items-center justify-center opacity-10">
                         <span className="font-mono tracking-[0.5em] text-xs">BARCODE12345</span>
                     </div>
                 </div>
            </div>
        </div>

        <button onClick={onHome} className="px-8 py-3 bg-white/10 hover:bg-white/20 border border-white/20 rounded-full font-semibold transition-colors">
            Back to Home
        </button>
    </motion.div>
);

// --- Main App Component ---

export default function App() {
  const [appState, setAppState] = useState<AppState>(AppState.INTRO);
  const [activePage, setActivePage] = useState<PageType>('flights');
  const [bookingStep, setBookingStep] = useState<BookingStep>('search');
  const [isAnimating, setIsAnimating] = useState(false);
  const [searchParams, setSearchParams] = useState<SearchParams>({
    from: "New York",
    to: "London",
    date: new Date().toISOString().split('T')[0],
    travelClass: "Economy",
  });
  const [flights, setFlights] = useState<Flight[]>([]);
  const [loading, setLoading] = useState(false);
  const [selectedFlight, setSelectedFlight] = useState<Flight | null>(null);
  const scrollRef = useRef<HTMLDivElement>(null);
  const [isSignedIn, setIsSignedIn] = useState(false);

  // Intro Animation Handler
  const handleEnterApp = () => {
    setIsAnimating(true);
    setTimeout(() => {
      setAppState(AppState.MAIN);
      setIsAnimating(false);
    }, 1500); 
  };

  // Search Handler
  const handleSearch = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setFlights([]);
    
    const results = await searchFlights(searchParams);
    setFlights(results);
    setLoading(false);

    setTimeout(() => {
      const resultsElement = document.getElementById("results-section");
      if (resultsElement) {
        resultsElement.scrollIntoView({ behavior: "smooth" });
      }
    }, 100);
  };

  const handleSelectFlight = (flight: Flight) => {
      setSelectedFlight(flight);
      setBookingStep('details');
      window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleReset = () => {
      setBookingStep('search');
      setSelectedFlight(null);
      setFlights([]);
      setActivePage('flights');
      window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleSignIn = () => {
      setIsSignedIn(true);
      setActivePage('flights');
  };

  const navItemClass = (page: PageType) => 
    `hover:text-white transition-colors ${activePage === page ? 'text-blue-400 font-semibold' : 'text-gray-300'}`;

  return (
    <div className="min-h-screen bg-slate-950 text-white font-sans selection:bg-blue-500 selection:text-white overflow-hidden relative">
      
      <AnimatePresence mode="wait">
        {appState === AppState.INTRO && (
          <motion.div
            key="intro"
            className="fixed inset-0 z-50 flex items-center justify-center overflow-hidden bg-black"
            initial={{ opacity: 1 }}
            exit={{ opacity: 0, transition: { duration: 0.5, delay: 1 } }}
          >
            <motion.div 
              className="absolute inset-0 bg-cover bg-center"
              style={{ backgroundImage: "url('https://images.unsplash.com/photo-1436491865332-7a61a109cc05?q=80&w=2074&auto=format&fit=crop')" }}
              initial={{ scale: 1 }}
              animate={isAnimating ? { scale: 1.2 } : { scale: 1 }}
              transition={{ duration: 2 }}
            />

            <motion.div 
              className="absolute inset-0 bg-slate-900 flex items-center justify-center pointer-events-none"
              initial={{ scale: 1, opacity: 1 }}
              animate={isAnimating ? { scale: 30, opacity: 0 } : { scale: 1, opacity: 1 }}
              transition={{ duration: 1.5, ease: [0.6, 0, 0, 0.9] }}
            >
                <div className="relative w-[300px] h-[450px] bg-transparent rounded-[120px] shadow-[0_0_0_9999px_#0f172a] border-[12px] border-[#1e293b] overflow-hidden">
                  <div className="absolute inset-0 bg-blue-500/10 backdrop-blur-[1px] z-10 rounded-[100px]"></div>
                  <div className="absolute top-10 right-10 w-full h-32 bg-gradient-to-b from-white/20 to-transparent -rotate-45 transform"></div>
                </div>
            </motion.div>
            
            <motion.div 
              className="absolute z-20 flex flex-col items-center gap-6"
              initial={{ opacity: 1 }}
              animate={isAnimating ? { opacity: 0 } : { opacity: 1 }}
              transition={{ duration: 0.5 }}
            >
                <div className="flex items-center gap-3 mb-2">
                    <Plane className="w-8 h-8 text-blue-400" />
                    <span className="text-2xl font-bold tracking-widest uppercase font-['Space_Grotesk']">Zabdos</span>
                </div>
                <h1 className="text-4xl md:text-6xl font-bold text-center leading-tight">
                    Discover the <br /> World Above
                </h1>
                <p className="text-gray-300 max-w-md text-center">Premium flights, immersive booking, and the journey of a lifetime.</p>
                
                <button 
                    onClick={handleEnterApp}
                    className="mt-8 px-8 py-4 bg-white/10 backdrop-blur-md border border-white/20 rounded-full hover:bg-white/20 transition-all group flex items-center gap-2"
                >
                    Start Journey <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-transform"/>
                </button>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      {appState === AppState.MAIN && (
        <motion.div 
            className="relative w-full h-full"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ duration: 1 }}
        >
          {/* Navigation */}
          <nav className="fixed top-0 w-full z-50 px-6 py-4 flex justify-between items-center bg-slate-950/70 backdrop-blur-xl border-b border-white/5">
            <div className="flex items-center gap-2 cursor-pointer group" onClick={handleReset}>
               <div className="w-9 h-9 bg-blue-600 rounded-xl flex items-center justify-center shadow-lg shadow-blue-600/30 transition-all group-hover:scale-105">
                  <span className="font-bold text-lg italic text-white">Z</span>
               </div>
               <span className="text-xl font-bold tracking-wider text-white">ZABDOS</span>
            </div>
            <div className="hidden md:flex gap-8 text-sm font-medium">
                <button onClick={() => setActivePage('flights')} className={navItemClass('flights')}>Flights</button>
                <button onClick={() => setActivePage('hotels')} className={navItemClass('hotels')}>Hotels</button>
                <button onClick={() => setActivePage('experiences')} className={navItemClass('experiences')}>Experiences</button>
                <button onClick={() => setActivePage('membership')} className={navItemClass('membership')}>Membership</button>
            </div>
            <div className="flex items-center gap-4">
                {!isSignedIn ? (
                    <button onClick={() => setActivePage('signin')} className="text-gray-300 hover:text-white text-sm font-medium">Sign In</button>
                ) : (
                    <div className="flex items-center gap-2">
                        <div className="w-8 h-8 rounded-full bg-gradient-to-br from-purple-500 to-blue-500 flex items-center justify-center text-xs font-bold">JD</div>
                    </div>
                )}
                <button onClick={() => setActivePage('mybookings')} className="px-4 py-2 bg-white/10 hover:bg-white/20 border border-white/10 rounded-lg text-sm font-bold transition-all flex items-center gap-2">
                    <Briefcase size={16} /> My Bookings
                </button>
            </div>
          </nav>

          <div className="min-h-screen">
            <AnimatePresence mode="wait">
            
              {/* FLIGHTS PAGE */}
              {activePage === 'flights' && (
                 <motion.div key="flights" initial={{opacity:0}} animate={{opacity:1}} exit={{opacity:0}}>
                    
                    {/* CHECKOUT FLOW */}
                    {bookingStep !== 'search' && selectedFlight ? (
                        <div className="min-h-screen bg-slate-950 pt-24 pb-12 px-6">
                            <div className="container mx-auto">
                                <CheckoutSteps step={bookingStep} />
                                <AnimatePresence mode="wait">
                                    {bookingStep === 'details' && (
                                        <PassengerDetails key="details" flight={selectedFlight} onNext={() => setBookingStep('payment')} onBack={() => setBookingStep('search')} />
                                    )}
                                    {bookingStep === 'payment' && (
                                        <PaymentScreen key="payment" flight={selectedFlight} onNext={() => setBookingStep('confirmation')} onBack={() => setBookingStep('details')} />
                                    )}
                                    {bookingStep === 'confirmation' && (
                                        <Confirmation key="confirmation" flight={selectedFlight} onHome={handleReset} />
                                    )}
                                </AnimatePresence>
                            </div>
                        </div>
                    ) : (
                        // SEARCH & HERO
                        <>
                            <header className="relative w-full h-[92vh] flex items-center justify-center overflow-hidden">
                                <div className="absolute inset-0 z-0">
                                    <img 
                                        src="https://images.unsplash.com/photo-1556388169-db19adc96088?q=80&w=2688&auto=format&fit=crop" 
                                        alt="Airplane flying above clouds"
                                        className="w-full h-full object-cover object-center opacity-70 scale-105 animate-[pulse_10s_ease-in-out_infinite]" 
                                        style={{ animationDuration: '20s' }}
                                    />
                                    <div className="absolute inset-0 bg-gradient-to-b from-slate-950/70 via-slate-900/20 to-slate-950 z-10"></div>
                                    <div className="absolute inset-0 bg-[radial-gradient(circle_at_center,transparent_0%,rgba(15,23,42,0.8)_100%)] z-10"></div>
                                </div>
                                
                                <div className="relative z-20 container mx-auto px-6 flex flex-col items-center gap-6 text-center -mt-20">
                                    <motion.div
                                        initial={{ y: 20, opacity: 0 }} animate={{ y: 0, opacity: 1 }} transition={{ delay: 0.1 }}
                                        className="flex items-center gap-2 text-blue-400 font-bold tracking-widest uppercase text-sm mb-2 bg-blue-500/10 px-4 py-1 rounded-full border border-blue-500/20"
                                    >
                                        <Star size={14} className="fill-blue-400" /> Voted World's Best
                                    </motion.div>

                                    <motion.h2 
                                        className="text-6xl md:text-8xl font-black text-white tracking-tighter drop-shadow-2xl"
                                        initial={{ y: 50, opacity: 0 }}
                                        animate={{ y: 0, opacity: 1 }}
                                        transition={{ delay: 0.2, duration: 0.8 }}
                                    >
                                        FLY <span className="text-transparent bg-clip-text bg-gradient-to-r from-blue-400 to-purple-400">BEYOND</span>
                                    </motion.h2>
                                    <motion.p
                                        className="text-lg md:text-xl text-gray-300 max-w-2xl drop-shadow-lg font-light leading-relaxed"
                                        initial={{ y: 30, opacity: 0 }}
                                        animate={{ y: 0, opacity: 1 }}
                                        transition={{ delay: 0.4, duration: 0.8 }}
                                    >
                                        Redefining luxury air travel. Experience seamless journeys to over 500 destinations worldwide.
                                    </motion.p>
                                </div>

                                {/* Improved Search Bar */}
                                <motion.div 
                                    className="absolute bottom-12 w-full px-6 z-30 pointer-events-auto"
                                    initial={{ y: 100, opacity: 0 }}
                                    animate={{ y: 0, opacity: 1 }}
                                    transition={{ delay: 0.6, duration: 0.8 }}
                                >
                                    <form onSubmit={handleSearch} className="container mx-auto max-w-6xl">
                                        <GlassCard className="p-4 rounded-3xl flex flex-col lg:flex-row gap-2 items-center backdrop-blur-2xl border-white/20 shadow-2xl bg-slate-900/60">
                                            
                                            <div className="flex-1 grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-2 w-full">
                                                {/* Inputs */}
                                                <div className="relative group bg-white/5 rounded-2xl hover:bg-white/10 transition-colors border border-transparent hover:border-white/10">
                                                    <div className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400 group-hover:text-blue-400 transition-colors"><MapPin size={20} /></div>
                                                    <div className="absolute top-2 left-12 text-[10px] text-gray-500 uppercase font-bold tracking-wider">From</div>
                                                    <input 
                                                        type="text" 
                                                        value={searchParams.from}
                                                        onChange={(e) => setSearchParams({...searchParams, from: e.target.value})}
                                                        className="w-full bg-transparent rounded-xl pl-12 pt-6 pb-2 text-base font-medium focus:outline-none text-white placeholder-gray-500"
                                                    />
                                                </div>
                                                <div className="relative group bg-white/5 rounded-2xl hover:bg-white/10 transition-colors border border-transparent hover:border-white/10">
                                                    <div className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400 group-hover:text-blue-400 transition-colors"><MapPin size={20} /></div>
                                                    <div className="absolute top-2 left-12 text-[10px] text-gray-500 uppercase font-bold tracking-wider">To</div>
                                                    <input 
                                                        type="text" 
                                                        value={searchParams.to}
                                                        onChange={(e) => setSearchParams({...searchParams, to: e.target.value})}
                                                        className="w-full bg-transparent rounded-xl pl-12 pt-6 pb-2 text-base font-medium focus:outline-none text-white placeholder-gray-500"
                                                    />
                                                </div>
                                                <div className="relative group bg-white/5 rounded-2xl hover:bg-white/10 transition-colors border border-transparent hover:border-white/10">
                                                    <div className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400 group-hover:text-blue-400 transition-colors"><Calendar size={20} /></div>
                                                    <div className="absolute top-2 left-12 text-[10px] text-gray-500 uppercase font-bold tracking-wider">Date</div>
                                                    <input 
                                                        type="date" 
                                                        value={searchParams.date}
                                                        onChange={(e) => setSearchParams({...searchParams, date: e.target.value})}
                                                        className="w-full bg-transparent rounded-xl pl-12 pt-6 pb-2 text-base font-medium focus:outline-none text-white placeholder-gray-500 [color-scheme:dark]"
                                                    />
                                                </div>
                                                <div className="relative group bg-white/5 rounded-2xl hover:bg-white/10 transition-colors border border-transparent hover:border-white/10">
                                                    <div className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400 group-hover:text-blue-400 transition-colors"><CreditCard size={20} /></div>
                                                    <div className="absolute top-2 left-12 text-[10px] text-gray-500 uppercase font-bold tracking-wider">Class</div>
                                                    <select 
                                                        value={searchParams.travelClass}
                                                        onChange={(e) => setSearchParams({...searchParams, travelClass: e.target.value})}
                                                        className="w-full bg-transparent rounded-xl pl-12 pt-6 pb-2 text-base font-medium focus:outline-none text-white appearance-none cursor-pointer"
                                                    >
                                                        <option className="bg-slate-800">Economy</option>
                                                        <option className="bg-slate-800">Business</option>
                                                        <option className="bg-slate-800">First Class</option>
                                                    </select>
                                                </div>
                                            </div>

                                            <button 
                                                type="submit"
                                                disabled={loading}
                                                className="w-full lg:w-auto h-16 lg:h-auto px-10 bg-gradient-to-r from-blue-600 to-blue-500 hover:from-blue-500 hover:to-blue-400 rounded-2xl font-bold shadow-lg shadow-blue-900/40 transition-all flex items-center justify-center gap-3 active:scale-95 disabled:opacity-70 disabled:cursor-not-allowed text-lg"
                                            >
                                                {loading ? <Loader2 className="animate-spin" /> : <Search size={22} />}
                                                <span>Search</span>
                                            </button>
                                        </GlassCard>
                                    </form>
                                </motion.div>
                            </header>

                            <main ref={scrollRef} id="results-section" className="relative bg-slate-950 z-20 pt-20 pb-20 min-h-[50vh]">
                                <div className="container mx-auto px-6">
                                    {flights.length === 0 && !loading && (
                                    <div className="grid grid-cols-1 md:grid-cols-3 gap-8 mb-20">
                                        {[
                                            { icon: ShieldCheck, title: "Safe & Secure", desc: "Top-tier security protocols for all bookings." },
                                            { icon: Clock, title: "Real-time Updates", desc: "Live flight tracking and instant notifications." },
                                            { icon: Cloud, title: "Cloud Sync", desc: "Access your itinerary from any device, anywhere." }
                                        ].map((feature, i) => (
                                            <motion.div 
                                                    key={i}
                                                    className="p-8 rounded-3xl bg-slate-900/50 border border-slate-800 hover:bg-slate-800 transition-colors text-center group"
                                                    initial={{ y: 50, opacity: 0 }}
                                                    whileInView={{ y: 0, opacity: 1 }}
                                                    viewport={{ once: true }}
                                                    transition={{ delay: i * 0.2 }}
                                            >
                                                <div className="w-16 h-16 mx-auto bg-slate-800 rounded-2xl flex items-center justify-center mb-6 text-blue-400 group-hover:scale-110 transition-transform group-hover:bg-blue-900/20">
                                                    <feature.icon size={32} />
                                                </div>
                                                <h3 className="text-xl font-bold mb-3 text-white">{feature.title}</h3>
                                                <p className="text-gray-400">{feature.desc}</p>
                                            </motion.div>
                                        ))}
                                    </div>
                                    )}

                                    {loading && (
                                        <div className="flex flex-col items-center justify-center py-20">
                                            <Loader2 className="w-12 h-12 text-blue-500 animate-spin mb-4" />
                                            <p className="text-xl text-gray-300 animate-pulse">Finding the best flights for you...</p>
                                            <p className="text-sm text-gray-500 mt-2">Powered by Gemini AI</p>
                                        </div>
                                    )}

                                    {flights.length > 0 && (
                                        <div className="space-y-6">
                                            <motion.div 
                                                className="flex justify-between items-end mb-8 border-b border-gray-800 pb-4"
                                                initial={{ opacity: 0 }}
                                                animate={{ opacity: 1 }}
                                            >
                                                <div>
                                                    <h2 className="text-3xl font-bold text-white">Flight Results</h2>
                                                    <p className="text-gray-400 mt-1">{searchParams.from} to {searchParams.to} • {flights.length} options found</p>
                                                </div>
                                                <div className="text-sm text-blue-400">Best prices guaranteed</div>
                                            </motion.div>

                                            {flights.map((flight, index) => (
                                                <FlightCard key={flight.id || index} flight={flight} index={index} onSelect={handleSelectFlight} />
                                            ))}
                                        </div>
                                    )}
                                </div>
                            </main>
                        </>
                    )}
                 </motion.div>
              )}
              
              {activePage === 'hotels' && <HotelsPage key="hotels" />}
              {activePage === 'experiences' && <ExperiencesPage key="experiences" />}
              {activePage === 'membership' && <MembershipPage key="membership" />}
              {activePage === 'signin' && <SignInPage key="signin" onSignIn={handleSignIn} />}
              {activePage === 'mybookings' && <MyBookingsPage key="mybookings" />}
              
            </AnimatePresence>
          </div>

          {/* Footer (only show on full pages, hide on some steps if needed, but keeping universal here) */}
          <footer className="bg-slate-900 py-12 border-t border-slate-800 text-center relative z-20">
                <div className="flex items-center justify-center gap-2 mb-4 text-gray-500">
                    <Plane className="w-5 h-5" />
                    <span className="font-bold tracking-widest">ZABDOS</span>
                </div>
                <p className="text-gray-600 text-sm">© 2024 Zabdos Travel. All rights reserved.</p>
          </footer>
        </motion.div>
      )}
    </div>
  );
}