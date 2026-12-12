import React, { useEffect, useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import { ArrowUpRight, ExternalLink, Layers, MessageCircle, X } from 'lucide-react';
import { ProjectCategory, ProjectItem } from '../types';
import { buildWhatsappUrl, formatProjectInquiryMessage } from '../lib/whatsapp';

interface ProjectGallerySectionProps {
  projects: ProjectItem[];
  agencyName: string;
  whatsappNumber: string;
}

const CATEGORIES: Array<'Semua' | ProjectCategory> = [
  'Semua',
  'Web Platform',
  'Mobile App',
  'SaaS & Product',
  'Brand System',
];

function ProjectImage({ src, alt, title }: { src: string; alt: string; title: string }) {
  const [failed, setFailed] = useState(false);

  useEffect(() => {
    setFailed(false);
  }, [src]);

  if (!src || failed) {
    return (
      <div className="w-full h-full flex flex-col items-center justify-center p-6 bg-gradient-to-br from-[#E6F0FA] to-[#D3E3F3] dark:from-[#0A2038] dark:to-[#123254] text-[#1E3F60] dark:text-[#B4CEE8]">
        <Layers className="w-8 h-8 mb-2 opacity-60 text-rose-500" />
        <span className="font-display text-sm font-semibold text-center">{title}</span>
      </div>
    );
  }

  return (
    <img
      src={src}
      alt={alt}
      referrerPolicy="no-referrer"
      onError={() => setFailed(true)}
      className="w-full h-full object-cover transition-transform duration-500 ease-out group-hover:scale-[1.03]"
    />
  );
}

export function ProjectGallerySection({
  projects,
  agencyName,
  whatsappNumber,
}: ProjectGallerySectionProps) {
  const [activeCategory, setActiveCategory] = useState<'Semua' | ProjectCategory>('Semua');
  const [selectedProject, setSelectedProject] = useState<ProjectItem | null>(null);

  const filteredProjects =
    activeCategory === 'Semua'
      ? projects
      : projects.filter((project) => project.category === activeCategory);

  useEffect(() => {
    if (!selectedProject) return;
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setSelectedProject(null);
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [selectedProject]);

  return (
    <section id="proyek" className="py-16 md:py-24 border-b border-[#D3E3F3] dark:border-[#183B5E]">
      <div className="max-w-[1200px] mx-auto px-6">
        {/* Header & Category Tabs */}
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 mb-12">
          <div>
            <p className="text-xs font-semibold text-rose-600 dark:text-rose-400 mb-2">
              01. Galeri Proyek Interaktif
            </p>
            <h2 className="font-display text-3xl md:text-4xl font-bold tracking-tight text-[#061B31] dark:text-[#F0F7FF] text-balance">
              Karya Terpilih & Studi Kasus Terukur
            </h2>
          </div>

          <div
            role="tablist"
            aria-label="Filter kategori proyek"
            className="flex flex-wrap items-center gap-1 p-1 rounded-xl bg-[#E6F0FA] dark:bg-[#0A2038] border border-[#C5DAF0] dark:border-[#1B426A]"
          >
            {CATEGORIES.map((category) => {
              const isActive = activeCategory === category;
              return (
                <button
                  key={category}
                  type="button"
                  role="tab"
                  aria-selected={isActive}
                  onClick={() => setActiveCategory(category)}
                  className={`relative px-3.5 py-2 text-xs font-medium rounded-lg transition-colors cursor-pointer whitespace-nowrap shrink-0 ${
                    isActive
                      ? 'text-white'
                      : 'text-[#284B6E] dark:text-[#9FC2E6] hover:text-[#061B31] dark:hover:text-[#F0F7FF]'
                  }`}
                >
                  {isActive && (
                    <motion.span
                      layoutId="projectFilterPill"
                      transition={{ duration: 0.2, ease: [0.16, 1, 0.3, 1] }}
                      className="absolute inset-0 rounded-lg bg-rose-600 shadow-xs"
                    />
                  )}
                  <span className="relative z-10">{category}</span>
                </button>
              );
            })}
          </div>
        </div>

        {/* Project Bento Grid */}
        {filteredProjects.length === 0 ? (
          <div className="rounded-2xl border border-[#D3E3F3] dark:border-[#183B5E] bg-white dark:bg-[#0A2038] p-12 text-center">
            <p className="text-sm text-[#284B6E] dark:text-[#B4CEE8]">
              Belum ada studi kasus untuk kategori {activeCategory}.
            </p>
          </div>
        ) : (
          <motion.div layout className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            <AnimatePresence mode="popLayout">
              {filteredProjects.map((project, index) => {
                const isHeroCard = activeCategory === 'Semua' && index === 0 && project.featured;
                return (
                  <motion.article
                    key={project.id}
                    layout
                    initial={{ opacity: 0, y: 12 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, scale: 0.97 }}
                    transition={{ duration: 0.3, ease: [0.16, 1, 0.3, 1] }}
                    className={`group rounded-2xl border border-[#D3E3F3] dark:border-[#183B5E] bg-white dark:bg-[#0A2038] overflow-hidden flex flex-col justify-between transition-colors hover:border-[#0284C7] dark:hover:border-[#38BDF8] ${
                      isHeroCard ? 'md:col-span-2' : ''
                    }`}
                  >
                    <button
                      type="button"
                      onClick={() => setSelectedProject(project)}
                      className="text-left flex flex-col h-full cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-rose-500"
                    >
                      <div
                        className={`w-full overflow-hidden bg-[#E6F0FA] dark:bg-[#06182C] ${
                          isHeroCard ? 'aspect-[16/9]' : 'aspect-[4/3]'
                        }`}
                      >
                        <ProjectImage
                          src={project.imageUrl}
                          alt={`Tampilan proyek ${project.title} untuk ${project.client}`}
                          title={project.title}
                        />
                      </div>

                      <div className="p-6 flex-1 flex flex-col justify-between">
                        <div>
                          <div className="flex items-center gap-2 text-xs text-[#4B6E91] dark:text-[#7DA4CB] mb-2">
                            <span>{project.category}</span>
                            <span aria-hidden="true">·</span>
                            <span className="font-mono-nums">{project.year}</span>
                            <span aria-hidden="true">·</span>
                            <span className="truncate">{project.client}</span>
                          </div>

                          <h3 className="font-display text-xl font-bold tracking-tight text-[#061B31] dark:text-[#F0F7FF] mb-2 group-hover:text-rose-600 dark:group-hover:text-rose-400 transition-colors">
                            {project.title}
                          </h3>

                          <p className="text-sm text-[#284B6E] dark:text-[#B4CEE8] leading-relaxed mb-4 line-clamp-2">
                            {project.summary}
                          </p>
                        </div>

                        <div className="pt-4 border-t border-[#E6F0FA] dark:border-[#163659] flex items-center justify-between gap-4">
                          <span className="font-mono-nums text-xs font-semibold text-[#0284C7] dark:text-[#38BDF8]">
                            {project.impactMetric}
                          </span>
                          <span className="inline-flex items-center gap-1 text-xs font-semibold text-rose-600 dark:text-rose-400 whitespace-nowrap shrink-0">
                            <span>Detail</span>
                            <ArrowUpRight className="w-3.5 h-3.5 transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
                          </span>
                        </div>
                      </div>
                    </button>
                  </motion.article>
                );
              })}
            </AnimatePresence>
          </motion.div>
        )}
      </div>

      {/* Interactive Case Study Lightbox Modal */}
      <AnimatePresence>
        {selectedProject && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.2 }}
            className="fixed inset-0 z-50 flex items-center justify-center p-4 md:p-6 bg-[#030D18]/80 backdrop-blur-xs"
            onClick={() => setSelectedProject(null)}
          >
            <motion.div
              role="dialog"
              aria-modal="true"
              aria-labelledby="case-study-title"
              initial={{ opacity: 0, y: 16, scale: 0.98 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: 12, scale: 0.98 }}
              transition={{ duration: 0.25, ease: [0.16, 1, 0.3, 1] }}
              onClick={(e) => e.stopPropagation()}
              className="relative w-full max-w-3xl max-h-[90vh] overflow-y-auto rounded-2xl border border-[#C5DAF0] dark:border-[#1B426A] bg-white dark:bg-[#0A2038] text-[#061B31] dark:text-[#F0F7FF] shadow-2xl"
            >
              <button
                type="button"
                onClick={() => setSelectedProject(null)}
                aria-label="Tutup studi kasus"
                className="sticky top-4 float-right mr-4 mt-4 z-10 w-10 h-10 rounded-full bg-[#061B31]/85 dark:bg-rose-600 text-white flex items-center justify-center hover:opacity-90 transition-opacity cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>

              <div className="aspect-[16/9] w-full bg-[#E6F0FA] dark:bg-[#06182C] overflow-hidden">
                <ProjectImage
                  src={selectedProject.imageUrl}
                  alt={selectedProject.title}
                  title={selectedProject.title}
                />
              </div>

              <div className="p-6 md:p-8 space-y-6">
                <div>
                  <div className="flex flex-wrap items-center gap-2 text-xs text-[#4B6E91] dark:text-[#7DA4CB] mb-2">
                    <span>{selectedProject.category}</span>
                    <span aria-hidden="true">·</span>
                    <span>{selectedProject.client}</span>
                    <span aria-hidden="true">·</span>
                    <span className="font-mono-nums">{selectedProject.year}</span>
                  </div>
                  <h3
                    id="case-study-title"
                    className="font-display text-2xl md:text-3xl font-bold tracking-tight text-[#061B31] dark:text-[#F0F7FF] mb-3"
                  >
                    {selectedProject.title}
                  </h3>
                  <p className="font-mono-nums text-sm font-semibold text-[#0284C7] dark:text-[#38BDF8]">
                    Hasil Terukur: {selectedProject.impactMetric}
                  </p>
                </div>

                <p className="text-sm md:text-base text-[#284B6E] dark:text-[#B4CEE8] leading-relaxed">
                  {selectedProject.summary}
                </p>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-6 pt-4 border-t border-[#D3E3F3] dark:border-[#183B5E]">
                  <div>
                    <h4 className="text-xs font-semibold text-[#061B31] dark:text-[#F0F7FF] mb-2">
                      Tantangan Awal
                    </h4>
                    <p className="text-sm text-[#284B6E] dark:text-[#B4CEE8] leading-relaxed">
                      {selectedProject.challenge}
                    </p>
                  </div>
                  <div>
                    <h4 className="text-xs font-semibold text-[#061B31] dark:text-[#F0F7FF] mb-2">
                      Pendekatan & Solusi
                    </h4>
                    <p className="text-sm text-[#284B6E] dark:text-[#B4CEE8] leading-relaxed">
                      {selectedProject.solution}
                    </p>
                  </div>
                </div>

                <div className="pt-4 border-t border-[#D3E3F3] dark:border-[#183B5E]">
                  <h4 className="text-xs font-semibold text-[#061B31] dark:text-[#F0F7FF] mb-2">
                    Cakupan Deliverables
                  </h4>
                  <p className="text-sm text-[#284B6E] dark:text-[#B4CEE8]">
                    {selectedProject.deliverables.join(' · ')}
                  </p>
                </div>

                <div className="pt-4 border-t border-[#D3E3F3] dark:border-[#183B5E] flex flex-wrap items-center justify-between gap-4">
                  <a
                    href={buildWhatsappUrl(
                      whatsappNumber,
                      formatProjectInquiryMessage(selectedProject, agencyName),
                    )}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-2 px-5 py-3 rounded-xl bg-rose-600 text-white text-sm font-semibold hover:bg-rose-700 transition-colors whitespace-nowrap shrink-0"
                  >
                    <MessageCircle className="w-4 h-4" />
                    <span>Konsultasi Proyek Serupa via WhatsApp</span>
                  </a>

                  {selectedProject.liveUrl && (
                    <a
                      href={selectedProject.liveUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1.5 text-sm font-medium text-[#0284C7] dark:text-[#38BDF8] hover:underline whitespace-nowrap shrink-0"
                    >
                      <span>Kunjungi Situs</span>
                      <ExternalLink className="w-4 h-4" />
                    </a>
                  )}
                </div>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </section>
  );
}
