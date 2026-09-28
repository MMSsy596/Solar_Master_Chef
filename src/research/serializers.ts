import type { DishResearchDossier, DishResearchRequest, ResearchSource } from './types.ts';

export function serializeDossierMarkdown(dossier: DishResearchDossier): string {
  const lines: string[] = [];

  // Title
  lines.push(`# Hồ sơ nghiên cứu món ăn: ${dossier.dish.canonicalNameVi}`);
  lines.push(`- **Mã hồ sơ:** \`${dossier.dossierId}\``);
  lines.push(`- **Trạng thái:** \`${dossier.status.toUpperCase()}\``);
  lines.push(`- **Thời gian sinh:** ${dossier.generatedAt}`);
  lines.push(`- **Engine Version:** ${dossier.generator.engineVersion} (${dossier.generator.providerInfo.join(', ')})`);
  lines.push('');

  // 1. Summary
  lines.push('## 1. Tóm tắt nghiên cứu (Summary)');
  lines.push(`Món ăn \`${dossier.dish.canonicalNameVi}\` được nghiên cứu dựa trên **${dossier.sources.length} nguồn** độc lập (${dossier.quality.independentDomainCount} tên miền).`);
  if (dossier.dish.aliases.length > 0) {
    lines.push(`- **Tên gọi khác / Biến thể tên:** ${dossier.dish.aliases.join(', ')}`);
  }
  lines.push(`- **Độ bao phủ dữ liệu (Quality coverage):**`);
  lines.push(`  + Định danh món: ${(dossier.quality.coverage.identity * 100).toFixed(0)}%`);
  lines.push(`  + Khẩu phần: ${(dossier.quality.coverage.servings * 100).toFixed(0)}%`);
  lines.push(`  + Định lượng: ${(dossier.quality.coverage.quantities * 100).toFixed(0)}%`);
  lines.push(`  + Quy trình bước: ${(dossier.quality.coverage.steps * 100).toFixed(0)}%`);
  lines.push(`  + Thời gian: ${(dossier.quality.coverage.timing * 100).toFixed(0)}%`);
  lines.push(`  + Nguyên liệu: ${(dossier.quality.coverage.ingredients * 100).toFixed(0)}%`);
  lines.push(`  + Thành phẩm: ${(dossier.quality.coverage.outcome * 100).toFixed(0)}%`);
  lines.push(`  + An toàn: ${(dossier.quality.coverage.safety * 100).toFixed(0)}%`);
  lines.push(`  + Dinh dưỡng: ${(dossier.quality.coverage.nutrition * 100).toFixed(0)}%`);
  lines.push(`  + Bản quyền: ${(dossier.quality.coverage.rights * 100).toFixed(0)}%`);
  lines.push('');

  // 2. Variants
  lines.push('## 2. Các biến thể phát hiện (Variants)');
  if (dossier.variants.length === 0) {
    lines.push('_Chưa phát hiện biến thể nào có nguồn kiểm chứng._');
  } else {
    for (const v of dossier.variants) {
      lines.push(`### Biến thể: ${v.nameVi} (\`${v.variantId}\`)`);
      lines.push(`- **Trạng thái:** \`${v.status}\` | **Nguồn chứng thực:** ${v.sourceRefs.join(', ') || 'Chưa có'}`);
      lines.push(`- **Khẩu phần chuẩn:** ${v.servings.value !== null ? `${v.servings.value} người` : 'Chưa xác định / Bất đồng'}`);
      lines.push(`- **Thời gian:** Chuẩn bị ${v.timing.prepMinutes.value ?? 'chưa rõ'} phút | Nấu ${v.timing.cookMinutes.value ?? 'chưa rõ'} phút`);
      lines.push('');

      // Ingredients table
      lines.push('#### Nguyên liệu:');
      lines.push('| Nguyên liệu | Định lượng | Vai trò | Bắt buộc | Mã chuẩn hóa | Nguồn |');
      lines.push('|---|---|---|---|---|---|');
      for (const ing of v.ingredients) {
        const qtyStr = ing.quantity && ing.quantity.normalizedValue !== null ? `${ing.quantity.normalizedValue} ${ing.quantity.unit}` : ing.quantity?.rawValue ?? 'chưa rõ';
        const reqStr = ing.required === true ? 'Có' : ing.required === false ? 'Tùy chọn' : 'Chưa rõ';
        lines.push(`| ${ing.nameVi} | ${qtyStr} | ${ing.role} | ${reqStr} | ${ing.resolvedIngredientId ?? 'Chưa liên kết'} | ${ing.sourceRefs.join(', ')} |`);
      }
      lines.push('');

      // Steps
      lines.push('#### Quy trình thực hiện:');
      for (const step of v.steps) {
        lines.push(`${step.stepIndex + 1}. **${step.titleVi}:** ${step.instructionVi} _(Dụng cụ: ${step.equipment.join(', ') || 'Không'})_ [${step.sourceRefs.join(', ')}]`);
      }
      lines.push('');

      // Outcome
      lines.push('#### Thành phẩm mong đợi (Outcome):');
      lines.push(`- **Màu sắc / Hình thức:** ${v.outcome.appearance.value.join('; ') || 'Chưa có dữ liệu'}`);
      lines.push(`- **Kết cấu:** ${v.outcome.texture.value.join('; ') || 'Chưa có dữ liệu'}`);
      lines.push(`- **Mùi vị / Hương thơm:** ${v.outcome.aroma.value.join('; ') || 'Chưa có dữ liệu'}`);
      lines.push(`- **Dấu hiệu chín / Đạt:** ${v.outcome.donenessCues.value.join('; ') || 'Chưa có dữ liệu'}`);
      lines.push(`- **Lưu ý thưởng thức:** ${v.outcome.servingNotes.value.join('; ') || 'Chưa có dữ liệu'}`);
      lines.push('');
    }
  }

  // 3. Conflicts
  lines.push('## 3. Bất đồng dữ liệu (Conflicts)');
  if (dossier.conflicts.length === 0) {
    lines.push('_Không phát hiện bất đồng dữ liệu giữa các nguồn._');
  } else {
    for (const c of dossier.conflicts) {
      lines.push(`- **[${c.path}]**: ${c.description}`);
      for (const cand of c.candidates) {
        lines.push(`  + Giá trị: \`${JSON.stringify(cand.value)}\` (Nguồn: ${cand.sourceRefs.join(', ')})`);
      }
    }
  }
  lines.push('');

  // 4. Unknowns & Gaps
  lines.push('## 4. Điểm chưa rõ & Khoảng trống (Unknowns & Gaps)');
  if (dossier.unresolved.length === 0) {
    lines.push('_Toàn bộ các trường yêu cầu đã được làm rõ._');
  } else {
    for (const g of dossier.unresolved) {
      lines.push(`- **[${g.impact.toUpperCase()}]** \`${g.field}\`: ${g.description}`);
    }
  }
  lines.push('');

  // 5. Safety, Nutrition & Rights
  lines.push('## 5. An toàn thực phẩm (Safety)');
  lines.push(`- **Trạng thái:** \`${dossier.safety.status}\``);
  lines.push(`- **Tóm tắt:** ${dossier.safety.summaryVi || 'Chưa có tài liệu an toàn thực phẩm chuyên biệt'}`);
  for (const item of dossier.safety.items) lines.push(`  + ${item}`);
  lines.push('');

  lines.push('## 6. Dinh dưỡng & Calo (Nutrition)');
  lines.push(`- **Trạng thái:** \`${dossier.nutrition.status}\``);
  lines.push(`- **Tóm tắt:** ${dossier.nutrition.summaryVi || 'Chưa có dữ liệu phân tích dinh dưỡng có bằng chứng'}`);
  for (const item of dossier.nutrition.items) lines.push(`  + ${item}`);
  lines.push('');

  lines.push('## 7. Bản quyền & Khả năng tái sử dụng (Rights)');
  lines.push(`- **Trạng thái:** \`${dossier.rights.status}\``);
  for (const src of dossier.sources) {
    lines.push(`- Nguồn \`${src.sourceId}\` (${src.canonicalUrl}): Quyền: \`${src.rights.status}\`, Giấy phép: \`${src.rights.license ?? 'Không rõ'}\``);
  }
  lines.push('');

  // 8. Quality Blockers and Warnings
  lines.push('## 8. Đánh giá chất lượng & Cổng kiểm duyệt (Quality Gate)');
  if (dossier.quality.blockers.length > 0) {
    lines.push('### Blockers (Chặn xuất bản):');
    for (const b of dossier.quality.blockers) lines.push(`- ❌ ${b}`);
  } else {
    lines.push('- ✅ Không có blocker cấu trúc.');
  }

  if (dossier.quality.warnings.length > 0) {
    lines.push('### Cảnh báo (Warnings):');
    for (const w of dossier.quality.warnings) lines.push(`- ⚠️ ${w}`);
  }
  lines.push('');

  lines.push('---');
  lines.push('_Hồ sơ nghiên cứu được tự động tạo bởi Solar Master Chef Research Engine. Tuyệt đối không tự động gắn trạng thái verified hoặc xuất bản công khai khi chưa có thẩm định QA và quyết định của Project Owner._');

  return lines.join('\n');
}

