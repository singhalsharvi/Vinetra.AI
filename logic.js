let state={name:'',age:'',weight:65,height:175,skill:'Beginner',apiKey:'',vinScore:0,streak:0,sessions:0,lastForm:null,formHistory:[]};

const EQUIPMENT=[
  {name:'SG Cricket Bat',price:'₹1,500–₹5,000',type:'online',icon:'🏏',link:'https://www.amazon.in/s?k=SG+cricket+bat'},
  {name:'Batting Gloves',price:'₹500–₹1,500',type:'online',icon:'🧤',link:'https://www.decathlon.in'},
  {name:'Grip Trainer',price:'₹200–₹800',type:'online',icon:'💪',link:'https://www.amazon.in/s?k=cricket+grip+trainer'},
  {name:'Batting Pads',price:'₹800–₹3,000',type:'online',icon:'🦵',link:'https://www.sportobuddy.com'},
  {name:'Cricket Helmet',price:'₹600–₹2,500',type:'online',icon:'⛑️',link:'https://www.amazon.in/s?k=cricket+helmet'},
  {name:'Jamia Sports Complex',price:'Free–₹2,000/mo',type:'offline',icon:'🏟️',link:'https://maps.google.com/?q=Jamia+Sports+Complex+Delhi'},
  {name:'Delhi Cricket Academy',price:'₹1,500/month',type:'offline',icon:'🎓',link:'https://maps.google.com/?q=Delhi+cricket+academy'},
  {name:'Decathlon Delhi',price:'In-store shopping',type:'offline',icon:'🏬',link:'https://maps.google.com/?q=Decathlon+Delhi'},
];

const LB_MOCK=[
  {name:'Rahul K.',sport:'Cricket',score:91,level:'Elite'},
  {name:'Priya S.',sport:'Cricket',score:84,level:'Pro'},
  {name:'Aryan M.',sport:'Cricket',score:79,level:'Pro'},
  {name:'Sneha T.',sport:'Cricket',score:72,level:'Amateur'},
  {name:'Dev R.',sport:'Cricket',score:65,level:'Amateur'},
];

function init(){
  const saved=localStorage.getItem('vinetra_v2');
  if(saved){state={...state,...JSON.parse(saved)};document.getElementById('onboarding').classList.add('hidden');renderDashboard();renderNutrition();renderRecovery();renderDrills();updateProfileBtn();}
  renderMarket('online');renderLeaderboard();
}

function saveState(){localStorage.setItem('vinetra_v2',JSON.stringify(state));}

function toast(msg){const t=document.getElementById('toast');t.textContent=msg;t.classList.add('show');setTimeout(()=>t.classList.remove('show'),2800);}

function saveProfile(){
  const name=document.getElementById('ob-name').value.trim();
  if(!name){toast('Please enter your name');return;}
  state.name=name;state.age=document.getElementById('ob-age').value||'';
  state.weight=parseFloat(document.getElementById('ob-weight').value)||65;
  state.height=parseFloat(document.getElementById('ob-height').value)||175;
  state.skill=document.getElementById('ob-skill').value;
  const key=document.getElementById('ob-key').value.trim();if(key)state.apiKey=key;
  saveState();document.getElementById('onboarding').classList.add('hidden');
  renderDashboard();renderNutrition();renderRecovery();renderDrills();updateProfileBtn();
  toast('Welcome, '+name+' 🏏');
}

function openProfile(){
  document.getElementById('pr-name').value=state.name;
  document.getElementById('pr-weight').value=state.weight;
  document.getElementById('pr-height').value=state.height;
  document.getElementById('pr-skill').value=state.skill;
  document.getElementById('pr-key').value=state.apiKey;
  document.getElementById('profile-overlay').classList.remove('hidden');
}

function closeProfile(){document.getElementById('profile-overlay').classList.add('hidden');}

function updateProfile(){
  state.name=document.getElementById('pr-name').value.trim()||state.name;
  state.weight=parseFloat(document.getElementById('pr-weight').value)||state.weight;
  state.height=parseFloat(document.getElementById('pr-height').value)||state.height;
  state.skill=document.getElementById('pr-skill').value;
  const key=document.getElementById('pr-key').value.trim();if(key)state.apiKey=key;
  saveState();closeProfile();renderDashboard();renderNutrition();renderRecovery();renderDrills();updateProfileBtn();toast('Profile updated ✓');
}

