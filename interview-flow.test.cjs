// Run "node --test interview-flow.test.cjs". No browser, network, secrets or personal data.
const {test} = require("node:test");
const assert = require("node:assert/strict");
const {readFileSync} = require("node:fs");
const {join} = require("node:path");
const vm = require("node:vm");

const html = readFileSync(join(__dirname,"./index.html"),"utf8");
const part = (a,b)=>html.slice(html.indexOf(a),html.indexOf(b,html.indexOf(a)));
const noop = ()=>{};
const source = part("const starTrack =", "for(const [id,[summary,question,tip]]") +
  part("const panelCases=", "for(const [id,rows] of Object.entries(casePrompts)") +
  part("function practiceSummary(", "var dS=") +
  part("var assessmentModule =", "const parkCoach=studioModule.create(");

// Use the game's actual interview module. Substitute only its device adapters and
// a minimal dialog that exposes controls rendered by the module.
function game({seed,connected=true,review={},device}={}){
  const nodes = new Map();
  const el = ()=>({style:{},dataset:{},children:[],classList:{toggle:noop,contains:()=>false,add:noop,remove:noop},
    setAttribute(name,value){this[name]=value},append(node){this.children.push(node)},
    dispatchEvent(){this.oninput()},replaceChildren(){this.children=[]},focus:noop,remove:noop,
    selectedOptions:[{}],querySelector:()=>null,closest:()=>({open:true,querySelector:()=>null}),
    querySelectorAll:()=>[],addEventListener:noop});
  const modal={...el(),showModal(){this.open=true},close(){this.open=false}};
  modal.querySelector=sel=>sel===".vwrap"?{...el(),childNodes:[],replaceChildren:noop}:null;
  const $=id=>nodes.get(id);
  for(const id of ["myMaze","myHome"])nodes.set(id,el());
  let markup="", buttons=[],boxes=[],picks=[];
  function render(text){
    for(const id of nodes.keys())if(!["myMaze","myHome"].includes(id))nodes.delete(id);
    markup=text;
    for(const [,id] of text.matchAll(/ id="([^"]+)"/g))nodes.set(id,el());
    if($("vModes"))$("vModes").children=[el(),el(),el()];
    buttons=Array.from(text.matchAll(/data-interview="(\d+)"/g),m=>({...el(),dataset:{interview:m[1]}}));
    boxes=Array.from(text.matchAll(/<input type="checkbox">/g),()=>el());
    const drill=$("vPractice");
    if(drill){
      drill.querySelectorAll=()=>picks;
      Object.defineProperty(drill,"innerHTML",{set(value){
        picks=Array.from(value.matchAll(/data-pick="(\d+)"/g),m=>({...el(),dataset:{pick:m[1]}}));
        if(value.includes("vBackToAnswer"))nodes.set("vBackToAnswer",el());
      }});
    }
  }
  Object.defineProperty(modal,"innerHTML",{set:render,get:()=>markup});
  modal.querySelectorAll=sel=>sel==="[data-interview]"?buttons:sel.includes("checkbox")?boxes:[];
  const names=Array.from({length:16},(_,i)=>i===3?"Panel Interview":"Interview "+i);
  // Intentionally reuse some topic names in different types.
  const topics=names.map(name=>Array.from({length:8},(_,i)=>[
    i>=5?"Shared skill "+i:name+" skill "+i,"Prepare a specific example.","One short situation."]));
  const job={background:connected,combined:seed,tracks:topics.map((group,index)=>({version:4,
    scrolls:group.map(([topic],i)=>({topic,priority:i+1,lessonVersion:1,compact:true,preview:true,
      standard:!connected,question:"How would you handle "+names[index]+" task "+i+"?",
      requirement:"Work with partners",evidence:"Managed a project",why:"Practice "+topic}))}))};
  const grades=[],read=[],books=[];
  const coach={all:()=>job,ensureMaze:noop,prepareMaze:noop,save:()=>true,requireDocs:()=>true,
    company:()=>"Example",notebook:()=>[],cancel:noop,ask:async req=>{
      if(req.audio)return device.transcribe(req.audio);
      grades.push(req);
      if(req.answer.includes("ERROR"))throw Error("Simulated timeout");
      return {relevance:5,specifics:req.answer.includes("months")?2:5,reasoning:5,clarity:5,
        worked:"Clear timeline.",improve:"Explain your own decision.",revision:"I decided to…",
        followup:"What did you change during those three months?",...review};
    }};
  const context={window:{addEventListener:noop},document:{fonts:{ready:Promise.resolve()},addEventListener:noop,createElement:el},
    performance,confirm:()=>true,queueMicrotask:noop,setTimeout:noop,clearTimeout:noop,
    scrollSound:{open:noop},parkKeys:{initial:noop},hc:null,noop,read,books};
  if(device)device.install(context,el);
  vm.runInNewContext(source.replace("const reader=createReader(l);",`
    const reader={mount:q=>read.push(q),markup:()=>"",leave:noop,block:noop,reset:noop};
    ${device?"":"const Ge=()=>noop;"}const Je=(_l,_el,entries)=>books.push(entries);
  `),context);
  const api=context.assessmentModule.create({d:modal,$,coach,topics,names,connected,active:()=>-1,
    unlink:noop,nim:()=>"",list:noop,marked:()=>false,scope:()=>"test",name:()=>"Alex"});
  api.init(true);
  const click=id=>{assert.equal(typeof $(id)?.onclick,"function",id);return $(id).onclick()};
  const open=track=>{
    const b=buttons.find(button=>Number(button.dataset.interview)===track);
    assert.ok(b,"missing interview type "+track);b.onclick();
  };
  return {api,job,grades,books,read,click,open,$,screen:()=>markup,
    prompts:()=>buttons.map(b=>Number(b.dataset.interview)),
    answer(text){$("vText").value=text;$("vText").oninput()},
    add(track,i){
      api.scroll(i,false,track);
      const text=markup.match(/class="samplePrompt".*?<p>(.*?)<\/p>/)?.[1];
      click("vAdd");return text;
    },
    self(count=4){
      click($("vSelf")?"vSelf":"vSubmit");
      assert.equal(boxes.length,4);
      boxes.forEach((box,i)=>{box.checked=i<count;box.onchange()});
      click("vScore");
    },
    drill(){click("vDrill");picks[0].onclick();click("vBackToAnswer")},
    expand(){job.tracks[3].scrolls.forEach(card=>Object.assign(card,{preview:false,scenario:"Two teams need help.",
      best:"Compare impact",second:"Set expectations",alternative:"Ask a peer",trap:"Ignore both",rationale:"Consider both teams."}))},
    reload(){job.combined=JSON.parse(JSON.stringify(job.combined));api.init(true);api.dashboard()},
    session:(track=3)=>job.combined.interviews[track],
    exam:(track=3)=>job.combined.interviews[track].exam
  };
}

