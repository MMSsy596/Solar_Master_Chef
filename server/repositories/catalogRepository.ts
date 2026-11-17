import type { DatabaseDriver, SqlStatement } from '../db/driver.ts';
import { CATALOG_SCHEMA_SQL } from '../db/schema.sql.ts';
import type { Ingredient, Recipe, Source } from '../../src/domain/types.ts';
import type { PublicationEntry } from '../../src/research/types.ts';

export type RecordExposure = 'public' | 'candidate';

export interface StoredIngredientRecord {
  id: string;
  exposure: RecordExposure;
  ingredient: Ingredient;
  updatedAt: string;
}

export interface StoredSourceRecord {
  id: string;
  exposure: RecordExposure;
  source: Source;
  updatedAt: string;
}

export interface StoredRecipeRecord {
  id: string;
  status: Recipe['status'];
  exposure: RecordExposure;
  contentDigest: string;
  recipe: Recipe;
  updatedAt: string;
}

export interface StoredPublicationRecord {
  recipeId: string;
  recipeContentDigest: string;
  revoked: boolean;
  publishedAt: string;
  revokedAt: string | null;
  entry: PublicationEntry;
}

export interface EditorialAuditRecord {
  id: number;
  action: 'seed_bootstrap' | 'source_attached' | 'recipe_published' | 'recipe_revoked';
  recipeId: string | null;
  actor: string;
  detail: Record<string, unknown>;
  createdAt: string;
}

export class CatalogRepository {
  private readonly driver: DatabaseDriver;

  constructor(driver: DatabaseDriver) {
    this.driver = driver;
  }

  async bootstrapSchema(): Promise<void> {
    await this.driver.execScript(CATALOG_SCHEMA_SQL);
  }

  async countIngredients(): Promise<number> {
    const row = await this.driver.queryFirst<{ cnt: number }>(
      'SELECT COUNT(*) AS cnt FROM ingredients',
    );
    return Number(row?.cnt ?? 0);
  }

  async seedInitialRecords(input: {
    ingredients: Array<{ exposure: RecordExposure; ingredient: Ingredient }>;
    sources: Array<{ exposure: RecordExposure; source: Source }>;
    recipes: Array<{ exposure: RecordExposure; contentDigest: string; recipe: Recipe }>;
    nowIso: string;
  }): Promise<void> {
    const statements: SqlStatement[] = [];

    for (const item of input.ingredients) {
      statements.push({
        sql: `INSERT OR IGNORE INTO ingredients (id, exposure, data_json, updated_at)
              VALUES (?, ?, ?, ?)`,
        params: [
          item.ingredient.id,
          item.exposure,
          JSON.stringify(item.ingredient),
          input.nowIso,
        ],
      });
    }

    for (const item of input.sources) {
      statements.push({
        sql: `INSERT OR IGNORE INTO sources (id, exposure, data_json, updated_at)
              VALUES (?, ?, ?, ?)`,
        params: [item.source.id, item.exposure, JSON.stringify(item.source), input.nowIso],
      });
    }

    for (const item of input.recipes) {
      statements.push({
        sql: `INSERT OR IGNORE INTO recipes (id, status, exposure, content_digest, data_json, updated_at)
              VALUES (?, ?, ?, ?, ?, ?)`,
        params: [
          item.recipe.id,
          item.recipe.status,
          item.exposure,
          item.contentDigest,
          JSON.stringify(item.recipe),
          input.nowIso,
        ],
      });
    }

    statements.push({
      sql: `INSERT INTO editorial_audit_log (action, recipe_id, actor, detail_json, created_at)
            VALUES ('seed_bootstrap', NULL, 'system-bootstrap', ?, ?)`,
      params: [
        JSON.stringify({
          ingredientCount: input.ingredients.length,
          sourceCount: input.sources.length,
          recipeCount: input.recipes.length,
        }),
        input.nowIso,
      ],
    });

    await this.driver.executeBatch(statements);
  }

  async listIngredients(exposureFilter?: RecordExposure): Promise<StoredIngredientRecord[]> {
    const rows = exposureFilter
      ? await this.driver.queryAll<{
          id: string;
          exposure: RecordExposure;
          data_json: string;
          updated_at: string;
        }>('SELECT id, exposure, data_json, updated_at FROM ingredients WHERE exposure = ? ORDER BY id ASC', [
          exposureFilter,
        ])
      : await this.driver.queryAll<{
          id: string;
          exposure: RecordExposure;
          data_json: string;
          updated_at: string;
        }>('SELECT id, exposure, data_json, updated_at FROM ingredients ORDER BY id ASC');

    return rows.map((row) => ({
      id: row.id,
      exposure: row.exposure,
      ingredient: JSON.parse(row.data_json) as Ingredient,
      updatedAt: row.updated_at,
    }));
  }

