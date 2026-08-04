'use client';

import { useState, useEffect } from 'react';
import { Order } from '../types';
import { parseShippingAddress } from '../lib/orderStatus';
import { X, Navigation, PackageCheck, Plane, Truck, MapPin, CheckCircle2, ShieldCheck } from 'lucide-react';

interface OrderTrackerModalProps {
  order: Order;
  isOpen: boolean;
  onClose: () => void;
}

export default function OrderTrackerModal({ order, isOpen, onClose }: OrderTrackerModalProps) {
  const [progress, setProgress] = useState(65);
  const ship = parseShippingAddress(order);

  useEffect(() => {
    if (!isOpen) return;
    const interval = setInterval(() => {
      setProgress((prev) => (prev >= 95 ? 40 : prev + 1));
    }, 150);
    return () => clearInterval(interval);
  }, [isOpen]);

  if (!isOpen) return null;

  const steps = [
    { label: 'Order Processing', icon: PackageCheck, done: true, time: 'Aug 4, 10:15 AM' },
    { label: 'Air Dispatch Hub', icon: Plane, done: true, time: 'Aug 4, 02:40 PM' },
    { label: 'In Flight Transit', icon: Navigation, done: progress >= 60, time: 'In Progress' },
    { label: 'Out for Local Delivery', icon: Truck, done: progress >= 90, time: 'Expected Today' },
  ];

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-md animate-fade-in">
      <div className="relative w-full max-w-2xl glass-panel border border-white/20 rounded-3xl p-6 shadow-2xl space-y-6 bg-slate-900/95 max-h-[90vh] overflow-y-auto">
        {/* Top Header */}
        <div className="flex items-center justify-between border-b border-white/10 pb-4">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-2xl bg-gradient-to-tr from-brand-600 via-accent-violet to-accent-cyan flex items-center justify-center shadow-lg shadow-brand-500/25">
              <Navigation className="w-5 h-5 text-white animate-spin" />
            </div>
            <div>
              <h3 className="text-base font-extrabold text-white tracking-tight flex items-center gap-2">
                Live Satellite GPS Shipment Tracker <ShieldCheck className="w-4 h-4 text-emerald-400" />
              </h3>
              <p className="text-xs text-slate-400">Order #{order.order_number} · Courier Flight #NEX-9920</p>
            </div>
          </div>
          <button onClick={onClose} className="p-2 text-slate-400 hover:text-white glass-card rounded-xl transition">
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Live GPS Map Box */}
        <div className="relative h-64 w-full rounded-2xl overflow-hidden glass-card border border-white/15 bg-slate-950 p-4 flex flex-col justify-between">
          {/* Simulated Dark Grid Satellite Background */}
          <div className="absolute inset-0 bg-[radial-gradient(#1e293b_1px,transparent_1px)] [background-size:16px_16px] opacity-40" />

          {/* Animated Route Line */}
          <div className="absolute inset-x-12 top-1/2 -translate-y-1/2 h-1 bg-slate-800 rounded-full overflow-hidden">
            <div className="h-full bg-gradient-to-r from-brand-500 via-accent-cyan to-emerald-400 transition-all duration-300" style={{ width: `${progress}%` }} />
          </div>

          {/* Vehicle Pulsing Dot */}
          <div
            className="absolute top-1/2 -translate-y-1/2 -ml-4 transition-all duration-300 z-10 flex flex-col items-center"
            style={{ left: `${Math.max(10, Math.min(90, progress))}%` }}
          >
            <div className="w-8 h-8 rounded-full bg-accent-cyan/30 border border-accent-cyan flex items-center justify-center animate-ping absolute" />
            <div className="w-8 h-8 rounded-full bg-gradient-to-tr from-brand-600 to-accent-cyan border-2 border-white shadow-xl flex items-center justify-center z-10">
              <Truck className="w-4 h-4 text-white" />
            </div>
            <span className="mt-1 text-[9px] font-mono font-bold text-accent-cyan bg-slate-950/90 px-2 py-0.5 rounded-full border border-accent-cyan/40 shadow-lg">
              {progress < 85 ? 'Flight Altitude: 32,000ft' : 'Speed: 45 mph'}
            </span>
          </div>

          {/* Top Origin Pin */}
          <div className="relative z-10 flex justify-between items-start text-xs">
            <div className="flex items-center gap-2 p-2 rounded-xl bg-slate-900/90 border border-white/10">
              <MapPin className="w-4 h-4 text-brand-400" />
              <div>
                <p className="font-bold text-white text-[11px]">SF Air Dispatch Hub</p>
                <p className="text-[10px] text-slate-400">San Francisco, CA</p>
              </div>
            </div>

            <div className="flex items-center gap-2 p-2 rounded-xl bg-slate-900/90 border border-white/10 text-right">
              <div>
                <p className="font-bold text-white text-[11px]">{ship?.city || 'Customer Destination'}</p>
                <p className="text-[10px] text-emerald-400 font-bold">{ship?.country || 'United States'}</p>
              </div>
              <MapPin className="w-4 h-4 text-emerald-400" />
            </div>
          </div>

          {/* Bottom Coordinates & Stats Footer */}
          <div className="relative z-10 flex items-center justify-between text-[11px] bg-slate-900/90 p-2.5 rounded-xl border border-white/10">
            <span className="text-slate-400 font-mono">GPS Coordinates: <strong className="text-white">37.7749° N, 122.4194° W</strong></span>
            <span className="text-accent-cyan font-bold flex items-center gap-1">
              <span className="w-2 h-2 rounded-full bg-emerald-400 animate-ping" /> Est. Arrival: Today, 5:30 PM
            </span>
          </div>
        </div>

        {/* 4-Step Dispatch Stepper */}
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 pt-2">
          {steps.map((step, idx) => {
            const IconComponent = step.icon;
            return (
              <div
                key={idx}
                className={`p-3 rounded-2xl border text-xs space-y-1.5 transition ${
                  step.done
                    ? 'glass-card border-emerald-500/30 bg-emerald-500/10 text-white'
                    : 'glass-card border-white/10 text-slate-400 opacity-60'
                }`}
              >
                <div className="flex items-center justify-between">
                  <IconComponent className={`w-4 h-4 ${step.done ? 'text-emerald-400' : 'text-slate-500'}`} />
                  {step.done && <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400" />}
                </div>
                <p className="font-bold text-white text-[11px]">{step.label}</p>
                <p className="text-[10px] text-slate-400">{step.time}</p>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}