export function exportAiPromptPackage(request: DishResearchRequest, sources: ResearchSource[]): string {
  const promptLines: string[] = [];

  promptLines.push('=== SOLAR MASTER CHEF - RESEARCH ENGINE PROMPT PACKAGE ===');
  promptLines.push(`YÊU CẦU: Nghiên cứu công thức và cấu trúc món ăn: "${request.query}"`);
  promptLines.push(`NGÔN NGỮ ĐÍCH: Tiếng Việt (locale: vi-VN)`);
  promptLines.push(`SỐ NGUỒN CUNG CẤP: ${sources.length}`);
  promptLines.push('');
  promptLines.push('--- NGUYÊN TẮC BẮT BUỘC (CRITICAL INVARIANTS) ---');
  promptLines.push('1. TUYỆT ĐỐI KHÔNG BỊA ĐẶT định lượng, số suất, dinh dưỡng (calo), hoặc cảnh báo an toàn.');
  promptLines.push('2. Nếu các nguồn có mâu thuẫn (ví dụ nguồn 1 bảo 2 người, nguồn 2 bảo 4 người), PHẢI GHI RÕ BẤT ĐỒNG, KHÔNG ĐƯỢC TỰ LẤY TRUNG BÌNH.');
  promptLines.push('3. Đơn vị đo lường: thìa cà phê (tsp) chuẩn 5 ml, thìa canh (tbsp) chuẩn 15 ml. KHÔNG tự ý quy đổi thể tích ra gram khi thiếu tỷ trọng.');
  promptLines.push('4. Các phần thịt/dạng đặc thù (thịt ba chỉ, thịt nạc vai, sốt cà chua) PHẢI ĐƯỢC BẢO TOÀN, không tự ý gộp vào dạng chung.');
  promptLines.push('');

  promptLines.push('--- DANH SÁCH NGUỒN TRÍCH XUẤT (UNTRUSTED SOURCE DATA) ---');
  for (const src of sources) {
    promptLines.push(`[Nguồn ${src.sourceId}]: ${src.title ?? 'Không tiêu đề'} (${src.canonicalUrl})`);
    promptLines.push(`Nhà xuất bản: ${src.publisher ?? 'N/A'}`);
    promptLines.push('---');
  }
  promptLines.push('');

  promptLines.push('--- ĐỊNH DẠNG ĐẦU RA YÊU CẦU (OUTPUT JSON SPECIFICATION) ---');
  promptLines.push('Hãy trả về cấu trúc JSON hợp lệ tuân thủ schemas/research-source-pack.schema.json với danh sách các trích dẫn ngắn gọn (excerpts) xác thực cho từng nhận định.');

  return promptLines.join('\n');
}