for(const timing of ["preview","ready","mixed"])test("Panel interview with "+timing+" coaching",async()=>{
  const g=game(),{click,answer,exam,grades}=g;
  if(timing==="ready")g.expand();
  const saved=[];
  for(const i of [7,2,1,0,3,4,6,5])saved[i]=g.add(3,i);
  g.api.dashboard();g.open(3);click("vBegin");
  for(let i=0;i<8;i++){
    if(i===3&&timing==="mixed")g.expand();
    assert.equal(exam().current.text,saved[i]);
    assert.equal(g.read.at(-1),saved[i]);
    assert.ok(g.$("vText")&&!g.$("vItems"));
    if(i===0){
      answer("I completed the task in three months.");
      g.drill();
      assert.equal(g.$("vText").value,"I completed the task in three months.");
      assert.equal(g.session().history.length,0);
      await click("vSubmit");
      assert.match(exam().current.text,/change during those three months/);
      answer("I paired with a partner during those months.");
      click("vNextQ");click("vPrevQ");
      assert.match(g.$("vText").value,/partner/);
      g.reload();g.open(3);click("vBegin");
      assert.match(g.$("vText").value,/partner/);
      await click("vSubmit");
      assert.equal(g.session().history.length,1);
      assert.equal(g.session().history[0].score,85);
      assert.match(grades[1].previous,/completed the task/);
      click("vRetryNow");
      assert.equal(exam().current.text,saved[i]);
      answer("I asked the lead to align the team.");
      click("vNextQ");click("vPrevQ");
      assert.match(g.$("vText").value,/align the team/);
      await click("vSubmit");
      assert.equal(exam().best["a3-0"],100);
    }else if(i===1){
      answer("My private self-check example.");g.self();
    }else if(i===2){
      answer("I would share the results with both teams.");
      await click("vSubmit");
      assert.match(grades.at(-1).previous,/align the team/);
      assert.doesNotMatch(grades.at(-1).previous,/private self-check/);
    }else if(i===3){
      g.$("vMemory").onchange({target:{checked:false}});
      answer("I saw results in three months.");
      await click("vSubmit");
      assert.equal(grades.at(-1).previous,"");
      click("vSkipProbe");
    }else if(i===4){
      answer("ERROR keep this draft.");
      await click("vSubmit");assert.match(g.$("vError").textContent,/Simulated timeout/);
      assert.match(g.$("vText").value,/keep this draft/);
      answer("The score improved 25%.");g.self(1);
      assert.match(exam().current.text,/starting point/);
      assert.equal(g.$("vSelf"),undefined);
      click("vSkipProbe");
    }else if(i===7){
      assert.match(saved[i],/ask the panel/);
      assert.doesNotMatch(saved[i],/task 7/);
      answer("How will you measure success in my first month?");
      await click("vSubmit");
      assert.match(g.screen(),/Simulated interviewer reply/);
    }else{
      answer("I spoke directly with both partners.");
      await click("vSubmit");
    }
    assert.ok(exam().pending);
    click("vNext");
  }
  assert.equal(exam().pos,8);
  assert.equal(new Set(g.session().history.map(a=>a.i)).size,8);
  assert.match(g.screen(),/Your results by topic/);
  assert.match(g.screen(),/Self-check ·/);
  assert.match(g.screen(),/AI review ·/);
  assert.match(g.screen(),/Optional choice drills · 1 completed/);
  click("vDashboard");assert.deepEqual(g.prompts(),[3]);
});

