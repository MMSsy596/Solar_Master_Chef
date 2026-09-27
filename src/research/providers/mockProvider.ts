import type { SearchRequest, SearchResult, SourceDocument } from '../types.ts';
import type { SearchProvider, SourceFetchProvider, StructuredAiProvider } from './types.ts';
import { slugifyVietnamese } from '../normalizeDishQuery.ts';

export class MockSearchProvider implements SearchProvider {
  readonly name = 'mock-search';

  async search(input: SearchRequest): Promise<SearchResult[]> {
    const slug = slugifyVietnamese(input.query);
    return [
      {
        url: `https://mock-bep.vn/mon-an/${slug}`,
        title: `Công thức làm ${input.query} chuẩn vị gia đình`,
        snippet: `Hướng dẫn làm món ${input.query} đơn giản, ngon miệng với nguyên liệu tươi.`,
        domain: 'mock-bep.vn',
      },
      {
        url: `https://mock-amthuc.com/${slug}-ngon`,
        title: `Bí quyết nấu ${input.query} thơm ngon`,
        snippet: `Chia sẻ cách làm ${input.query} chi tiết từng bước cho 2 đến 4 người ăn.`,
        domain: 'mock-amthuc.com',
      },
    ];
  }
}

export class MockSourceFetchProvider implements SourceFetchProvider {
  readonly name = 'mock-fetch';

  async fetchSource(url: string): Promise<SourceDocument> {
    const isMockAmthuc = url.includes('mock-amthuc.com');
    const title = isMockAmthuc ? 'Bí quyết nấu món ăn thơm ngon' : 'Công thức làm món ăn chuẩn vị';

    const excerpts = isMockAmthuc
      ? [
          'Đập 3 quả trứng gà vào tô, nêm 1 thìa canh nước mắm và hành lá băm nhỏ.',
          'Bắc chảo lên bếp, cho 10ml dầu ăn đun nóng rồi đổ trứng vào chiên vàng 2 mặt.',
          'Món trứng chiên vàng xốp, thơm mùi hành hoa, ăn cùng cơm nóng rất ngon.',
        ]
      : [
          'Nguyên liệu gồm: 2 quả trứng gà tươi, 5g hành lá, 1 thìa cà phê nước mắm.',
          'Đánh đều trứng rồi chiên trên chảo chống dính trong 5 phút ở lửa vừa.',
          'Thành phẩm trứng chiên vàng đều, mềm mịn, chín kỹ an toàn.',
        ];

    return {
      url,
      finalUrl: url,
      statusCode: 200,
      contentType: 'text/html; charset=utf-8',
      title,
      textContent: excerpts.join(' '),
      excerpts,
      fetchedAt: '2026-09-27T00:00:00Z',
      truncated: false,
    };
  }
}

export class MockStructuredAiProvider implements StructuredAiProvider {
  readonly name = 'mock-ai';

  async generateJson<T>(input: { task: string; schemaName: string; payload: unknown }): Promise<T> {
    if (input.task === 'ping') return { ok: true } as T;
    return {} as T;
  }
}
