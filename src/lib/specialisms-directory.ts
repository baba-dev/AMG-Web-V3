import { servicePath } from "./routes";
/** Public directory: approved Aiwa disciplines. Unfinished pages remain placeholders. */
export const directorySpecialisms = [
 {slug:"creatives",name:"Creatives",href:servicePath("creative-production"),art:"/media/specialisms/creatives.svg",accent:"#ef6559",position:"THINK. MAKE. MOVE.",title:"Design, photography, film and motion — ideas made visible."},
 {slug:"marketing",name:"Marketing",href:servicePath("marketing"),art:"/media/specialisms/social.svg",accent:"#f59abb",position:"STRATEGY. CONTENT. CONNECTION.",title:"Digital campaigns, social media and content that connect brands with audiences."},
 {slug:"development",name:"Development",href:servicePath("development"),art:"/media/specialisms/tech.svg",accent:"#8ea5ff",position:"DESIGN. BUILD. CONNECT.",title:"Websites, software, cloud and connected hardware built around business needs."},
 {slug:"web-development",name:"Web Development",href:servicePath("web-development"),art:"/media/specialisms/web-development.svg",accent:"#8ea5ff",position:"BUILT FOR THE BROWSER.",title:"Websites, online stores and web platforms that load fast and read clearly."},
 {slug:"app-development",name:"App Development",href:servicePath("app-development"),art:"/media/specialisms/app-development.svg",accent:"#a68bff",position:"IN EVERY POCKET.",title:"Mobile, web and cross-platform apps shaped around how your people work."},
 {slug:"management-systems",name:"Management Systems",href:servicePath("management-systems"),art:"/media/specialisms/management-systems.svg",accent:"#6fd0b3",position:"RUN THE WHOLE BUSINESS.",title:"ERP, CRM, point-of-sale and inventory systems connected into one flow."},
 {slug:"it-support",name:"IT Support & Cloud Operations",href:servicePath("it-support"),art:"/media/specialisms/global.svg",accent:"#71b9d3",position:"KEEP BUSINESS MOVING.",title:"Cloud operations, hosting, email and technical support for connected business."},
 {slug:"branding",name:"Branding",href:servicePath("branding"),art:"/media/specialisms/consumer.svg",accent:"#cb9e6c",position:"IDENTITY WITH INTENT.",title:"Distinctive visual identities and consistent brand expression."},
 {slug:"events",name:"Events",href:servicePath("events"),art:"/media/specialisms/sports.svg",accent:"#c3eb6a",position:"BRING PEOPLE TOGETHER.",title:"Event planning, creative production and orchestration."},
 {slug:"digital-advertising",name:"Digital Advertising",href:servicePath("digital-advertising"),art:"/media/specialisms/digital-advertising.svg",accent:"#8fd3ff",position:"REACH, AIMED.",title:"Paid and organic advertising, aimed at the people who matter."},
 {slug:"audio",name:"Audio",href:servicePath("audio"),art:"/media/specialisms/audio.svg",accent:"#f2ad67",position:"HEAR IT. FEEL IT.",title:"Voiceover, podcasts, sound design and sonic identity."},
 {slug:"film-motion",name:"Film & Motion",href:servicePath("film-motion"),art:"/media/specialisms/film-motion.svg",accent:"#f2ad67",position:"FROM SCRIPT TO SCREEN.",title:"Brand films, motion graphics and short edits for social channels."},
] as const;

/** The three divisions the directory is organised by (the same grouping as the site menu). Order here is the page order. */
export const directoryGroups = [
 {id:"creatives",index:"01",label:"CREATIVES",title:["MAKE IT","WORTH WATCHING."],intro:"Original production for every place a brand needs to be felt.",slugs:["creatives","film-motion","audio"]},
 {id:"campaigns",index:"02",label:"CAMPAIGNS",title:["PUT IT IN FRONT","OF PEOPLE."],intro:"Strategy, advertising, identity and live experiences that work as one conversation.",slugs:["marketing","digital-advertising","branding","events"]},
 {id:"development",index:"03",label:"DEVELOPMENT",title:["BUILD WHAT","IT RUNS ON."],intro:"Software, cloud and support for connected business operations.",slugs:["development","web-development","app-development","management-systems","it-support"]},
] as const;