function updateProfileBtn(){
  const btn=document.getElementById('profile-btn');
  btn.textContent=state.name?state.name.charAt(0).toUpperCase():'A';
}

function resetApp(){if(confirm('Reset all data?')){localStorage.removeItem('vinetra_v2');location.reload();}}

function switchScreen(id){
  document.querySelectorAll('.screen').forEach(s=>s.classList.remove('active'));
  document.querySelectorAll('.nav-item').forEach(n=>n.classList.remove('active'));
  document.getElementById('screen-'+id).classList.add('active');
  document.getElementById('nav-'+id).classList.add('active');
  if(id==='coach')checkApiKey();
}

function switchCoachTab(tab){
  ['chat','nutrition','recovery','drills'].forEach(t=>{
    document.getElementById('tab-'+t).style.display=t===tab?'block':'none';
    document.getElementById('ctab-'+t).classList.toggle('active',t===tab);
  });
}

function renderDashboard(){
  if(state.name)document.getElementById('greeting').textContent='Hey, '+state.name+' 👋';
  animateScore(state.vinScore);
  document.getElementById('streak-display').textContent=state.streak;
  document.getElementById('stat-sessions').textContent=state.sessions;
  document.getElementById('stat-form').textContent=state.lastForm!==null?state.lastForm:'—';
  const formC=state.lastForm!==null?Math.round(state.lastForm*0.6):0;
  const streakC=state.streak*2;
  document.getElementById('bd-form').textContent=state.lastForm!==null?formC:'—';
  document.getElementById('bd-streak').textContent='+'+streakC;
  document.getElementById('bd-consistency').textContent=state.sessions>0?Math.min(state.sessions*5,40)+'%':'—';
  const batting=state.vinScore;const consistency=Math.min(state.sessions*10,100);const fitness=Math.min(state.streak*8,100);
  setTimeout(()=>{
    document.getElementById('fill-bat').style.width=batting+'%';document.getElementById('fill-con').style.width=consistency+'%';document.getElementById('fill-fit').style.width=fitness+'%';
    document.getElementById('prog-bat').textContent=batting+'%';document.getElementById('prog-con').textContent=consistency+'%';document.getElementById('prog-fit').textContent=fitness+'%';
  },300);
}

function animateScore(target){
  const arc=document.getElementById('score-arc');const display=document.getElementById('score-display');
  const c=2*Math.PI*68;const offset=c-(target/100)*c;
  setTimeout(()=>{
    arc.style.strokeDasharray=c;arc.style.strokeDashoffset=offset;
    let count=0;const step=target/60;
    const timer=setInterval(()=>{count=Math.min(count+step,target);display.textContent=Math.round(count);if(count>=target)clearInterval(timer);},16);
  },200);
  const badge=document.getElementById('level-badge');
  if(target<25)badge.textContent='⚡ Rookie';
  else if(target<50)badge.textContent='🥉 Amateur';
  else if(target<75)badge.textContent='🥈 Pro';
  else badge.textContent='🏆 Elite';
}

function calcVinScore(f,s){return Math.min(Math.round(f*0.6+s*2),100);}

function simulateSession(){
  const score=parseInt(document.getElementById('sim-score').value);
  if(isNaN(score)||score<0||score>100){toast('Enter 0–100');return;}
  state.lastForm=score;state.sessions+=1;state.streak+=1;
  state.vinScore=calcVinScore(score,state.streak);
  state.formHistory.push({date:new Date().toISOString(),score});
  saveState();renderDashboard();renderLeaderboard();
  toast(score>=80?'🔥 Excellent form!':score>=60?'👍 Good session!':'⚠️ Check Coach tab for tips');
}

function getLevel(s){if(s<25)return'Rookie';if(s<50)return'Amateur';if(s<75)return'Pro';return'Elite';}

// ══ POSENET / ML5 ══
let poseNet=null,videoStream=null,currentPose=null,liveScoreHistory=[];

