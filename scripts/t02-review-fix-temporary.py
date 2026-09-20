"""One-shot, guarded T02 review repair. Deleted by its own successful workflow commit."""
from pathlib import Path
import json


def edit(path: str, edits: list[tuple[str, str]]) -> None:
    target = Path(path)
    content = target.read_text(encoding='utf-8')
    for before, after in edits:
        count = content.count(before)
        if count != 1:
            raise SystemExit(f'{path}: expected exactly one edit anchor; found {count}: {before[:90]!r}')
        content = content.replace(before, after, 1)
    target.write_text(content, encoding='utf-8')


edit('schemas/contract.schema.json', [
    ('"allergenStatus": { "enum": ["known", "unknown"] }, "allergenTags": { "$ref": "#/$defs/Ids" },',
     '"allergenStatus": { "enum": ["known", "unknown"] }, "allergenTags": { "$ref": "#/$defs/Ids" },\n'
     '        "allergenEvidence": { "type": "object", "additionalProperties": false,\n'
     '          "required": ["sourceIds", "reviewedBy", "reviewedAt"], "properties": {\n'
     '            "sourceIds": { "$ref": "#/$defs/Ids" }, "reviewedBy": { "type": "string", "minLength": 1 },\n'
     '            "reviewedAt": { "$ref": "#/$defs/Date" } } },'),
    ('"edibleYield": { "type": "object", "additionalProperties": false, "required": ["value", "verified"],\n'
     '          "properties": { "value": { "type": "number", "exclusiveMinimum": 0, "maximum": 1 }, "verified": { "type": "boolean" } } },',
     '"edibleYield": { "oneOf": [\n'
     '          { "type": "object", "additionalProperties": false, "required": ["kind"],\n'
     '            "properties": { "kind": { "const": "unknown" } } },\n'
     '          { "type": "object", "additionalProperties": false,\n'
     '            "required": ["kind", "value", "verified", "sourceIds"],\n'
     '            "properties": { "kind": { "const": "known" },\n'
     '              "value": { "type": "number", "exclusiveMinimum": 0, "maximum": 1 },\n'
     '              "verified": { "type": "boolean" }, "sourceIds": { "$ref": "#/$defs/Ids" } } }\n'
     '        ] },'),
    ('"id": { "$ref": "#/$defs/Id" }, "titleVi": { "type": "string", "minLength": 1 },\n'
     '        "dependsOn": { "$ref": "#/$defs/Ids" },',
     '"id": { "$ref": "#/$defs/Id" }, "titleVi": { "type": "string", "minLength": 1 },\n'
     '        "instructionVi": { "type": "string", "minLength": 1 },\n'
     '        "dependsOn": { "$ref": "#/$defs/Ids" },'),
])
json.loads(Path('schemas/contract.schema.json').read_text(encoding='utf-8'))

edit('src/domain/types.ts', [
    ('  allergenTags: string[];\n  purchaseGroupId: string;\n  edibleYield: { value: number; verified: boolean };',
     '  allergenTags: string[];\n'
     '  allergenEvidence?: { sourceIds: string[]; reviewedBy: string; reviewedAt: string };\n'
     '  purchaseGroupId: string;\n'
     "  edibleYield: { kind: 'unknown' } | { kind: 'known'; value: number; verified: boolean; sourceIds: string[] };"),
    ('export interface CookingStep {\n  id: string;\n  titleVi: string;\n  dependsOn: string[];',
     'export interface CookingStep {\n  id: string;\n  titleVi: string;\n'
     '  instructionVi?: string; // Required by semantic validator for verified/published recipes.\n  dependsOn: string[];'),
    ('  purchaseQuantity: Quantity | null; // null means cannot safely determine final purchase',
     '  purchaseQuantity: Quantity | null; // v1 exact known shortage; null if stock unknown; package rounding deferred to T08'),
])

