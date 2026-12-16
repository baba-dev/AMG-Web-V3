import { serviceSlugs, serviceContentSlugs, type ServiceSlug } from "@/lib/routes";
/**
 * Service descriptions are Aiwa V3 editorial presentation of publicly described
 * capabilities. They are not invented performance claims, project results,
 * offices or quotes. Client work associations are conservative and separately
 * documented at src/lib/work/case-studies.ts.
 *
 * Aiwa sources:
 * /about-us/, /branding/, /video-production/, /event-planning/,
 * /case-study/, /contact-us/ on https://aiwamediagroup.com
 */
import { workProjects, type FeaturedWorkProject } from "@/lib/work/projects";

export type SpecialismSlug =
  "global" | "creatives" | "corporate" | "sports" | "social" | "studio" | "tech" | "web-development" | "app-development" | "management-systems" | "marketing" | "it-support" | "events" | "branding" | "digital-advertising" | "audio" | "film-motion";

export type Specialism = Readonly<{
  slug:SpecialismSlug;
  name:string;
  index:number;
  kicker:string;
  headline:[string,string];
  title:string;
  lead:string;
  position:string;
  question:string;
  answer:string;
  art:`/media/specialisms/${string}.svg`;
  alt:string;
  accent:string;
  ink:string;
  approach:readonly [
    Readonly<{name:string;copy:string}>,
    Readonly<{name:string;copy:string}>,
    Readonly<{name:string;copy:string}>
  ];
  capabilities:ReadonlyArray<Readonly<{name:string;copy:string}>>;
  workSlugs:readonly FeaturedWorkProject["slug"][];
  evidenceNote:string;
  sources:ReadonlyArray<Readonly<{label:string;href:`https://${string}`;}>>;
}>;

