import type { FastifyRequest } from "fastify";
import type { z } from "zod";

export function parseParams<TSchema extends z.ZodTypeAny>(
  request: FastifyRequest,
  schema: TSchema
): z.infer<TSchema> {
  return schema.parse(request.params);
}

export function parseQuery<TSchema extends z.ZodTypeAny>(
  request: FastifyRequest,
  schema: TSchema
): z.infer<TSchema> {
  return schema.parse(request.query);
}

export function parseBody<TSchema extends z.ZodTypeAny>(
  request: FastifyRequest,
  schema: TSchema
): z.infer<TSchema> {
  return schema.parse(request.body);
}
