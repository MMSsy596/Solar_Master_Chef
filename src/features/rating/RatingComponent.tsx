import { motion, AnimatePresence } from 'framer-motion';
import { Star, MessageSquare, Save, History, AlertCircle, CheckCircle2 } from 'lucide-react';
import { cn } from '../../lib/utils';
import React, { useState, useEffect } from 'react';
import { getRecipeRatings, saveRecipeRating, type PersonalRating } from './ratingStorage';


interface RatingComponentProps {
  recipeId: string;
  recipeTitle: string;
}


/**
 * Component cho phép người dùng chấm điểm và ghi chú kinh nghiệm sau khi nấu món ăn
 */
export const RatingComponent: React.FC<RatingComponentProps> = ({ recipeId, recipeTitle }) => {
  const [rating, setRating] = useState<number>(0);
  const [notes, setNotes] = useState<string>('');
  const [history, setHistory] = useState<PersonalRating[]>([]);
  const [message, setMessage] = useState<string>('');
  const [errorMessage, setErrorMessage] = useState<string>('');

  // Tải lịch sử đánh giá khi recipeId thay đổi
  useEffect(() => {
    setHistory(getRecipeRatings(recipeId));
    setRating(0);
    setNotes('');
    setMessage('');
    setErrorMessage('');
  }, [recipeId]);

  const handleSave = () => {
    if (rating === 0) {
      setErrorMessage('Vui lòng chọn số sao đánh giá (1 đến 5 sao)');
      setMessage('');
      return;
    }

    const newRating: PersonalRating = {
      recipeId,
      rating,
      notes: notes.trim(),
      createdAt: new Date().toISOString(),
    };

    try {
      saveRecipeRating(newRating);
      setHistory(getRecipeRatings(recipeId));
      setMessage('Đã lưu đánh giá thành công vào bộ nhớ cá nhân!');
      setErrorMessage('');
      setNotes('');
    } catch (e) {
      setErrorMessage(e instanceof Error ? e.message : 'Có lỗi xảy ra khi lưu đánh giá.');
      setMessage('');
    }
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      className="bg-card rounded-2xl p-5 md:p-6 shadow-sm border border-border mt-6 w-full max-w-3xl mx-auto"
    >
      <div className="flex items-center gap-3 mb-2">
        <div className="w-10 h-10 rounded-full bg-primary/10 flex items-center justify-center text-primary shrink-0">
          <Star size={20} className="fill-primary" />
        </div>
        <div>
          <h3 className="text-lg font-bold text-foreground m-0 leading-tight">Đánh giá & Trải nghiệm</h3>
          <p className="text-sm text-muted-foreground m-0">
            Món: <strong className="text-foreground">{recipeTitle}</strong>
          </p>
        </div>
      </div>
      
      <p className="text-sm text-muted-foreground/80 mb-6 italic border-b border-border/50 pb-4">
        Dữ liệu được lưu trữ an toàn ngay trên trình duyệt của bạn.
      </p>

      <AnimatePresence>
        {errorMessage && (
          <motion.div initial={{ opacity: 0, height: 0 }} animate={{ opacity: 1, height: 'auto' }} exit={{ opacity: 0, height: 0 }}>
            <div className="mb-4 p-3 bg-red-50 border border-red-100 rounded-xl text-red-600 text-sm flex items-center gap-2">
              <AlertCircle size={16}/> {errorMessage}
            </div>
          </motion.div>
        )}

        {message && (
          <motion.div initial={{ opacity: 0, height: 0 }} animate={{ opacity: 1, height: 'auto' }} exit={{ opacity: 0, height: 0 }}>
            <div className="mb-4 p-3 bg-emerald-50 border border-emerald-100 rounded-xl text-emerald-700 text-sm flex items-center gap-2">
              <CheckCircle2 size={16}/> {message}
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      <div className="mb-6 bg-muted/30 p-4 rounded-xl border border-border/50">
        <div className="flex items-center flex-wrap gap-4">
          <span className="font-semibold text-foreground text-sm">Điểm số của bạn:</span>
          <div className="flex gap-1" onMouseLeave={() => {}}>
            {[1, 2, 3, 4, 5].map((star) => (
              <button
                key={star}
                type="button"
                aria-label={`${star} sao`}
                onClick={() => {
                  setRating(star);
                  setErrorMessage('');
                }}
                className={cn(
                  "p-1.5 rounded-full transition-all duration-200 transform hover:scale-110",
                  star <= rating ? "text-amber-400 hover:text-amber-500" : "text-muted-foreground/30 hover:text-amber-200"
                )}
              >
                <Star size={28} className={cn(star <= rating && "fill-current")} />
              </button>
            ))}
          </div>
          {rating > 0 && <span className="text-xs font-bold text-amber-500 bg-amber-50 px-2 py-1 rounded-md">{rating} / 5</span>}
        </div>
      </div>

      <div className="mb-6">
        <label htmlFor={`rating-notes-${recipeId}`} className="flex items-center gap-2 mb-2 font-semibold text-sm text-foreground">
          <MessageSquare size={16} className="text-muted-foreground"/> Ghi chú kinh nghiệm (gia vị, nhiệt độ...):
        </label>
        <textarea
          id={`rating-notes-${recipeId}`}
          rows={3}
          value={notes}
          onChange={(e) => setNotes(e.target.value)}
          placeholder="Lần sau cần thêm chút muối, giảm 5 phút thời gian nướng..."
          className="w-full p-4 rounded-xl border border-border bg-background focus:ring-2 focus:ring-primary/20 focus:border-primary transition-all text-sm resize-y shadow-inner"
        />
      </div>

      <button
        type="button"
        className="btn btn-primary w-full sm:w-auto shadow-sm flex items-center justify-center gap-2 px-6 py-2.5"
        onClick={handleSave}
      >
        <Save size={18} /> Lưu đánh giá
      </button>

      {history.length > 0 && (
        <div className="mt-8 pt-6 border-t border-border">
          <h4 className="flex items-center gap-2 text-base font-bold text-foreground mb-4">
            <History size={18} className="text-primary"/> Lịch sử đánh giá ({history.length})
          </h4>
          
          <div className="space-y-4">
            <AnimatePresence>
              {history.map((item, idx) => (
                <motion.div
                  initial={{ opacity: 0, x: -10 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ delay: idx * 0.05 }}
                  key={item.createdAt}
                  className="bg-card border border-border p-4 rounded-xl shadow-sm hover:shadow-md transition-shadow relative overflow-hidden"
                >
                  <div className="absolute top-0 left-0 w-1 h-full bg-primary/20"></div>
                  <div className="flex justify-between items-center mb-2 flex-wrap gap-2">
                    <div className="flex gap-0.5">
                      {[1, 2, 3, 4, 5].map((star) => (
                        <Star 
                          key={star} 
                          size={14} 
                          className={cn(star <= item.rating ? "text-amber-400 fill-amber-400" : "text-muted-foreground/20")} 
                        />
                      ))}
                    </div>
                    <span className="text-xs font-medium text-muted-foreground bg-muted px-2 py-0.5 rounded-md">
                      {new Date(item.createdAt).toLocaleDateString('vi-VN')} - {new Date(item.createdAt).toLocaleTimeString('vi-VN', {hour: '2-digit', minute:'2-digit'})}
                    </span>
                  </div>
                  
                  {item.notes ? (
                    <p className="text-sm text-foreground mt-2 leading-relaxed bg-muted/30 p-3 rounded-lg border border-border/50">{item.notes}</p>
                  ) : (
                    <p className="text-sm text-muted-foreground italic mt-2">Không có ghi chú</p>
                  )}
                </motion.div>
              ))}
            </AnimatePresence>
          </div>
        </div>
      )}
    </motion.div>
  );
};
