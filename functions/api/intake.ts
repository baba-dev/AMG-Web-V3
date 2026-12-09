import { handleIntakeGet, handleIntakePost } from "../_lib/intake";
import type { Env } from "../_lib/types";

export const onRequestGet = (context: { request: Request; env: Env }) => handleIntakeGet(context.request, context.env);
export const onRequestPost = (context: { request: Request; env: Env }) => handleIntakePost(context.request, context.env);
