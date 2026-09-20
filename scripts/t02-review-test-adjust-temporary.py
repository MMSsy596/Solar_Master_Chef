"""One-time adjustment: keep provenance test valid under required step instructions."""
from pathlib import Path
p = Path('tests/domain/contract.test.ts')
s = p.read_text(encoding='utf-8')
old = "    expect(validateBundle({ ...good(), recipes: [withMetadata] }).errors.join(' ')).toMatch(/source/i);"
new = """    const withDetailedSteps = { ...withMetadata, steps: recipe.steps.map(step => ({
      ...step, instructionVi: `Bước giả lập ${step.id}: hướng dẫn thao tác chi tiết chỉ để kiểm thử nguồn tham chiếu.`,
    })) };
    expect(validateBundle({ ...good(), recipes: [withDetailedSteps] }).errors.join(' ')).toMatch(/source/i);"""
if s.count(old) != 1:
    raise SystemExit('Legacy provenance assertion anchor missing or duplicated')
p.write_text(s.replace(old, new), encoding='utf-8')
print('Provenance test now supplies required step instructions.')
