import React from 'react';
import { motion } from 'motion/react';
import { ArrowUpRight } from 'lucide-react';
import { ClientItem, ClientLogoStyle } from '../types';

interface ClientPortfolioSectionProps {
  clients: ClientItem[];
}

function ClientLogoMark({ name, style }: { name: string; style: ClientLogoStyle }) {
  const initials = name
    .split(' ')
    .slice(0, 2)
    .map((w) => w[0]?.toUpperCase() || '')
    .join('');

  if (style === 'geometric') {
    return (
      <svg viewBox="0 0 36 36" className="w-9 h-9 text-[#0284C7] dark:text-[#38BDF8]" aria-hidden="true">
        <rect x="3" y="3" width="14" height="14" rx="3" fill="currentColor" />
        <circle cx="26" cy="10" r="6" className="fill-rose-600 dark:fill-rose-400" />
        <rect x="3" y="21" width="30" height="11" rx="3" fill="currentColor" fillOpacity="0.22" />
      </svg>
    );
  }

  if (style === 'grid') {
    return (
      <svg viewBox="0 0 36 36" className="w-9 h-9 text-[#0284C7] dark:text-[#38BDF8]" aria-hidden="true">
        <rect x="3" y="3" width="9" height="9" rx="2" fill="currentColor" />
        <rect x="14" y="3" width="9" height="9" rx="2" className="fill-rose-600 dark:fill-rose-400" />
        <rect x="25" y="3" width="8" height="9" rx="2" fill="currentColor" fillOpacity="0.25" />
        <rect x="3" y="14" width="20" height="8" rx="2" fill="currentColor" fillOpacity="0.25" />
        <rect x="25" y="14" width="8" height="19" rx="2" fill="currentColor" />
        <rect x="3" y="24" width="20" height="9" rx="2" fill="currentColor" />
      </svg>
    );
  }

  if (style === 'typographic') {
    return (
      <div className="w-9 h-9 rounded-lg border border-rose-500/40 bg-rose-500/10 flex items-center justify-center font-display text-sm font-bold tracking-tighter text-rose-600 dark:text-rose-400">
        {initials}
      </div>
    );
  }

  return (
    <div className="w-9 h-9 rounded-lg bg-[#0369A1] dark:bg-[#0284C7] text-white flex items-center justify-center font-display text-sm font-bold tracking-tight">
      {initials}
    </div>
  );
}

export function ClientPortfolioSection({ clients }: ClientPortfolioSectionProps) {
  return (
    <section id="klien" className="py-16 md:py-24 border-b border-[#D3E3F3] dark:border-[#183B5E]">
      <div className="max-w-[1200px] mx-auto px-6">
        <div className="max-w-2xl mb-12">
          <p className="text-xs font-semibold text-rose-600 dark:text-rose-400 mb-2">
            03. Portofolio Klien
          </p>
          <h2 className="font-display text-3xl md:text-4xl font-bold tracking-tight text-[#061B31] dark:text-[#F0F7FF] text-balance mb-4">
            Dipercaya Perusahaan Inovatif Lintas Sektor
          </h2>
          <p className="text-sm md:text-base text-[#284B6E] dark:text-[#B4CEE8] leading-relaxed">
            Setiap kolaborasi dirancang untuk menghasilkan dampak komersial dan efisiensi operasional yang dapat diverifikasi.
          </p>
        </div>

        {clients.length === 0 ? (
          <div className="rounded-2xl border border-[#D3E3F3] dark:border-[#183B5E] bg-white dark:bg-[#0A2038] p-10 text-center text-sm text-[#4B6E91] dark:text-[#7DA4CB]">
            Data portofolio klien sedang diperbarui.
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {clients.map((client, idx) => (
              <motion.div
                key={client.id}
                initial={{ opacity: 0, y: 12 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, amount: 0.15 }}
                transition={{ duration: 0.35, delay: Math.min(idx * 0.05, 0.25), ease: [0.16, 1, 0.3, 1] }}
                className="rounded-2xl border border-[#D3E3F3] dark:border-[#183B5E] bg-white dark:bg-[#0A2038] p-6 flex flex-col justify-between gap-6 hover:border-[#0284C7] dark:hover:border-[#38BDF8] transition-colors"
              >
                <div className="space-y-4">
                  <div className="flex items-start justify-between gap-4">
                    <ClientLogoMark name={client.name} style={client.logoStyle} />
                    {client.websiteUrl && (
                      <a
                        href={client.websiteUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        aria-label={`Kunjungi situs ${client.name}`}
                        className="p-2 rounded-lg text-[#4B6E91] dark:text-[#7DA4CB] hover:text-rose-600 dark:hover:text-rose-400 hover:bg-[#E6F0FA] dark:hover:bg-[#112E4F] transition-colors"
                      >
                        <ArrowUpRight className="w-4 h-4" />
                      </a>
                    )}
                  </div>

                  <div>
                    <p className="text-xs text-[#4B6E91] dark:text-[#7DA4CB] mb-1">
                      {client.industry}
                    </p>
                    <h3 className="font-display text-lg font-bold text-[#061B31] dark:text-[#F0F7FF] mb-1.5">
                      {client.name}
                    </h3>
                    <p className="text-sm text-[#284B6E] dark:text-[#B4CEE8] leading-relaxed">
                      {client.projectScope}
                    </p>
                  </div>
                </div>

                <div className="pt-4 border-t border-[#E6F0FA] dark:border-[#163659]">
                  <p className="font-mono-nums text-xs font-semibold text-rose-600 dark:text-rose-400">
                    {client.resultHighlight}
                  </p>
                </div>
              </motion.div>
            ))}
          </div>
        )}
      </div>
    </section>
  );
}
