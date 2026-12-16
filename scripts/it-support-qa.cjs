/* IT Support Control Room QA: a config over the shared pillar-stage suite. Run one section with IT_QA_ONLY=<n>. */
const {runPillarStageSuite}=require("./lib/pillar-stage-suite.cjs");
runPillarStageSuite({
 name:"IT_SUPPORT",path:"/services/it-support",rootId:"it-support",h1:"IT Support",
 labels:["CLOUD & HOSTING","BUSINESS EMAIL","APPLICATION CARE","SYSTEMS REVIEW","CONNECTED MONITORING"],
 hooks:["Built on solid ground.","Your name. Your inbox.","Always up to date.","Look before we leap.","One screen. Every site."],
 lines:["Hosting, deployment and ongoing operations.","Business mailboxes and dedicated environments, set up and migrated.","Updates, troubleshooting and improvements, scope agreed up front.","We assess what you have before recommending changes.","Central monitoring of sensors, power and video."],
 closingLine:"Terms agreed for each engagement.",conceptNote:"Conceptual illustration, not client deployment media.",ctaHref:"/contact#enquiries",
 expectedDrawCalls:9,budget:{perCluster:400,total:1800,drawCalls:12},
 only:process.env.IT_QA_ONLY,outputDir:"test-artifacts/it-support",pagerPrev:"/services/management-systems",
}).catch(error=>{console.error(error);process.exitCode=1;});
