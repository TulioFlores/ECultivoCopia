"use client";

import React from 'react';
import { Info } from 'lucide-react';

export const AnalyticsFooter = () => {
  return (
    <div className="bg-brand-subtle border border-brand-main/20 p-4 rounded-xl flex items-start gap-3 mt-8">
      <Info size={20} className="text-brand-main shrink-0 mt-0.5" />
      <div className="flex-1">
        <h3 className="text-brand-main font-bold mb-1">Understanding Your Data</h3>
        <p className="text-content-muted text-sm leading-relaxed">
          Charts show historical trends to help you optimize plant care. Green zones indicate optimal ranges.
        </p>
      </div>
    </div>
  );
};