async function startCamera(){
  const video=document.getElementById('pose-video');
  const placeholder=document.getElementById('cam-placeholder');
  const startBtn=document.getElementById('start-btn');
  const stopBtn=document.getElementById('stop-btn');
  const snapshotBtn=document.getElementById('snapshot-btn');
  const feedbackCard=document.getElementById('live-feedback-card');
  try{
    toast('Starting camera…');
    videoStream=await navigator.mediaDevices.getUserMedia({video:{facingMode:'user',width:640,height:480},audio:false});
    video.srcObject=videoStream;
    await new Promise(r=>{video.onloadedmetadata=r;});
    video.play();
    const canvas=document.getElementById('pose-canvas');
    canvas.width=video.videoWidth||640;canvas.height=video.videoHeight||480;
    placeholder.style.display='none';video.style.display='block';
    startBtn.disabled=true;stopBtn.disabled=false;
    snapshotBtn.style.display='block';feedbackCard.style.display='block';
    document.getElementById('status-dot').style.background='var(--green)';
    document.getElementById('status-text').textContent='Live · PoseNet';
    if(!window.ml5){
      toast('Loading AI model… first time ~10 sec');
      await loadScript('https://unpkg.com/ml5@0.12.2/dist/ml5.min.js');
    }
    poseNet=window.ml5.poseNet(video,{flipHorizontal:true},()=>{
      toast('PoseNet ready! Stand back so your full body is visible 🏏');
      poseNet.on('pose',results=>{
        if(results.length>0){
          currentPose=results[0].pose;
          drawSkeleton(results[0]);
          const score=calcPoseScore(currentPose);
          document.getElementById('live-score').textContent=score;
          updateJointFeedback(currentPose,score);
          liveScoreHistory.push(score);
          if(liveScoreHistory.length>60)liveScoreHistory.shift();
        }
      });
    });
  }catch(e){toast('Camera error: '+e.message);}
}

function stopCamera(){
  if(videoStream){videoStream.getTracks().forEach(t=>t.stop());videoStream=null;}
  poseNet=null;currentPose=null;liveScoreHistory=[];
  const video=document.getElementById('pose-video');
  video.srcObject=null;video.style.display='none';
  document.getElementById('cam-placeholder').style.display='flex';
  document.getElementById('start-btn').disabled=false;
  document.getElementById('stop-btn').disabled=true;
  document.getElementById('snapshot-btn').style.display='none';
  document.getElementById('live-feedback-card').style.display='none';
  document.getElementById('live-score').textContent='—';
  document.getElementById('status-dot').style.background='var(--text-muted)';
  document.getElementById('status-text').textContent='Camera off';
  const canvas=document.getElementById('pose-canvas');
  canvas.getContext('2d').clearRect(0,0,canvas.width,canvas.height);
}

function loadScript(src){
  return new Promise((res,rej)=>{const s=document.createElement('script');s.src=src;s.onload=res;s.onerror=rej;document.head.appendChild(s);});
}

function drawSkeleton(result){
  const canvas=document.getElementById('pose-canvas');
  const video=document.getElementById('pose-video');
  const ctx=canvas.getContext('2d');
  canvas.width=video.videoWidth||640;canvas.height=video.videoHeight||480;
  ctx.clearRect(0,0,canvas.width,canvas.height);
  if(result.skeleton){
    ctx.strokeStyle='rgba(0,230,118,0.8)';ctx.lineWidth=2.5;
    result.skeleton.forEach(([p1,p2])=>{
      ctx.beginPath();ctx.moveTo(p1.position.x,p1.position.y);ctx.lineTo(p2.position.x,p2.position.y);ctx.stroke();
    });
  }
  result.pose.keypoints.forEach(kp=>{
    if(kp.score>0.3){
      ctx.beginPath();ctx.arc(kp.position.x,kp.position.y,5,0,2*Math.PI);
      ctx.fillStyle=kp.score>0.6?'#00e676':'#ffca28';ctx.fill();
      ctx.strokeStyle='rgba(0,0,0,0.5)';ctx.lineWidth=1;ctx.stroke();
    }
  });
}

function getKP(pose,name){return pose.keypoints.find(k=>k.part===name);}

function angle(a,b,c){
  const ab={x:a.x-b.x,y:a.y-b.y},cb={x:c.x-b.x,y:c.y-b.y};
  const dot=ab.x*cb.x+ab.y*cb.y;
  const mag=Math.sqrt(ab.x**2+ab.y**2)*Math.sqrt(cb.x**2+cb.y**2);
  return Math.round(Math.acos(Math.max(-1,Math.min(1,dot/mag)))*180/Math.PI);
}

