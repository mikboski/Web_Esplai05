import type { FastifyReply } from "fastify";

export function sendCreated<TPayload>(
  reply: FastifyReply,
  payload: TPayload
): FastifyReply {
  return reply.status(201).send(payload);
}

export function sendNoContent(reply: FastifyReply): FastifyReply {
  return reply.status(204).send();
}
