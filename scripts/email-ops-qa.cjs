/* Offline browser regression: all privileged API responses are mocked, no emails are sent. */
const assert=require("node:assert/strict");
const {chromium}=require("playwright");
const origin=(process.env.AIWA_TEST_URL||"http://127.0.0.1:4173").replace(/\/+$/,"");
(async()=>{
 const browser=await chromium.launch({headless:true,args:["--disable-dev-shm-usage"]});
 try{
  for(const width of [360,768,1440])for(const scheme of ["light","dark"]){
   const context=await browser.newContext({viewport:{width,height:900},colorScheme:scheme,acceptDownloads:true});
   const page=await context.newPage();const errors=[];page.on("pageerror",e=>errors.push(e.message));
   let calls=0,authorizationCorrect=true,accessMode=0,sendCount=0;const secret="x".repeat(48);
   await page.route("**/api/email-acceptance",async route=>{
    calls++;const request=route.request();if(!request.headers().authorization)accessMode++;else authorizationCorrect&&=request.headers().authorization==="Bearer "+secret;const body=request.postDataJSON();
    const data=body.action==="health"?{smtpConfigured:true,templates:["customer-enquiry","payment-receipt"],recipients:["sameer@aiwamediagroup.com","imaad@aiwamediagroup.com"],publicEnquiry:false,publicBooking:false,testRouting:true}:body.action==="history"?{history:[{id:"test-run-123:customer-enquiry:sameer@aiwamediagroup.com",created_at:Date.now(),status:"smtp-accepted"}]}:body.action==="preview"?{subject:"[TEST] Example",html:"<h1>Sandboxed test</h1><script>parent.__injected=true</script>",text:"Sandboxed test"}:body.action==="queue"?{queue:{total:3,complete:1,pending:1,exhausted:1}}:{status:"smtp-accepted"};
    if(body.action==="send")sendCount++;
    await route.fulfill({status:200,contentType:"application/json",body:JSON.stringify(data)});
   });
   const response=await page.goto(origin+"/ops/email",{waitUntil:"domcontentloaded",timeout:45000});
   assert.equal(response.status(),200,"Operator route is exported");
   assert.equal(await page.locator("h1").textContent(),"Email diagnostics");
   const robots=await page.locator('meta[name="robots"]').getAttribute("content");
   assert.match(robots,/noindex/);
   assert.equal(calls,0,"No privileged API request before authentication");
   await page.getByRole("button",{name:"Connect with Access"}).waitFor();
   await page.getByRole("button",{name:"Connect with Access"}).click();
   await page.getByRole("button",{name:"Preview template"}).waitFor();
   assert.equal(accessMode,2,"Access-authenticated flow avoids a shared browser credential");
   await page.getByRole("button",{name:"Disconnect"}).click();
   await page.locator("#ops-secret").fill(secret);
   await page.getByRole("button",{name:"Connect with Access"}).click();
   await page.getByRole("button",{name:"Preview template"}).waitFor();
   assert.equal(calls,4);
   await page.getByRole("button",{name:"Preview template"}).click();
   await page.getByTitle("Email HTML preview").waitFor();
   assert.equal(await page.locator('iframe[title="Email HTML preview"]').getAttribute("sandbox"),"","Preview must not execute scripts");
   assert.equal(await page.evaluate(()=>Boolean(window.__injected)),false,"HTML must remain isolated");
   assert.equal((await page.locator("body").evaluate(el=>el.scrollWidth<=window.innerWidth+3)),true,width+" "+scheme+" no horizontal overflow");
   await page.getByRole("button",{name:"Check queue"}).click();
   await page.getByText("exhausted",{exact:true}).waitFor();
   const download=page.waitForEvent("download");
   await page.getByRole("button",{name:"Download JSON report"}).click();
   assert.match((await download).suggestedFilename(),/aiwa-email-acceptance\.json/);
   page.on("dialog",dialog=>dialog.accept());
   const sentResponse=page.waitForResponse(res=>res.url().endsWith("/api/email-acceptance")&&res.request().postDataJSON()?.action==="send");
   await page.getByRole("button",{name:"Send test",exact:true}).click();
   assert.equal((await sentResponse).status(),200);
   assert.equal(sendCount,1);
   assert.ok(authorizationCorrect,"Bearer header must match");
   await page.getByRole("button",{name:"Disconnect"}).click();
   assert.equal(await page.getByRole("button",{name:"Preview template"}).count(),0);
   assert.deepEqual(errors,[],"No browser errors "+width+" "+scheme);
   await context.close();
  }
  console.log("EMAIL_OPS_BROWSER_PASS: responsive, noindex, auth, previews, report, queue, test and disconnect");
 }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exit(1)});