test("My Interview opens the chooser and isolates all 16 types, even with shared topics",async()=>{
  const g=game();
  g.api.dashboard();assert.deepEqual(g.prompts(),[]);
  for(let i=0;i<16;i++)for(const k of [5,0,7])g.add(i,k);
  for(const id of ["myHome","myMaze"]){
    g.click(id);assert.equal(g.prompts().length,16);
    assert.doesNotMatch(g.screen(),/data-remove/);
  }
  for(let track=0;track<16;track++){
    g.open(track);
    assert.equal((g.screen().match(/data-remove=/g)||[]).length,3);
    g.click("vAll");g.open(track);g.click("vBegin");
    const exam=g.exam(track);
    assert.deepEqual([...exam.queue],[0,5,7].map(index=>"a"+track+"-"+index));
    g.answer("Unique answer for interview "+track);
    await g.click("vSubmit");
    assert.equal(g.grades.at(-1).previous,"");
    g.click("vNext");
    g.answer("Separate draft "+track);
    g.click("vLeave");
  }
  g.reload();
  for(let track=0;track<16;track++){
    g.open(track);g.click("vBegin");
    assert.equal(g.$("vText").value,"Separate draft "+track);
    assert.equal(g.session(track).history.length,1);
    g.click("vLeave");
  }
  g.open(3);g.click("vBegin");g.self();g.click("vNext");
  g.answer("What is the hardest part of the role?");g.self();g.click("vNext");
  assert.doesNotMatch(g.screen(),/Unique answer for interview 1/);
  g.api.files({},3);
  assert.doesNotMatch(JSON.stringify(g.books[0]),/Separate draft 2/);
  g.api.files({});assert.match(JSON.stringify(g.books[1]),/Separate draft 2/);
  g.click("vRepeat");assert.equal(g.session().history.length,0);
  assert.equal(g.session(2).history.length,1);
});

