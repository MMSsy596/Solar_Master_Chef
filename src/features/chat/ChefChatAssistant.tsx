import React, { useState } from 'react';
import type { ContractBundle, Recipe } from '../../domain/types';
import { parseChefChat, type ChefChatResponse } from './chefAssistant';
import { currentExposure, type RecipeExposure } from '../../domain/recipeEligibility';

export interface ChefChatAssistantProps {
  catalog: Pick<ContractBundle, 'ingredients' | 'recipes'>;
  onSelectRecipeForMenu?: (recipeId: string) => void;
  exposure?: RecipeExposure;
}

const SAMPLE_PROMPTS = [
  'Hôm nay muốn ăn thịt bò',
  'Tủ lạnh có trứng và cà chua',
  'Gợi ý bữa trưa 4 người với thịt gà',
  'Bữa tối thanh đạm ít calo',
  'Có thịt ba chỉ và tôm tươi',
];

export const ChefChatAssistant: React.FC<ChefChatAssistantProps> = ({
  catalog,
  onSelectRecipeForMenu,
  exposure = currentExposure,
}) => {
  const [inputQuery, setInputQuery] = useState<string>('');
  const [chatResult, setChatResult] = useState<ChefChatResponse | null>(null);
  const [addedIds, setAddedIds] = useState<Set<string>>(new Set());

  const handleAsk = (query: string) => {
    const trimmed = query.trim();
    if (!trimmed) return;
    const result = parseChefChat(trimmed, catalog, exposure);
    setChatResult(result);
  };

  const handleKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'Enter') {
      e.preventDefault();
      handleAsk(inputQuery);
    }
  };

  const handleAddDish = (recipe: Recipe) => {
    if (onSelectRecipeForMenu) {
      onSelectRecipeForMenu(recipe.id);
      setAddedIds(prev => new Set(prev).add(recipe.id));
    }
  };

  return (
    <div className="chef-chat-assistant card-glass">
      {/* Header Trợ lý */}
      <div className="chef-chat-header">
        <div className="chef-avatar-wrapper">
          <span className="chef-avatar">👨‍🍳</span>
          <span className="chef-status-indicator" title="Sẵn sàng hỗ trợ"></span>
        </div>
        <div className="chef-info">
          <h2 className="chef-title">Trợ lý Bếp Trưởng</h2>
          <p className="chef-subtitle">
            Hỏi tự nhiên theo nguyên liệu bạn có hoặc món bạn thèm hôm nay!
          </p>
        </div>
      </div>

      {/* Input và nút gửi */}
      <div className="chef-input-group">
        <span className="chef-input-icon">💬</span>
        <input
          type="text"
          className="form-control chef-input-field"
          value={inputQuery}
          onChange={e => setInputQuery(e.target.value)}
          onKeyDown={handleKeyDown}
          placeholder="Ví dụ: Hôm nay thèm thịt bò, hoặc tủ lạnh có trứng và cà chua..."
          aria-label="Nhập câu hỏi cho Bếp Trưởng"
        />
        <button
          type="button"
          className="btn btn-primary chef-send-btn"
          onClick={() => handleAsk(inputQuery)}
        >
          <span>Gợi ý ngay</span>
          <span>✨</span>
        </button>
      </div>

      {/* Gợi ý mẫu nhanh (Chips) */}
      <div className="chef-prompt-chips">
        <span className="chips-label">Thử nhanh:</span>
        {SAMPLE_PROMPTS.map(prompt => (
          <button
            key={prompt}
            type="button"
            className="btn btn-outline btn-sm chef-chip-btn"
            onClick={() => {
              setInputQuery(prompt);
              handleAsk(prompt);
            }}
          >
            {prompt}
          </button>
        ))}
      </div>

      {/* Kết quả phản hồi của Bếp Trưởng */}
      {chatResult && (
        <div className="chef-response-container">
          {/* Lời nhắn của Bếp Trưởng */}
          <div className="chef-dialogue-bubble">
            <span className="chef-bubble-avatar">👨‍🍳</span>
            <div className="chef-bubble-text">
              <p>{chatResult.assistantMessage}</p>
              {chatResult.detectedIngredients.length > 0 && (
                <div className="chef-detected-tags">
                  <span className="tag-label">Nguyên liệu nhận diện:</span>
                  {chatResult.detectedIngredients.map(ing => (
                    <span key={ing.id} className="badge badge-emerald">
                      ✓ {ing.nameVi}
                    </span>
                  ))}
                </div>
              )}
            </div>
          </div>

          {/* Phân loại mâm cơm hoặc hiển thị thông báo rỗng */}
          {chatResult.mainDishes.length === 0 && chatResult.sideDishes.length === 0 && chatResult.drinks.length === 0 ? (
            <div className="p-6 text-center text-muted-foreground bg-muted/20 rounded-xl border border-dashed border-border mt-4">
              <p className="font-semibold text-foreground">Hiện chưa có công thức kiểm duyệt công khai phù hợp.</p>
              <p className="text-sm mt-1">Vui lòng thử lại với các nguyên liệu hoặc bộ lọc khác.</p>
            </div>
          ) : (
            <div className="chef-meal-layout">
              {/* Nhóm 1: Món chính */}
              {chatResult.mainDishes.length > 0 && (
                <div className="chef-dish-section">
                  <div className="dish-section-title">
                    <span className="section-icon">🍲</span>
                    <h3>Món Chính Đậm Đà</h3>
                    <span className="badge badge-amber">{chatResult.mainDishes.length} món</span>
                  </div>
                  <div className="dish-cards-row">
                    {chatResult.mainDishes.map(recipe => (
                      <div key={recipe.id} className="chef-recipe-card">
                        <div className="card-top">
                          <h4 className="recipe-card-name">{recipe.titleVi}</h4>
                          <span className="recipe-card-time">
                            {(recipe.prepMinutes ?? 0) + (recipe.cookMinutes ?? 0) > 0
                              ? `⏱️ ${(recipe.prepMinutes ?? 0) + (recipe.cookMinutes ?? 0)}p`
                              : '⏱️ Chưa xác định'}
                          </span>
                        </div>
                        <p className="recipe-card-desc">
                          {recipe.steps?.[0]?.instructionVi || 'Xem chi tiết hướng dẫn nấu trong công thức.'}
                        </p>
                        <div className="card-bottom">
                          <span className="recipe-card-meta">🥘 {recipe.ingredients?.length ?? 0} nguyên liệu</span>
                          <button
                            type="button"
                            className={`btn btn-secondary btn-sm ${addedIds.has(recipe.id) ? 'btn-action-added' : ''}`}
                            onClick={() => handleAddDish(recipe)}
                          >
                            {addedIds.has(recipe.id) ? '✓ Đã thêm' : '+ Thêm vào mâm'}
                          </button>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {/* Nhóm 2: Món canh / Món phụ */}
              {chatResult.sideDishes.length > 0 && (
                <div className="chef-dish-section">
                  <div className="dish-section-title">
                    <span className="section-icon">🥗</span>
                    <h3>Món Canh & Rau Tươi Mát</h3>
                    <span className="badge badge-emerald">{chatResult.sideDishes.length} món</span>
                  </div>
                  <div className="dish-cards-row">
                    {chatResult.sideDishes.map(recipe => (
                      <div key={recipe.id} className="chef-recipe-card">
                        <div className="card-top">
                          <h4 className="recipe-card-name">{recipe.titleVi}</h4>
                          <span className="recipe-card-time">
                            {(recipe.prepMinutes ?? 0) + (recipe.cookMinutes ?? 0) > 0
                              ? `⏱️ ${(recipe.prepMinutes ?? 0) + (recipe.cookMinutes ?? 0)}p`
                              : '⏱️ Chưa xác định'}
                          </span>
                        </div>
                        <p className="recipe-card-desc">
                          {recipe.steps?.[0]?.instructionVi || 'Xem chi tiết hướng dẫn nấu trong công thức.'}
                        </p>
                        <div className="card-bottom">
                          <span className="recipe-card-meta">🥘 {recipe.ingredients?.length ?? 0} nguyên liệu</span>
                          <button
                            type="button"
                            className={`btn btn-secondary btn-sm ${addedIds.has(recipe.id) ? 'btn-action-added' : ''}`}
                            onClick={() => handleAddDish(recipe)}
                          >
                            {addedIds.has(recipe.id) ? '✓ Đã thêm' : '+ Thêm vào mâm'}
                          </button>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {/* Nhóm 3: Đồ uống / Tráng miệng */}
              {chatResult.drinks.length > 0 && (
                <div className="chef-dish-section">
                  <div className="dish-section-title">
                    <span className="section-icon">🥤</span>
                    <h3>Đồ Uống & Tráng Miệng Kèm Theo</h3>
                    <span className="badge badge-sky">{chatResult.drinks.length} món</span>
                  </div>
                  <div className="dish-cards-row">
                    {chatResult.drinks.map(recipe => (
                      <div key={recipe.id} className="chef-recipe-card">
                        <div className="card-top">
                          <h4 className="recipe-card-name">{recipe.titleVi}</h4>
                          <span className="recipe-card-time">
                            {(recipe.prepMinutes ?? 0) + (recipe.cookMinutes ?? 0) > 0
                              ? `⏱️ ${(recipe.prepMinutes ?? 0) + (recipe.cookMinutes ?? 0)}p`
                              : '⏱️ Chưa xác định'}
                          </span>
                        </div>
                        <p className="recipe-card-desc">
                          {recipe.steps?.[0]?.instructionVi || 'Xem chi tiết hướng dẫn pha chế trong công thức.'}
                        </p>
                        <div className="card-bottom">
                          <span className="recipe-card-meta">🥤 {recipe.ingredients?.length ?? 0} nguyên liệu</span>
                          <button
                            type="button"
                            className={`btn btn-secondary btn-sm ${addedIds.has(recipe.id) ? 'btn-action-added' : ''}`}
                            onClick={() => handleAddDish(recipe)}
                          >
                            {addedIds.has(recipe.id) ? '✓ Đã thêm' : '+ Thêm vào mâm'}
                          </button>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>
          )}
        </div>
      )}
    </div>
  );
};