const serviceRecords = [
  {
    slug:"global",name:"Global",index:1,kicker:"01 / THINK BEYOND THE MAP",
    headline:["ROOTED HERE.","THINKING BEYOND."],
    title:"Creative thinking that travels.",
    lead:"From Muscat, ideas can speak to more than one market. We bring strategy, identity and communication into focus before the work moves across channels and borders.",
    position:"LOCAL UNDERSTANDING. WIDER PERSPECTIVE.",
    question:"What moves with a brand when the audience changes?",
    answer:"A consistent identity and a clear story. Our published work includes internationally connected Omani businesses; this page describes a way of thinking, not a claim of offices or completed campaigns in multiple countries.",
    art:"/media/specialisms/global.svg",
    alt:"Original conceptual editorial map: blue arcs and lines converge toward a copper compass point",
    accent:"#71b9d3",ink:"#10242d",
    approach:[
      {name:"UNDERSTAND THE CONTEXT",copy:"Learn the audience, the market and the meaning behind the message before creative execution."},
      {name:"FIND THE COMMON THREAD",copy:"Develop a recognizable voice and visual language with room for different channels."},
      {name:"ADAPT THE EXPRESSION",copy:"Shape the format for the places a brand actually needs to be seen."},
    ],
    capabilities:[
      {name:"Brand consistency",copy:"Keep identities and creative systems coherent across formats."},
      {name:"Multichannel content",copy:"Plan adaptable visual and written material for relevant channels."},
      {name:"Regional perspective",copy:"Create from Aiwa's Muscat base with an eye on wider audiences."},
    ],
    workSlugs:["casabella-oman","mymo-express"],
    evidenceNote:"Related identity work for businesses with broad audience ambitions. These case studies do not establish that Aiwa executed an international campaign.",
    sources:[{label:"Agency scope",href:"https://aiwamediagroup.com/about-us/"},{label:"Client and branding records",href:"https://aiwamediagroup.com/branding/"}],
  },
  {
    slug:"creatives",name:"Creatives",index:2,kicker:"CREATIVE PRODUCTION / MUSCAT",
    headline:["MAKE IT.","UNMISSABLE."],
    title:"Ideas made impossible to ignore.",
    lead:"From the first sketch to the final frame, we bring ideas to life through design, photography, film and motion.",
    position:"THINK. MAKE. MOVE.",
    question:"What makes an idea impossible to ignore?",
    answer:"A clear point of view, crafted visuals and a story worth experiencing. We build creative around the audience, the message and the medium — from a single product image to a moving campaign.",
    art:"/media/specialisms/creatives.svg",
    alt:"Conceptual creative production artwork with a camera aperture, layered frames and expressive typography",
    accent:"#ef6559",ink:"#201717",
    approach:[
      {name:"FIND THE IDEA",copy:"Define the audience, creative direction and story before production begins."},
      {name:"MAKE IT REAL",copy:"Design, shoot or animate the assets around the approved creative direction."},
      {name:"FINISH WITH INTENT",copy:"Edit, retouch and prepare the work for the channels and formats it needs."},
    ],
    capabilities:[
      {name:"Graphic design",copy:"Campaign artwork, social media graphics and visual storytelling."},
      {name:"Film & video production",copy:"High-resolution shooting, editing and content for web and large displays."},
      {name:"Photography",copy:"Product, backdrop, commercial and workplace photography."},
      {name:"Motion & animation",copy:"Animated graphics and moving visual narratives."},
      {name:"Short-form content",copy:"Vertical videos and social-first creative for short-form channels."},
      {name:"Event & aerial production",copy:"Event documentation and drone videography, subject to project requirements and permissions."},
    ],
    workSlugs:["aqua-petro"],
    evidenceNote:"AquaPetro is documented in Aiwa's portfolio for photography, video and event coverage.",
    sources:[{label:"Video production services",href:"https://aiwamediagroup.com/video-production/"},{label:"Creative production capabilities",href:"https://aiwamediagroup.com/about-us/"},{label:"Photography services",href:"https://aiwamediagroup.com/product/photography-services/"}],
  },
  {
    slug:"corporate",name:"Corporate",index:3,kicker:"03 / BUSINESS HAS A HUMAN SIDE",
    headline:["MAKE COMPLEX.","CLEAR."],
    title:"Serious work. Clearer stories.",
    lead:"Expertise matters most when people can understand it. We help technical and professional organizations communicate through content, websites and business experiences.",
    position:"SUBSTANCE, WITHOUT THE STATIC.",
    question:"How do you make technical expertise accessible?",
    answer:"Start with an accurate brief. Then use sharp writing, purposeful design and the right media to make intricate work easier to understand. Aiwa's AquaPetro record includes a website, technical content and visual documentation.",
    art:"/media/specialisms/corporate.svg",
    alt:"Original copper and charcoal editorial architectural illustration of industrial glass and precise data lines",
    accent:"#cb9e6c",ink:"#281e1b",
    approach:[
      {name:"GET TO THE POINT",copy:"Understand the service, the customer and the details that cannot be distorted."},
      {name:"BUILD THE EXPLANATION",copy:"Structure websites, copy and visuals around the questions audiences bring."},
      {name:"PRESENT WITH CONFIDENCE",copy:"Make complex work approachable across digital and real-world settings."},
    ],
    capabilities:[
      {name:"Corporate websites",copy:"Business-focused websites that explain services clearly."},
      {name:"Technical content",copy:"Organized, search-aware subject-matter writing."},
      {name:"Event communications",copy:"Photo, video and event coverage when relevant."},
      {name:"Identity systems",copy:"Consistent expression for professional organizations."},
    ],
    workSlugs:["aqua-petro"],
    evidenceNote:"AquaPetro demonstrates documented industrial website, content and visual production services.",
    sources:[{label:"Aiwa's published client work",href:"https://aiwamediagroup.com/case-study/"},{label:"Company services",href:"https://aiwamediagroup.com/about-us/"}],
  },
  {
    slug:"sports",name:"Sports",index:4,kicker:"04 / THE ENERGY OF LIVE CULTURE",
    headline:["FEEL THE.","MOMENT."],
    title:"Moments built for the crowd.",
    lead:"Sport, esports and live experiences demand energy and coordination. Our event-creative offering explores how identity, content and orchestration can bring people together.",
    position:"CULTURE. COMMUNITY. LIVE ENERGY.",
    question:"What turns an event into an experience?",
    answer:"An idea people care about, the right environment and thoughtful production. Aiwa publicly offers event planning, branded experiences and esports event orchestration. We do not yet have a verified sports-specific client case study on V3.",
    art:"/media/specialisms/sports.svg",
    alt:"Original lime and forest-green editorial study of stadium arcs, motion trails and an abstract arena",
    accent:"#c3eb6a",ink:"#1c321e",
    approach:[
      {name:"START WITH THE COMMUNITY",copy:"Understand the audience and the kind of experience they will value."},
      {name:"SHAPE THE EVENT",copy:"Plan a creative idea, visual system and format appropriate to the occasion."},
      {name:"MAKE IT HAPPEN",copy:"Coordinate the event, production and communication requirements."},
    ],
    capabilities:[
      {name:"Esports events",copy:"Aiwa lists esports-event orchestration in its public events offering."},
      {name:"Experiential planning",copy:"Creative formats for live brand and audience engagement."},
      {name:"Event production",copy:"Planning, coordination and event-day support."},
      {name:"Content design",copy:"Creative assets and communication formats surrounding events."},
    ],
    workSlugs:[],
    evidenceNote:"No published, independently verified sports-specific Aiwa client case study is available here yet. Browse other disciplines for demonstrated creative and technical work.",
    sources:[{label:"Aiwa event and esports offering",href:"https://aiwamediagroup.com/event-planning/"}],
  },
  {
    slug:"social",name:"Social",index:5,kicker:"05 / MADE FOR THE FEED",
    headline:["DON'T JUST.","POST."],
    title:"Stories designed to travel.",
    lead:"Social isn't a crop size. It's the conversation a brand chooses to join.",
    position:"SOCIAL FIRST. HUMAN ALWAYS.",
    question:"What does a brand add to the conversation?",
    answer:"Useful stories, distinctive visuals and a consistent rhythm. Aiwa describes digital marketing, social media management, advertising and content planning among its services.",
    art:"/media/specialisms/social.svg",
    alt:"Original pink-magenta editorial composition showing stacked social-story frames and expressive circular graphics",
    accent:"#f59abb",ink:"#421b37",
    approach:[
      {name:"LISTEN FIRST",copy:"Understand the audience, the brand voice and where relevant conversations happen."},
      {name:"MAKE CONTENT MATTER",copy:"Design content around the message rather than the platform template."},
      {name:"KEEP LEARNING",copy:"Use response, context and evolving channels to inform creative direction."},
    ],
    capabilities:[
      {name:"Social media planning",copy:"Channel, format and content planning for brand communication."},
      {name:"Digital campaigns",copy:"Paid and organic advertising creative and management."},
      {name:"Influencer collaborations",copy:"Aiwa describes influencer marketing among its broader offerings."},
      {name:"Campaign content",copy:"Social graphics, writing, photography and video coordination."},
    ],
    workSlugs:["mymo-express","casabella-oman"],
    evidenceNote:"MYMO and Casabella are documented Aiwa client relationships with marketing or identity work; case pages clarify the specific verified scope.",
    sources:[{label:"Digital marketing and client scope",href:"https://aiwamediagroup.com/case-study/"},{label:"Agency social and marketing services",href:"https://aiwamediagroup.com/about-us/"}],
  },
  {
    slug:"studio",name:"Studio",index:6,kicker:"06 / WHERE STORIES TAKE SHAPE",
    headline:["MAKE IT.","UNMISSABLE."],
    title:"Concept to camera to culture.",
    lead:"Moving image, photography and designed content bring ideas to life. We approach each medium as part of a bigger story, not a decorative afterthought.",
    position:"THE IDEA LOOKS BETTER IN MOTION.",
    question:"How should a story be experienced?",
    answer:"Sometimes as a film. Sometimes in a photograph, motion graphic or event recap. Aiwa's public portfolio documents photography and video for AquaPetro, alongside broader production services.",
    art:"/media/specialisms/studio.svg",
    alt:"Original golden-amber editorial illustration featuring a photographic aperture, stage lights and a floating motion frame",
    accent:"#f2ad67",ink:"#40271b",
    approach:[
      {name:"FRAME THE IDEA",copy:"Establish a clear visual brief, audience and storytelling intention."},
      {name:"MAKE THE CONTENT",copy:"Produce the image, footage or designed assets suited to the message."},
      {name:"FINISH FOR THE FORMAT",copy:"Prepare finished assets to fit their approved channels and uses."},
    ],
    capabilities:[
      {name:"Photography",copy:"People, products, business spaces and event documentation."},
      {name:"Film and video",copy:"Creative videos and practical business storytelling."},
      {name:"Animation",copy:"Motion-led presentation and animated creative content."},
      {name:"Event coverage",copy:"Capture key moments in environments and live experiences."},
    ],
    workSlugs:["aqua-petro"],
    evidenceNote:"AquaPetro is linked for the photography, laboratory video and event coverage described in Aiwa's published case study.",
    sources:[{label:"Video production services",href:"https://aiwamediagroup.com/video-production/"},{label:"AquaPetro published work",href:"https://aiwamediagroup.com/case-study/"}],
  },
  {
    slug:"tech",name:"Development",index:7,kicker:"AIWA DEVELOPMENT / MUSCAT, OMAN",
    headline:["GOOD IDEAS.","GREAT ENGINEERING."],
    title:"Web, software, cloud and connected hardware.",
    lead:"We design, develop and support websites, software, cloud infrastructure and connected hardware that make businesses work better.",
    position:"ENGINEERED FOR PEOPLE.",
    question:"Beyond the interface.",
    answer:"Start with the business problem, not the framework. Reach customers online, connect everyday operations, run dependable infrastructure or monitor physical equipment. We bring the right technology together around your needs.",
    art:"/media/specialisms/development-engineering.svg",
    alt:"Connected engineering illustration showing interfaces, applications, infrastructure and sensors",
    accent:"#8ea5ff",ink:"#25264a",
    approach:[
      {name:"MAP THE PROBLEM",copy:"Learn which real-world workflows and users the product needs to serve."},
      {name:"DESIGN THE EXPERIENCE",copy:"Make interfaces clear, responsive and appropriately accessible."},
      {name:"BUILD THE SYSTEM",copy:"Connect the features, content and integrations that support the use case."},
    ],
    capabilities:[
      {name:"Website development",copy:"Responsive sites and business-facing digital experiences."},
      {name:"Software and apps",copy:"Custom applications shaped around specific operations."},
      {name:"Commerce and POS",copy:"Storefront and transaction workflows, where needed."},
      {name:"Inventory and integration",copy:"Connected stock, staff and business processes."},
    ],
    workSlugs:["vitamin-phones","aqua-petro"],
    evidenceNote:"Explore real digital experiences and documented work across software, industrial websites and retail operations.",
    sources:[{label:"Software and case-study work",href:"https://aiwamediagroup.com/case-study/"},{label:"Web and app services",href:"https://aiwamediagroup.com/about-us/"}],
  },
  {
    slug:"web-development",name:"Web Development",index:7,kicker:"WEB DEVELOPMENT / MUSCAT",
    headline:["WEBSITES THAT","WORK HARD."],
    title:"Websites, online stores and web platforms.",
    lead:"We design and build responsive websites, online stores and web platforms that present a business clearly and keep running smoothly.",
    position:"BUILT FOR THE BROWSER.",
    question:"What should your website do?",
    answer:"Start with the visitor and the job the site has to do: introduce a company, sell a product, take a booking or publish regularly. We shape the design, content and build around that, in English and Arabic where needed.",
    art:"/media/specialisms/web-development.svg",
    alt:"Original illustration of stacked browser windows, a layout grid and a shopping cart in blue tones",
    accent:"#8ea5ff",ink:"#25264a",
    approach:[
      {name:"SHAPE THE SITE",copy:"Agree the audience, the pages and the one action each page should lead to."},
      {name:"DESIGN AND BUILD",copy:"Responsive layouts, accessible interfaces and content that reads well on every screen."},
      {name:"LAUNCH AND CARE",copy:"Launch, then look after updates, speed and security, with scope agreed up front."},
    ],
    capabilities:[
      {name:"Business websites",copy:"Responsive company, portfolio and landing-page sites."},
      {name:"Online stores",copy:"Storefront, payment and checkout workflows, where needed."},
      {name:"Arabic and multilingual sites",copy:"Right-to-left layouts and multilingual content."},
      {name:"Redesign and migration",copy:"Refresh or move an existing site without losing what works."},
      {name:"Speed and accessibility",copy:"Performance and accessibility improvements to an existing site."},
    ],
    workSlugs:["aqua-petro"],
    evidenceNote:"A documented industrial website project shows how Aiwa presents a business online.",
    sources:[{label:"Web and app services",href:"https://aiwamediagroup.com/about-us/"},{label:"Software and case-study work",href:"https://aiwamediagroup.com/case-study/"}],
  },
  {
    slug:"app-development",name:"App Development",index:8,kicker:"APP DEVELOPMENT / MUSCAT",
    headline:["APPS BUILT","AROUND YOU."],
    title:"Mobile, web and cross-platform applications.",
    lead:"We build custom applications shaped around the way a business actually works, on phones, tablets and the web.",
    position:"IN EVERY POCKET.",
    question:"What should the app make easier?",
    answer:"Begin with the people who will use it and the task that costs them time today. We design the flow, build the app and connect it to the systems behind it, from a first working version to a full product.",
    art:"/media/specialisms/app-development.svg",
    alt:"Original illustration of overlapping phone and tablet screens with interface cards in violet tones",
    accent:"#a68bff",ink:"#2b2150",
    approach:[
      {name:"MAP THE TASK",copy:"Learn who the app is for and which workflow it should simplify."},
      {name:"PROTOTYPE EARLY",copy:"Test a working first version with real users before the full build."},
      {name:"BUILD AND CONNECT",copy:"Develop the app and join it to your data, payments and existing tools."},
    ],
    capabilities:[
      {name:"Mobile apps",copy:"Android, iOS and cross-platform applications."},
      {name:"Web applications",copy:"Custom browser-based tools and customer portals."},
      {name:"Progressive web apps",copy:"Installable web apps that work well on phones."},
      {name:"SaaS and MVPs",copy:"A first working version of a software product, ready to test."},
      {name:"Integrations",copy:"Connect an app to payments, data and business systems."},
    ],
    workSlugs:["vitamin-phones"],
    evidenceNote:"Documented software work shows how Aiwa builds applications around real operations.",
    sources:[{label:"Software and case-study work",href:"https://aiwamediagroup.com/case-study/"},{label:"Web and app services",href:"https://aiwamediagroup.com/about-us/"}],
  },
  {
    slug:"management-systems",name:"Management Systems",index:9,kicker:"MANAGEMENT SYSTEMS / MUSCAT",
    headline:["RUN THE WHOLE","BUSINESS."],
    title:"ERP, CRM, point-of-sale and inventory systems.",
    lead:"We build management systems that bring stock, sales, customers and staff into one connected flow.",
    position:"ONE SYSTEM. EVERY DESK.",
    question:"Where does your information live today?",
    answer:"If it is spread across spreadsheets, chat threads and separate tools, a management system can bring it together. We map how the business runs, then build the system around that, not the other way round.",
    art:"/media/specialisms/management-systems.svg",
    alt:"Original illustration of a dashboard, linked ledgers and stock boxes in green tones",
    accent:"#6fd0b3",ink:"#12362d",
    approach:[
      {name:"MAP THE OPERATION",copy:"Follow an order, a stock movement and a payment through the business as it works today."},
      {name:"DESIGN THE SYSTEM",copy:"Decide what each role sees, approves and reports on."},
      {name:"CONNECT AND TRAIN",copy:"Join the modules to each other and to existing tools, then help the team adopt them."},
    ],
    capabilities:[
      {name:"ERP and operations",copy:"Custom systems that connect departments and processes."},
      {name:"CRM",copy:"Customer records, follow-ups and sales activity in one place."},
      {name:"Point of sale",copy:"Transaction workflows for shops, restaurants and counters."},
      {name:"Inventory management",copy:"Connected stock, staff and business processes."},
      {name:"Dashboards and reporting",copy:"Internal dashboards that turn records into decisions."},
    ],
    workSlugs:["vitamin-phones"],
    evidenceNote:"A documented retail operations project shows stock, sales and staff connected in one system.",
    sources:[{label:"Software and case-study work",href:"https://aiwamediagroup.com/case-study/"},{label:"Web and app services",href:"https://aiwamediagroup.com/about-us/"}],
  },
  {
    slug:"marketing",name:"Marketing",index:8,kicker:"MARKETING / MUSCAT",
    headline:["STORIES THAT","TRAVEL."],
    title:"Campaigns built to connect.",
    lead:"Marketing is the conversation a brand chooses to join. Strategy, creative and channel thinking should work as one.",
    position:"STRATEGY. CONTENT. CONNECTION.",
    question:"How does a brand earn attention?",
    answer:"With a clear message, distinctive creative and a consistent rhythm across channels. Aiwa describes digital marketing, social media management, advertising and content planning among its services.",
    art:"/media/specialisms/social.svg",
    alt:"Original pink-magenta editorial composition showing stacked campaign frames and expressive circular graphics",
    accent:"#f59abb",ink:"#421b37",
    approach:[
      {name:"LISTEN FIRST",copy:"Understand the audience, the brand voice and where relevant conversations happen."},
      {name:"MAKE IT MATTER",copy:"Design the message and the content around what the audience needs, not the platform template."},
      {name:"KEEP LEARNING",copy:"Use response, context and evolving channels to inform the next creative decision."},
    ],
    capabilities:[
      {name:"Social media planning",copy:"Channel, format and content planning for brand communication."},
      {name:"Digital campaigns",copy:"Paid and organic advertising creative and management."},
      {name:"Influencer collaborations",copy:"Aiwa describes influencer marketing among its broader offerings."},
      {name:"Campaign content",copy:"Graphics, writing, photography and video coordination."},
    ],
    workSlugs:["casabella-oman","mymo-express"],
    evidenceNote:"MYMO and Casabella are documented Aiwa client relationships with marketing or identity work; case pages clarify the specific verified scope.",
    sources:[{label:"Digital marketing and client scope",href:"https://aiwamediagroup.com/case-study/"},{label:"Agency marketing services",href:"https://aiwamediagroup.com/about-us/"}],
  },
  {
    slug:"it-support",name:"IT Support & Cloud Operations",index:9,kicker:"IT SUPPORT / MUSCAT",
    headline:["KEEP BUSINESS","MOVING."],
    title:"Cloud operations and technical support for connected business.",
    lead:"Cloud operations, hosting, email, applications and connected systems, looked after so the business keeps moving.",
    position:"KEEP BUSINESS MOVING.",
    question:"Who keeps the technology running?",
    answer:"The people who understand how it was built. Aiwa offers cloud and DevOps services, professional and dedicated email hosting, application maintenance and technical support, with responsibilities and service terms agreed for each engagement.",
    art:"/media/specialisms/global.svg",
    alt:"Original connected-network illustration for technical support",
    accent:"#71b9d3",ink:"#16323d",
    approach:[
      {name:"REVIEW FIRST",copy:"Assess existing applications, data and infrastructure before recommending changes."},
      {name:"CARE FOR IT",copy:"Hosting, email and application maintenance, with scope agreed up front."},
      {name:"KEEP WATCH",copy:"Connected monitoring for sensors, power and multi-site video."},
    ],
    capabilities:[
      {name:"Cloud operations and hosting",copy:"Hosting, deployment, DevOps and ongoing operations."},
      {name:"Business email",copy:"Mailboxes and dedicated environments, set up and migrated."},
      {name:"Application care",copy:"Updates, troubleshooting and improvements."},
      {name:"Systems review",copy:"Assessment before integration, migration or replacement."},
      {name:"Connected monitoring",copy:"Central monitoring of sensors, power and video."},
    ],
    workSlugs:[],
    evidenceNote:"Service scope follows Aiwa's published Development services; terms are agreed for each engagement.",
    sources:[{label:"Aiwa services",href:"https://aiwamediagroup.com/about-us/"}],
  },
  {
    slug:"events",name:"Events",index:10,kicker:"EVENTS / MUSCAT",
    headline:["BRING PEOPLE","TOGETHER."],
    title:"Event planning, creative production and orchestration.",
    lead:"Events planned, produced and captured around one idea: bringing people together.",
    position:"BRING PEOPLE TOGETHER.",
    question:"What turns an event into an experience?",
    answer:"An idea people care about, the right environment and thoughtful production. Aiwa publicly offers event planning, branded experiences and esports event orchestration, with production, coordination, event-day support and coverage.",
    art:"/media/specialisms/sports.svg",
    alt:"Original illustration of a venue made of light",
    accent:"#c3eb6a",ink:"#2a3314",
    approach:[
      {name:"SHAPE THE EVENT",copy:"Plan a creative idea, visual system and format appropriate to the occasion."},
      {name:"MAKE IT HAPPEN",copy:"Coordinate the event, production and communication requirements."},
      {name:"CAPTURE IT",copy:"Photo and video coverage, plus the creative assets around the event."},
    ],
    capabilities:[
      {name:"Event planning",copy:"A creative idea, visual system and format shaped for the occasion."},
      {name:"Branded experiences",copy:"Experiences designed around a brand's identity."},
      {name:"Esports events",copy:"Esports event orchestration."},
      {name:"Event-day production",copy:"Planning, coordination and event-day support."},
      {name:"Coverage and content",copy:"Photo and video coverage, plus the creative assets around the event."},
    ],
    workSlugs:[],
    evidenceNote:"Service scope follows Aiwa's published event offering; scope is agreed for each event.",
    sources:[{label:"Aiwa event and esports offering",href:"https://aiwamediagroup.com/event-planning/"}],
  },
  {
    slug:"branding",name:"Branding",index:11,kicker:"BRANDING / MUSCAT",
    headline:["IDENTITY","WITH INTENT."],
    title:"Distinctive visual identities and consistent brand expression.",
    lead:"Identity that holds together from the first mark to the last printed detail, shaped for the places a brand needs to be seen.",
    position:"IDENTITY WITH INTENT.",
    question:"What keeps a brand recognizable everywhere?",
    answer:"A clear identity and a consistent system: one visual language that adapts to each format without losing itself. Aiwa's published branding work covers logo design, brand identity, theme design, brand guidelines and printed applications.",
    art:"/media/specialisms/consumer.svg",
    alt:"Original conceptual illustration of an identity system taking shape",
    accent:"#cb9e6c",ink:"#2b2012",
    approach:[
      {name:"UNDERSTAND THE CONTEXT",copy:"Learn the audience, the market and the meaning behind the message before creative execution."},
      {name:"FIND THE COMMON THREAD",copy:"Develop a recognizable voice and visual language with room for different channels."},
      {name:"ADAPT THE EXPRESSION",copy:"Shape the format for the places a brand actually needs to be seen."},
    ],
    capabilities:[
      {name:"Brand consistency",copy:"Keep identities and creative systems coherent across formats."},
      {name:"Multichannel content",copy:"Plan adaptable visual and written material for relevant channels."},
      {name:"Regional perspective",copy:"Create from Aiwa's Muscat base with an eye on wider audiences."},
    ],
    workSlugs:["casabella-oman","mymo-express"],
    evidenceNote:"Scope follows Aiwa's published branding work; scope is agreed for each identity.",
    sources:[{label:"Client and branding records",href:"https://aiwamediagroup.com/branding/"},{label:"Published case-study index",href:"https://aiwamediagroup.com/case-study/"}],
  },
  {
    slug:"digital-advertising",name:"Digital Advertising",index:12,kicker:"DIGITAL ADVERTISING / MUSCAT",
    headline:["REACH,","AIMED."],
    title:"Paid and organic advertising, aimed at the people who matter.",
    lead:"Advertising creative and campaign management that put one clear message in front of the right audience, on the channels that suit it.",
    position:"REACH, AIMED.",
    question:"How does a message find the right audience?",
    answer:"By choosing who it is for before choosing where it runs. Aiwa describes paid and organic advertising creative and management, and advertising campaign management, among its services.",
    art:"/media/specialisms/digital-advertising.svg",
    alt:"Original illustration of scattered points narrowing into a beam that resolves into a column of advertising frames",
    accent:"#8fd3ff",ink:"#0f2733",
    approach:[
      {name:"AIM",copy:"Decide who the message is for and what it should ask of them before any creative is made."},
      {name:"PLACE",copy:"Shape the creative for each placement and run the campaign where that audience pays attention."},
      {name:"LEARN",copy:"Read the response, adjust the creative and placement, and carry what worked into the next round."},
    ],
    capabilities:[
      {name:"Paid and organic creative",copy:"Paid and organic advertising creative and management."},
      {name:"Campaign management",copy:"Advertising campaign management from set-up to adjustment."},
      {name:"Cross-channel messaging",copy:"One message adapted to the formats each channel needs."},
    ],
    workSlugs:["mymo-express","casabella-oman"],
    evidenceNote:"Scope follows Aiwa's published advertising work; MYMO's documented scope includes advertising management. Scope is agreed for each campaign.",
    sources:[{label:"Digital marketing and client scope",href:"https://aiwamediagroup.com/case-study/"},{label:"Agency marketing services",href:"https://aiwamediagroup.com/about-us/"}],
  },
  {
    slug:"audio",name:"Audio",index:13,kicker:"AUDIO / MUSCAT",
    headline:["HEAR IT.","FEEL IT."],
    title:"Voiceover, podcasts, sound design and sonic identity.",
    lead:"Voice, podcasts, sound design and sonic identity, recorded and finished for the places a brand needs to be heard.",
    position:"HEAR IT. FEEL IT.",
    question:"What does a brand sound like?",
    answer:"Like a clear voice, the right music and a clean mix. Aiwa's service catalogue lists Arabic, English and multilingual voiceover, podcast production, sound design, sonic branding, jingles and original music.",
    art:"/media/specialisms/audio.svg",
    alt:"Original illustration of a waveform of vertical bars with sound rippling outward from a single point",
    accent:"#f2ad67",ink:"#2a1a08",
    approach:[
      {name:"BRIEF",copy:"Agree who the audio is for, where it will play, the language and the tone before anything is recorded."},
      {name:"RECORD",copy:"Record or compose the voice, music and effects, and edit them into a draft you can react to."},
      {name:"MASTER",copy:"Mix, balance and deliver the agreed masters, ready for the places the audio will play."},
    ],
    capabilities:[
      {name:"Voiceover",copy:"Recorded Arabic, English and localized voiceover, plus synthetic narration with an approved voice."},
      {name:"Podcasts and restoration",copy:"Podcast production and editing, and noise reduction for recordings that need repairing."},
      {name:"Sound and music",copy:"Sound design, radio spots, sonic branding, jingles and original music."},
    ],
    workSlugs:[],
    evidenceNote:"Scope follows Aiwa's service catalogue; there is no published audio case study yet. Scope is agreed for each project.",
    sources:[],
  },
  {
    slug:"film-motion", name:"Film & Motion", index:8, kicker:"FILM & MOTION / MUSCAT",
    headline:["FILM &","MOTION."], title:"Video production and animation",
    lead:"We make brand films, product videos and motion graphics in Muscat, Oman. From the first storyboard to the vertical cut, we plan each shot around where people will watch it.",
    position:"FROM SCRIPT TO SCREEN.",
    question:"Where will your film play?",
    answer:"Tell us about the audience, the screens you have in mind and the date you need the final cut. A rough idea is enough to start.",
    art:"/media/specialisms/film-motion.svg", alt:"A dhow under sail between coastal headlands at sunset",
    accent:"#f2ad67",ink:"#201717",
    approach:[
      {name:"Storyboard",copy:"We map the opening shot, the turning point and the last frame. A shot list gives the crew and your team a shared plan for the day."},
      {name:"Production",copy:"We direct the action, light the scene and record sound. For animation, we test the timing with a rough sequence before drawing the final frames."},
      {name:"Final cut",copy:"We edit for pace, balance colour and sound, then adapt titles, captions and crops for each screen."},
    ],
    capabilities:[
      {name:"Brand films",copy:"Give people a way into your business. A conversation with the founder can lead into the workshop, the people and the decisions behind the product."},
      {name:"Motion graphics",copy:"Show how a service works with animated type, diagrams and product details. We time each movement to the voiceover or the beat."},
      {name:"Social edits",copy:"Open on the payoff. We recut the sequence for vertical screens and bring the essentials into the captions so the story works with sound off."},
    ],
    workSlugs:[], evidenceNote:"Original framing study.",
    sources:[{label:"Video production",href:"https://aiwamediagroup.com/video-production/"}],
  },
] as const satisfies readonly Specialism[];

/** Only approved disciplines are public. Legacy content stays private for provenance. */
export const specialisms: readonly Specialism[] = serviceSlugs.map((slug, index) => {
  const item = serviceRecords.find(record => record.slug === serviceContentSlugs[slug]);
  if (!item) throw new Error("Missing service content: " + slug);
  return { ...item, index: index + 1 };
});
export function getSpecialismForRoute(slug:string):Specialism|undefined {
  if (!serviceSlugs.includes(slug as ServiceSlug)) return undefined;
  return getSpecialism(serviceContentSlugs[slug as ServiceSlug]);
}
export function getSpecialism(slug:string):Specialism|undefined {
  return specialisms.find(item=>item.slug===slug);
}
export function getRelatedProjects(service:Specialism):FeaturedWorkProject[] {
  return service.workSlugs.map(slug=>{
    const project=workProjects.find(p=>p.slug===slug);
    if(!project)throw new Error("Unknown specialism project association: "+slug);
    return project;
  });
}
export function nextSpecialism(service:Specialism):Specialism {
  return specialisms[service.index % specialisms.length];
}
export function previousSpecialism(service:Specialism):Specialism {
  return specialisms[(service.index+specialisms.length-2)%specialisms.length];
}
