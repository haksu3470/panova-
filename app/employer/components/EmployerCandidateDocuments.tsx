'use client';

import { useEffect, useState } from 'react';
import { FileText, X } from 'lucide-react';
import { supabase } from '@/lib/supabase';
import type { Translation } from '@/lib/dictionary';
import { documentTypeTitle } from '@/lib/candidateDocuments';
import CandidateDocDownloadButton from '@/components/candidate/CandidateDocDownloadButton';
import DocumentPreviewModal from '@/components/portal/DocumentPreviewModal';

type Doc = { id: string; doc_type: string; file_url: string; uploaded_at: string | null };

interface Props {
  t: Translation;
  docTypes: Record<string, string>;
  candidateId: string;
  candidateName: string;
  onClose: () => void;
}

/**
 * Documents of a candidate the employer selected. The list and every file go
 * through the database rule (employer_candidate_documents /
 * log_document_access / storage policy: selected + approved only), so this
 * component only shows what the server already allows.
 */
export default function EmployerCandidateDocuments({ t, docTypes, candidateId, candidateName, onClose }: Props) {
  const [docs, setDocs] = useState<Doc[] | null>(null);
  const [failed, setFailed] = useState(false);
  const [preview, setPreview] = useState<{ key: string; doc: Doc } | null>(null);
  const title = (docType: string) => documentTypeTitle(docType, t, docTypes);

  useEffect(() => {
    let live = true;
    supabase.rpc('employer_candidate_documents', { p_candidate_id: candidateId }).then(({ data, error }) => {
      if (!live) return;
      if (error) {
        console.error('[employer-documents]', error.code || error.message);
        setFailed(true);
        setDocs([]);
        return;
      }
      setDocs((data || []) as Doc[]);
    });
    return () => {
      live = false;
    };
  }, [candidateId]);

  useEffect(() => {
    const onKey = (event: KeyboardEvent) => {
      if (event.key === 'Escape' && !preview) onClose();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [onClose, preview]);

  const heading = `${t.empDocsTitle || ''}: ${candidateName}`;

  return (
    <div className="fixed inset-0 z-40 flex items-center justify-center bg-slate-900/70 p-4" role="dialog" aria-modal="true" aria-label={heading}>
      <div className="flex max-h-[90vh] w-full max-w-lg flex-col overflow-hidden rounded-3xl bg-white shadow-2xl">
        <div className="flex items-center justify-between gap-3 bg-slate-900 p-4 text-white">
          <h3 className="truncate text-sm font-bold">{heading}</h3>
          <button
            type="button"
            onClick={onClose}
            className="inline-flex shrink-0 cursor-pointer items-center gap-1 rounded-lg bg-white/10 px-2.5 py-1.5 text-xs font-bold hover:bg-white/20"
          >
            <X className="h-4 w-4" aria-hidden="true" /> {t.docPreviewClose}
          </button>
        </div>
        <div className="space-y-3 overflow-y-auto p-4">
          {docs === null ? (
            <p className="text-xs text-muted-foreground" role="status">…</p>
          ) : failed ? (
            <p className="text-xs font-semibold text-status-bad" role="alert">{t.empDocsLoadFailed}</p>
          ) : docs.length === 0 ? (
            <p className="text-xs text-slate-700">{t.empDocsEmpty}</p>
          ) : (
            <ul className="space-y-2">
              {docs.map((doc) => (
                <li key={doc.id} className="flex flex-wrap items-center justify-between gap-2 rounded-2xl border border-slate-200 p-3">
                  <span className="inline-flex min-w-0 items-center gap-2 text-sm font-bold text-slate-900">
                    <FileText className="h-4 w-4 shrink-0 text-emerald-700" aria-hidden="true" /> {title(doc.doc_type)}
                  </span>
                  <span className="flex flex-wrap items-center gap-2">
                    <button
                      type="button"
                      onClick={() => setPreview({ key: `${doc.id}:${Date.now()}`, doc })}
                      className="shrink-0 cursor-pointer rounded-xl bg-emerald-100 px-3 py-1.5 text-xs font-bold text-brand hover:bg-emerald-200"
                    >
                      {t.empDocsPreview}
                    </button>
                    <CandidateDocDownloadButton
                      fileUrl={doc.file_url}
                      title={`${candidateName} - ${title(doc.doc_type)}`}
                      documentId={doc.id}
                      label={t.docDownload}
                      failedText={t.docPreviewFailed}
                    />
                  </span>
                </li>
              ))}
            </ul>
          )}
        </div>
      </div>
      {preview && (
        <DocumentPreviewModal
          key={preview.key}
          t={t}
          name={`${candidateName}: ${title(preview.doc.doc_type)}`}
          fileUrl={preview.doc.file_url}
          documentId={preview.doc.id}
          onClose={() => setPreview(null)}
        />
      )}
    </div>
  );
}
