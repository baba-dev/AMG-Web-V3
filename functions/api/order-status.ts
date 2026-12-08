import { handleOrderStatus } from "../_lib/handlers";
import type { Env } from "../_lib/types";

export const onRequestGet = (context: { request: Request; env: Env }) => handleOrderStatus(context.request, context.env);