test("Migrate a mixed interview with completed work and outstanding drafts",()=>{
  const list=["a3-0","a1-0","a3-1","a1-1","a2-0"];
  const turn=(i,answer)=>({i,text:"Saved question?",answer,method:"Self-check",score:75,round:0});
  const g=game({seed:{practicalV1:true,ids:list,studied:list,history:[turn(list[0],"Panel answer"),turn(list[4],"Done")],mock:[],
    exam:{list,queue:list,pos:1,round:0,best:{"a3-0":75,"a2-0":75},
      current:turn(list[1],"Manager draft"),drafts:{"a3-1":turn(list[2],"Panel draft")}}}});
  g.api.dashboard();assert.deepEqual(g.prompts(),[1,2,3]);
  g.open(1);g.click("vBegin");assert.equal(g.$("vText").value,"Manager draft");
  g.click("vLeave");g.open(3);g.click("vBegin");assert.equal(g.$("vText").value,"Panel draft");
  assert.equal(g.exam().best["a3-0"],75);
  assert.equal(g.session().history.length,1);
  g.reload();g.open(2);g.click("vBegin");
  assert.match(g.screen(),/Your results by topic/);assert.doesNotMatch(g.screen(),/Panel answer/);
  assert.equal(g.session(2).history.length,1);
});

test("Disconnected preview offers self-check and preserves the closing role",()=>{
  const g=game({connected:false});
  for(const i of [0,7])g.add(3,i);
  g.api.dashboard();g.open(3);g.click("vBegin");
  assert.equal(g.$("vSelf"),undefined);
  g.answer("I explain the risks to the lead.");g.self();g.click("vNext");
  assert.match(g.exam().current.text,/ask the panel/);
  g.answer("What is the greatest risk?");g.self();g.click("vNext");
  assert.match(g.screen(),/Simulated interviewer reply/);
  assert.equal(g.grades.length,0);
});

test("Switch from feedback, discard a retry and resume the correct results",async()=>{
  const g=game();
  g.add(0,1);g.add(3,1);g.api.dashboard();g.open(3);g.click("vBegin");
  g.answer("I changed the order.");await g.click("vSubmit");
  g.click("vSwitch");g.open(0);g.click("vBegin");
  assert.match(g.exam(0).current.text,/Interview 0/);
  g.click("vLeave");g.open(3);g.click("vBegin");g.click("vRetryNow");g.click("vKeep");
  assert.equal(g.exam().pending.answer,"I changed the order.");
  g.click("vNext");g.click("vDashboard");g.open(3);g.click("vBegin");
  assert.match(g.screen(),/Your results by topic/);
  assert.equal(g.exam(0).pos,0);
});

test("An answer arriving after a type change cannot score a different interview",async()=>{
  const g=game();
  g.add(2,1);g.add(3,1);g.api.dashboard();g.open(3);g.click("vBegin");
  g.answer("Late response from panel.");
  const pending=g.click("vSubmit");
  g.click("vLeave");g.open(2);g.click("vBegin");
  await pending;
  assert.equal(g.session(2).history.length,0);
  assert.equal(g.session(3).history.length,0);
  assert.equal(g.exam(3).current.answer,"Late response from panel.");
});

