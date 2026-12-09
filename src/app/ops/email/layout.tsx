import type {Metadata} from "next";
import type {ReactNode} from "react";
import {pageMetadata} from "@/lib/seo";
import {SearchJsonLd} from "@/components/search-jsonld";
import {breadcrumbSchema} from "@/lib/organization-schema";
export const metadata:Metadata=pageMetadata("/ops/email",{
 title:"Email Operations | Aiwa Media Group",
 description:"Restricted email operations console for authorized Aiwa Media Group administrators.",
 robots:{index:false,follow:false,noarchive:true,nosnippet:true},
});
export default function Layout({children}:{children:ReactNode}){
 return <><SearchJsonLd data={breadcrumbSchema([["Home","/"],["Email Operations","/ops/email"]])}/>{children}</>;
}
