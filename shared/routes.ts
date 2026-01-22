import { z } from "zod";
import { insertUserSchema, insertProjectSchema, insertPurchaseSchema, projects, users } from "./schema";

export const errorSchemas = {
  notFound: z.object({ message: z.string() }),
  badRequest: z.object({ message: z.string() }),
};

export const api = {
  stats: {
    get: {
      method: "GET" as const,
      path: "/api/stats",
      responses: {
        200: z.object({
          projects: z.number(),
          tools: z.number(),
          purchases: z.number(),
        }),
      },
    },
  },
  projects: {
    list: {
      method: "GET" as const,
      path: "/api/projects",
      input: z.object({
        search: z.string().optional(),
      }).optional(),
      responses: {
        200: z.array(z.custom<typeof projects.$inferSelect>()),
      },
    },
    get: {
      method: "GET" as const,
      path: "/api/projects/:id",
      responses: {
        200: z.custom<typeof projects.$inferSelect>(),
        404: errorSchemas.notFound,
      },
    },
    create: { // For admin/seeding
      method: "POST" as const,
      path: "/api/projects",
      input: insertProjectSchema,
      responses: {
        201: z.custom<typeof projects.$inferSelect>(),
      },
    },
  },
  users: {
    get: {
      method: "GET" as const,
      path: "/api/users/:discordId",
      responses: {
        200: z.custom<typeof users.$inferSelect>(),
        404: errorSchemas.notFound,
      },
    },
  },
  purchases: {
    create: {
      method: "POST" as const,
      path: "/api/purchases",
      input: insertPurchaseSchema,
      responses: {
        201: z.object({ success: z.boolean(), newBalance: z.number() }),
        400: errorSchemas.badRequest,
        404: errorSchemas.notFound,
      },
    },
  },
};

export function buildUrl(path: string, params?: Record<string, string | number>): string {
  let url = path;
  if (params) {
    Object.entries(params).forEach(([key, value]) => {
      url = url.replace(`:${key}`, String(value));
    });
  }
  return url;
}
