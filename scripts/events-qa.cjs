/* Events "Venue of Light" QA: a config over the shared pillar-stage suite. Run one section with EVENTS_QA_ONLY=<n>. */
const {runPillarStageSuite}=require("./lib/pillar-stage-suite.cjs");
runPillarStageSuite({
 name:"EVENTS",path:"/specialisms/events",rootId:"events",h1:"Events",
 labels:["EVENT PLANNING","BRANDED EXPERIENCES","ESPORTS EVENTS","EVENT-DAY PRODUCTION","COVERAGE & CONTENT"],
 hooks:["Start with the idea.","Step inside the brand.","Game on, in the room.","Every cue in place.","Capture the moment."],
 lines:["A creative idea, visual system and format shaped for the occasion.","Branded experiences designed around your identity.","Esports event orchestration, from format to finale.","Planning, coordination and event-day support.","Photo and video coverage, plus the creative assets around the event."],
 closingLine:"Scope agreed for each event.",conceptNote:"Conceptual illustration, not client event media.",ctaHref:"/contact#enquiries",
 expectedDrawCalls:4,budget:{perCluster:500,total:2400,drawCalls:14},clusters:false,
 only:process.env.EVENTS_QA_ONLY,outputDir:"test-artifacts/events",pagerPrev:"/specialisms/it-support",
}).catch(error=>{console.error(error);process.exitCode=1;});
