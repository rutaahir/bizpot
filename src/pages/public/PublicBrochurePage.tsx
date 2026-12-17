import React, { useEffect, useMemo, useRef, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { ArrowLeft, Download, Share2 } from 'lucide-react';
import { apiGet } from '../../api/client';
import { A4_W, buildBrochurePages } from '../../components/brochure/BrochureTemplates';
import { exportBrochureToPdf } from '../../lib/brochure/pdf';
import { DEFAULT_SECTIONS_ORDER } from '../../lib/brochure/config';
import { DEFAULT_BROCHURE_THEME } from '../../lib/brochure/mapper';
import { getCompanyPath } from '../../utils/bizpotRules';
import type { BrochureDocumentRecord } from '../../lib/brochure/types';
import { Button } from '../../components/ui/Primitives';

export function PublicBrochurePage() {
  const { slug } = useParams();
  const [doc, setDoc] = useState<BrochureDocumentRecord | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [exporting, setExporting] = useState(false);
  const [copied, setCopied] = useState(false);
  const printRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    if (!slug) return;
    setLoading(true);
    setError('');
    apiGet<any>(`/directory/brochures/public/${slug}/`)
      .then((res) => {
        const data = res?.brochure || res;
        if (!data || !data.overrides) {
          setError('Brochure not found.');
          return;
        }
        setDoc({
          id: data.id,
          vendorId: data.vendorId,
          listingId: data.listingId,
          slug: data.slug || slug,
          templateId: data.templateId || data.theme?.templateId || 'royal-heritage',
          theme: { ...DEFAULT_BROCHURE_THEME, ...(data.theme || {}) },
          sectionsOrder:
            Array.isArray(data.sectionsOrder) && data.sectionsOrder.length > 0
              ? data.sectionsOrder
              : DEFAULT_SECTIONS_ORDER,
          overrides: data.overrides,
          status: data.status || 'published',
          generationHistory: [],
        });
      })
      .catch((err: any) => setError(err?.message || 'Could not load this brochure.'))
      .finally(() => setLoading(false));
  }, [slug]);

  const pages = useMemo(() => {
    if (!doc) return [];
    return buildBrochurePages(doc, { allowQr: true, allowRemoveBranding: Boolean(doc.theme.removeBizpotBranding) });
  }, [doc]);

  const handleDownload = async () => {
    if (!printRef.current || !doc) return;
    setExporting(true);
    try {
      const safeName = (doc.overrides.cover?.businessName || 'Business')
        .replace(/[^a-z0-9]+/gi, '-')
        .replace(/(^-|-$)/g, '');
      await exportBrochureToPdf({
        containerEl: printRef.current,
        filename: `${safeName}-Brochure-${new Date().getFullYear()}.pdf`,
        pageSize: doc.theme.pageSize || 'A4',
        showBleedMarks: false,
      });
    } finally {
      setExporting(false);
    }
  };

  const handleShare = async () => {
    try {
      await navigator.clipboard.writeText(window.location.href);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      // ignore
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-[#F4EFE8] flex flex-col items-center justify-center gap-3">
        <div className="w-9 h-9 rounded-full border-3 border-[#E2682B] border-t-transparent animate-spin" />
        <p className="text-sm font-semibold text-[#1E2A5E]">Loading digital brochure…</p>
      </div>
    );
  }

  if (error || !doc) {
    return (
      <div className="min-h-screen bg-[#FFFBF6] flex flex-col items-center justify-center p-6 text-center">
        <h1 className="text-2xl font-display font-bold text-[#1E2A5E]">Brochure Unavailable</h1>
        <p className="text-sm text-[#5B6280] mt-2">{error || 'This brochure has not been published yet.'}</p>
        <Link to="/" className="mt-5">
          <Button variant="primary">Back to BizPot</Button>
        </Link>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#E8E2D8] pb-16">
      {/* Top sticky action bar */}
      <div className="sticky top-0 z-30 bg-[#1E2A5E]/95 backdrop-blur-md text-white border-b border-white/10">
        <div className="max-w-5xl mx-auto px-4 py-3 flex items-center justify-between gap-3">
          <div className="flex items-center gap-3 min-w-0">
            <Link
              to={doc.listingId ? getCompanyPath({ id: doc.listingId, name: doc.overrides?.cover?.businessName }) : '/'}
              className="p-2 rounded-xl bg-white/10 hover:bg-white/20 transition-colors"
              title="Back to BizPot listing"
            >
              <ArrowLeft className="w-4 h-4" />
            </Link>
            <div className="min-w-0">
              <p className="text-sm font-bold truncate">{doc.overrides.cover?.businessName}</p>
              <p className="text-[11px] text-white/70 truncate">
                {doc.overrides.cover?.editionLabel || 'Digital Brochure'} · {pages.length} pages
              </p>
            </div>
          </div>
          <div className="flex items-center gap-2">
            <Button variant="secondary" size="sm" onClick={handleShare} className="!bg-white/10 !text-white !border-white/20 hover:!bg-white/20">
              <Share2 className="w-3.5 h-3.5" /> {copied ? 'Copied!' : 'Share'}
            </Button>
            <Button variant="primary" size="sm" onClick={handleDownload} disabled={exporting}>
              <Download className="w-3.5 h-3.5" /> {exporting ? 'Preparing…' : 'Download PDF'}
            </Button>
          </div>
        </div>
      </div>

      {/* Rendered A4 pages stack */}
      <div ref={printRef} className="max-w-[820px] mx-auto px-3 sm:px-4 pt-8 space-y-6">
        {pages.map((pg) => (
          <div
            key={pg.id}
            className="bp-brochure-print-page bg-white shadow-2xl mx-auto overflow-hidden rounded-sm"
            style={{ width: A4_W, maxWidth: '100%' }}
          >
            {pg.node}
          </div>
        ))}
      </div>
    </div>
  );
}
