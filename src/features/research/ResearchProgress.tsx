import React from 'react';
import { CheckCircle2, Loader2 } from 'lucide-react';

interface Props {
  isLoading: boolean;
  stepMessage?: string;
}

export const ResearchProgress: React.FC<Props> = ({ isLoading, stepMessage }) => {
  if (!isLoading && !stepMessage) return null;

  return (
    <div className="bg-card border border-border rounded-xl p-4 flex items-center gap-3">
      {isLoading ? (
        <Loader2 size={20} className="text-primary animate-spin" />
      ) : (
        <CheckCircle2 size={20} className="text-green-600" />
      )}
      <div className="text-sm">
        <span className="font-semibold text-foreground">
          {isLoading ? 'Đang thực hiện quy trình nghiên cứu:' : 'Hoàn tất nghiên cứu:'}
        </span>{' '}
        <span className="text-muted-foreground">{stepMessage ?? 'Đang tổng hợp dữ liệu...'}</span>
      </div>
    </div>
  );
};
