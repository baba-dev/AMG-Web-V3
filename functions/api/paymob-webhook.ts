import { handleWebhook } from "../_lib/handlers";
import type { Env } from "../_lib/types";

export const onRequestPost = (context: { request: Request; env: Env }) => handleWebhook(context.request, context.env);
