import React, { useState, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Download, Upload, AlertCircle, CheckCircle2, AlertTriangle, X } from 'lucide-react';
import { cn } from '../../lib/utils';
import type { RatingRepository } from './types';
import { createRatingRepository } from './ratingRepository';

export interface RatingBackupControlsProps {
  repository?: RatingRepository;
  onImportSuccess?: () => void;
  className?: string;
}

const defaultRepository = createRatingRepository();

export const RatingBackupControls: React.FC<RatingBackupControlsProps> = ({
  repository = defaultRepository,
  onImportSuccess,
  className,
}) => {
  const [isExporting, setIsExporting] = useState<boolean>(false);
  const [isImporting, setIsImporting] = useState<boolean>(false);
  const [statusMessage, setStatusMessage] = useState<string>('');
  const [errorMessage, setErrorMessage] = useState<string>('');
  const [pendingImportJson, setPendingImportJson] = useState<string | null>(null);
  const [showConfirmModal, setShowConfirmModal] = useState<boolean>(false);

  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleExport = async () => {
    setIsExporting(true);
    setErrorMessage('');
    setStatusMessage('');

    try {
      const res = await repository.exportRatingsJson();
      if (!res.ok) {
        setErrorMessage(`Không thể xuất đánh giá: ${res.message}`);
        return;
      }

      const blob = new Blob([res.value], { type: 'application/json;charset=utf-8' });
      const url = URL.createObjectURL(blob);
      const link = document.createElement('a');
      link.href = url;
      const dateStr = new Date().toISOString().slice(0, 10);
      link.download = `solar-master-chef-ratings-${dateStr}.json`;
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      URL.revokeObjectURL(url);

      const parsed = JSON.parse(res.value);
      const count = Array.isArray(parsed.ratings) ? parsed.ratings.length : 0;
      setStatusMessage(`Đã xuất tệp sao lưu thành công (${count} bản ghi đánh giá)!`);
    } catch (err) {
      setErrorMessage(err instanceof Error ? err.message : 'Lỗi khi chuẩn bị tệp sao lưu.');
    } finally {
      setIsExporting(false);
    }
  };

  const processImport = async (jsonString: string, confirmReplace = false) => {
    setIsImporting(true);
    setErrorMessage('');
    setStatusMessage('');

    try {
      const res = await repository.importRatingsJson(jsonString, { confirmReplace });

      if (res.ok) {
        setStatusMessage(`Đã nhập thành công ${res.value.length} bản ghi đánh giá cá nhân!`);
        setShowConfirmModal(false);
        setPendingImportJson(null);
        if (fileInputRef.current) fileInputRef.current.value = '';
        onImportSuccess?.();
      } else if (res.code === 'CONFIRMATION_REQUIRED') {
        setPendingImportJson(jsonString);
        setShowConfirmModal(true);
      } else {
        setErrorMessage(`Không thể nhập tệp sao lưu: ${res.message}`);
        setShowConfirmModal(false);
        setPendingImportJson(null);
        if (fileInputRef.current) fileInputRef.current.value = '';
      }
    } catch (err) {
      setErrorMessage(err instanceof Error ? err.message : 'Lỗi không xác định khi nhập dữ liệu.');
    } finally {
      setIsImporting(false);
    }
  };

async function readFileAsText(file: File): Promise<string> {
  if (typeof file.text === 'function') {
    return file.text();
  }
  return new Promise<string>((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve((reader.result as string) ?? '');
    reader.onerror = () => reject(reader.error ?? new Error('Không thể đọc tệp sao lưu'));
    reader.readAsText(file);
  });
}

  const handleFileChange = async (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (!file) return;

    try {
      const text = await readFileAsText(file);
      await processImport(text, false);
    } catch (err) {
      setErrorMessage(err instanceof Error ? err.message : 'Không thể đọc nội dung tệp sao lưu.');
      if (fileInputRef.current) fileInputRef.current.value = '';
    }
  };

  const handleConfirmReplace = async () => {
    if (!pendingImportJson) return;
    await processImport(pendingImportJson, true);
  };

  const handleCancelReplace = () => {
    setShowConfirmModal(false);
    setPendingImportJson(null);
    if (fileInputRef.current) fileInputRef.current.value = '';
  };

  return (
    <div className={cn("flex flex-col gap-2", className)} data-testid="rating-backup-controls">
      <div className="flex items-center gap-2 flex-wrap">
        <button
          type="button"
          onClick={handleExport}
          disabled={isExporting || isImporting}
          data-testid="export-ratings-btn"
          className="btn btn-secondary text-xs flex items-center gap-1.5 py-1.5 px-3 rounded-lg border border-border shadow-sm hover:bg-muted"
        >
          <Download size={14} className={cn(isExporting && "animate-pulse")} />
          {isExporting ? 'Đang xuất...' : 'Xuất đánh giá'}
        </button>

        <label
          htmlFor="import-ratings-file-input"
          data-testid="import-ratings-btn"
          className={cn(
            "btn btn-secondary text-xs flex items-center gap-1.5 py-1.5 px-3 rounded-lg border border-border shadow-sm hover:bg-muted cursor-pointer",
            (isExporting || isImporting) && "opacity-60 cursor-not-allowed pointer-events-none"
          )}
        >
          <Upload size={14} className={cn(isImporting && "animate-pulse")} />
          {isImporting ? 'Đang nhập...' : 'Nhập đánh giá'}
        </label>
        <input
          id="import-ratings-file-input"
          ref={fileInputRef}
          type="file"
          accept=".json,application/json"
          onChange={handleFileChange}
          data-testid="import-ratings-file-input"
          className="sr-only"
        />
      </div>

      <AnimatePresence>
        {errorMessage && (
          <motion.div
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: 'auto' }}
            exit={{ opacity: 0, height: 0 }}
          >
            <div
              role="alert"
              data-testid="backup-error-message"
              className="p-2.5 bg-red-50 border border-red-200 rounded-lg text-red-600 text-xs flex items-center gap-2"
            >
              <AlertCircle size={14} className="shrink-0" />
              <span>{errorMessage}</span>
            </div>
          </motion.div>
        )}

        {statusMessage && (
          <motion.div
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: 'auto' }}
            exit={{ opacity: 0, height: 0 }}
          >
            <div
              role="status"
              data-testid="backup-success-message"
              className="p-2.5 bg-emerald-50 border border-emerald-200 rounded-lg text-emerald-700 text-xs flex items-center gap-2"
            >
              <CheckCircle2 size={14} className="shrink-0" />
              <span>{statusMessage}</span>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Confirmation Modal */}
      <AnimatePresence>
        {showConfirmModal && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 bg-black/60 backdrop-blur-sm flex items-center justify-center p-4 z-50"
            data-testid="confirm-replace-modal"
          >
            <motion.div
              initial={{ scale: 0.95, y: 10 }}
              animate={{ scale: 1, y: 0 }}
              exit={{ scale: 0.95, y: 10 }}
              className="bg-card w-full max-w-md rounded-2xl shadow-2xl border border-border p-5 flex flex-col gap-4"
            >
              <div className="flex items-start justify-between gap-3">
                <div className="flex items-center gap-2.5 text-amber-600">
                  <div className="w-9 h-9 rounded-full bg-amber-100 flex items-center justify-center shrink-0">
                    <AlertTriangle size={20} />
                  </div>
                  <h3 className="font-bold text-base text-foreground m-0">Xác nhận ghi đè đánh giá</h3>
                </div>
                <button
                  type="button"
                  onClick={handleCancelReplace}
                  aria-label="Đóng"
                  className="text-muted-foreground hover:text-foreground p-1 rounded-lg hover:bg-muted"
                >
                  <X size={18} />
                </button>
              </div>

              <p className="text-sm text-muted-foreground m-0 leading-relaxed">
                Bộ nhớ trên thiết bị hiện có dữ liệu đánh giá cá nhân đã lưu. Nhập tệp sao lưu này sẽ
                <strong> thay thế hoàn toàn</strong> toàn bộ các đánh giá và ghi chú hiện tại.
              </p>

              <div className="flex items-center justify-end gap-2.5 pt-2 border-t border-border">
                <button
                  type="button"
                  onClick={handleCancelReplace}
                  data-testid="cancel-replace-btn"
                  className="btn btn-secondary text-xs py-2 px-4 rounded-lg"
                >
                  Hủy
                </button>
                <button
                  type="button"
                  onClick={handleConfirmReplace}
                  disabled={isImporting}
                  data-testid="confirm-replace-btn"
                  className="btn btn-primary text-xs py-2 px-4 rounded-lg bg-amber-600 hover:bg-amber-700 text-white font-semibold"
                >
                  {isImporting ? 'Đang ghi đè...' : 'Xác nhận ghi đè'}
                </button>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
};