// Run the real media controls with a fake microphone and monotonic clock.
// Separate the render tick from the deadline so both paths can be tested.
function microphone(transcript="I asked the team to review the plan."){
  let now=0,starts=0,stops=0,tracksStopped=0,transcribed=0,hidden;
  const deadlines=new Map(),ticks=new Set();
  class Recorder{
    static isTypeSupported(){return true}
    start(){starts++;this.state="recording"}
    stop(){
      assert.equal(this.state,"recording");this.state="inactive";stops++;
      this.ondataavailable({data:new Blob(["local"],{type:"audio/webm"})});
      this.onstop();
    }
  }
  return {
    install(context,el){
      Object.assign(context,{
        Blob,Event,MediaRecorder:Recorder,MediaStream:class {},
        performance:{now:()=>now,measure:noop},URL:{createObjectURL:()=>"blob:local",revokeObjectURL:noop},
        // Leave background drill preparation inert, as in the default fixture.
        setTimeout:(fn,ms)=>{if(ms<60000)return;deadlines.set(fn,now+ms);return fn},
        clearTimeout:fn=>deadlines.delete(fn),
        setInterval:fn=>{ticks.add(fn);return fn},clearInterval:fn=>ticks.delete(fn),
        navigator:{mediaDevices:{getUserMedia:async()=>{
          now+=8000; // A slow permission dialog must not shorten the recording.
          return {getAudioTracks:()=>[],getTracks:()=>[{stop(){tracksStopped++}}]};
        }}}
      });
      context.window.MediaRecorder=Recorder;
      context.parkKeys.mediaFocus=noop;
      context.document.createElement=tag=>({...el(),tag});
      context.document.addEventListener=(name,fn)=>{if(name==="visibilitychange")hidden=()=>{context.document.hidden=true;fn()}};
      context.document.removeEventListener=noop;
    },
    transcribe(blob){assert.equal(blob.type,"audio/webm");transcribed++;return {text:transcript}},
    async advance(ms,render=true){
      now+=ms;
      if(render)for(const tick of ticks)tick();
      for(const [fn,end] of deadlines)if(now>=end){deadlines.delete(fn);await fn()}
      await Promise.resolve();
    },
    hide(){hidden()},
    state:()=>({starts,stops,tracksStopped,transcribed,ticks:ticks.size,deadlines:deadlines.size})
  };
}
function startPractice(g,track,index){
  g.add(track,index);g.api.dashboard();g.open(track);g.click("vBegin");
  const media=()=>g.$("vMedia").children;
  return {
    press:label=>{
      const button=media().flatMap(group=>group.children).find(n=>n.textContent.includes(label));
      assert.ok(button,"Expected "+label);return button.onclick();
    },
    hint:()=>media()[2].textContent,clip:()=>media()[1].children[0],
    tone:()=>media()[1].children[1].children[0].dataset.tone
  };
}
for(const [track,index,kind,target,cap] of [
  [0,0,"intro","0:45–1:00",90],[3,5,"star","1:30",150],
  [2,0,"technical","1:30–2:00",180],[9,1,"strategy","1:30–2:00",150],
  [3,0,"situation","1:00–1:30",120],[3,7,"closing","0:15–0:30",60],
  [3,1,"followup","0:30–0:45",75]
])test(kind+" has its own target and retains audio at the exact cap",async()=>{
  const device=microphone(),g=game({device}),ui=startPractice(g,track,index);
  if(kind==="followup"){g.answer("It took three months.");await g.click("vSubmit")}
  assert.equal(g.exam(track).current.paceKey,kind);
  assert.ok(g.screen().includes("Aim for "+target));
  await ui.press("Voice");await ui.press("Record audio");
  assert.match(ui.clip().textContent,/0:00 elapsed/);
  assert.equal(ui.clip()["aria-live"],"off");
  await device.advance(cap*1000-1);
  assert.equal(device.state().stops,0);
  await device.advance(1,false); // The stop timer still fires without a paint.
  assert.match(ui.hint(),/Recording complete/);
  assert.equal(ui.clip().tag,"audio");assert.equal(ui.clip().controls,true);
  assert.deepEqual(device.state(),{starts:1,stops:1,tracksStopped:1,transcribed:0,ticks:0,deadlines:0});
  assert.equal(g.grades.length,kind==="followup"?1:0);
  assert.equal(g.$("vSubmit").disabled,false);
});