  async listSources(exposureFilter?: RecordExposure): Promise<StoredSourceRecord[]> {
    const rows = exposureFilter
      ? await this.driver.queryAll<{
          id: string;
          exposure: RecordExposure;
          data_json: string;
          updated_at: string;
        }>('SELECT id, exposure, data_json, updated_at FROM sources WHERE exposure = ? ORDER BY id ASC', [
          exposureFilter,
        ])
      : await this.driver.queryAll<{
          id: string;
          exposure: RecordExposure;
          data_json: string;
          updated_at: string;
        }>('SELECT id, exposure, data_json, updated_at FROM sources ORDER BY id ASC');

    return rows.map((row) => ({
      id: row.id,
      exposure: row.exposure,
      source: JSON.parse(row.data_json) as Source,
      updatedAt: row.updated_at,
    }));
  }

  async listRecipes(exposureFilter?: RecordExposure): Promise<StoredRecipeRecord[]> {
    const rows = exposureFilter
      ? await this.driver.queryAll<{
          id: string;
          status: Recipe['status'];
          exposure: RecordExposure;
          content_digest: string;
          data_json: string;
          updated_at: string;
        }>(
          'SELECT id, status, exposure, content_digest, data_json, updated_at FROM recipes WHERE exposure = ? ORDER BY id ASC',
          [exposureFilter],
        )
      : await this.driver.queryAll<{
          id: string;
          status: Recipe['status'];
          exposure: RecordExposure;
          content_digest: string;
          data_json: string;
          updated_at: string;
        }>(
          'SELECT id, status, exposure, content_digest, data_json, updated_at FROM recipes ORDER BY id ASC',
        );

    return rows.map((row) => ({
      id: row.id,
      status: row.status,
      exposure: row.exposure,
      contentDigest: row.content_digest,
      recipe: JSON.parse(row.data_json) as Recipe,
      updatedAt: row.updated_at,
    }));
  }

  async getRecipeById(recipeId: string): Promise<StoredRecipeRecord | null> {
    const row = await this.driver.queryFirst<{
      id: string;
      status: Recipe['status'];
      exposure: RecordExposure;
      content_digest: string;
      data_json: string;
      updated_at: string;
    }>(
      'SELECT id, status, exposure, content_digest, data_json, updated_at FROM recipes WHERE id = ?',
      [recipeId],
    );

    if (!row) return null;
    return {
      id: row.id,
      status: row.status,
      exposure: row.exposure,
      contentDigest: row.content_digest,
      recipe: JSON.parse(row.data_json) as Recipe,
      updatedAt: row.updated_at,
    };
  }

  async listPublicationEntries(): Promise<StoredPublicationRecord[]> {
    const rows = await this.driver.queryAll<{
      recipe_id: string;
      recipe_content_digest: string;
      revoked: number;
      published_at: string;
      revoked_at: string | null;
      entry_json: string;
    }>(
      'SELECT recipe_id, recipe_content_digest, revoked, published_at, revoked_at, entry_json FROM publication_entries ORDER BY published_at ASC, recipe_id ASC',
    );

    return rows.map((row) => ({
      recipeId: row.recipe_id,
      recipeContentDigest: row.recipe_content_digest,
      revoked: Boolean(row.revoked),
      publishedAt: row.published_at,
      revokedAt: row.revoked_at,
      entry: JSON.parse(row.entry_json) as PublicationEntry,
    }));
  }

  async listRecentAuditLogs(limit = 30): Promise<EditorialAuditRecord[]> {
    const rows = await this.driver.queryAll<{
      id: number;
      action: EditorialAuditRecord['action'];
      recipe_id: string | null;
      actor: string;
      detail_json: string;
      created_at: string;
    }>(
      'SELECT id, action, recipe_id, actor, detail_json, created_at FROM editorial_audit_log ORDER BY id DESC LIMIT ?',
      [limit],
    );

    return rows.map((row) => ({
      id: Number(row.id),
      action: row.action,
      recipeId: row.recipe_id,
      actor: row.actor,
      detail: JSON.parse(row.detail_json) as Record<string, unknown>,
      createdAt: row.created_at,
    }));
  }