function calcPoseScore(pose){
  let score=50;const minConf=0.3;
  const lHip=getKP(pose,'leftHip'),lKnee=getKP(pose,'leftKnee'),lAnkle=getKP(pose,'leftAnkle');
  const lShoulder=getKP(pose,'leftShoulder'),rHip=getKP(pose,'rightHip'),nose=getKP(pose,'nose');
  if(lKnee?.score>minConf&&lHip?.score>minConf&&lAnkle?.score>minConf){
    const kb=angle(lHip.position,lKnee.position,lAnkle.position);
    if(kb>=130&&kb<=165)score+=15;else if(kb>=110)score+=8;else score-=5;
  }
  if(lShoulder?.score>minConf&&lHip?.score>minConf){
    const lean=Math.abs(lShoulder.position.x-lHip.position.x);
    if(lean<40)score+=15;else if(lean<80)score+=8;else score-=5;
  }
  if(nose?.score>minConf&&lShoulder?.score>minConf){
    if(nose.position.y<lShoulder.position.y)score+=10;else score-=5;
  }
  if(lHip?.score>minConf&&rHip?.score>minConf){
    const d=Math.abs(lHip.position.y-rHip.position.y);
    if(d<20)score+=10;else if(d<40)score+=5;else score-=3;
  }
  return Math.max(0,Math.min(100,score));
}

function updateJointFeedback(pose,score){
  const minConf=0.3;
  const lHip=getKP(pose,'leftHip'),lKnee=getKP(pose,'leftKnee'),lAnkle=getKP(pose,'leftAnkle');
  const lShoulder=getKP(pose,'leftShoulder'),nose=getKP(pose,'nose');
  let items=[];
  if(lKnee?.score>minConf&&lHip?.score>minConf&&lAnkle?.score>minConf){
    const kb=angle(lHip.position,lKnee.position,lAnkle.position);
    const ok=kb>=130&&kb<=165;
    items.push({label:'Knee Bend',val:kb+'°',ok,tip:ok?'Perfect stance width':'Bend knees slightly more'});
  }
  if(lShoulder?.score>minConf&&lHip?.score>minConf){
    const lean=Math.abs(lShoulder.position.x-lHip.position.x);const ok=lean<40;
    items.push({label:'Back Posture',val:ok?'Upright':'Leaning',ok,tip:ok?'Great alignment':'Stand straighter'});
  }
  if(nose?.score>minConf&&lShoulder?.score>minConf){
    const ok=nose.position.y<lShoulder.position.y;
    items.push({label:'Head Position',val:ok?'Level':'Low',ok,tip:ok?'Eyes up, watching ball':'Keep head up'});
  }
  items.push({label:'Overall Form',val:score+'/100',ok:score>=65,tip:score>=80?'Excellent stance!':score>=60?'Good, keep refining':'Focus on basics'});
  document.getElementById('joint-feedback').innerHTML=items.map(i=>`
    <div style="display:flex;align-items:center;justify-content:space-between;padding:8px 0;border-bottom:1px solid var(--border);">
      <div style="display:flex;align-items:center;gap:8px;">
        <span>${i.ok?'✅':'⚠️'}</span>
        <div><div style="font-family:'Syne',sans-serif;font-weight:700;font-size:0.8rem;">${i.label}</div><div style="font-size:0.7rem;color:var(--text-muted);">${i.tip}</div></div>
      </div>
      <div style="font-family:'DM Mono',monospace;font-size:0.75rem;color:${i.ok?'var(--green)':'var(--amber)'};">${i.val}</div>
    </div>`).join('');
}

function takeSnapshot(){
  if(!currentPose){toast('Stand in front of camera first');return;}
  const avg=liveScoreHistory.length>0?Math.round(liveScoreHistory.reduce((a,b)=>a+b,0)/liveScoreHistory.length):calcPoseScore(currentPose);
  showAnalysisResult(avg);
}

