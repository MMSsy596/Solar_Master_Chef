import { fireEvent, render, screen, waitFor } from '@testing-library/react';
import { afterEach, describe, expect, it } from 'vitest';
import { App } from '../src/App';
import { resolveAppRoute, routeHref } from '../src/router/routeContract';
import { encodeShoppingSharePayload, type ShoppingSharePayload } from '../src/features/checklist/groupShopping';

const setUrl = (url: string) => {
  window.history.replaceState(null, '', url);
};

afterEach(() => {
  setUrl('/');
});

describe('route contract', () => {
  it('resolves canonical paths and compatibility aliases', () => {
    expect(resolveAppRoute({ pathname: '/', search: '', hash: '' }).id).toBe('home');
    expect(resolveAppRoute({ pathname: '/menu', search: '', hash: '' }).id).toBe('menu');
    expect(resolveAppRoute({ pathname: '/thuc-don', search: '', hash: '' }).canonicalPath).toBe('/menu');
    expect(resolveAppRoute({ pathname: '/goi-y', search: '', hash: '' }).id).toBe('recommend');
    expect(resolveAppRoute({ pathname: '/mua-sam', search: '', hash: '' }).id).toBe('checklist');
    expect(resolveAppRoute({ pathname: '/cong-thuc', search: '', hash: '' }).canonicalPath).toBe('/tu-dien');
    expect(resolveAppRoute({ pathname: '/tu-dien/recipe-1', search: '', hash: '' }))
      .toMatchObject({ id: 'wiki-detail', params: { id: 'recipe-1' } });
  });

  it('supports hash fallback without trusting malformed detail IDs', () => {
    expect(resolveAppRoute({ pathname: '/', search: '', hash: '#/menu' }))
      .toMatchObject({ id: 'menu', mode: 'hash' });
    expect(resolveAppRoute({ pathname: '/', search: '', hash: '#/tu-dien/recipe-1' }))
      .toMatchObject({ id: 'wiki-detail', mode: 'hash', params: { id: 'recipe-1' } });
    expect(resolveAppRoute({ pathname: '/tu-dien/%E0%A4%A', search: '', hash: '' }).id)
      .toBe('not-found');
    expect(resolveAppRoute({ pathname: '/tu-dien/a%2Fb', search: '', hash: '' }).id)
      .toBe('not-found');
    expect(routeHref('/menu', 'hash')).toBe('#/menu');
    expect(routeHref('/menu', 'path')).toBe('/menu');
  });

  it('maps legacy share-only hashes to the checklist and preserves query share codes', () => {
    expect(resolveAppRoute({ pathname: '/', search: '', hash: '#share=abc_123' }))
      .toMatchObject({ id: 'checklist', shareCode: 'abc_123' });
    expect(resolveAppRoute({ pathname: '/mua-sam', search: '?share=xyz-789', hash: '' }))
      .toMatchObject({ id: 'checklist', shareCode: 'xyz-789' });
  });
});

describe('App URL integration', () => {
  it('loads a deep-linked route directly and keeps desktop/mobile nav state in sync', async () => {
    setUrl('/goi-y');
    render(<App />);

    expect(await screen.findByText('Solar Master')).toBeInTheDocument();
    const heading = document.getElementById('app-route-heading');
    expect(heading).toHaveTextContent('Gợi ý món ăn');
    expect(heading).toHaveFocus();

    const active = screen.getAllByRole('button', { name: /Gợi Ý Nâng Cao|Tìm Kiếm/i })
      .filter(button => button.getAttribute('aria-current') === 'page');
    expect(active.length).toBeGreaterThan(0);
  });

  it('navigates with History API and reacts to popstate', async () => {
    setUrl('/');
    render(<App />);
    await screen.findByText('Solar Master');

    fireEvent.click(screen.getAllByRole('button', { name: /Thực Đơn & Kho/i })[0]);
    expect(window.location.pathname).toBe('/menu');
    await waitFor(() => {
      expect(document.getElementById('app-route-heading')).toHaveTextContent('Thực đơn và kho nguyên liệu');
    });

    window.history.pushState(null, '', '/goi-y');
    window.dispatchEvent(new PopStateEvent('popstate'));
    await waitFor(() => {
      expect(document.getElementById('app-route-heading')).toHaveTextContent('Gợi ý món ăn');
    });
  });

  it('keeps hash-mode navigation when opened through the hash fallback', async () => {
    setUrl('/#/menu');
    render(<App />);
    await waitFor(() => {
      expect(document.getElementById('app-route-heading')).toHaveTextContent('Thực đơn và kho nguyên liệu');
    });

    fireEvent.click(screen.getAllByRole('button', { name: /Gợi Ý Nâng Cao/i })[0]);
    expect(window.location.pathname).toBe('/');
    expect(window.location.hash).toBe('#/goi-y');
  });

  it('loads a shared shopping payload from /mua-sam?share= without changing checklist ownership', async () => {
    const payload: ShoppingSharePayload = {
      version: 1,
      title: 'Danh sách router test',
      asOfDate: '2026-09-25',
      members: ['Bản thân', 'Lan'],
      assignments: { 'fixture-router-item': 'Lan' },
      completedIds: [],
      items: [{
        ingredientId: 'fixture-router-item',
        nameVi: 'Nguyên liệu router test',
        quantityValue: 2,
        quantityUnit: 'piece',
        unknownStock: false,
      }],
    };
    const code = encodeShoppingSharePayload(payload);
    setUrl(`/mua-sam?share=${code}`);

    render(<App />);

    expect(await screen.findByText('Nguyên liệu router test')).toBeInTheDocument();
    expect(window.location.pathname).toBe('/mua-sam');
    expect(window.location.search).toContain('share=');
    expect(window.location.hash).toBe(`#share=${code}`);
  });

  it('renders a safe 404 for unknown routes and unavailable public recipe detail', async () => {
    setUrl('/khong-ton-tai');
    const first = render(<App />);
    expect(await screen.findByText('Không tìm thấy trang')).toBeInTheDocument();
    first.unmount();

    setUrl('/tu-dien/not-published');
    render(<App />);
    expect(await screen.findByText('Công thức chưa sẵn sàng')).toBeInTheDocument();
    expect(screen.getByText(/không có trong danh mục public đã được phép hiển thị/i)).toBeInTheDocument();
  });
});
