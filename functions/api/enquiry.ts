import { handleEnquiry } from "../_lib/enquiry-mail";
import type { Env } from "../_lib/types";
export const onRequestPost = ({request,env}:{request:Request;env:Env}) => handleEnquiry(request,env);
