import React, { useState, useEffect, useCallback } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Star, MessageSquare, Save, History, AlertCircle, CheckCircle2, AlertTriangle, RefreshCw } from 'lucide-react';
import { cn } from '../../lib/utils';
import {
  type PersonalRatingRecord,
  type RatingRepository,
  assessRatingFreshness,
  type ValidRatingValue,
} from './types';
import { createRatingRepository } from './ratingRepository';
import { RatingBackupControls } from './RatingBackupControls';

export interface RatingComponentProps {
  recipeId: string;
  recipeTitle: string;
  recipeRevision?: string;
  repository?: RatingRepository;
  showBackupControls?: boolean;
}

const defaultRepository = createRatingRepository();

export const RatingComponent: React.FC<RatingComponentProps> = ({
  recipeId,
  recipeTitle,
  recipeRevision = 'v1',
  repository = defaultRepository,
  showBackupControls = false,
}) => {
  const [currentRating, setCurrentRating] = useState<number>(0);
  const [notes, setNotes] = useState<string>('');
  const [savedRecord, setSavedRecord] = useState<PersonalRatingRecord | null>(null);
  const [isLoading, setIsLoading] = useState<boolean>(true);
  const [isSaving, setIsSaving] = useState<boolean>(false);
  const [message, setMessage] = useState<string>('');
  const [errorMessage, setErrorMessage] = useState<string>('');

  const normalizedRevision = recipeRevision.trim();

  const isDirtyRef = React.useRef<boolean>(false);

  // Tải bản ghi đánh giá hiện có từ IndexedDB
  const loadRating = useCallback(async (force = false) => {
    setIsLoading(true);
    setErrorMessage('');
    try {
      const res = await repository.getRating(recipeId);
      if (res.ok) {
        if (res.value) {
          setSavedRecord(res.value);
          if (!isDirtyRef.current || force) {
            setCurrentRating(res.value.rating);
            setNotes(res.value.notes);
            isDirtyRef.current = false;
          }
        } else {
          setSavedRecord(null);
          if (!isDirtyRef.current || force) {
            setCurrentRating(0);
            setNotes('');
            isDirtyRef.current = false;
          }
        }
      } else {
        setErrorMessage(res.message);
      }
    } catch (err) {
      setErrorMessage(err instanceof Error ? err.message : 'Lỗi khi tải đánh giá từ kho lưu trữ.');
    } finally {
      setIsLoading(false);
    }
  }, [recipeId, repository]);

  useEffect(() => {
    loadRating();
    setMessage('');
  }, [loadRating]);

  const freshness = assessRatingFreshness(savedRecord, normalizedRevision);

  const handleSave = async () => {
    if (currentRating === 0) {
      setErrorMessage('Vui lòng chọn số sao đánh giá (1 đến 5 sao)');
      setMessage('');
      return;
    }

    setIsSaving(true);
    setMessage('');
    setErrorMessage('');

    try {
      const result = await repository.saveRating({
        recipeId,
        recipeRevision: normalizedRevision,
        rating: currentRating,
        notes,
      });

      if (result.ok) {
        isDirtyRef.current = false;
        setSavedRecord(result.value);
        setMessage('Đã lưu đánh giá cá nhân thành công vào thiết bị!');
        setErrorMessage('');
      } else {
        setErrorMessage(`Không thể lưu đánh giá: ${result.message}`);
        setMessage('');
      }
    } catch (err) {
      setErrorMessage(err instanceof Error ? err.message : 'Có lỗi không xác định xảy ra khi lưu đánh giá.');
      setMessage('');
    } finally {
      setIsSaving(false);
    }
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      className="bg-card rounded-2xl p-5 md:p-6 shadow-sm border border-border mt-6 w-full max-w-3xl mx-auto"
      data-testid={`rating-section-${recipeId}`}
    >
      <div className="flex items-center justify-between flex-wrap gap-3 mb-2">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-full bg-primary/10 flex items-center justify-center text-primary shrink-0">
            <Star size={20} className="fill-primary" />
          </div>
          <div>
            <h3 className="text-lg font-bold text-foreground m-0 leading-tight">Đánh giá & Trải nghiệm cá nhân</h3>
            <p className="text-sm text-muted-foreground m-0">
              Món: <strong className="text-foreground">{recipeTitle}</strong>
              <span className="ml-2 text-xs bg-muted px-2 py-0.5 rounded text-muted-foreground" data-testid="recipe-revision-badge">
                Phiên bản: {normalizedRevision}
              </span>
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2 flex-wrap">
          {showBackupControls && (
            <RatingBackupControls
              repository={repository}
              onImportSuccess={() => loadRating(true)}
            />
          )}
          <button
            type="button"
            onClick={() => loadRating(true)}
            disabled={isLoading}
            aria-label="Tải lại đánh giá"
            className="text-xs text-muted-foreground hover:text-foreground flex items-center gap-1 p-1.5 rounded-lg border border-border/40 hover:bg-muted/50 transition-colors"
          >
            <RefreshCw size={12} className={cn(isLoading && "animate-spin")} /> Tải lại
          </button>
        </div>
      </div>

      <p className="text-sm text-muted-foreground/80 mb-4 italic border-b border-border/50 pb-3">
        Dữ liệu đánh giá và ghi chú cá nhân được lưu trữ riêng tư trong IndexedDB trên thiết bị này. Không chia sẻ lên mạng xã hội hay máy chủ công cộng.
      </p>

      {freshness.isStale && (
        <div
          role="alert"
          data-testid="stale-revision-alert"
          className="mb-4 p-3.5 bg-amber-50 border border-amber-200 rounded-xl text-amber-800 text-sm flex items-start gap-2.5"
        >
          <AlertTriangle size={18} className="text-amber-600 shrink-0 mt-0.5" />
          <div>
            <p className="font-semibold m-0">Cảnh báo phiên bản công thức thay đổi</p>
            <p className="text-xs mt-0.5 m-0 leading-relaxed text-amber-700">
              {freshness.staleReason} Bạn có thể xem lại ghi chú cũ và bấm <strong>&ldquo;Lưu đánh giá&rdquo;</strong> để cập nhật điểm cho phiên bản công thức hiện tại.
            </p>
          </div>
        </div>
      )}

      <AnimatePresence>
        {errorMessage && (
          <motion.div
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: 'auto' }}
            exit={{ opacity: 0, height: 0 }}
          >
            <div
              role="alert"
              data-testid="rating-error-message"
              className="mb-4 p-3 bg-red-50 border border-red-200 rounded-xl text-red-600 text-sm flex items-center gap-2"
            >
              <AlertCircle size={16} className="shrink-0" />
              <span>{errorMessage}</span>
            </div>
          </motion.div>
        )}

        {message && (
          <motion.div
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: 'auto' }}
            exit={{ opacity: 0, height: 0 }}
          >
            <div
              role="status"
              data-testid="rating-success-message"
              className="mb-4 p-3 bg-emerald-50 border border-emerald-200 rounded-xl text-emerald-700 text-sm flex items-center gap-2"
            >
              <CheckCircle2 size={16} className="shrink-0" />
              <span>{message}</span>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      <div className="mb-6 bg-muted/30 p-4 rounded-xl border border-border/50">
        <div className="flex items-center flex-wrap gap-4">
          <span className="font-semibold text-foreground text-sm">Điểm số của bạn:</span>
          <div className="flex gap-1" role="radiogroup" aria-label="Điểm đánh giá">
            {([1, 2, 3, 4, 5] as ValidRatingValue[]).map((star) => (
              <button
                key={star}
                type="button"
                role="radio"
                aria-checked={currentRating === star}
                aria-label={`${star} sao`}
                onClick={() => {
                  isDirtyRef.current = true;
                  setCurrentRating(star);
                  setErrorMessage('');
                }}
                className={cn(
                  "p-1.5 rounded-full transition-all duration-200 transform hover:scale-110 focus:outline-none focus:ring-2 focus:ring-primary/40",
                  star <= currentRating ? "text-amber-400 hover:text-amber-500" : "text-muted-foreground/30 hover:text-amber-200"
                )}
              >
                <Star size={28} className={cn(star <= currentRating && "fill-current")} />
              </button>
            ))}
          </div>
          {currentRating > 0 && (
            <span className="text-xs font-bold text-amber-600 bg-amber-50 border border-amber-200 px-2 py-1 rounded-md" data-testid="rating-score-display">
              {currentRating} / 5 sao
            </span>
          )}
        </div>
      </div>

      <div className="mb-6">
        <label htmlFor={`rating-notes-${recipeId}`} className="flex items-center gap-2 mb-2 font-semibold text-sm text-foreground">
          <MessageSquare size={16} className="text-muted-foreground" /> Ghi chú kinh nghiệm (gia vị, nhiệt độ, điều chỉnh...):
        </label>
        <textarea
          id={`rating-notes-${recipeId}`}
          rows={3}
          value={notes}
          onChange={(e) => {
            isDirtyRef.current = true;
            setNotes(e.target.value);
          }}
          placeholder="Lần sau cần thêm chút muối, giảm 5 phút thời gian nướng..."
          maxLength={2000}
          className="w-full p-4 rounded-xl border border-border bg-background focus:ring-2 focus:ring-primary/20 focus:border-primary transition-all text-sm resize-y shadow-inner"
        />
        <div className="flex justify-between items-center text-xs text-muted-foreground mt-1">
          <span>Tối đa 2000 ký tự</span>
          <span>{notes.length}/2000</span>
        </div>
      </div>

      <div className="flex items-center gap-3">
        <button
          type="button"
          disabled={isSaving || isLoading}
          className={cn(
            "btn btn-primary w-full sm:w-auto shadow-sm flex items-center justify-center gap-2 px-6 py-2.5",
            (isSaving || isLoading) && "opacity-60 cursor-not-allowed"
          )}
          onClick={handleSave}
        >
          <Save size={18} /> {isSaving ? 'Đang lưu...' : 'Lưu đánh giá'}
        </button>
      </div>

      {savedRecord && (
        <div className="mt-8 pt-6 border-t border-border" data-testid="saved-rating-record">
          <h4 className="flex items-center gap-2 text-base font-bold text-foreground mb-4">
            <History size={18} className="text-primary" /> Đánh giá cá nhân đã lưu
          </h4>

          <div className="bg-card border border-border p-4 rounded-xl shadow-sm relative overflow-hidden">
            <div className="flex justify-between items-center mb-2 flex-wrap gap-2">
              <div className="flex gap-0.5">
                {[1, 2, 3, 4, 5].map((star) => (
                  <Star
                    key={star}
                    size={16}
                    className={cn(star <= savedRecord.rating ? "text-amber-400 fill-amber-400" : "text-muted-foreground/20")}
                  />
                ))}
              </div>
              <div className="flex items-center gap-2 text-xs text-muted-foreground">
                <span className="bg-muted px-2 py-0.5 rounded">
                  Bản: <strong>{savedRecord.recipeRevision}</strong>
                </span>
                <span>
                  Lưu lúc: {new Date(savedRecord.updatedAt).toLocaleDateString('vi-VN')} {new Date(savedRecord.updatedAt).toLocaleTimeString('vi-VN', { hour: '2-digit', minute: '2-digit' })}
                </span>
              </div>
            </div>

            {savedRecord.notes ? (
              <p className="text-sm text-foreground mt-2 leading-relaxed bg-muted/30 p-3 rounded-lg border border-border/50">
                {savedRecord.notes}
              </p>
            ) : (
              <p className="text-sm text-muted-foreground italic mt-2">Không có ghi chú</p>
            )}
          </div>
        </div>
      )}
    </motion.div>
  );
};