function showAnalysisResult(score){
  const result=document.getElementById('score-result');result.classList.add('show');
  document.getElementById('result-score').textContent=score;
  setTimeout(()=>{document.getElementById('result-fill').style.width=score+'%';},100);
  let fb='';
  if(score>=85)fb='✅ Excellent batting stance! Posture, knee bend and balance are near-professional. Focus on consistency under match pressure.';
  else if(score>=70)fb='👍 Good form overall. Minor tweaks to knee bend and back alignment will push you to the next level.';
  else if(score>=55)fb='⚠️ Several areas need work. Focus on keeping your back straight and bending your knees. Try shadow batting drills daily.';
  else fb='🚨 Significant form issues. Start with fundamental stance drills in the Coach tab, or visit a Delhi cricket academy in Market Connect.';
  document.getElementById('result-feedback').textContent=fb;
}

function saveAnalysisSession(){
  const score=parseInt(document.getElementById('result-score').textContent);if(isNaN(score))return;
  state.lastForm=score;state.sessions+=1;state.streak+=1;state.vinScore=calcVinScore(score,state.streak);
  saveState();renderDashboard();toast('Session saved! VinScore updated.');switchScreen('dashboard');
}

function checkApiKey(){document.getElementById('api-notice').style.display=state.apiKey?'none':'block';}
function saveApiKey(){const key=document.getElementById('api-key-inp').value.trim();if(!key)return;state.apiKey=key;saveState();checkApiKey();toast('API key saved ✓');}

function quickAsk(q){
  document.getElementById('chat-inp').value=q;
  switchCoachTab('chat');switchScreen('coach');sendMsg();
}

async function sendMsg(){
  const inp = document.getElementById('chat-inp');
  const sendBtn = document.querySelector('.send-btn');
  const msg = inp.value.trim();
  if(!msg) return;

  if(!state.apiKey){
    toast('Add Gemini API key in profile settings');
    return;
  }

  inp.value = '';
  addMsg(msg,'user');
  sendBtn.disabled = true;

  const typing = addTyping();

  try{
    const response = await fetch(
      `https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash:generateContent?key=${state.apiKey}`,
      {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          contents: [
            {
              role: "user",
              parts: [
                {
                  text: `You are an elite cricket coach.
Give specific, actionable advice under 180 words.
Use clean formatting and numbered points when needed.

Question: ${msg}`
                }
              ]
            }
          ],
          generationConfig: {
            temperature: 0.7,
            maxOutputTokens: 600
          }
        })
      }
    );

    const data = await response.json();

    typing.remove();
    sendBtn.disabled = false;

    if(!response.ok){
      addMsg(`⚠️ ${data.error?.message || "API Error"}`,'ai');
      return;
    }

    // 🔥 FIX: combine all response parts
    const parts = data?.candidates?.[0]?.content?.parts || [];
    const aiText = parts.map(p => p.text || '').join('');

    if(aiText){
      addMsg(aiText,'ai');
    } else {
      addMsg("⚠️ No response generated.",'ai');
    }

  } catch(error){
    typing.remove();
    sendBtn.disabled = false;
    addMsg("⚠️ Network error. Check API key.",'ai');
  }
}

function addMsg(text, role){
  const area = document.getElementById('chat-area');
  const div = document.createElement('div');
  div.className = 'msg ' + role;

  if(role === 'ai'){
    let formatted = text
      .replace(/\*\*(.*?)\*\*/g, '<strong>$1</strong>')
      .replace(/\n/g, '<br>');

    div.innerHTML = `
      <div class="msg-hdr">Vinetra Coach</div>
      ${formatted}
    `;
  } else {
    div.textContent = text;
  }

  area.appendChild(div);
  area.scrollTop = area.scrollHeight;
  return div;
}

function addTyping(){
  const area=document.getElementById('chat-area');const div=document.createElement('div');
  div.className='msg typing';div.innerHTML='<div class="typing-dots"><span></span><span></span><span></span></div>';
  area.appendChild(div);area.scrollTop=area.scrollHeight;return div;
}

