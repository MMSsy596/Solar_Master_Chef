import React, { useState } from 'react';
import { executeBrowserResearch, type ResearchClientInput } from './researchClient.ts';
import { ResearchQueryForm } from './ResearchQueryForm.tsx';
import { ResearchProgress } from './ResearchProgress.tsx';
import { ResearchDossierPreview } from './ResearchDossierPreview.tsx';
import { ResearchVariantList } from './ResearchVariantList.tsx';
import { ResearchSourceList } from './ResearchSourceList.tsx';
import { ResearchConflictTable } from './ResearchConflictTable.tsx';
import { ResearchExportControls } from './ResearchExportControls.tsx';
import type { DishResearchDossier, RecipeCandidateResult } from '../../research/types.ts';
import { FlaskConical, AlertTriangle, ShieldCheck } from 'lucide-react';

export const ResearchLabPage: React.FC = () => {
  const isLabEnabled =
    import.meta.env.VITE_ENABLE_RESEARCH_LAB === 'true' || import.meta.env.DEV || import.meta.env.MODE === 'test';

  const [isLoading, setIsLoading] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [dossier, setDossier] = useState<DishResearchDossier | null>(null);
  const [candidateResult, setCandidateResult] = useState<RecipeCandidateResult | null>(null);
  const [activeTab, setActiveTab] = useState<'overview' | 'variants' | 'sources' | 'conflicts' | 'export'>('overview');

  if (!isLabEnabled) {
    return (
      <div className="max-w-4xl mx-auto p-6 text-center space-y-4">
        <div className="inline-flex p-3 bg-muted rounded-full text-muted-foreground">
          <FlaskConical size={32} />
        </div>
        <h2 className="text-xl font-bold text-foreground">Phòng Nghiên Cứu Món Ăn Bị Khóa</h2>
        <p className="text-sm text-muted-foreground max-w-md mx-auto">
          Công cụ nghiên cứu tự động là tính năng nội bộ phục vụ biên tập và đối soát. Để truy cập, vui lòng kích hoạt
          biến môi trường <code className="text-xs bg-muted px-1.5 py-0.5 rounded">VITE_ENABLE_RESEARCH_LAB=true</code>.
        </p>
      </div>
    );
  }

  const handleStartResearch = async (input: ResearchClientInput) => {
    setIsLoading(true);
    setErrorMessage(null);
    try {
      const res = await executeBrowserResearch(input);
      setDossier(res.dossier);
      setCandidateResult(res.primaryRecipeCandidate);
      setActiveTab('overview');
    } catch (err: unknown) {
      setErrorMessage(err instanceof Error ? err.message : String(err));
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="max-w-5xl mx-auto p-4 sm:p-6 space-y-6">
      {/* Header Banner */}
      <div className="bg-gradient-to-r from-amber-500/10 via-primary/10 to-transparent border border-primary/20 rounded-2xl p-5 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <div className="p-2.5 bg-primary/20 text-primary rounded-xl">
            <FlaskConical size={24} />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <h1 className="text-lg sm:text-xl font-extrabold text-foreground">Research Lab — Động Cơ Nghiên Cứu</h1>
              <span className="text-[10px] uppercase font-bold tracking-wider px-2 py-0.5 rounded bg-primary/20 text-primary">
                Nội bộ
              </span>
            </div>
            <p className="text-xs text-muted-foreground mt-0.5">
              Tự động hóa lập kế hoạch, thu thập nguồn, bóc tách nhận định và dựng hồ sơ công thức có chứng thực.
            </p>
          </div>
        </div>

        <div className="flex items-center gap-1.5 text-xs text-muted-foreground bg-background/80 border border-border px-3 py-1.5 rounded-lg">
          <ShieldCheck size={14} className="text-green-600" />
          <span>Quy chế: draft != verified != published</span>
        </div>
      </div>

      {/* Query Form */}
      <ResearchQueryForm isLoading={isLoading} onSubmit={handleStartResearch} />

      {/* Error Message */}
      {errorMessage && (
        <div className="bg-destructive/10 border border-destructive/20 text-destructive text-sm rounded-xl p-4 flex items-center gap-2.5">
          <AlertTriangle size={18} />
          <span>{errorMessage}</span>
        </div>
      )}

      {/* Progress */}
      <ResearchProgress isLoading={isLoading} />

      {/* Results View */}
      {dossier && (
        <div className="space-y-4">
          {/* Navigation Tabs */}
          <div className="flex border-b border-border gap-1 overflow-x-auto">
            <button
              onClick={() => setActiveTab('overview')}
              className={`px-4 py-2.5 text-xs font-bold border-b-2 transition-colors cursor-pointer ${
                activeTab === 'overview'
                  ? 'border-primary text-primary'
                  : 'border-transparent text-muted-foreground hover:text-foreground'
              }`}
            >
              Tổng quan & Chất lượng
            </button>
            <button
              onClick={() => setActiveTab('variants')}
              className={`px-4 py-2.5 text-xs font-bold border-b-2 transition-colors cursor-pointer ${
                activeTab === 'variants'
                  ? 'border-primary text-primary'
                  : 'border-transparent text-muted-foreground hover:text-foreground'
              }`}
            >
              Biến thể ({dossier.variants.length})
            </button>
            <button
              onClick={() => setActiveTab('sources')}
              className={`px-4 py-2.5 text-xs font-bold border-b-2 transition-colors cursor-pointer ${
                activeTab === 'sources'
                  ? 'border-primary text-primary'
                  : 'border-transparent text-muted-foreground hover:text-foreground'
              }`}
            >
              Nguồn tài liệu ({dossier.sources.length})
            </button>
            <button
              onClick={() => setActiveTab('conflicts')}
              className={`px-4 py-2.5 text-xs font-bold border-b-2 transition-colors cursor-pointer ${
                activeTab === 'conflicts'
                  ? 'border-primary text-primary'
                  : 'border-transparent text-muted-foreground hover:text-foreground'
              }`}
            >
              Bất đồng dữ liệu ({dossier.conflicts.length})
            </button>
            <button
              onClick={() => setActiveTab('export')}
              className={`px-4 py-2.5 text-xs font-bold border-b-2 transition-colors cursor-pointer ${
                activeTab === 'export'
                  ? 'border-primary text-primary'
                  : 'border-transparent text-muted-foreground hover:text-foreground'
              }`}
            >
              Xuất dữ liệu / AI Prompt
            </button>
          </div>

          {/* Active Tab Panel */}
          {activeTab === 'overview' && <ResearchDossierPreview dossier={dossier} />}
          {activeTab === 'variants' && <ResearchVariantList variants={dossier.variants} />}
          {activeTab === 'sources' && <ResearchSourceList sources={dossier.sources} />}
          {activeTab === 'conflicts' && <ResearchConflictTable conflicts={dossier.conflicts} />}
          {activeTab === 'export' && candidateResult && (
            <ResearchExportControls dossier={dossier} primaryRecipeCandidate={candidateResult} />
          )}
        </div>
      )}
    </div>
  );
};
