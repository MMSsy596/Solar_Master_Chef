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

    saveRecipeRating(newRating);
    setHistory(getRecipeRatings(recipeId));
    setMessage('Đã lưu đánh giá thành công vào bộ nhớ cá nhân!');
    setErrorMessage('');
    setNotes('');
  };

  return (
    <div className="card" style={{ marginTop: '1.5rem' }}>
      <h3 style={{ margin: '0 0 0.5rem 0' }}>⭐ Đánh giá cá nhân & Ghi chú trải nghiệm</h3>
      <p style={{ color: 'var(--text-muted)', fontSize: '0.9rem', marginBottom: '1rem' }}>
        Ghi lại cảm nhận thực tế sau khi nấu món <strong>{recipeTitle}</strong>. Dữ liệu được lưu riêng trên trình duyệt của bạn (không chia sẻ công khai).
      </p>

      {errorMessage && (
        <div style={{ color: 'var(--danger)', marginBottom: '0.75rem', fontSize: '0.9rem' }}>
          ⚠️ {errorMessage}
        </div>
      )}

      {message && (
        <div style={{ color: 'var(--success)', marginBottom: '0.75rem', fontSize: '0.9rem' }}>
          ✅ {message}
        </div>
      )}

      <div style={{ marginBottom: '1rem' }}>
        <span style={{ marginRight: '0.75rem', fontWeight: 600 }}>Chấm điểm:</span>
        {[1, 2, 3, 4, 5].map((star) => (
          <button
            key={star}
            type="button"
            aria-label={`${star} sao`}
            onClick={() => {
              setRating(star);
              setErrorMessage('');
            }}
            style={{
              background: 'none',
              border: 'none',
              cursor: 'pointer',
              fontSize: '1.5rem',
              color: star <= rating ? '#fbbf24' : '#d1d5db',
              padding: '0.1rem 0.3rem',
              transition: 'transform 0.1s',
            }}
          >
            ★
          </button>
        ))}
      </div>

      <div style={{ marginBottom: '1rem' }}>
        <label htmlFor={`rating-notes-${recipeId}`} style={{ display: 'block', marginBottom: '0.25rem', fontWeight: 500 }}>
          Ghi chú kinh nghiệm nấu (độ mặn/ngọt, lửa, thời gian ướp...):
        </label>
        <textarea
          id={`rating-notes-${recipeId}`}
          rows={3}
          value={notes}
          onChange={(e) => setNotes(e.target.value)}
          placeholder="Ghi chú trải nghiệm nấu cho lần sau..."
          style={{
            width: '100%',
            padding: '0.5rem',
            borderRadius: 'var(--radius-sm)',
            border: '1px solid var(--border)',
            fontFamily: 'inherit',
          }}
        />
      </div>

      <button
        type="button"
        className="btn btn-primary"
        onClick={handleSave}
      >
        Lưu đánh giá
      </button>

      {history.length > 0 && (
        <div style={{ marginTop: '1.5rem', borderTop: '1px solid var(--border)', paddingTop: '1rem' }}>
          <h4 style={{ margin: '0 0 0.75rem 0', fontSize: '1rem' }}>Lịch sử đánh giá của bạn ({history.length}):</h4>
          <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
            {history.map((item, idx) => (
              <div
                key={idx}
                style={{
                  background: 'var(--bg-main)',
                  padding: '0.75rem',
                  borderRadius: 'var(--radius-sm)',
                  border: '1px solid var(--border)',
                }}
              >
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '0.25rem' }}>
                  <span style={{ color: '#fbbf24', fontSize: '1.1rem' }}>
                    {'★'.repeat(item.rating)}{'☆'.repeat(5 - item.rating)}
                  </span>
                  <span style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>
                    {new Date(item.createdAt).toLocaleDateString('vi-VN')}
                  </span>
                </div>
                {item.notes ? (
                  <p style={{ margin: '0.25rem 0 0 0', fontSize: '0.9rem' }}>{item.notes}</p>
                ) : (
                  <p style={{ margin: '0.25rem 0 0 0', fontSize: '0.85rem', color: 'var(--text-muted)', fontStyle: 'italic' }}>Không có ghi chú</p>
                )}
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
};