function renderNutrition(){
  const w=state.weight||65;const beginner=state.skill==='Beginner'||state.skill==='Intermediate';
  const calories=Math.round(w*35+(beginner?200:400));const protein=Math.round(w*1.8);
  const carbs=Math.round(w*5);const water=Math.round(w*0.04*10)/10;
  document.getElementById('nut-profile-note').textContent=`Based on your profile: ${w}kg · ${state.skill} · Cricket player`;
  document.getElementById('nut-grid').innerHTML=`
    <div class="nut-card"><div class="nut-emoji">🔥</div><div class="nut-val">${calories}</div><div class="nut-label">kcal / day</div></div>
    <div class="nut-card"><div class="nut-emoji">🥩</div><div class="nut-val">${protein}g</div><div class="nut-label">Protein</div></div>
    <div class="nut-card"><div class="nut-emoji">🍚</div><div class="nut-val">${carbs}g</div><div class="nut-label">Carbs</div></div>
    <div class="nut-card"><div class="nut-emoji">💧</div><div class="nut-val">${water}L</div><div class="nut-label">Water</div></div>`;
  const meals=[
    {time:'7:00 AM',food:'Oats + banana + 2 boiled eggs + 1 glass milk'},
    {time:'10:00 AM',food:'Almonds + 1 apple or seasonal fruit'},
    {time:'1:00 PM',food:'Dal + 2 rotis + rice + curd + salad'},
    {time:'3:30 PM',food:'Pre-training: banana + peanut butter toast'},
    {time:'Post-Train',food:'Whey protein or paneer + electrolytes'},
    {time:'8:00 PM',food:'Grilled chicken/paneer + vegetables + 1 roti'},
  ];
  document.getElementById('meal-list').innerHTML=meals.map(m=>`<div class="meal-row"><div class="meal-time">${m.time}</div><div class="meal-text">${m.food}</div></div>`).join('');
  document.getElementById('hydration-info').innerHTML=`Drink <strong style="color:var(--green)">${water}L</strong> daily. During training: 500ml before, 250ml every 20 mins, 500ml after. On match day, add electrolytes (coconut water or ORS) to prevent cramps. Dark yellow urine = you're dehydrated — drink immediately.`;
}

function renderRecovery(){
  const steps=[
    {title:'Cool-Down Stretch (10 min)',desc:'Hamstrings, hip flexors, shoulder rotations. Hold 30 sec each. Never skip — prevents next-day soreness.'},
    {title:'Cold Water Foot Soak',desc:'Soak feet and calves for 10 minutes after heavy batting. Reduces inflammation significantly.'},
    {title:'Protein within 30 mins',desc:'Eat 25–30g protein within 30 minutes. Paneer, eggs, or whey shake. This is when muscle repair begins.'},
    {title:'Foam Rolling (5 min)',desc:'Roll quads, hamstrings, and upper back. Focus on tight spots. Breaks lactic acid buildup.'},
    {title:'Sleep 8+ hours',desc:'Growth hormone is released during deep sleep. This is when you actually get stronger.'},
  ];
  document.getElementById('recovery-list').innerHTML=steps.map((s,i)=>`<div class="recovery-row"><div class="rec-num">${i+1}</div><div><div class="rec-title">${s.title}</div><div class="rec-desc">${s.desc}</div></div></div>`).join('');
  document.getElementById('sleep-info').innerHTML=`<strong style="color:var(--text)">Target: 8–9 hours.</strong> Sleep before midnight — 10pm–2am is the most restorative window. Avoid screens 1 hour before bed. On match days, sleep 30 minutes extra the night before. Short 20-min naps (not longer) are fine if needed.`;
  document.getElementById('injury-info').innerHTML=`<strong style="color:var(--red)">Watch for:</strong> Sharp elbow pain during batting (tennis elbow), lower back stiffness after bowling, knee pain from running. If any pain persists beyond 2 days — rest completely. Apply RICE: Rest, Ice, Compress, Elevate. See a physio if pain recurs.`;
}

