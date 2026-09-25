import React from 'react';

export interface NotFoundPageProps {
  onHome: () => void;
  title?: string;
  message?: string;
}

export function NotFoundPage({
  onHome,
  title = 'Không tìm thấy trang',
  message = 'Đường dẫn này không tồn tại hoặc nội dung chưa được phép công bố.',
}: NotFoundPageProps) {
  return (
    <section className="min-h-full flex items-center justify-center p-6">
      <div className="max-w-lg w-full rounded-2xl border border-border bg-card p-8 text-center shadow-sm">
        <p className="text-sm font-bold text-primary mb-2">404</p>
        <h2 className="text-2xl font-bold text-foreground mb-3">{title}</h2>
        <p className="text-sm text-muted-foreground mb-6">{message}</p>
        <button type="button" className="btn btn-primary" onClick={onHome}>
          Về trang chủ
        </button>
      </div>
    </section>
  );
}
