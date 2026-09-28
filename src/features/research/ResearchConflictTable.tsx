import React from 'react';
import type { ResearchConflict } from '../../research/types.ts';
import { AlertTriangle, CheckCircle2 } from 'lucide-react';

interface Props {
  conflicts: ResearchConflict[];
}

export const ResearchConflictTable: React.FC<Props> = ({ conflicts }) => {
  if (conflicts.length === 0) {
    return (
      <div className="bg-card border border-border rounded-xl p-8 text-center text-sm text-muted-foreground flex flex-col items-center gap-2">
        <CheckCircle2 size={24} className="text-green-600" />
        <p>Không có bất đồng dữ liệu nào giữa các nguồn được phát hiện.</p>
      </div>
    );
  }

  return (
    <div className="bg-card border border-border rounded-xl overflow-hidden shadow-sm">
      <div className="p-4 border-b border-border bg-amber-50/50 flex items-center gap-2 text-amber-900 text-sm font-semibold">
        <AlertTriangle size={18} className="text-amber-600" />
        <span>Phát hiện {conflicts.length} bất đồng dữ liệu (giữ nguyên để con người thẩm định, không tự lấy trung bình)</span>
      </div>

      <div className="divide-y divide-border">
        {conflicts.map((c) => (
          <div key={c.conflictId} className="p-4 space-y-2 text-xs">
            <div className="flex items-center justify-between">
              <span className="font-mono font-bold text-foreground bg-muted px-2 py-0.5 rounded">
                {c.path}
              </span>
              <span className="text-amber-700 font-semibold uppercase">{c.status}</span>
            </div>
            <p className="text-muted-foreground">{c.description}</p>
            <div className="bg-muted/30 border border-border rounded p-2.5 space-y-1">
              <span className="font-semibold text-foreground block">Các giá trị đối lập theo nguồn:</span>
              {c.candidates.map((cand, i) => (
                <div key={i} className="flex items-center justify-between pl-2">
                  <span className="font-mono text-foreground">{JSON.stringify(cand.value)}</span>
                  <span className="text-muted-foreground">Nguồn: {cand.sourceRefs.join(', ')}</span>
                </div>
              ))}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};