edit('src/domain/contract.ts', [
    ('  if (!finite(i.edibleYield.value)) errors.push(`ingredient ${i.id}: non-finite edible yield`);\n'
     '  if (i.edibleYield.verified && i.sourceIds.length === 0)\n'
     '    errors.push(`ingredient ${i.id}: verified yield requires source`);',
     "  if (i.edibleYield.kind === 'known') {\n"
     '    if (!finite(i.edibleYield.value) || i.edibleYield.value <= 0 || i.edibleYield.value > 1)\n'
     '      errors.push(`ingredient ${i.id}: known yield outside (0,1]`);\n'
     '    if (!i.edibleYield.sourceIds.length) errors.push(`ingredient ${i.id}: known yield requires source`);\n'
     '  }\n'
     "  if (i.allergenStatus === 'known') {\n"
     '    const evidence = i.allergenEvidence;\n'
     '    if (!evidence?.sourceIds.length || !evidence.reviewedBy.trim() || !dateValid(evidence.reviewedAt))\n'
     '      errors.push(`ingredient ${i.id}: known allergen status requires reviewed source evidence`);\n'
     '  } else if (i.allergenEvidence !== undefined)\n'
     '    errors.push(`ingredient ${i.id}: unknown allergen status cannot claim reviewed evidence`);'),
    ('    for (const used of step.ingredientsUsed ?? []) {',
     '    if (step.instructionVi !== undefined && !step.instructionVi.trim())\n'
     '      errors.push(`recipe ${r.id}: empty step instruction ${step.id}`);\n'
     '    for (const used of step.ingredientsUsed ?? []) {'),
    ('    if (!r.safetyReview) errors.push(`recipe ${r.id}: verified recipe requires safety review`);',
     '    if (!r.safetyReview) errors.push(`recipe ${r.id}: verified recipe requires safety review`);\n'
     '    for (const step of r.steps) {\n'
     '      const text = step.instructionVi?.trim();\n'
     '      if (!text || text.length < 20 || normalized(text) === normalized(step.titleVi))\n'
     '        errors.push(`recipe ${r.id}: verified step ${step.id} needs substantive instructionVi; editorial review still required`);\n'
     '    }'),
    ('    if (purchase < shortage && !same(purchase, shortage)) errors.push(`${path}: purchaseQuantity below shortage`);',
     '    if (!same(purchase, shortage))\n'
     '      errors.push(`${path}: v1 purchaseQuantity must equal exact shortage; package rounding needs reviewed provenance`);'),
    ('  for (const i of ingredients) for (const id of i.sourceIds)\n'
     '    if (!sourceIds.has(id)) errors.push(`ingredient ${i.id}: unresolved source ${id}`);',
     '  for (const i of ingredients) {\n'
     '    const linkedSources = [...i.sourceIds,\n'
     "      ...(i.edibleYield.kind === 'known' ? i.edibleYield.sourceIds : []),\n"
     '      ...(i.allergenEvidence?.sourceIds ?? [])];\n'
     '    for (const id of linkedSources) if (!sourceIds.has(id))\n'
     '      errors.push(`ingredient ${i.id}: unresolved source ${id}`);\n'
     '  }'),
])

edit('tests/fixtures/contract.ts', [
    ('purchaseGroupId: \'fixture-pork\', edibleYield: { value: 1, verified: false },',
     "purchaseGroupId: 'fixture-pork', edibleYield: { kind: 'unknown' },"),
])

edit('tests/domain/contract.test.ts', [
    ("    expect(validateRecipe({ ...withMetadata, sourceIds: ['fixture-source'] }).ok).toBe(true);",
     "    expect(validateRecipe({ ...withMetadata, sourceIds: ['fixture-source'] }).ok).toBe(false);\n"
     "    expect(validateRecipe({ ...withMetadata, sourceIds: ['fixture-source'], steps: recipe.steps.map(step => ({\n"
     "      ...step, instructionVi: `Bước giả lập ${step.id}: hướng dẫn thao tác chi tiết chỉ phục vụ kiểm thử, không phải món ăn thực.`,\n"
     "    })) }).ok).toBe(true);"),
    ("    expect(strictAllergySafe(recipe, [{ ...ingredient, allergenStatus: 'known', allergenTags: [] }], ['egg'])).toBe(true);",
     "    expect(strictAllergySafe(recipe, [{ ...ingredient, allergenStatus: 'known', allergenTags: [] }], ['egg'])).toBe(false);\n"
     "    expect(strictAllergySafe(recipe, [{ ...ingredient, allergenStatus: 'known', allergenTags: [],\n"
     "      allergenEvidence: { sourceIds: ['fixture-source'], reviewedBy: 'fixture-reviewer', reviewedAt: '2026-09-20' },\n"
     "    }], ['egg'])).toBe(true);"),
])
print('Guarded T02 contract/schema/fixture updates prepared; JSON schema syntax valid.')
