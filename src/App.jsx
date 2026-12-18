import { useEffect, useMemo, useState } from "react";
import {
  Activity, ArrowRight, BarChart3, Bell, BookOpen, Check, ChevronDown,
  CircleHelp, ClipboardCheck, Dumbbell, Flag, LayoutDashboard, LogOut,
  Menu, PlayCircle, Settings, ShieldCheck, Target, Trophy, UserRound,
  Users, X, Zap, ArrowUpRight, SkipForward
} from "lucide-react";
import { Area, AreaChart, CartesianGrid, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts";
import { isSupabaseConfigured, supabase } from "./services/supabase";
import { SPORTS, loadProfile, saveOnboarding, saveAssessment, loadAssessments } from "./services/data";

const navItems = [
  ["overview", "Overview", LayoutDashboard],
  ["assessment", "Assessments", ClipboardCheck],
  ["analytics", "Performance analytics", BarChart3],
  ["goals", "Goals & practice", Target],
  ["video", "Video workspace", PlayCircle],
  ["profile", "Player profile", UserRound],
  ["support", "Coach & family", ShieldCheck],
  ["admin", "Administration", Settings],
];
const experienceLevels = ["Beginner", "Developing", "Intermediate", "Advanced"];
const positionOptions = {
  basketball: ["Point Guard", "Shooting Guard", "Small Forward", "Power Forward", "Centre", "Not specified"],
  football: ["Goalkeeper", "Defender", "Midfielder", "Forward", "Not specified"],
  athletics: ["Sprints", "Middle distance", "Long distance", "Jumps", "Throws", "Combined events", "Not specified"],
  tennis: ["Singles", "Doubles", "Not specified"],
  volleyball: ["Setter", "Outside hitter", "Middle blocker", "Opposite", "Libero", "Not specified"],
  flag_football: ["Quarterback", "Centre", "Wide receiver", "Running back", "Defensive back", "Rusher", "Not specified"],
  boxing: ["Orthodox", "Southpaw", "Not specified"],
  karate: ["Kata", "Kumite", "Both", "Not specified"],
};
const assessmentLabels = {
  basketball: ["Shooting", "Ball handling", "Footwork", "Passing", "Game awareness"],
  football: ["First touch", "Passing", "Dribbling", "Movement", "Shooting"],
  athletics: ["Technique", "Acceleration", "Coordination", "Event execution", "Consistency"],
  tennis: ["Serve", "Forehand", "Backhand", "Court movement", "Rally consistency"],
  volleyball: ["Serve", "Passing", "Setting", "Attacking", "Court movement"],
  flag_football: ["Passing", "Receiving", "Route execution", "Agility", "Flag-pull technique"],
  boxing: ["Stance and balance", "Footwork", "Guard position", "Defensive movement", "Technique review"],
  karate: ["Kihon", "Kata", "Stance and balance", "Coordination", "Controlled technique"],
};

function Intro({ onEnter }) {
  const [ready, setReady] = useState(false);
  useEffect(() => {
    const timer = window.setTimeout(() => setReady(true), 4500);
    return () => window.clearTimeout(timer);
  }, []);
  return <section className="intro-screen">
    <video autoPlay muted playsInline className="intro-video"
      onTimeUpdate={e => { const v=e.currentTarget; if(v.duration && v.currentTime/v.duration > .75) setReady(true); }}
      onEnded={() => setReady(true)}>
      <source src="/assets/oma-intro.mp4" type="video/mp4" />
    </video>
    <div className="intro-shade" />
    <div className="intro-top"><b className="brand-mark">OG<span>.</span></b><small>SPORTS INTELLIGENCE PLATFORM</small></div>
    <div className="intro-copy"><p className="eyebrow">BUILT FOR THE NEXT GENERATION</p>
      <h1>OMA'S <span>GAME</span></h1>
      <p>SEE THE GAME. UNDERSTAND THE PLAYER. UNLOCK POTENTIAL.</p>
      <button className={`btn primary ${ready ? "show" : ""}`} onClick={onEnter}>ENTER THE GAME <ArrowUpRight size={15}/></button>
    </div>
    <div className="intro-bottom"><span>01 / PLAYER INTELLIGENCE</span><span>WELCOME TO THE GAME</span><span>LAGOS · NIGERIA</span></div>
    <button className="intro-skip" onClick={onEnter}><SkipForward size={13}/> SKIP INTRO</button>
  </section>;
}

function AuthScreen() {
  const [mode, setMode] = useState("login");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [message, setMessage] = useState("");
  const [busy, setBusy] = useState(false);

  async function submit(e) {
    e.preventDefault();
    setBusy(true); setMessage("");
    try {
      if (mode === "signup") {
        const { data, error } = await supabase.auth.signUp({ email, password });
        if (error) throw error;
        setMessage(data.session
          ? "Account created. You are signed in."
          : "Account created. Check your email for the confirmation link, then return here to sign in.");
      } else {
        const { error } = await supabase.auth.signInWithPassword({ email, password });
        if (error) throw error;
      }
    } catch (err) {
      setMessage(err.message || "Authentication failed.");
    } finally { setBusy(false); }
  }

  async function google() {
    setBusy(true); setMessage("");
    const { error } = await supabase.auth.signInWithOAuth({
      provider: "google",
      options: { redirectTo: window.location.origin },
    });
    if (error) { setMessage(error.message); setBusy(false); }
  }

  return <div className="auth-wrap">
    <div className="auth-brand"><div className="brand-mark">OG<span>.</span></div><span>OMA'S GAME / SPORTS INTELLIGENCE</span></div>
    <div className="auth-card">
      <div className="eyebrow">YOUR PLAYER WORKSPACE</div>
      <h1>{mode === "login" ? "Welcome back." : "Create your account."}</h1>
      <p className="muted">A single workspace for your sport, assessments and development history.</p>
      {!isSupabaseConfigured && <div className="notice warning">Supabase is not configured yet. Add your project URL and publishable/anon key to <code>.env.local</code>, then restart Vite.</div>}
      <form onSubmit={submit}>
        <label>Email address<input type="email" autoComplete="email" value={email} onChange={e=>setEmail(e.target.value)} required placeholder="you@example.com"/></label>
        <label>Password<input type="password" autoComplete={mode==="login"?"current-password":"new-password"} minLength="8" value={password} onChange={e=>setPassword(e.target.value)} required placeholder="At least 8 characters"/></label>
        <button className="btn primary wide" disabled={busy || !isSupabaseConfigured}>{busy ? "Please wait…" : mode==="login" ? "Sign in" : "Create account"} <ArrowRight size={16}/></button>
      </form>
      <div className="auth-divider"><span>OR</span></div>
      <button className="btn secondary wide" onClick={google} disabled={busy || !isSupabaseConfigured}>Continue with Google</button>
      {message && <div className="notice">{message}</div>}
      <p className="auth-switch">{mode==="login"?"New to OMA'S GAME?":"Already have an account?"} <button onClick={()=>{setMode(mode==="login"?"signup":"login");setMessage("");}}>{mode==="login"?"Create an account":"Sign in"}</button></p>
      <p className="fineprint">Use an email account you control. Never share your password or verification links.</p>
    </div>
    <div className="auth-foot">© 2026 OMA'S GAME · PLAYER-FIRST DEVELOPMENT</div>
  </div>;
}

function Onboarding({ user, onComplete }) {
  const [name, setName] = useState(user.user_metadata?.full_name || user.email?.split("@")[0] || "");
  const [sport, setSport] = useState("basketball");
  const [position, setPosition] = useState("Not specified");
  const [experience, setExperience] = useState("Beginner");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const selected = SPORTS.find(s=>s.id===sport);
  async function submit(e) {
    e.preventDefault(); setBusy(true); setError("");
    try {
      const profile = await saveOnboarding(user.id, { displayName: name, sportId: sport, position, experience });
      onComplete(profile);
    } catch (err) { setError(err.message || "Could not save your profile."); }
    finally { setBusy(false); }
  }
  return <div className="onboard-wrap">
    <div className="auth-brand"><div className="brand-mark">OG<span>.</span></div><span>OMA'S GAME / GET STARTED</span></div>
    <form className="onboard-card" onSubmit={submit}>
      <div className="eyebrow">STEP 01 / PLAYER SETUP</div>
      <h1>Choose your game.</h1>
      <p className="muted">Choose one primary sport to personalise your workspace. You can change it later in your profile settings.</p>
      <label>Display name<input value={name} onChange={e=>setName(e.target.value)} required maxLength="60" placeholder="Your display name"/></label>
      <div className="field-label">SELECT YOUR PRIMARY SPORT</div>
      <div className="sport-grid">
        {SPORTS.map(s=><button type="button" key={s.id} className={`sport-choice ${sport===s.id?"selected":""}`} onClick={()=>{setSport(s.id);setPosition("Not specified");}}>
          <span>{s.icon}</span><b>{s.name}</b><small>{s.description}</small>{sport===s.id&&<Check className="choice-check" size={16}/>}
        </button>)}
      </div>
      <div className="form-grid">
        <label>Position / discipline<select value={position} onChange={e=>setPosition(e.target.value)}>{(positionOptions[sport]||["Not specified"]).map(x=><option key={x}>{x}</option>)}</select></label>
        <label>Experience level<select value={experience} onChange={e=>setExperience(e.target.value)}>{experienceLevels.map(x=><option key={x}>{x}</option>)}</select></label>
      </div>
      {error&&<div className="notice error">{error}</div>}
      <button className="btn primary wide" disabled={busy}>{busy?"Saving profile…":"Create my workspace"} <ArrowRight size={16}/></button>
      <p className="fineprint">You can use a display name. We do not need your date of birth or public profile to set up this workspace.</p>
    </form>
  </div>;
}

function AppShell({ user, profile, setProfile, onLogout }) {
  const [page,setPage]=useState("overview");
  const [menu,setMenu]=useState(false);
  const [assessments,setAssessments]=useState([]);
  const [loadError,setLoadError]=useState("");
  const sport=SPORTS.find(s=>s.id===profile.primary_sport_id)||SPORTS[0];
  useEffect(()=>{loadAssessments(user.id,sport.id).then(setAssessments).catch(e=>setLoadError(e.message));},[user.id,sport.id]);
  const pageTitle=navItems.find(x=>x[0]===page)?.[1]||"Overview";
  return <div className="app-shell">
    {menu&&<button className="mobile-backdrop" aria-label="Close menu" onClick={()=>setMenu(false)}/>}
    <aside className={`sidebar ${menu?"open":""}`}>
      <div className="side-brand"><div className="brand-mark">OG<span>.</span></div><div><b>OMA'S GAME</b><small>SPORTS INTELLIGENCE</small></div><button className="icon-btn mobile-close" onClick={()=>setMenu(false)}><X/></button></div>
      <div className="active-sport"><span>{sport.icon}</span><div><small>PRIMARY SPORT</small><b>{sport.name}</b></div><ChevronDown size={15}/></div>
      <div className="nav-label">WORKSPACE</div>
      {navItems.map(([id,label,Icon])=><button key={id} className={`nav-item ${page===id?"active":""}`} onClick={()=>{setPage(id);setMenu(false);}}><Icon size={17}/>{label}</button>)}
      <div className="sidebar-bottom">
        <div className="help-card"><Zap size={17}/><b>Progress, not pressure.</b><p>Build skills with thoughtful practice and review.</p></div>
        <div className="signed-user"><span>{(profile.display_name||"P").slice(0,1).toUpperCase()}</span><div><b>{profile.display_name}</b><small>{user.email}</small></div></div>
        <button className="nav-item logout" onClick={onLogout}><LogOut size={16}/>Sign out</button>
      </div>
    </aside>
    <main className="main-area">
      <header className="topbar"><button className="icon-btn mobile-menu" onClick={()=>setMenu(true)}><Menu/></button><div className="breadcrumb">OMA'S GAME <span>/</span> {pageTitle.toUpperCase()}</div><div className="top-actions"><i/> AUTHENTICATED WORKSPACE <span className="avatar">{(profile.display_name||"P").slice(0,1).toUpperCase()}</span></div></header>
      <div className="page-content">
        {loadError&&<div className="notice warning">Could not load saved assessments: {loadError}</div>}
        {page==="overview"&&<Overview profile={profile} sport={sport} assessments={assessments} onStart={()=>setPage("assessment")}/>}
        {page==="assessment"&&<Assessment user={user} sport={sport} assessments={assessments} setAssessments={setAssessments}/>}
        {page==="analytics"&&<Analytics sport={sport} assessments={assessments}/>}
        {page==="goals"&&<Goals sport={sport}/>}
        {page==="video"&&<VideoWorkspace/>}
        {page==="profile"&&<Profile user={user} profile={profile} setProfile={setProfile}/>}
        {page==="support"&&<SupportPage/>}
        {page==="admin"&&<AdminPage sport={sport} user={user}/>}
      </div>
      <footer className="app-footer">© 2026 OMA'S GAME <span>YOUR SPORT. YOUR PROGRESS.</span><span>VERSION 2.0 · PRIVATE WORKSPACE</span></footer>
    </main>
  </div>;
}

function PageHeading({kicker,title,accent,description,action}) {
  return <div className="page-heading"><div><div className="eyebrow">{kicker}</div><h1>{title} <span>{accent}</span></h1><p className="muted">{description}</p></div>{action}</div>;
}
function Stat({label,value,sub}) { return <div className="stat-card"><small>{label}</small><strong>{value}</strong><span>{sub}</span></div>; }

function Overview({profile,sport,assessments,onStart}) {
  const total=assessments.length;
  const latest=assessments[0];
  const made=assessments.reduce((n,a)=>n+(a.results?.made||0),0);
  const attempted=assessments.reduce((n,a)=>n+(a.results?.confirmed||0),0);
  const accuracy=attempted?Math.round(made/attempted*100):null;
  const chart=assessments.slice(0,7).reverse().map((a,i)=>({session:`${i+1}`,score:a.results?.score??a.results?.made??0}));
  return <>
    <div className="welcome-row"><div><div className="eyebrow">YOUR PLAYER WORKSPACE</div><h1>Welcome, <span>{profile.display_name?.split(" ")[0]}.</span></h1><p className="muted">Your {sport.name} development workspace.</p></div><button className="btn primary" onClick={onStart}>New assessment <ArrowRight size={16}/></button></div>
    <section className="hero-banner"><div><span className="tag">PLAYER DEVELOPMENT / {sport.short}</span><h2>Understand your game.<br/><em>Build your progress.</em></h2><p>{sport.description} Record your own sessions and review your development over time.</p><button className="btn light" onClick={onStart}>Start an assessment <ArrowRight size={15}/></button></div><div className="hero-orbit"><div className="orbit-core">{sport.icon}</div></div></section>
    <div className="section-title"><div><div className="eyebrow">YOUR SNAPSHOT</div><h2>Performance overview</h2></div><small>PERSONAL RECORDS · {total} SAVED</small></div>
    <div className="stats-grid"><Stat label="SAVED ASSESSMENTS" value={total} sub="Your recorded sessions"/><Stat label="CONFIRMED ATTEMPTS" value={attempted} sub="Where applicable"/><Stat label="RECORDED SUCCESS" value={accuracy===null?"—":`${accuracy}%`} sub="Not a player ranking"/><Stat label="PRIMARY SPORT" value={sport.short} sub={sport.name}/></div>
    <div className="two-col"><article className="panel"><div className="panel-head"><div><div className="eyebrow">SESSION HISTORY</div><h3>Recent assessment activity</h3></div><Activity size={18}/></div>
      {chart.length?<div className="chart-wrap"><ResponsiveContainer width="100%" height="100%"><AreaChart data={chart}><defs><linearGradient id="scoreFill" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stopColor="#ff7a32" stopOpacity=".3"/><stop offset="100%" stopColor="#ff7a32" stopOpacity="0"/></linearGradient></defs><CartesianGrid stroke="#293039" strokeDasharray="3 5" vertical={false}/><XAxis dataKey="session" tick={{fill:"#89939d",fontSize:10}} axisLine={false}/><YAxis tick={{fill:"#89939d",fontSize:10}} axisLine={false}/><Tooltip contentStyle={{background:"#171c22",border:"1px solid #38414b",borderRadius:8}}/><Area dataKey="score" stroke="#ff7a32" fill="url(#scoreFill)" strokeWidth={2.5}/></AreaChart></ResponsiveContainer></div>:<div className="empty-state"><BarChart3 size={28}/><b>Your activity will appear here.</b><span>Save an assessment to begin your personal history.</span></div>}
    </article><article className="panel"><div className="panel-head"><div><div className="eyebrow">LATEST RECORD</div><h3>Most recent session</h3></div><ClipboardCheck size={18}/></div>
      {latest?<div className="latest-box"><b>{latest.results?.type||"Assessment"}</b><strong>{new Date(latest.created_at).toLocaleDateString()}</strong><p>{latest.results?.summary||"Assessment saved to your account."}</p></div>:<div className="empty-state"><Target size={28}/><b>No assessments yet.</b><span>Your first record starts when you're ready.</span></div>}
    </article></div>
    <p className="disclaimer">This workspace records user-entered information. It does not provide medical advice, certified coaching, automated technique validation or professional performance rankings.</p>
  </>;
}

function Assessment({user,sport,assessments,setAssessments}) {
  const [values,setValues]=useState({});
  const [notes,setNotes]=useState("");
  const [saving,setSaving]=useState(false);
  const [message,setMessage]=useState("");
  const labels=assessmentLabels[sport.id]||assessmentLabels.basketball;
  const isBasketball=sport.id==="basketball";
  const positions=["Left corner","Left wing","Top of key","Right wing","Right corner"];
  const [attempts,setAttempts]=useState(Array.from({length:25},()=>null));
  const outcomes=["Made","Missed","Uncertain"];
  const [category,setCategory]=useState(labels[0]);
  const confirmed=attempts.filter(x=>x==="Made"||x==="Missed").length;
  const made=attempts.filter(x=>x==="Made").length;
  const summary=isBasketball?`${made} made of ${confirmed} confirmed attempts across the five OG-ST01 positions.`:labels.map(l=>`${l}: ${values[l]||"Not rated"}`).join(" · ");
  async function save() {
    if(isBasketball&&attempts.every(x=>x===null)){setMessage("Record at least one attempt before saving.");return;}
    if(!isBasketball&&Object.keys(values).length===0){setMessage("Record at least one assessment observation before saving.");return;}
    setSaving(true);setMessage("");
    const payload={type:isBasketball?"OG-ST01 · Five-position shooting assessment":`${sport.name} · Skills review`,made,confirmed,missed:attempts.filter(x=>x==="Missed").length,attempts:isBasketball?attempts:undefined,values:isBasketball?undefined:values,notes:notes.trim(),summary};
    try {
      const saved=await saveAssessment(user.id,sport.id,payload);
      setAssessments(prev=>[saved,...prev]);
      setAttempts(Array.from({length:25},()=>null));setValues({});setNotes("");
      setMessage("Assessment saved securely to your account.");
    } catch(e) { setMessage(`Could not save assessment: ${e.message}`); }
    finally { setSaving(false); }
  }
  return <>
    <PageHeading kicker="PLAYER ASSESSMENT" title={sport.name} accent="review." description={isBasketball?"OG-ST01 · Five positions · Five attempts per position.":"Record observations for your selected sport. These are personal records, not certified evaluations."}/>
    <div className="assessment-intro"><span className="tag">{isBasketball?"OG-ST01 PROTOCOL":"SPORT-SPECIFIC SKILLS REVIEW"}</span><h2>{isBasketball?"Five positions. Twenty-five attempts.":"Build a record of your practice."}</h2><p>{isBasketball?"Record each attempt as made, missed or uncertain. You can save a partial session and return to practice another time.":"Select an observation level for each area. Use notes to add context from a supervised practice session."}</p></div>
    {isBasketball?<div className="panel assessment-panel">
      <div className="assessment-progress"><b>Attempt log</b><span>{attempts.filter(Boolean).length} / 25 recorded</span></div>
      {positions.map((p,pi)=><div className="position-block" key={p}><div className="position-title"><b>0{pi+1} / {p}</b><small>{attempts.slice(pi*5,pi*5+5).filter(Boolean).length} of 5 recorded</small></div>
        <div className="attempt-grid">{attempts.slice(pi*5,pi*5+5).map((v,ai)=><div className="attempt-item" key={ai}><span>Attempt {ai+1}</span><div>{outcomes.map(o=><button key={o} className={`outcome ${v===o?"chosen "+o.toLowerCase():""}`} onClick={()=>setAttempts(prev=>prev.map((x,i)=>i===pi*5+ai?o:x))}>{o}</button>)}</div></div>)}</div>
      </div>)}
      <div className="form-label"><label>Session notes<textarea rows="3" value={notes} onChange={e=>setNotes(e.target.value)} placeholder="Optional context about this session…"/></label></div>
      <div className="save-row"><span>{confirmed} confirmed · {attempts.filter(x=>x==="Uncertain").length} uncertain</span><button className="btn primary" onClick={save} disabled={saving}>{saving?"Saving…":"Save assessment"} <ArrowRight size={15}/></button></div>
      {message&&<div className="notice">{message}</div>}
    </div>:<div className="panel assessment-panel">
      <div className="form-grid">
        {labels.map(label=><label className="rating-field" key={label}>{label}<select value={values[label]||""} onChange={e=>setValues(p=>({...p,[label]:e.target.value}))}><option value="">Not recorded</option><option>Needs more practice</option><option>Developing</option><option>Consistent in this session</option></select></label>)}
      </div>
      <label className="form-label">Session notes<textarea rows="4" value={notes} onChange={e=>setNotes(e.target.value)} placeholder="Record observations from your session. Avoid medical or sensitive personal details."/></label>
      <div className="save-row"><span>{Object.keys(values).length} of {labels.length} areas recorded</span><button className="btn primary" onClick={save} disabled={saving}>{saving?"Saving…":"Save assessment"} <ArrowRight size={15}/></button></div>
      {message&&<div className="notice">{message}</div>}
    </div>}
  </>;
}

function Analytics({sport,assessments}) {
  const history=assessments.slice(0,10).reverse().map((a,i)=>({session:`${i+1}`,score:a.results?.made??0}));
  return <><PageHeading kicker="YOUR DEVELOPMENT DATA" title="Performance" accent="analytics." description={`Your saved ${sport.name} records, shown as personal history rather than a comparison with other players.`}/>
    <div className="stats-grid"><Stat label="TOTAL RECORDS" value={assessments.length} sub="Saved assessments"/><Stat label="SPORT" value={sport.short} sub={sport.name}/><Stat label="LATEST RECORD" value={assessments[0]?new Date(assessments[0].created_at).toLocaleDateString():"—"} sub="Most recent assessment"/><Stat label="DATA SOURCE" value="YOU" sub="User-entered observations"/></div>
    <article className="panel"><div className="panel-head"><div><div className="eyebrow">PERSONAL HISTORY</div><h3>Assessment records</h3></div><BarChart3 size={18}/></div>
      {history.length?<div className="chart-wrap large"><ResponsiveContainer width="100%" height="100%"><AreaChart data={history}><CartesianGrid stroke="#293039" strokeDasharray="3 5"/><XAxis dataKey="session" tick={{fill:"#89939d",fontSize:10}}/><YAxis tick={{fill:"#89939d",fontSize:10}}/><Tooltip/><Area dataKey="score" stroke="#ff7a32" fill="#ff7a3222"/></AreaChart></ResponsiveContainer></div>:<div className="empty-state"><BarChart3 size={28}/><b>No saved records yet.</b><span>Complete an assessment to build your history.</span></div>}
    </article>
    <div className="panel table-panel"><h3>Recent records</h3>{assessments.length?<div className="table-scroll"><table><thead><tr><th>ASSESSMENT</th><th>DATE</th><th>SUMMARY</th></tr></thead><tbody>{assessments.map(a=><tr key={a.id}><td>{a.results?.type||"Assessment"}</td><td>{new Date(a.created_at).toLocaleDateString()}</td><td>{a.results?.summary||"Saved record"}</td></tr>)}</tbody></table></div>:<p className="muted">Your assessment history will appear here.</p>}</div>
  </>;
}

function Goals({sport}) {
  const suggestions={
    basketball:["Record a shooting practice session","Review one area of ball handling","Write a short reflection after practice"],
    boxing:["Record a supervised footwork practice","Review stance and balance observations","Set a consistent practice attendance goal"],
    karate:["Record a kata practice reflection","Review stance and balance observations","Set a consistent practice attendance goal"],
  };
  const list=suggestions[sport.id]||["Record one practice session","Choose one skill to review with a coach","Write a short practice reflection"];
  return <><PageHeading kicker="PRACTICE WITH PURPOSE" title="Goals &" accent="practice." description="Use manageable, self-directed goals. A coach or guardian can support your plan where appropriate."/>
    <div className="goal-grid">{list.map((g,i)=><article className="panel goal-card" key={g}><div className="goal-number">0{i+1}</div><h3>{g}</h3><p>Suggested focus for your {sport.name} workspace. Edit the goal to suit your own practice plan.</p><span className="tag">SUGGESTED GOAL</span></article>)}</div>
    <div className="notice">These are planning prompts, not prescribed training programmes. Follow qualified coaching and appropriate safety guidance.</div>
  </>;
}

function VideoWorkspace() {
  const [file,setFile]=useState(null);
  const [url,setUrl]=useState("");
  useEffect(()=>()=>{if(url)URL.revokeObjectURL(url);},[url]);
  function choose(e){const f=e.target.files?.[0];if(!f)return;if(!f.type.startsWith("video/"))return; if(f.size>100*1024*1024){alert("Choose a video under 100 MB for local preview.");return;} if(url)URL.revokeObjectURL(url);setFile(f);setUrl(URL.createObjectURL(f));}
  return <><PageHeading kicker="VIDEO WORKSPACE" title="Video" accent="review." description="Preview a locally selected clip. This prototype does not upload or analyse video."/>
    <div className="panel video-panel"><div className="eyebrow">LOCAL PREVIEW ONLY</div><h3>Choose a practice clip</h3><p className="muted">The video stays in this browser session. It is not sent to Supabase or an AI service.</p><label className="upload-box"><PlayCircle size={30}/><b>{file?file.name:"Select a video file"}</b><small>MP4, MOV or WebM · Maximum 100 MB</small><input type="file" accept="video/*" onChange={choose}/></label>
      {url&&<video className="video-preview" src={url} controls/>}
      <div className="notice warning">Computer-vision analysis, pose estimation and automated coaching feedback are not implemented in this version.</div>
    </div>
  </>;
}

function Profile({user,profile,setProfile}) {
  const [name,setName]=useState(profile.display_name||"");
  const [sport,setSport]=useState(profile.primary_sport_id);
  const [position,setPosition]=useState(profile.sportProfile?.position||"Not specified");
  const [experience,setExperience]=useState(profile.sportProfile?.experience_level||"Beginner");
  const [busy,setBusy]=useState(false);const [message,setMessage]=useState("");
  async function save(e){e.preventDefault();setBusy(true);setMessage("");try{
    const updated=await saveOnboarding(user.id,{displayName:name,sportId:sport,position,experience});
    setProfile(updated);setMessage("Profile updated. Your primary sport workspace has changed.");
  }catch(err){setMessage(err.message);}finally{setBusy(false);}}
  return <><PageHeading kicker="PLAYER SETTINGS" title="Your player" accent="profile." description="Manage your display name and primary sport."/>
    <form className="panel profile-form" onSubmit={save}>
      <label>Display name<input value={name} onChange={e=>setName(e.target.value)} required maxLength="60"/></label>
      <label>Primary sport<select value={sport} onChange={e=>{setSport(e.target.value);setPosition("Not specified");}}>{SPORTS.map(s=><option value={s.id} key={s.id}>{s.name}</option>)}</select></label>
      <label>Position / discipline<select value={position} onChange={e=>setPosition(e.target.value)}>{(positionOptions[sport]||["Not specified"]).map(x=><option key={x}>{x}</option>)}</select></label>
      <label>Experience level<select value={experience} onChange={e=>setExperience(e.target.value)}>{experienceLevels.map(x=><option key={x}>{x}</option>)}</select></label>
      <div className="profile-account"><span>ACCOUNT EMAIL</span><b>{user.email}</b><small>Authentication and password management are handled by Supabase.</small></div>
      <button className="btn primary" disabled={busy}>{busy?"Saving…":"Save profile"} <ArrowRight size={15}/></button>
      {message&&<div className="notice">{message}</div>}
    </form>
  </>;
}


function SupportPage() {
  const cards=[
    ["Player workspace","Keep the athlete in control of personal goals, practice notes and shared records.",["Private player records","Personal development history","Control over shared information"]],
    ["Coach support","Use qualified coaching and human review when interpreting practice observations.",["Review player-submitted records","Provide constructive feedback","Avoid unsupported performance claims"]],
    ["Parent or guardian support","Support young athletes with appropriate visibility, consent and privacy boundaries.",["Discuss recording permissions","Support balanced practice routines","Respect player privacy"]],
  ];
  return <><PageHeading kicker="SUPPORT NETWORK" title="Coach &" accent="family." description="A player-first space for support, consent and responsible review."/>
    <div className="goal-grid">{cards.map(([title,desc,items])=><article className="panel goal-card" key={title}><ShieldCheck color="#ff9a63"/><h3>{title}</h3><p>{desc}</p><ul className="support-list">{items.map(x=><li key={x}>{x}</li>)}</ul></article>)}</div>
    <div className="notice warning">Role-based coach and guardian accounts, invitations and granular sharing permissions are not implemented yet. Do not share account credentials or private player data to simulate these roles.</div>
  </>;
}

function AdminPage({sport,user}) {
  return <><PageHeading kicker="PLATFORM CONFIGURATION" title="Administration" accent="centre." description="Prototype status and implementation boundaries for this workspace."/>
    <div className="two-col">
      <article className="panel"><div className="panel-head"><div><div className="eyebrow">WORKSPACE</div><h3>Current configuration</h3></div><Settings size={18}/></div>
        {[["Signed-in account",user.email],["Primary sport",sport.name],["Frontend","React + Vite"],["Authentication","Supabase Auth"],["Database","Supabase PostgreSQL"]].map(([k,v])=><div className="setting-row" key={k}><span>{k}</span><b>{v}</b></div>)}
      </article>
      <article className="panel"><div className="panel-head"><div><div className="eyebrow">IMPLEMENTATION STATUS</div><h3>System readiness</h3></div><Activity size={18}/></div>
        {[["Frontend dashboard","ACTIVE"],["Email/password auth","CONNECTED"],["Google OAuth","CONFIGURE PROVIDER"],["Supabase persistence","CONNECTED"],["FastAPI backend","NOT IMPLEMENTED"],["Machine learning","NOT IMPLEMENTED"],["Video analysis","NOT IMPLEMENTED"]].map(([k,v])=><div className="setting-row" key={k}><span>{k}</span><b>{v}</b></div>)}
      </article>
    </div>
    <div className="notice">This is a frontend application. Backend business logic, ML inference, automated video analysis, coach/guardian roles and production security review remain separate development milestones.</div>
  </>;
}

export default function App() {
  const [introComplete,setIntroComplete]=useState(false);
  const [session,setSession]=useState(null);
  const [authReady,setAuthReady]=useState(!isSupabaseConfigured);
  const [profile,setProfile]=useState(null);
  const [profileReady,setProfileReady]=useState(false);
  const [profileError,setProfileError]=useState("");
  useEffect(()=>{
    if(!supabase)return;
    supabase.auth.getSession().then(({data})=>{setSession(data.session);setAuthReady(true);});
    const {data:{subscription}}=supabase.auth.onAuthStateChange((_event,next)=>{setSession(next);});
    return ()=>subscription.unsubscribe();
  },[]);
  useEffect(()=>{
    let active=true;
    async function fetchProfile(){
      if(!session?.user){setProfile(null);setProfileReady(true);return;}
      setProfileReady(false);setProfileError("");
      try{const p=await loadProfile(session.user.id);if(active){setProfile(p);setProfileReady(true);}}
      catch(e){if(active){setProfileError(e.message);setProfileReady(true);}}
    }
    fetchProfile();
    return ()=>{active=false;};
  },[session?.user?.id]);
  async function logout(){await supabase.auth.signOut();setProfile(null);}
  if(!introComplete)return <Intro onEnter={()=>setIntroComplete(true)}/>;
  if(!isSupabaseConfigured)return <AuthScreen/>;
  if(!authReady)return <div className="loading-screen"><div className="brand-mark">OG<span>.</span></div><p>Restoring your secure session…</p></div>;
  if(!session)return <AuthScreen/>;
  if(!profileReady)return <div className="loading-screen"><div className="brand-mark">OG<span>.</span></div><p>Loading your player workspace…</p></div>;
  if(profileError)return <div className="loading-screen"><div className="notice error">Could not load your profile: {profileError}. Check your Supabase tables, columns and RLS policies.</div><button className="btn secondary" onClick={logout}>Sign out</button></div>;
  if(!profile)return <Onboarding user={session.user} onComplete={setProfile}/>;
  return <AppShell user={session.user} profile={profile} setProfile={setProfile} onLogout={logout}/>;
}