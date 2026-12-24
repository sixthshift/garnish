import { sql } from "drizzle-orm";
import { check, integer, sqliteTable, text } from "drizzle-orm/sqlite-core";
import { nowUtc } from "../columns";

/** A model chosen in Settings for a use (033_ai_setting.sql, widened to every use by 034_ai_setting_uses.sql). */
export const aiSetting = sqliteTable(
  "ai_setting",
  {
    use: text("use", { enum: ["import", "restyle", "cook"] }).primaryKey(),
    model: text("model").notNull(),
    updatedAt: text("updated_at").notNull().default(nowUtc),
  },
  (t) => [check("ai_setting_use", sql`${t.use} IN ('import', 'restyle', 'cook')`)]
);

/** Where a model is reached and with what key (057_ai_connection.sql): one row, set in Settings › AI model, or none when there is no AI. */
export const aiConnection = sqliteTable(
  "ai_connection",
  {
    id: integer("id").primaryKey(),
    baseUrl: text("base_url").notNull(),
    /** The key itself: it is sent to the provider, so it cannot be a hash. Never returned to a browser. */
    apiKey: text("api_key").notNull(),
    updatedAt: text("updated_at").notNull().default(nowUtc),
  },
  (t) => [check("ai_connection_one", sql`${t.id} = 1`)]
);
