import React from 'react';
import type { ResearchSource } from '../../research/types.ts';
import { ExternalLink, ShieldAlert, Globe } from 'lucide-react';

interface Props {
  sources: ResearchSource[];
}

export const ResearchSourceList: React.FC<Props> = ({ sources }) => {
  if (sources.length === 0) {
    return (
      <div className="bg-card border border-border rounded-xl p-8 text-center text-sm text-muted-foreground">
        Chưa có nguồn kiểm chứng nào trong hồ sơ.
      </div>
    );
  }

  return (
    <div className="bg-card border border-border rounded-xl overflow-hidden shadow-sm">
      <div className="p-4 border-b border-border bg-muted/30 font-semibold text-sm text-foreground flex items-center justify-between">
        <span>Danh sách nguồn thu thập ({sources.length})</span>
        <span className="text-xs text-muted-foreground">Ranh giới: Dữ liệu chưa xác minh bản quyền không được phát hành công khai</span>
      </div>

      <div className="divide-y divide-border">
        {sources.map((s) => (
          <div key={s.sourceId} className="p-4 space-y-1.5 text-xs">
            <div className="flex items-center justify-between">
              <span className="font-mono font-bold text-primary">{s.sourceId}</span>
              <span className="bg-muted px-2 py-0.5 rounded text-[11px] font-medium text-foreground">
                Quyền: {s.rights.status}
              </span>
            </div>

            <div className="font-semibold text-foreground text-sm flex items-center gap-1.5">
              <span>{s.title || 'Không có tiêu đề'}</span>
              <a
                href={s.canonicalUrl}
                target="_blank"
                rel="noreferrer noopener"
                className="text-primary hover:underline inline-flex items-center"
              >
                <ExternalLink size={13} />
              </a>
            </div>

            <div className="flex items-center gap-4 text-muted-foreground text-[11px]">
              <span className="flex items-center gap-1">
                <Globe size={12} /> {s.publisher || 'N/A'}
              </span>
              <span>Truy cập: {s.accessedAt}</span>
              <span>Đoạn trích: {s.extraction.excerptCount}</span>
            </div>

            {s.rights.status === 'unknown' && (
              <div className="flex items-center gap-1.5 text-[11px] text-amber-800 bg-amber-50 p-2 rounded">
                <ShieldAlert size={14} className="text-amber-600" />
                <span>Bản quyền nguồn chưa rõ. Chỉ trích xuất ý sự thật (factual excerpts), cấm sao chép nguyên văn.</span>
              </div>
            )}
          </div>
        ))}
      </div>
    </div>
  );
};
