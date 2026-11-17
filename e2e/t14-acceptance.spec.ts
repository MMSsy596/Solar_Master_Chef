import { test, expect } from '@playwright/test';
import * as fsp from 'node:fs/promises';
import * as os from 'node:os';
import * as path from 'node:path';

function encodeSharePayload(payload: Record<string, unknown>): string {
  const json = JSON.stringify(payload);
  return Buffer.from(json, 'utf8')
    .toString('base64')
    .replace(/\+/g, '-')
    .replace(/\//g, '_')
    .replace(/=+$/g, '');
}

test.describe('T14 Real-Browser Acceptance Harness (CODE-03)', () => {
  test('public safe-empty (approvedCount=0): Wiki hiển thị trạng thái trống trung thực và chặn deep-link món HOLD', async ({
    page,
  }) => {
    await page.goto('/tu-dien');
    await expect(page.getByRole('heading', { name: /Wiki Công thức Nấu ăn/i })).toBeVisible();
    await expect(page.getByText(/Chưa có công thức chính thức/i)).toBeVisible();

    // Direct route to unapproved HOLD/seed recipe must fail-closed
    await page.goto('/tu-dien/dish-thit-kho-trung');
    await expect(page.getByRole('heading', { name: /Công thức chưa sẵn sàng/i })).toBeVisible();
  });

  test('deep-link, reload, back/forward, 404 và tải danh sách mua sắm chia sẻ (/mua-sam?share=)', async ({
    page,
    viewport,
  }) => {
    const isMobile = (viewport?.width ?? 1280) < 768;

    await page.goto('/goi-y');
    await expect(page.locator('#app-route-heading')).toHaveText('Gợi ý món ăn');

    // Reload preserves deep-linked route
    await page.reload();
    await expect(page.locator('#app-route-heading')).toHaveText('Gợi ý món ăn');

    // Responsive navigation check (desktop 1280px vs mobile 360px)
    const desktopNav = page.getByRole('navigation', { name: 'Điều hướng chính' });
    const mobileNav = page.getByRole('navigation', { name: 'Điều hướng di động' });

    if (isMobile) {
      await expect(mobileNav).toBeVisible();
      await expect(desktopNav).toBeHidden();
      await mobileNav.getByRole('button', { name: /Thực Đơn/i }).click();
    } else {
      await expect(desktopNav).toBeVisible();
      await expect(mobileNav).toBeHidden();
      await desktopNav.getByRole('button', { name: /Thực Đơn & Kho/i }).click();
    }

    await expect(page).toHaveURL(/\/menu$/);
    await expect(page.locator('#app-route-heading')).toHaveText('Thực đơn và kho nguyên liệu');

    // History back & forward
    await page.goBack();
    await expect(page).toHaveURL(/\/goi-y$/);
    await page.goForward();
    await expect(page).toHaveURL(/\/menu$/);

    // No horizontal overflow at current viewport (including 360px mobile)
    const hasHorizontalOverflow = await page.evaluate(() => {
      const doc = (
        globalThis as unknown as {
          document: { documentElement: { scrollWidth: number; clientWidth: number } };
        }
      ).document;
      return doc.documentElement.scrollWidth > doc.documentElement.clientWidth + 2;
    });
    expect(hasHorizontalOverflow).toBe(false);

    // Unknown route -> 404 -> back home
    await page.goto('/duong-dan-khong-ton-tai-404');
    await expect(page.getByText('404')).toBeVisible();
    await page.locator('main').getByRole('button', { name: /Về trang chủ/i }).click();
    await expect(page).toHaveURL(/\/$/);

    // Shared shopping link (/mua-sam?share=...)
    const shareCode = encodeSharePayload({
      version: 1,
      title: 'Đi chợ cuối tuần E2E',
      asOfDate: '2026-11-18',
      members: ['Bản thân', 'Minh'],
      assignments: { 'tomato-fresh-raw': 'Minh' },
      completedIds: [],
      items: [
        {
          ingredientId: 'tomato-fresh-raw',
          nameVi: 'Cà chua tươi E2E',
          quantityValue: 500,
          quantityUnit: 'g',
          unknownStock: false,
        },
      ],
    });

    await page.goto(`/mua-sam?share=${shareCode}`);
    await expect(
      page.getByText(/Đã tải danh sách phân công được chia sẻ từ liên kết/i),
    ).toBeVisible();
    await expect(page.getByText(/Cà chua tươi nguyên quả/i)).toBeVisible();
    await expect(page.getByText('500 g')).toBeVisible();
  });

  test('điều hướng bằng bàn phím (keyboard focus & Enter)', async ({ page, viewport }) => {
    await page.goto('/');
    await expect(page.locator('#app-route-heading')).toBeFocused();

    const isMobile = (viewport?.width ?? 1280) < 768;
    const navRegion = isMobile
      ? page.getByRole('navigation', { name: 'Điều hướng di động' })
      : page.getByRole('navigation', { name: 'Điều hướng chính' });

    const targetButton = isMobile
      ? navRegion.getByRole('button', { name: /Từ Điển/i })
      : navRegion.getByRole('button', { name: /Từ Điển Món Ăn/i });

    await targetButton.focus();
    await expect(targetButton).toBeFocused();
    await page.keyboard.press('Enter');

    await expect(page).toHaveURL(/\/tu-dien$/);
    await expect(page.locator('#app-route-heading')).toBeFocused();
  });

  test('IndexedDB lưu/tải lại qua reload và xuất/nhập JSON (kèm chặn preflight món chưa duyệt)', async ({
    page,
  }) => {
    await page.goto('/menu');
    await expect(page.getByRole('heading', { name: /Thực đơn & Kho nguyên liệu/i })).toBeVisible();

    await page.getByRole('button', { name: /Thêm lô/i }).click();
    const qtyInput = page.locator('input[type="number"]').first();
    await qtyInput.fill('350');

    await page.getByRole('button', { name: /Lưu \(IndexedDB\)/i }).click();
    await expect(page.getByText(/Đã lưu thành công bản #1/i)).toBeVisible();

    // Reload browser and confirm real IndexedDB persistence restored quantity=350
    await page.reload();
    await expect(page.locator('input[type="number"]').first()).toHaveValue('350');

    // Export session JSON
    const downloadPromise = page.waitForEvent('download');
    await page.getByRole('button', { name: /Xuất JSON/i }).click();
    const download = await downloadPromise;
    const tmpDir = await fsp.mkdtemp(path.join(os.tmpdir(), 'smc-t14-e2e-'));
    const exportedFile = path.join(tmpDir, 'exported-session.json');
    await download.saveAs(exportedFile);

    const exportedRaw = await fsp.readFile(exportedFile, 'utf8');
    const exportedJson = JSON.parse(exportedRaw);
    expect(exportedJson.inventorySnapshot).toHaveLength(1);
    expect(exportedJson.inventorySnapshot[0].stock.quantity.value).toBe(350);

    // Attempt to import an invalid backup referencing an unapproved recipe -> must fail preflight and preserve existing state
    const badBackupFile = path.join(tmpDir, 'bad-backup.json');
    const badEnvelope = {
      ...exportedJson,
      selections: [
        {
          schemaVersion: 1,
          selectionId: 'sel-bad-1',
          recipeId: 'dish-thit-kho-trung',
          servings: 2,
        },
      ],
    };
    await fsp.writeFile(badBackupFile, JSON.stringify(badEnvelope), 'utf8');

    page.on('dialog', (dialog) => dialog.accept());
    const fileInput = page.locator('input[type="file"][accept=".json"]');
    await fileInput.setInputFiles(badBackupFile);

    await expect(page.getByText(/không đủ điều kiện cho môi trường public/i)).toBeVisible();
    // Original lot quantity 350 remains untouched
    await expect(page.locator('input[type="number"]').first()).toHaveValue('350');

    // Modify exported valid backup to 750 and import with confirmation -> restores 750
    exportedJson.inventorySnapshot[0].stock.quantity.value = 750;
    const updatedValidFile = path.join(tmpDir, 'valid-updated.json');
    await fsp.writeFile(updatedValidFile, JSON.stringify(exportedJson), 'utf8');

    await fileInput.setInputFiles(updatedValidFile);
    await expect(page.getByText(/Đã khôi phục thành công/i)).toBeVisible();
    await expect(page.locator('input[type="number"]').first()).toHaveValue('750');

    await fsp.rm(tmpDir, { recursive: true, force: true });
  });

  test('Research Lab bị khóa an toàn trên bản build production khi chưa bật cờ nội bộ', async ({
    page,
  }) => {
    await page.goto('/nghien-cuu');
    await expect(
      page.getByRole('heading', { name: /Phòng Nghiên Cứu Món Ăn Bị Khóa/i }),
    ).toBeVisible();
  });

  test('offline Service Worker app-shell reload (chạy thực khi dist/sw.js hiện diện)', async ({
    page,
    context,
  }) => {
    const swResponse = await page.request.get('/sw.js');
    const contentType = swResponse.headers()['content-type'] ?? '';
    const hasRealSwScript = swResponse.ok() && contentType.includes('javascript');

    test.skip(
      !hasRealSwScript,
      'sw.js chưa được tích hợp trên nhánh gốc này (sẽ chạy đầy đủ sau khi tích hợp CODE-01).',
    );

    await page.goto('/menu');
    await page.evaluate(async () => {
      const nav = globalThis.navigator as unknown as {
        serviceWorker?: { ready: Promise<unknown> };
      };
      if (nav.serviceWorker) {
        await nav.serviceWorker.ready;
      }
    });

    await page.getByRole('button', { name: /Thêm lô/i }).click();
    await page.locator('input[type="number"]').first().fill('500');
    await page.getByRole('button', { name: /Lưu \(IndexedDB\)/i }).click();
    await expect(page.getByText(/Đã lưu thành công/i)).toBeVisible();

    await context.setOffline(true);
    try {
      await page.reload();
      await expect(page.getByRole('heading', { name: /Thực đơn & Kho nguyên liệu/i })).toBeVisible();
      await expect(page.locator('input[type="number"]').first()).toHaveValue('500');
    } finally {
      await context.setOffline(false);
    }
  });
});
