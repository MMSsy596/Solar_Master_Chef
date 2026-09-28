import React, { useState } from 'react';
import type { DishResearchDossier, RecipeCandidateResult } from '../../research/types.ts';
import { serializeDossierMarkdown, exportAiPromptPackage } from '../../research/serializers.ts';
import { Download, Copy, Check, FileText } from 'lucide-react';

interface Props {
  dossier: DishResearchDossier;
  primaryRecipeCandidate: RecipeCandidateResult;
}

export const ResearchExportControls: React.FC<Props> = ({ dossier, primaryRecipeCandidate }) => {
  const [copiedMd, setCopiedMd] = useState(false);
  const [copiedPrompt, setCopiedPrompt] = useState(false);

  const downloadJson = (data: unknown, filename: string) => {
    const blob = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = filename;
    a.click();
    URL.revokeObjectURL(url);
  };

  const handleCopyMarkdown = async () => {
    const md = serializeDossierMarkdown(dossier);
    await navigator.clipboard.writeText(md);
    setCopiedMd(true);
    setTimeout(() => setCopiedMd(false), 2000);
  };

  const handleCopyPrompt = async () => {
    const prompt = exportAiPromptPackage(dossier.request, dossier.sources);
    await navigator.clipboard.writeText(prompt);
    setCopiedPrompt(true);
    setTimeout(() => setCopiedPrompt(false), 2000);
  };

  return (
    <div className="bg-card border border-border rounded-xl p-5 space-y-4 shadow-sm">
      <div className="flex items-center justify-between border-b border-border pb-3">
        <h4 className="text-sm font-bold text-foreground">Xuất dữ liệu & Chuyển tiếp nghiên cứu</h4>
        <span className="text-xs text-muted-foreground">Mã: {dossier.dossierId}</span>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
        <button
          onClick={() => downloadJson(dossier, `dossier-${dossier.request.requestId}.json`)}
          className="flex items-center justify-center gap-2 px-4 py-2.5 bg-muted hover:bg-muted/80 text-foreground text-xs font-semibold rounded-lg border border-border transition-colors cursor-pointer"
        >
          <Download size={14} />
          <span>Tải Dossier JSON</span>
        </button>

        <button
          onClick={handleCopyMarkdown}
          className="flex items-center justify-center gap-2 px-4 py-2.5 bg-muted hover:bg-muted/80 text-foreground text-xs font-semibold rounded-lg border border-border transition-colors cursor-pointer"
        >
          {copiedMd ? <Check size={14} className="text-green-600" /> : <Copy size={14} />}
          <span>{copiedMd ? 'Đã sao chép MD!' : 'Sao chép Dossier MD'}</span>
        </button>

        <button
          onClick={handleCopyPrompt}
          className="flex items-center justify-center gap-2 px-4 py-2.5 bg-muted hover:bg-muted/80 text-foreground text-xs font-semibold rounded-lg border border-border transition-colors cursor-pointer"
        >
          {copiedPrompt ? <Check size={14} className="text-green-600" /> : <FileText size={14} />}
          <span>{copiedPrompt ? 'Đã chép Prompt AI!' : 'Xuất Gói Prompt AI'}</span>
        </button>

        {primaryRecipeCandidate.ok ? (
          <button
            onClick={() =>
              downloadJson(
                primaryRecipeCandidate.recipe,
                `recipe-candidate-${primaryRecipeCandidate.recipe.id}.json`,
              )
            }
            className="flex items-center justify-center gap-2 px-4 py-2.5 bg-primary/10 text-primary hover:bg-primary/20 text-xs font-semibold rounded-lg border border-primary/30 transition-colors cursor-pointer"
          >
            <Download size={14} />
            <span>Tải Candidate Recipe</span>
          </button>
        ) : (
          <div className="flex items-center justify-center px-4 py-2 bg-muted/30 text-muted-foreground text-[11px] rounded-lg border border-border text-center">
            Candidate bị chặn do thiếu dữ liệu
          </div>
        )}
      </div>
    </div>
  );
};
