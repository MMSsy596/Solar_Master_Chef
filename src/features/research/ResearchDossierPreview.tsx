import React from 'react';
import type { DishResearchDossier } from '../../research/types.ts';
import { ShieldAlert, Info } from 'lucide-react';

interface Props {
  dossier: DishResearchDossier;
}

export const ResearchDossierPreview: React.FC<Props> = ({ dossier }) => {
  const { quality } = dossier;

  return (
    <div className="bg-card border border-border rounded-xl p-6 space-y-6 shadow-sm">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-border pb-4">
        <div>
          <h3 className="text-xl font-bold text-foreground">{dossier.dish.canonicalNameVi}</h3>
          <p className="text-xs text-muted-foreground mt-0.5">
            Mã hồ sơ: <span className="font-mono text-foreground">{dossier.dossierId}</span>
          </p>
        </div>
        <div className="flex items-center gap-2">
          <span className="text-xs font-semibold px-3 py-1 rounded-full uppercase bg-primary/10 text-primary border border-primary/20">
            Trạng thái: {dossier.status}
          </span>
        </div>
      </div>

      {/* Quality Coverage Grid */}
      <div>
        <h4 className="text-sm font-bold text-foreground mb-3">Chỉ số bao phủ bằng chứng (Evidence Coverage)</h4>
        <div className="grid grid-cols-2 sm:grid-cols-5 gap-3 text-xs">
          {Object.entries(quality.coverage).map(([key, score]) => (
            <div key={key} className="bg-muted/40 border border-border rounded-lg p-3 text-center">
              <span className="text-muted-foreground capitalize block mb-1">{key}</span>
              <span className="text-base font-bold text-foreground">{(score * 100).toFixed(0)}%</span>
            </div>
          ))}
        </div>
      </div>

      {/* Blockers & Warnings */}
      {(quality.blockers.length > 0 || quality.warnings.length > 0) && (
        <div className="space-y-3">
          {quality.blockers.length > 0 && (
            <div className="bg-destructive/10 border border-destructive/20 rounded-lg p-4 text-xs text-destructive space-y-1">
              <div className="flex items-center gap-2 font-bold">
                <ShieldAlert size={16} />
                <span>Yếu tố chặn xuất bản (Blockers):</span>
              </div>
              <ul className="list-disc list-inside space-y-0.5 pl-1">
                {quality.blockers.map((b, i) => (
                  <li key={i}>{b}</li>
                ))}
              </ul>
            </div>
          )}

          {quality.warnings.length > 0 && (
            <div className="bg-amber-500/10 border border-amber-500/20 rounded-lg p-4 text-xs text-amber-800 dark:text-amber-200 space-y-1">
              <div className="flex items-center gap-2 font-bold">
                <Info size={16} />
                <span>Cảnh báo & Dữ liệu chưa xác minh (Truthful Unknowns):</span>
              </div>
              <ul className="list-disc list-inside space-y-0.5 pl-1">
                {quality.warnings.map((w, i) => (
                  <li key={i}>{w}</li>
                ))}
              </ul>
            </div>
          )}
        </div>
      )}

      {/* Sections Summary */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4 text-xs">
        <div className="border border-border rounded-lg p-3 bg-muted/20">
          <span className="font-bold text-foreground block mb-1">An toàn thực phẩm:</span>
          <span className="text-muted-foreground">{dossier.safety.summaryVi || 'Chưa có thông tin'}</span>
        </div>
        <div className="border border-border rounded-lg p-3 bg-muted/20">
          <span className="font-bold text-foreground block mb-1">Dinh dưỡng (Calo):</span>
          <span className="text-muted-foreground">{dossier.nutrition.summaryVi || 'Chưa rõ'}</span>
        </div>
        <div className="border border-border rounded-lg p-3 bg-muted/20">
          <span className="font-bold text-foreground block mb-1">Bản quyền nguồn:</span>
          <span className="text-muted-foreground">{dossier.rights.summaryVi || 'Cần thẩm định'}</span>
        </div>
      </div>
    </div>
  );
};
