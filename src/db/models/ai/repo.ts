import type { Database } from "bun:sqlite";
import { eq } from "drizzle-orm";
import { lazy } from "../../../lib/lazy";
import { getDb } from "../../../server/core/db";
import { orm } from "../../connection/client";
import { aiConnection, aiSetting } from "./schema";

/** A use whose model can be chosen in Settings: every one. */
export type ChosenUse = (typeof aiSetting.$inferSelect)["use"];

/** Where a model is reached, and the key it is reached with. */
export type AiConnection = { baseUrl: string; apiKey: string };

/**
 * What Settings › AI model holds: the connection to a model provider
 * (057_ai_connection.sql), one row or none, and the model chosen for each use
 * (033_ai_setting.sql, 034_ai_setting_uses.sql).
 */
export function aiSettingRepository(db: Database) {
  const dz = orm(db);
  return {
    /** The model chosen for `use`, or null when none is. */
    model(use: ChosenUse): string | null {
      return dz.select({ model: aiSetting.model }).from(aiSetting).where(eq(aiSetting.use, use)).get()?.model ?? null;
    },

    /** Select a model for `use`; null clears it, leaving the use with none. */
    choose(use: ChosenUse, model: string | null): void {
      const name = model?.trim() ?? "";
      if (name === "") {
        dz.delete(aiSetting).where(eq(aiSetting.use, use)).run();
        return;
      }
      const updatedAt = new Date().toISOString();
      dz.insert(aiSetting)
        .values({ use, model: name, updatedAt })
        .onConflictDoUpdate({ target: aiSetting.use, set: { model: name, updatedAt } })
        .run();
    },

    /** The saved connection, or null when there is none and so no AI. */
    connection(): AiConnection | null {
      return dz.select({ baseUrl: aiConnection.baseUrl, apiKey: aiConnection.apiKey }).from(aiConnection).get() ?? null;
    },

    /** Save the connection, replacing the one there was. */
    connect({ baseUrl, apiKey }: AiConnection): void {
      const updatedAt = new Date().toISOString();
      dz.insert(aiConnection)
        .values({ id: 1, baseUrl, apiKey, updatedAt })
        .onConflictDoUpdate({ target: aiConnection.id, set: { baseUrl, apiKey, updatedAt } })
        .run();
    },

    /** Forget the connection: the AI is off until another is saved. The chosen models stay. */
    disconnect(): void {
      dz.delete(aiConnection).run();
    },
  };
}

export type AiSettingRepository = ReturnType<typeof aiSettingRepository>;

/** The repository over the application database. Tests build their own with `aiSettingRepository(db)`. */
export default lazy(getDb, aiSettingRepository);
