"use client";

import { useState } from "react";

export interface SearchParams {
  make: string;
  model: string;
  year: string;
  part: string;
  location: string;
}

const CAR_MAKES = [
  "Acura","Alfa Romeo","Audi","BMW","Buick","Cadillac","Chevrolet","Chrysler",
  "Dodge","Ferrari","Fiat","Ford","Genesis","GMC","Honda","Hyundai","Infiniti",
  "Jaguar","Jeep","Kia","Lamborghini","Land Rover","Lexus","Lincoln","Maserati",
  "Mazda","Mercedes-Benz","MINI","Mitsubishi","Nissan","Porsche","Ram","Rivian",
  "Subaru","Tesla","Toyota","Volkswagen","Volvo",
];

const PART_CATEGORIES = [
  { label: "Body Parts", parts: ["Bumper (Front)", "Bumper (Rear)", "Hood", "Roof Panel", "Fender", "Door", "Trunk Lid", "Quarter Panel", "Side Mirror"] },
  { label: "Glass", parts: ["Windshield", "Rear Window", "Door Glass"] },
  { label: "Engine", parts: ["Engine Assembly", "Cylinder Head", "Valve Cover", "Oil Pan", "Timing Belt/Chain"] },
  { label: "Transmission", parts: ["Transmission", "Clutch Kit", "Flywheel", "Torque Converter"] },
  { label: "Suspension", parts: ["Control Arm", "Strut", "Shock Absorber", "Ball Joint", "Tie Rod End", "Sway Bar"] },
  { label: "Brakes", parts: ["Brake Caliper", "Brake Rotor", "Brake Pads", "Master Cylinder"] },
  { label: "Electrical", parts: ["Alternator", "Starter Motor", "Battery", "Ignition Coil", "ECU / PCM", "Headlight Assembly", "Tail Light Assembly"] },
  { label: "Wheels & Tires", parts: ["Wheel / Rim", "Tire", "Lug Nuts / Hub"] },
  { label: "Cooling", parts: ["Radiator", "Water Pump", "Thermostat", "Fan Assembly"] },
  { label: "Exhaust", parts: ["Catalytic Converter", "Muffler", "Exhaust Manifold", "O2 Sensor"] },
  { label: "Interior", parts: ["Seat", "Dashboard", "Door Panel", "Steering Wheel", "Center Console", "Carpet"] },
];

const CURRENT_YEAR = new Date().getFullYear();
const YEARS = Array.from({ length: 50 }, (_, i) => String(CURRENT_YEAR - i));

interface Props {
  onSearch: (params: SearchParams) => void;
  loading: boolean;
}

export default function SearchForm({ onSearch, loading }: Props) {
  const [make, setMake] = useState("");
  const [model, setModel] = useState("");
  const [year, setYear] = useState("");
  const [part, setPart] = useState("");
  const [customPart, setCustomPart] = useState("");
  const [location, setLocation] = useState("");

  const effectivePart = part === "__custom__" ? customPart : part;

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!make || !model || !year || !effectivePart) return;
    onSearch({ make, model, year, part: effectivePart, location });
  }

  return (
    <form onSubmit={handleSubmit} className="bg-slate-900 rounded-2xl p-6 border border-slate-800 shadow-xl">
      <h2 className="text-lg font-semibold text-white mb-5">Find a Used Car Part</h2>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {/* Year */}
        <div>
          <label className="block text-xs text-slate-400 mb-1.5 font-medium uppercase tracking-wide">Year</label>
          <select
            value={year}
            onChange={e => setYear(e.target.value)}
            required
            className="w-full bg-slate-800 border border-slate-700 rounded-lg px-3 py-2.5 text-sm text-white focus:outline-none focus:ring-2 focus:ring-blue-500"
          >
            <option value="">Select year</option>
            {YEARS.map(y => <option key={y} value={y}>{y}</option>)}
          </select>
        </div>

        {/* Make */}
        <div>
          <label className="block text-xs text-slate-400 mb-1.5 font-medium uppercase tracking-wide">Make</label>
          <select
            value={make}
            onChange={e => setMake(e.target.value)}
            required
            className="w-full bg-slate-800 border border-slate-700 rounded-lg px-3 py-2.5 text-sm text-white focus:outline-none focus:ring-2 focus:ring-blue-500"
          >
            <option value="">Select make</option>
            {CAR_MAKES.map(m => <option key={m} value={m}>{m}</option>)}
          </select>
        </div>

        {/* Model */}
        <div>
          <label className="block text-xs text-slate-400 mb-1.5 font-medium uppercase tracking-wide">Model</label>
          <input
            value={model}
            onChange={e => setModel(e.target.value)}
            placeholder="e.g. Camry, F-150"
            required
            className="w-full bg-slate-800 border border-slate-700 rounded-lg px-3 py-2.5 text-sm text-white placeholder-slate-500 focus:outline-none focus:ring-2 focus:ring-blue-500"
          />
        </div>

        {/* Location */}
        <div>
          <label className="block text-xs text-slate-400 mb-1.5 font-medium uppercase tracking-wide">Location <span className="text-slate-600 normal-case">(optional)</span></label>
          <input
            value={location}
            onChange={e => setLocation(e.target.value)}
            placeholder="e.g. Los Angeles, CA"
            className="w-full bg-slate-800 border border-slate-700 rounded-lg px-3 py-2.5 text-sm text-white placeholder-slate-500 focus:outline-none focus:ring-2 focus:ring-blue-500"
          />
        </div>
      </div>

      {/* Part selector */}
      <div className="mt-4">
        <label className="block text-xs text-slate-400 mb-1.5 font-medium uppercase tracking-wide">Part</label>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <select
            value={part}
            onChange={e => setPart(e.target.value)}
            required
            className="w-full bg-slate-800 border border-slate-700 rounded-lg px-3 py-2.5 text-sm text-white focus:outline-none focus:ring-2 focus:ring-blue-500"
          >
            <option value="">Select a part…</option>
            {PART_CATEGORIES.map(cat => (
              <optgroup key={cat.label} label={cat.label}>
                {cat.parts.map(p => <option key={p} value={p}>{p}</option>)}
              </optgroup>
            ))}
            <option value="__custom__">Other (type below)</option>
          </select>

          {part === "__custom__" && (
            <input
              value={customPart}
              onChange={e => setCustomPart(e.target.value)}
              placeholder="Describe the part…"
              required
              className="w-full bg-slate-800 border border-slate-700 rounded-lg px-3 py-2.5 text-sm text-white placeholder-slate-500 focus:outline-none focus:ring-2 focus:ring-blue-500"
            />
          )}
        </div>
      </div>

      <button
        type="submit"
        disabled={loading || !make || !model || !year || !effectivePart}
        className="mt-5 w-full sm:w-auto bg-blue-600 hover:bg-blue-500 disabled:bg-slate-700 disabled:text-slate-500 text-white font-semibold rounded-lg px-8 py-3 text-sm transition-colors"
      >
        {loading ? "Searching…" : "Search Marketplaces"}
      </button>
    </form>
  );
}
