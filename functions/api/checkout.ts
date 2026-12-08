import { handleCheckout } from "../_lib/handlers";
import type { Env } from "../_lib/types";

export const onRequestPost = (context: { request: Request; env: Env }) => handleCheckout(context.request, context.env);
