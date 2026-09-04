'use client';

import { useState, useEffect } from 'react';
import { useFetch } from '@/lib/hooks/use-fetch';

interface StatsData {
  totalApplications: number;
  jobsFoundToday: number;
  pendingReview: number;
  interviewsScheduled: number;
  offersReceived: number;
  activeDays: number;
}

interface StatCardProps {
  icon: string;
  label: string;
  value: number;
  delay: number;
  color: string;
}

function StatCard({ icon, label, value, delay, color }: StatCardProps) {
  const [isVisible, setIsVisible] = useState(false);
  const [displayValue, setDisplayValue] = useState(0);

  useEffect(() => {
    const timer = setTimeout(() => setIsVisible(true), delay);
    return () => clearTimeout(timer);
  }, [delay]);

  useEffect(() => {
    if (!isVisible) return;
    const duration = 1000;
    const steps = 30;
    const increment = value / steps;
    let current = 0;
    const interval = setInterval(() => {
      current += increment;
      if (current >= value) {
        setDisplayValue(value);
        clearInterval(interval);
      } else {
        setDisplayValue(Math.floor(current));
      }
    }, duration / steps);
    return () => clearInterval(interval);
  }, [isVisible, value]);

  return (
    <div
      className={`bg-white rounded-lg shadow-sm p-6 group ${
        isVisible ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-4'
      }`}
      style={{ transitionDelay: `${delay}ms` }}
    >
      <div className="flex items-center justify-between mb-4">
        <div className={`w-10 h-10 rounded-lg flex items-center justify-center text-lg ${color.replace('bg-', 'bg-opacity-10 bg-')} group-hover:scale-110 transition-transform`}>
          {icon}
        </div>
      </div>
      <div>
        <p className="text-3xl font-bold text-slate-900 tracking-tight tabular-nums">
          {displayValue}
        </p>
        <p className="text-xs font-semibold uppercase tracking-wider text-slate-500 mt-1">{label}</p>
      </div>
    </div>
  );
}

function SkeletonCard() {
  return (
    <div className="bg-white rounded-lg shadow-sm p-6 animate-pulse">
      <div className="w-10 h-10 rounded-lg bg-slate-200 mb-4" />
      <div className="h-8 w-16 bg-slate-200 rounded mb-2" />
      <div className="h-3 w-24 bg-slate-200 rounded" />
    </div>
  );
}

export function StatsCards() {
  const { data: stats, isLoading, error } = useFetch<StatsData>('/api/stats');

  if (isLoading) {
    return (
      <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-4">
        {Array.from({ length: 6 }).map((_, i) => (
          <SkeletonCard key={i} />
        ))}
      </div>
    );
  }

  if (error || !stats) {
    return (
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        {Array.from({ length: 4 }).map((_, i) => (
          <StatCard key={i} icon="⚠️" label="Error" value={0} delay={i * 100} color="bg-muted" />
        ))}
      </div>
    );
  }

  const cards = [
    { icon: '📋', label: 'Applications', value: stats.totalApplications, color: 'bg-indigo-600' },
    { icon: '⏳', label: 'Pending Review', value: stats.pendingReview, color: 'bg-amber-500' },
    { icon: '📅', label: 'Interviews', value: stats.interviewsScheduled, color: 'bg-purple-500' },
    { icon: '📬', label: 'Responses', value: stats.offersReceived, color: 'bg-green-500' },
  ];

  return (
    <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
      {cards.map((card, index) => (
        <StatCard
          key={card.label}
          icon={card.icon}
          label={card.label}
          value={card.value}
          delay={index * 100}
          color={card.color}
        />
      ))}
    </div>
  );
}