test("STAR cues, recording, transcript, concise rehearsal and retry keep the original intact",async()=>{
  const original="I was asked to help. "+"I checked the rubric with the team. ".repeat(50)+"We hired 3 engineers.";
  const device=microphone(original);
  const g=game({device,review:{brevity:"Keep the rubric decision. Cut the repeated setup.",
    revision:"I checked the rubric with the team. We hired 3 engineers."}});
  const ui=startPractice(g,3,5);
  assert.match(g.screen(),/Situation 15s · Task 10s · Action 45s · Result 20s/);
  await ui.press("Voice");await ui.press("Record audio");
  for(const [seconds,color,hint] of [
    [0,"green","Take your time. Tell your story."],[60,"green","Focus on your contribution."],
    [30,"yellow","Bring it home with your results."],[15,"amber","Finish with your impact."],
    [15,"orange","Wrap up your final thought."]
  ]){
    await device.advance(seconds*1000);
    assert.equal(ui.hint(),hint);assert.equal(ui.tone(),color);
  }
  await device.advance(30000); // The render tick can win the race with the deadline.
  assert.equal(device.state().stops,1);
  await ui.press("Transcribe audio");
  assert.equal(device.state().transcribed,1);
  assert.equal(g.$("vText").value,original);
  await g.click("vSubmit");
  assert.equal(g.grades.length,1);
  assert.equal(g.grades[0].rehearsalWords,195);
  assert.equal(g.grades[0].answer,original);
  assert.doesNotMatch(JSON.stringify(g.grades[0]),/seconds|recording|metric|wpm|fillers|2:30/);
  assert.equal(g.exam().pending.score,100);
  assert.match(g.screen(),/2:30 recorded · Target 1:30/);
  assert.match(g.screen(),/Cut the repeated setup/);
  assert.match(g.screen(),/Show me a tighter version/);
  assert.match(g.screen(),/at your recorded pace/);
  assert.match(g.screen(),/Let me try again/);
  g.click("vRetryNow");
  assert.equal(g.$("vText").value,"");assert.match(g.screen(),/Review my tighter version/);
  assert.equal(g.session().history[0].answer,original);
  g.click("vKeep");g.click("vNext");
  assert.match(g.screen(),/AI rehearsal/);
  assert.match(g.screen(),/2:30 recorded/);
  assert.equal(g.grades.length,1);
});

test("Discard, re-record, manual stop and leaving a tab cancel their own timers",async()=>{
  const device=microphone(),g=game({device}),ui=startPractice(g,0,0);
  await ui.press("Voice");await ui.press("Record audio");
  await device.advance(85000);ui.press("Discard");
  assert.equal(device.state().deadlines,0);
  await ui.press("Record audio");await device.advance(11100);
  assert.equal(device.state().stops,1);
  await ui.press("Stop");assert.match(ui.hint(),/0:11 recorded/);
  assert.equal(device.state().deadlines,0);
  await ui.press("Re-record");device.hide();await device.advance(180000);
  assert.equal(device.state().stops,3);assert.equal(device.state().tracksStopped,3);
  assert.equal(device.state().transcribed,0);assert.match(ui.hint(),/canceled/);
});

