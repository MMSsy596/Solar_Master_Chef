"""One-shot, exact-match T02 review repair. Never retained in the final branch."""
from pathlib import Path
import json


def replace_once(path: str, old: str, new: str) -> None:
    file = Path(path)
    text = file.read_text(encoding='utf-8')
    count = text.count(old)
    if count != 1:
        raise RuntimeError(f'{path}: expected one guarded anchor, found {count}: {old[:80]!r}')
    file.write_text(text.replace(old, new, 1), encoding='utf-8')


# JSON Schema: ingredient identity/form, optional exact SKU, distinct scoped clearance.
path = 'schemas/contract.schema.json'
replace_once(path, '"allowedUnits", "allergenStatus", "allergenTags"',
             '"allowedUnits", "form", "allergenStatus", "allergenTags"')
replace_once(path, '        "allergenStatus": { "enum": ["known", "unknown"] },',
             '        "form": { "type": "string", "minLength": 1 },\n'
             '        "skuId": { "type": "string", "minLength": 1, "maxLength": 128 },\n'
             '        "allergenStatus": { "enum": ["known", "unknown"] },')
replace_once(path, '        "purchaseGroupId": { "$ref": "#/$defs/Id" },',
             '        "allergenClearance": { "type": "object", "additionalProperties": false,\n'
             '          "required": ["assessedAllergenTags", "sourceIds", "reviewedBy", "reviewedAt", "scope"],\n'
             '          "properties": {\n'
             '            "assessedAllergenTags": { "type": "array", "minItems": 1, "uniqueItems": true,\n'
             '              "items": { "$ref": "#/$defs/Id" } },\n'
             '            "sourceIds": { "$ref": "#/$defs/Ids" },\n'
             '            "reviewedBy": { "type": "string", "minLength": 1 },\n'
             '            "reviewedAt": { "$ref": "#/$defs/Date" },\n'
             '            "scope": { "type": "object", "additionalProperties": false,\n'
             '              "required": ["ingredientId", "form", "skuId"],\n'
             '              "properties": {\n'
             '                "ingredientId": { "$ref": "#/$defs/Id" },\n'
             '                "form": { "type": "string", "minLength": 1 },\n'
             '                "skuId": { "type": "string", "minLength": 1, "maxLength": 128 }\n'
             '              } }\n'
             '          } },\n'
             '        "purchaseGroupId": { "$ref": "#/$defs/Id" },')
replace_once(path, '"required": ["kind", "value", "verified", "sourceIds"],',
             '"required": ["kind", "value", "verified", "sourceIds", "basis"],')
replace_once(path, '              "verified": { "type": "boolean" }, "sourceIds": { "$ref": "#/$defs/Ids" } } }',
             '              "verified": { "type": "boolean" }, "sourceIds": { "$ref": "#/$defs/Ids" },\n'
             '              "basis": { "type": "object", "additionalProperties": false,\n'
             '                "required": ["fromForm", "toForm", "fromWeightStage", "toWeightStage", "method"],\n'
             '                "properties": {\n'
             '                  "fromForm": { "type": "string", "minLength": 1 },\n'
             '                  "toForm": { "type": "string", "minLength": 1 },\n'
             '                  "fromWeightStage": { "const": "as-purchased" },\n'
             '                  "toWeightStage": { "const": "edible" },\n'
             '                  "method": { "type": "string", "minLength": 1 }\n'
             '                } } } }')
json.loads(Path(path).read_text(encoding='utf-8'))

# TypeScript mirrors the schema. Positive hazards and per-exclusion clearance remain separate.
path = 'src/domain/types.ts'
replace_once(path, '  allowedUnits: Unit[];\n  allergenStatus:',
             '  allowedUnits: Unit[];\n  form: string; // exact canonical purchased form; not an alias/conversion\n'
             '  skuId?: string; // exact SKU only if product identity is confirmed\n  allergenStatus:')
replace_once(path, '  allergenEvidence?: { sourceIds: string[]; reviewedBy: string; reviewedAt: string };\n  purchaseGroupId:',
             '  allergenEvidence?: { sourceIds: string[]; reviewedBy: string; reviewedAt: string };\n'
             '  allergenClearance?: {\n'
             '    assessedAllergenTags: string[]; // separately reviewed coverage per excluded allergen\n'
             '    sourceIds: string[]; reviewedBy: string; reviewedAt: string;\n'
             '    scope: { ingredientId: string; form: string; skuId: string };\n'
             '  };\n  purchaseGroupId:')
replace_once(path,
             "  edibleYield: { kind: 'unknown' } | { kind: 'known'; value: number; verified: boolean; sourceIds: string[] };",
             "  edibleYield: { kind: 'unknown' } | { kind: 'known'; value: number; verified: boolean; sourceIds: string[];\n"
             "    basis: { fromForm: string; toForm: string; fromWeightStage: 'as-purchased';\n"
             "      toWeightStage: 'edible'; method: string };\n  };")

# One synthetic fixture; no real food or made-up yield converted to verified status.
replace_once('tests/fixtures/contract.ts',
             "  allowedUnits: ['g', 'kg'], allergenStatus: 'unknown', allergenTags: [],",
             "  allowedUnits: ['g', 'kg'], form: 'synthetic', allergenStatus: 'unknown', allergenTags: [],")

