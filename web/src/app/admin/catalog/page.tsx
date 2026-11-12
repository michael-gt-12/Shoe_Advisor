'use client';

import React, { useState, useEffect } from 'react';
import { CatalogShoe } from '@/lib/types';
import { BookOpen, CheckCircle2, ShieldCheck, Tag } from 'lucide-react';

export default function AdminCatalogPage() {
  const [catalog, setCatalog] = useState<CatalogShoe[]>([]);

  useEffect(() => {
    fetch('/api/admin/catalog')
      .then(res => res.json())
      .then(data => setCatalog(data.catalog || []))
      .catch(console.error);
  }, []);

  return (
    <div className="space-y-8 pb-16 text-[#e2e8f0]">
      <div>
        <h1 className="text-3xl font-extrabold text-white tracking-tight">
          Shoe Catalog & Knowledge Base
        </h1>
        <p className="text-sm text-[#94a3b8] mt-1">
          Internal trusted product records and verified Ethiopian market reference prices.
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {catalog.map((item) => (
          <div key={item.id} className="bg-[#12221f] rounded-3xl p-6 sm:p-8 border border-[#1c3631] shadow-sm space-y-4">
            <div className="flex items-start justify-between gap-4">
              <div>
                <span className="text-xs font-semibold px-2.5 py-0.5 rounded-full bg-[#1e3a34] text-[#a7f3d0]">
                  {item.category}
                </span>
                <h3 className="text-xl font-bold text-white mt-2">
                  {item.brand} {item.model}
                </h3>
              </div>
              <span className="flex items-center gap-1 text-xs text-[#34d399] font-medium bg-[#064e3b] px-2.5 py-1 rounded-full border border-[#047857]">
                <ShieldCheck className="w-3.5 h-3.5" />
                <span>Verified</span>
              </span>
            </div>

            <p className="text-xs text-[#cbd5e1] leading-relaxed">
              {item.buildQualityIndicator}
            </p>

            <div className="pt-2 border-t border-[#1c3631] flex items-center justify-between text-xs">
              <span className="text-[#94a3b8]">Reference Price Range:</span>
              <span className="font-bold text-white text-sm">
                {item.referencePriceMin.toLocaleString()}–{item.referencePriceMax.toLocaleString()} ETB
              </span>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