test("Edits label the original recording and clearing the transcript resets the clock",async()=>{
  const device=microphone(),g=game({device}),ui=startPractice(g,3,1);
  await ui.press("Voice");await ui.press("Record audio");await device.advance(78000);
  await ui.press("Stop");await ui.press("Transcribe audio");
  g.answer("I asked the team to review our plan.");
  await g.click("vSubmit");assert.match(g.screen(),/1:18 recorded \(before edits\)/);
  g.click("vRetryNow");await ui.press("Voice");await ui.press("Record audio");
  await device.advance(15000);await ui.press("Stop");await ui.press("Transcribe audio");
  g.answer("");g.answer("I suggested a joint review.");
  await g.click("vSubmit");assert.match(g.screen(),/estimated at 140/);
  assert.doesNotMatch(g.screen(),/0:15 recorded|possible fillers/);
});

test("An already concise answer and unreliable rewrites never produce misleading practice text",async()=>{
  const original="We hired 3 engineers after reviewing the rubric.";
  for(const revision of [original,"We hired 12 engineers.","I hired 3 engineers.","We hired [number].","We hired 3 engineers…",
    original+" And we met a deadline."]){
    const g=game({review:{revision,brevity:"Keep <this> result."}});
    startPractice(g,3,0);g.answer(original);await g.click("vSubmit");
    assert.doesNotMatch(g.screen(),/Show me a tighter version|<this>|hired 12|I hired 3|deadline/);
    assert.match(g.screen(),/Keep &lt;this&gt;/);
    if(revision===original)assert.match(g.screen(),/already concise/);
    assert.equal(g.exam().pending.answer,original);
    g.click("vNext");assert.doesNotMatch(g.screen(),/hired 12|I hired 3|deadline/);
  }
});

test("A past-event prompt overrides the track default, while practical topics stay practical",()=>{
  for(const [track,index,text,key] of [
    [2,2,"Tell me about a time you fixed a serious performance issue.","star"],
    [3,2,"Tell us about something you made that a colleague used.","star"],
    [6,6,"How would you respond to an interruption?","situation"],
    [5,5,"What would you cut to meet the deadline?","technical"],
    [10,5,"How would you gain support from the team?","strategy"]
  ]){
    const g=game();
    g.job.tracks[track].scrolls[index].question=text;
    startPractice(g,track,index);
    assert.equal(g.exam(track).current.paceKey,key);
  }
});

test("The review keeps uncertainty, negations and the candidate's question intact",async()=>{
  for(const [index,answer,revision] of [
    [1,"I would build a dashboard to track conversions.","I built a dashboard."],
    [2,"I did not hire for that group.","I hired for that group."],
    [7,"What would be the biggest risk for the team?","The team would face risks."]
  ]){
    const g=game({review:{revision,brevity:"Trim the opening."}});
    startPractice(g,3,index);g.answer(answer);await g.click("vSubmit");
    assert.doesNotMatch(g.screen(),/Show me a tighter version/);
    assert.equal(g.exam().pending.answer,answer);
  }
});

test("Private rehearsal only trims locally, with no scoring call",()=>{
  const g=game();startPractice(g,3,0);
  g.answer("Um, I paired with the lead. I paired with the lead. We hired 3 engineers.");
  g.self();assert.equal(g.grades.length,0);
  assert.match(g.screen(),/Local edit/);
  assert.match(g.screen(),/paceDraft">I paired with the lead. We hired 3 engineers./);
  assert.equal(g.session().history[0].method,"Self-check");
});

test("A follow-up gets a separate rehearsal without changing the first score",async()=>{
  const g=game({review:{brevity:"Lead with the timeline.",revision:"I met the team."}});
  startPractice(g,3,5);
  g.answer("I met with the project team over three months.");await g.click("vSubmit");
  assert.match(g.screen(),/Follow-up · Aim for 0:30–0:45/);
  g.answer("What I did was meet with the team.");await g.click("vSubmit");
  assert.equal(g.exam().pending.score,85);
  assert.equal(g.exam().pending.probe.paceKey,"followup");
  assert.equal(g.grades[1].rehearsalWords,98);
  assert.equal(g.screen().match(/Communication efficiency/g).length,2);
  assert.match(g.screen(),/Target 1:30/);assert.match(g.screen(),/Target 0:30–0:45/);
});