function renderDrills(){
  const drillMap={
    Beginner:[
      {name:'Shadow Batting',desc:'15 mins daily in front of mirror. Watch elbow, head position, follow-through.',time:'15 min'},
      {name:'Grip Strengthening',desc:'Squeeze tennis ball 3×20 reps each hand. Builds wrist control for all shots.',time:'10 min'},
      {name:'Straight Drive (Wall)',desc:'Stand 2ft from wall, practice straight drives stopping at wall. Trains bat alignment.',time:'10 min'},
      {name:'Tee Batting',desc:'Hit 50 balls off a cone/tee. Focus purely on contact point and timing.',time:'20 min'},
    ],
    Intermediate:[
      {name:'Throwdown Session',desc:'Partner throws from 10m. Play late, watch ball onto bat. 100 balls.',time:'30 min'},
      {name:'Target Batting',desc:'Place cones in gaps. Only score when ball passes between cones. Trains placement.',time:'20 min'},
      {name:'Pull Shot Drill',desc:'Short-pitch throwdowns to right hip. Focus on weight transfer and top-hand control.',time:'15 min'},
      {name:'Running Between Wickets',desc:'Sprint drills: quick singles, calling, backing up. 20 simulated scenarios.',time:'20 min'},
    ],
    Advanced:[
      {name:'Net Analysis',desc:'Film yourself batting, review every 20 balls, make one adjustment, repeat.',time:'45 min'},
      {name:'Decision Drill',desc:'Bowler randomises line/length. Call shot type before ball is released.',time:'30 min'},
      {name:'Pressure Batting',desc:'Set targets: 20 runs in 10 balls in nets. Match-like pressure.',time:'20 min'},
      {name:'Weak Zone',desc:'Identify weakest zone (off stump, short ball) and dedicate 80% of session to it.',time:'40 min'},
    ],
    Professional:[
      {name:'Video Analysis',desc:'Compare shots to international batters. One technical fix per week only.',time:'60 min'},
      {name:'Power Training',desc:'Medicine ball rotational throws, box jumps, single-leg squats. 3×12.',time:'30 min'},
      {name:'Match Simulation',desc:'Full net session treating every ball as a match scenario. No casual hitting.',time:'60 min'},
      {name:'Mental Rehearsal',desc:'Visualise specific match scenarios for 10 mins daily. Science-backed performance boost.',time:'10 min'},
    ],
  };
  const level=state.skill||'Beginner';const drills=drillMap[level]||drillMap['Beginner'];
  document.getElementById('drills-title').textContent='Recommended Drills · '+level;
  document.getElementById('drills-list').innerHTML=drills.map(d=>`
    <div class="recovery-row">
      <div class="rec-num">🏏</div>
      <div><div class="rec-title">${d.name} <span class="tag">${d.time}</span></div><div class="rec-desc">${d.desc}</div></div>
    </div>`).join('');
}

function renderMarket(filter){
  document.getElementById('equip-grid').innerHTML=EQUIPMENT.filter(e=>e.type===filter).map(e=>`
    <div class="equip-card">
      <div class="equip-icon">${e.icon}</div>
      <div class="equip-info"><div class="equip-name">${e.name}</div><div class="equip-price">${e.price}</div><div class="equip-type">${e.type==='online'?'🌐 Online':'📍 In-Person'}</div></div>
      <button class="equip-cta" onclick="window.open('${e.link}','_blank')">${e.type==='online'?'Buy Now':'Directions'}</button>
    </div>`).join('');
}

function filterMarket(type){
  document.getElementById('tog-online').classList.toggle('active',type==='online');
  document.getElementById('tog-offline').classList.toggle('active',type==='offline');
  renderMarket(type);
}

function renderLeaderboard(){
  let entries=[...LB_MOCK];
  if(state.name&&state.vinScore>0)entries.push({name:state.name+' (You)',sport:'Cricket',score:state.vinScore,level:getLevel(state.vinScore),isYou:true});
  entries.sort((a,b)=>b.score-a.score);
  document.getElementById('lb-list').innerHTML=entries.map((e,i)=>`
    <div class="lb-row ${e.isYou?'you':''}">
      <div class="lb-rank">${i===0?'🥇':i===1?'🥈':i===2?'🥉':'#'+(i+1)}</div>
      <div class="lb-avatar">${e.name.charAt(0)}</div>
      <div class="lb-info"><div class="lb-name">${e.name}</div><div class="lb-sport">${e.sport} · ${e.level}</div></div>
      <div class="lb-score">${e.score}</div>
    </div>`).join('');
  const yourRank=entries.findIndex(e=>e.isYou);
  if(yourRank>=0){document.getElementById('your-rank-txt').textContent='#'+(yourRank+1)+' of '+entries.length;document.getElementById('your-score-txt').textContent=state.vinScore;}
  else{document.getElementById('your-rank-txt').textContent='Log a session to rank';document.getElementById('your-score-txt').textContent='—';}
}

function toggleLB(btn){document.querySelectorAll('.lb-tog').forEach(b=>b.classList.remove('active'));btn.classList.add('active');renderLeaderboard();}

init();