# Semantics: known yields must identify their exact purchased form and weight stage.
path = 'src/domain/contract.ts'
replace_once(path,
             '  if (i.allowedUnits.some(u => !unitsCompatible(u, i.defaultUnit)))\n'
             '    errors.push(`ingredient ${i.id}: allowedUnits span incompatible dimensions`);',
             '  if (i.allowedUnits.some(u => !unitsCompatible(u, i.defaultUnit)))\n'
             '    errors.push(`ingredient ${i.id}: allowedUnits span incompatible dimensions`);\n'
             '  if (!i.form.trim() || (i.skuId !== undefined && !i.skuId.trim()))\n'
             '    errors.push(`ingredient ${i.id}: form and declared SKU must be nonblank`);')
replace_once(path,
             '    if (!i.edibleYield.sourceIds.length) errors.push(`ingredient ${i.id}: known yield requires source`);\n'
             '  }\n  if (i.allergenStatus',
             '    if (!i.edibleYield.sourceIds.length) errors.push(`ingredient ${i.id}: known yield requires source`);\n'
             '    const basis = i.edibleYield.basis;\n'
             '    if (basis.fromForm !== i.form || !basis.fromForm.trim() || !basis.toForm.trim() ||\n'
             '        !basis.method.trim())\n'
             '      errors.push(`ingredient ${i.id}: yield basis must match purchased form and specify destination/method`);\n'
             '  }\n  if (i.allergenStatus')
replace_once(path,
             '  } else if (i.allergenEvidence !== undefined)\n'
             '    errors.push(`ingredient ${i.id}: unknown allergen status cannot claim reviewed evidence`);\n'
             '  return finished(i, errors);',
             '  } else if (i.allergenEvidence !== undefined)\n'
             '    errors.push(`ingredient ${i.id}: unknown allergen status cannot claim reviewed evidence`);\n'
             '  if (i.allergenClearance) {\n'
             '    const clearance = i.allergenClearance;\n'
             '    if (i.allergenStatus !== \'known\' || !i.skuId?.trim() ||\n'
             '        !clearance.assessedAllergenTags.length || !clearance.sourceIds.length ||\n'
             '        !clearance.reviewedBy.trim() || !dateValid(clearance.reviewedAt) ||\n'
             '        clearance.scope.ingredientId !== i.id || clearance.scope.form !== i.form ||\n'
             '        clearance.scope.skuId !== i.skuId)\n'
             '      errors.push(`ingredient ${i.id}: allergen clearance requires reviewed per-tag evidence and exact ingredient/form/SKU scope`);\n'
             '  }\n'
             '  return finished(i, errors);')
replace_once(path,
             '      ...(i.allergenEvidence?.sourceIds ?? [])];',
             '      ...(i.allergenEvidence?.sourceIds ?? []),\n'
             '      ...(i.allergenClearance?.sourceIds ?? [])];')
replace_once(path,
             '    if (!i) errors.push(`lot ${l.id}: unresolved ingredient ${l.ingredientId}`);\n'
             "    else if (l.stock.kind === 'known') {",
             '    if (!i) errors.push(`lot ${l.id}: unresolved ingredient ${l.ingredientId}`);\n'
             '    else if (l.form !== i.form) errors.push(`lot ${l.id}: form does not match canonical ingredient ${i.id}; conversion is not supported in v1`);\n'
             "    else if (l.stock.kind === 'known') {")
start = 'export function strictAllergySafe(recipeInput: unknown, ingredientInputs: unknown[], excludedTags: string[]): boolean {'
file = Path(path)
code = file.read_text(encoding='utf-8')
if code.count(start) != 1 or not code.endswith('  });\n}\n'):
    raise RuntimeError('strictAllergySafe tail guard failed')
prefix, _ = code.split(start, 1)
file.write_text(prefix + '''// A metadata-only exclusion gate, NOT a real-world cross-contact or label guarantee.
// Actual selected SKU must be supplied independently; missing identity always fails closed.
export function strictAllergySafe(
  recipeInput: unknown, ingredientInputs: unknown[], excludedTags: string[],
  selectedSkuByIngredient: Readonly<Record<string, string>> = {},
): boolean {
  if (!excludedTags.length) return true;
  const r = validateRecipe(recipeInput);
  if (!r.ok) return false;
  const ingredients = new Map<string, Ingredient>();
  for (const input of ingredientInputs) {
    const checked = validateIngredient(input);
    if (!checked.ok || ingredients.has(checked.value.id)) return false;
    ingredients.set(checked.value.id, checked.value);
  }
  const blocked = new Set(excludedTags.map(normalized));
  return r.value.ingredients.every(line => {
    const i = ingredients.get(line.ingredientId);
    if (!i || i.allergenStatus !== 'known' ||
        i.allergenTags.some(tag => blocked.has(normalized(tag)))) return false;
    const clearance = i.allergenClearance;
    if (!clearance || !i.skuId || selectedSkuByIngredient[i.id] !== i.skuId ||
        clearance.scope.ingredientId !== i.id || clearance.scope.form !== i.form ||
        clearance.scope.skuId !== i.skuId) return false;
    const covered = new Set(clearance.assessedAllergenTags.map(normalized));
    return [...blocked].every(tag => covered.has(tag));
  });
}
''', encoding='utf-8')

# Previous positive tests conflated a source citation with scoped allergen clearance.
replace_once('tests/domain/contract-review.test.ts',
             "    expect(strictAllergySafe(recipe, [reviewed], ['egg'])).toBe(true);",
             "    expect(strictAllergySafe(recipe, [reviewed], ['egg'])).toBe(false); // provenance alone is not per-allergen SKU clearance")
replace_once('tests/domain/contract.test.ts',
             "    }], ['egg'])).toBe(true);",
             "    }], ['egg'])).toBe(false); // must also confirm assessed tag, form and selected SKU")

print('T02 guarded repair prepared: scoped allergy exclusions, explicit sourced yield basis, form identity; schema JSON parsed.')