  async attachSourceTransaction(input: {
    source: Source;
    updatedRecipe: Recipe;
    updatedDigest: string;
    actor: string;
    nowIso: string;
  }): Promise<void> {
    await this.driver.executeBatch([
      {
        sql: `INSERT INTO sources (id, exposure, data_json, updated_at)
              VALUES (?, 'candidate', ?, ?)
              ON CONFLICT(id) DO UPDATE SET
                data_json = excluded.data_json,
                updated_at = excluded.updated_at`,
        params: [input.source.id, JSON.stringify(input.source), input.nowIso],
      },
      {
        sql: `UPDATE recipes
              SET data_json = ?, content_digest = ?, updated_at = ?
              WHERE id = ?`,
        params: [
          JSON.stringify(input.updatedRecipe),
          input.updatedDigest,
          input.nowIso,
          input.updatedRecipe.id,
        ],
      },
      {
        sql: `INSERT INTO editorial_audit_log (action, recipe_id, actor, detail_json, created_at)
              VALUES ('source_attached', ?, ?, ?, ?)`,
        params: [
          input.updatedRecipe.id,
          input.actor,
          JSON.stringify({ sourceId: input.source.id, url: input.source.url }),
          input.nowIso,
        ],
      },
    ]);
  }

  async publishRecipeTransaction(input: {
    publishedRecipe: Recipe;
    recipeDigest: string;
    publicationEntry: PublicationEntry;
    promoteIngredientIds: string[];
    promoteSourceIds: string[];
    actor: string;
    nowIso: string;
  }): Promise<void> {
    const statements: SqlStatement[] = [];

    for (const ingId of input.promoteIngredientIds) {
      statements.push({
        sql: `UPDATE ingredients SET exposure = 'public', updated_at = ? WHERE id = ?`,
        params: [input.nowIso, ingId],
      });
    }

    for (const srcId of input.promoteSourceIds) {
      statements.push({
        sql: `UPDATE sources SET exposure = 'public', updated_at = ? WHERE id = ?`,
        params: [input.nowIso, srcId],
      });
    }

    statements.push({
      sql: `UPDATE recipes
            SET status = 'published',
                exposure = 'public',
                content_digest = ?,
                data_json = ?,
                updated_at = ?
            WHERE id = ?`,
      params: [
        input.recipeDigest,
        JSON.stringify(input.publishedRecipe),
        input.nowIso,
        input.publishedRecipe.id,
      ],
    });

    statements.push({
      sql: `INSERT INTO publication_entries (
              recipe_id, recipe_content_digest, revoked, published_at, revoked_at, entry_json
            ) VALUES (?, ?, 0, ?, NULL, ?)
            ON CONFLICT(recipe_id) DO UPDATE SET
              recipe_content_digest = excluded.recipe_content_digest,
              revoked = 0,
              published_at = excluded.published_at,
              revoked_at = NULL,
              entry_json = excluded.entry_json`,
      params: [
        input.publishedRecipe.id,
        input.recipeDigest,
        input.nowIso,
        JSON.stringify(input.publicationEntry),
      ],
    });

    statements.push({
      sql: `INSERT INTO editorial_audit_log (action, recipe_id, actor, detail_json, created_at)
            VALUES ('recipe_published', ?, ?, ?, ?)`,
      params: [
        input.publishedRecipe.id,
        input.actor,
        JSON.stringify({
          digest: input.recipeDigest,
          reviewer: input.publicationEntry.qa.reviewer,
          approvedBy: input.publicationEntry.ownerApproval.approvedBy,
        }),
        input.nowIso,
      ],
    });

    await this.driver.executeBatch(statements);
  }

  async revokeRecipeTransaction(input: {
    revertedRecipe: Recipe;
    revertedDigest: string;
    revokedEntry: PublicationEntry;
    actor: string;
    reason: string;
    nowIso: string;
  }): Promise<void> {
    await this.driver.executeBatch([
      {
        sql: `UPDATE recipes
              SET status = ?,
                  exposure = 'candidate',
                  content_digest = ?,
                  data_json = ?,
                  updated_at = ?
              WHERE id = ?`,
        params: [
          input.revertedRecipe.status,
          input.revertedDigest,
          JSON.stringify(input.revertedRecipe),
          input.nowIso,
          input.revertedRecipe.id,
        ],
      },
      {
        sql: `UPDATE publication_entries
              SET revoked = 1,
                  revoked_at = ?,
                  entry_json = ?
              WHERE recipe_id = ?`,
        params: [input.nowIso, JSON.stringify(input.revokedEntry), input.revertedRecipe.id],
      },
      {
        sql: `INSERT INTO editorial_audit_log (action, recipe_id, actor, detail_json, created_at)
              VALUES ('recipe_revoked', ?, ?, ?, ?)`,
        params: [
          input.revertedRecipe.id,
          input.actor,
          JSON.stringify({ reason: input.reason }),
          input.nowIso,
        ],
      },
    ]);
  }
}
