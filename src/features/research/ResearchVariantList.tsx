import React, { useState } from 'react';
import type { DishVariantResearch } from '../../research/types.ts';
import { Clock, Users, Wrench, ShieldCheck, Sparkles, Check, AlertCircle } from 'lucide-react';

interface Props {
  variants: DishVariantResearch[];
}

export const ResearchVariantList: React.FC<Props> = ({ variants }) => {
  const [selectedIdx, setSelectedIdx] = useState(0);

  if (variants.length === 0) {
    return (
      <div className="bg-card border border-border rounded-xl p-8 text-center text-muted-foreground">
        Chưa có biến thể nào được trích xuất từ nguồn.
      </div>
    );
  }

  const v = variants[selectedIdx] ?? variants[0];

  return (
    <div className="bg-card border border-border rounded-xl overflow-hidden shadow-sm">
      {/* Variant selection tabs */}
      <div className="flex border-b border-border bg-muted/40 overflow-x-auto">
        {variants.map((item, idx) => (
          <button
            key={item.variantId}
            onClick={() => setSelectedIdx(idx)}
            className={`px-4 py-3 text-sm font-semibold whitespace-nowrap border-b-2 transition-colors cursor-pointer ${
              selectedIdx === idx
                ? 'border-primary text-primary bg-background'
                : 'border-transparent text-muted-foreground hover:text-foreground'
            }`}
          >
            {item.nameVi} ({item.sourceRefs.length} nguồn)
          </button>
        ))}
      </div>

      <div className="p-6 space-y-6">
        {/* Header metrics */}
        <div className="flex flex-wrap gap-4 text-xs text-muted-foreground">
          <div className="flex items-center gap-1.5 bg-muted px-2.5 py-1.5 rounded-md">
            <Users size={14} className="text-primary" />
            <span>
              Khẩu phần: <strong className="text-foreground">{v.servings.value ? `${v.servings.value} người` : 'Bất đồng'}</strong>
            </span>
          </div>
          <div className="flex items-center gap-1.5 bg-muted px-2.5 py-1.5 rounded-md">
            <Clock size={14} className="text-primary" />
            <span>
              Chuẩn bị: <strong className="text-foreground">{v.timing.prepMinutes.value ?? '?'} phút</strong> | Nấu:{' '}
              <strong className="text-foreground">{v.timing.cookMinutes.value ?? '?'} phút</strong>
            </span>
          </div>
          <div className="flex items-center gap-1.5 bg-muted px-2.5 py-1.5 rounded-md">
            <Wrench size={14} className="text-primary" />
            <span>
              Dụng cụ: <strong className="text-foreground">{v.equipment.value.join(', ') || 'Cơ bản'}</strong>
            </span>
          </div>
          <div className="flex items-center gap-1.5 bg-muted px-2.5 py-1.5 rounded-md">
            <ShieldCheck size={14} className="text-primary" />
            <span>
              Trạng thái: <strong className="text-foreground uppercase">{v.status}</strong>
            </span>
          </div>
        </div>

        {/* Ingredients table */}
        <div>
          <h4 className="text-sm font-bold text-foreground mb-2">Danh sách nguyên liệu ({v.ingredients.length})</h4>
          <div className="border border-border rounded-lg overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="bg-muted/50 border-b border-border font-semibold text-muted-foreground">
                <tr>
                  <th className="py-2.5 px-3">Nguyên liệu</th>
                  <th className="py-2.5 px-3">Định lượng</th>
                  <th className="py-2.5 px-3">Vai trò</th>
                  <th className="py-2.5 px-3">Mã chuẩn danh mục</th>
                  <th className="py-2.5 px-3">Bắt buộc</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-border">
                {v.ingredients.map((ing, i) => (
                  <tr key={i} className="hover:bg-muted/20">
                    <td className="py-2 px-3 font-medium text-foreground">{ing.nameVi}</td>
                    <td className="py-2 px-3">
                      {ing.quantity?.normalizedValue !== null && ing.quantity?.unit
                        ? `${ing.quantity.normalizedValue} ${ing.quantity.unit}`
                        : ing.quantity?.rawValue ?? 'Chưa rõ'}
                    </td>
                    <td className="py-2 px-3 capitalize">{ing.role}</td>
                    <td className="py-2 px-3">
                      {ing.resolvedIngredientId ? (
                        <span className="inline-flex items-center gap-1 text-green-700 bg-green-50 px-2 py-0.5 rounded font-mono text-[10px]">
                          <Check size={12} /> {ing.resolvedIngredientId}
                        </span>
                      ) : (
                        <span className="inline-flex items-center gap-1 text-amber-700 bg-amber-50 px-2 py-0.5 rounded text-[10px]">
                          <AlertCircle size={12} /> Chưa liên kết
                        </span>
                      )}
                    </td>
                    <td className="py-2 px-3">{ing.required ? 'Có' : 'Tùy chọn'}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

        {/* Steps */}
        <div>
          <h4 className="text-sm font-bold text-foreground mb-2">Quy trình thực hiện ({v.steps.length} bước)</h4>
          <div className="space-y-2">
            {v.steps.map((st, i) => (
              <div key={i} className="border border-border rounded-lg p-3 text-xs bg-muted/20">
                <span className="font-bold text-primary mr-2">Bước {i + 1}:</span>
                <span className="font-semibold text-foreground mr-2">{st.titleVi}.</span>
                <span className="text-muted-foreground">{st.instructionVi}</span>
                {st.foodSafetyNotes.length > 0 && (
                  <div className="mt-1.5 text-[11px] text-amber-800 bg-amber-50 rounded p-1.5">
                    <strong>An toàn:</strong> {st.foodSafetyNotes.join('; ')}
                  </div>
                )}
              </div>
            ))}
          </div>
        </div>

        {/* Outcome */}
        <div>
          <h4 className="text-sm font-bold text-foreground mb-2 flex items-center gap-1.5">
            <Sparkles size={16} className="text-primary" />
            <span>Thành phẩm mong đợi (Outcome Cues)</span>
          </h4>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-3 text-xs">
            <div className="bg-muted/30 border border-border p-2.5 rounded-lg">
              <span className="font-semibold text-foreground">Màu sắc / Hình thức:</span>{' '}
              <span className="text-muted-foreground">{v.outcome.appearance.value.join('; ') || 'Chưa có'}</span>
            </div>
            <div className="bg-muted/30 border border-border p-2.5 rounded-lg">
              <span className="font-semibold text-foreground">Kết cấu:</span>{' '}
              <span className="text-muted-foreground">{v.outcome.texture.value.join('; ') || 'Chưa có'}</span>
            </div>
            <div className="bg-muted/30 border border-border p-2.5 rounded-lg">
              <span className="font-semibold text-foreground">Mùi thơm:</span>{' '}
              <span className="text-muted-foreground">{v.outcome.aroma.value.join('; ') || 'Chưa có'}</span>
            </div>
            <div className="bg-muted/30 border border-border p-2.5 rounded-lg">
              <span className="font-semibold text-foreground">Dấu hiệu chín đạt:</span>{' '}
              <span className="text-muted-foreground">{v.outcome.donenessCues.value.join('; ') || 'Chưa có'}</span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
