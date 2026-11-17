import { test, expect } from '@playwright/test';
import { E2E_ADMIN_TOKEN } from '../playwright.config';

test.describe('Full-Stack Operational Journey (BE Hono + SQLite <-> FE React PWA)', () => {
  test('luồng vận hành khép kín: Safe-Empty -> Quản trị duyệt món -> Wiki + JSON-LD -> Gợi ý -> Phân bổ Kho -> Đi chợ & Lịch nấu -> Đánh giá -> Thu hồi', async ({
    page,
  }) => {
    // 1. Verify initial Public Safe-Empty state (0 approved recipes)
    await page.goto('/tu-dien');
    await expect(page.getByText(/Chưa có công thức chính thức/i)).toBeVisible();

    // 2. Project Owner opens Editorial Studio (/quan-tri) and publishes 'dish-thit-kho-trung'
    await page.goto('/quan-tri');
    await expect(
      page.getByRole('heading', { name: /Quản trị Xuất bản & Kiểm duyệt Công thức/i }),
    ).toBeVisible();

    await page.getByPlaceholder(/Nhập SMC_ADMIN_TOKEN/i).fill(E2E_ADMIN_TOKEN);
    await page.getByRole('button', { name: /Kết nối cổng quản trị/i }).click();

    await page.getByTestId('candidate-row-dish-thit-kho-trung').click();

    const checkboxes = page.locator('form input[type="checkbox"]');
    const count = await checkboxes.count();
    expect(count).toBe(5);
    for (let i = 0; i < count; i++) {
      await checkboxes.nth(i).check();
    }

    await page.getByPlaceholder(/Người kiểm duyệt QA/i).fill('Bếp trưởng kiểm định QA');
    await page
      .getByPlaceholder(/Mã biên bản QA/i)
      .fill('github:issue-comment:MMSsy596/Solar_Master_Chef#72:201');
    await page
      .getByPlaceholder(/Mã bằng chứng bản quyền/i)
      .fill('github:issue-comment:MMSsy596/Solar_Master_Chef#62:201');
    await page.getByPlaceholder(/Chủ dự án phê duyệt/i).fill('Chủ dự án Solar Master Chef');
    await page
      .getByPlaceholder(/Mã phê duyệt Chủ dự án/i)
      .fill('github:issue-comment:MMSsy596/Solar_Master_Chef#80:201');

    await page.getByRole('button', { name: /Phê duyệt & Xuất bản lên Public/i }).click();
    await expect(page.getByText(/Đã duyệt xuất bản thành công/i)).toBeVisible();
    await expect(page.getByTestId('editorial-published-count')).toHaveText('1');

    // 3. Consumer opens Wiki (/tu-dien) -> published dish is live!
    await page.getByRole('navigation', { name: 'Điều hướng chính' })
      .getByRole('button', { name: /Từ Điển Món Ăn/i })
      .click();
    await expect(page).toHaveURL(/\/tu-dien$/);
    await expect(page.getByRole('heading', { name: /Wiki Công thức Nấu ăn/i })).toBeVisible();
    await expect(page.getByRole('heading', { name: 'Thịt ba chỉ kho trứng gà' })).toBeVisible();

    // 4. Open canonical recipe route (/tu-dien/dish-thit-kho-trung) -> verify Recipe JSON-LD & Add to Menu
    await page.goto('/tu-dien/dish-thit-kho-trung');
    await expect(page.getByRole('heading', { name: 'Thịt ba chỉ kho trứng gà' })).toBeVisible();

    const jsonLdText = await page.locator('#smc-recipe-jsonld').textContent();
    expect(jsonLdText).toBeTruthy();
    const parsedJsonLd = JSON.parse(jsonLdText ?? '{}');
    expect(parsedJsonLd['@type']).toBe('Recipe');
    expect(parsedJsonLd.name).toBe('Thịt ba chỉ kho trứng gà');

    await page.getByRole('button', { name: /Thêm vào thực đơn/i }).click();
    await expect(page).toHaveURL(/\/menu$/);

    // 5. Add pantry stock lot (300g pork belly vs 500g needed -> 200g shortage), confirm ADR-009 seasoning quantities, & save to IndexedDB
    await page.getByRole('button', { name: /Thêm lô/i }).click();
    const lotSelect = page.locator('select').first();
    await lotSelect.selectOption('pork-belly-raw');
    await page.locator('input[type="number"]').first().fill('300');

    await page.getByTestId('confirm-review-quantities-dish-thit-kho-trung').click();
    await expect(page.getByText(/Đã xác nhận gia vị/i)).toBeVisible();

    await page.getByRole('button', { name: /Lưu \(IndexedDB\)/i }).click();
    await expect(page.getByText(/Đã lưu thành công/i)).toBeVisible();

    // 6. Navigate to Shopping & Cooking Checklist -> verify shortage, cooking steps, and personal rating
    await page.getByRole('navigation', { name: 'Điều hướng chính' })
      .getByRole('button', { name: /Mua Sắm & Nấu/i })
      .click();
    await expect(page).toHaveURL(/\/mua-sam$/);
    await expect(
      page.getByRole('heading', { name: /Danh sách Mua sắm & Nấu nướng/i }),
    ).toBeVisible();
    await expect(page.getByText('Thịt ba chỉ heo tươi').first()).toBeVisible();
    await expect(page.getByText('200 g').first()).toBeVisible();

    // Switch to Cooking Schedule tab -> verify T09 DAG timeline is READY
    await page.getByRole('button', { name: /Lịch Nấu Tuần Tự/i }).click();
    await expect(page.getByText(/Bước 1: Sơ chế thịt ba chỉ và luộc trứng/i)).toBeVisible();

    // Switch to Personal Ratings tab & save a private 5-star review
    await page.getByRole('button', { name: /Đánh Giá/i }).click();
    await page.getByRole('radio', { name: '5 sao' }).click();
    await page.getByRole('button', { name: /Lưu đánh giá/i }).click();
    await expect(page.getByTestId('rating-success-message')).toBeVisible();

    // 7. Project Owner revokes the dish -> Public Wiki immediately returns to safe-empty & session flags reevaluation
    await page.goto('/quan-tri');
    await page.getByRole('button', { name: /Kết nối cổng quản trị/i }).click();
    await page.getByTestId('candidate-row-dish-thit-kho-trung').click();
    await page.getByPlaceholder(/Người thực hiện thu hồi/i).fill('Chủ dự án');
    await page.getByPlaceholder(/Lý do thu hồi/i).fill('Hoàn tất kiểm thử vòng đời E2E');
    await page.getByRole('button', { name: /Xác nhận thu hồi xuất bản/i }).click();
    await expect(page.getByText(/Đã thu hồi món/i)).toBeVisible();

    await page.goto('/tu-dien');
    await expect(page.getByText(/Chưa có công thức chính thức/i)).toBeVisible();
  });
});
