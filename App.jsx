import React, { useState, useEffect, useCallback } from "react";

/* ─── CONSTANTS ─────────────────────────────────────────────────────────── */
const COLORS = ["#E8C547","#F4845F","#E05C97","#7B61FF","#4FC4CF","#5CCC8A","#FF6B6B","#F7B731","#00C2FF","#8AFF00"];
const EMOJIS = ["🔥","💪","👏","😮","❤️","🎯"];
const PERIOD_TYPES = { FIXED:"fixed", CUSTOM:"custom", CONTINUOUS:"continuous" };
const FAIL_RULES = { NONE:"none", RESTART:"restart" };
const FIXED_OPTIONS = [21,30,60,90];

const today = () => new Date().toISOString().split("T")[0];
const addDays = (d,n) => { const dt=new Date(d); dt.setDate(dt.getDate()+n); return dt.toISOString().split("T")[0]; };
const daysBetween = (a,b) => Math.round((new Date(b)-new Date(a))/86400000);
const fmtDate = s => s ? s.split("-").reverse().join("/") : "";
const genCode = () => "ORDO-"+Math.random().toString(36).slice(2,6).toUpperCase();
const genId = () => Date.now().toString(36)+Math.random().toString(36).slice(2,5);

function getDayIndex(tracker) {
  const t=today(), start=tracker.currentStart||tracker.startDate;
  if(!start) return null;
  const diff=daysBetween(start,t);
  if(diff<0) return null;
  if(tracker.periodType!==PERIOD_TYPES.CONTINUOUS && diff>=tracker.totalDays) return null;
  return diff;
}

/* ─── STORAGE ───────────────────────────────────────────────────────────── */
const lsGet = key => { try { const v=localStorage.getItem(key); return v?JSON.parse(v):null; } catch { return null; } };
const lsSet = (key,val) => { try { localStorage.setItem(key,JSON.stringify(val)); } catch {} };

async function storageGet(key) {
  try { if(window.storage){ const r=await window.storage.get(key,true); return r?JSON.parse(r.value):null; } } catch {}
  return lsGet(key);
}
async function storageSet(key,val) {
  try { if(window.storage){ await window.storage.set(key,JSON.stringify(val),true); return; } } catch {}
  lsSet(key,val);
}

/* ─── SMALL COMPONENTS ──────────────────────────────────────────────────── */
const Label = ({children}) => <div style={{fontSize:11,color:"#555",fontWeight:700,letterSpacing:1,textTransform:"uppercase",marginBottom:6}}>{children}</div>;
const Spinner = () => <div style={{width:24,height:24,border:"3px solid #222",borderTop:"3px solid #E8C547",borderRadius:"50%",animation:"spin 1s linear infinite"}}/>;
const Pills = ({options,value,onChange,color}) => (
  <div style={{display:"flex",gap:8,flexWrap:"wrap",marginBottom:18}}>
    {options.map(o=>(
      <button key={o.v} onClick={()=>onChange(o.v)} style={{...S.pillBtn,background:value===o.v?color:"#1a1a1a",color:value===o.v?"#111":"#777",fontWeight:value===o.v?800:400}}>{o.l}</button>
    ))}
  </div>
);

/* ─── SPLASH ────────────────────────────────────────────────────────────── */
function Splash({onEnter}) {
  const [name,setName]=useState("");
  return (
    <div style={S.splash}>
      <div style={S.splashInner}>
        <div style={S.splashLogo}>ordo</div>
        <div style={S.splashTag}>discipline, shared.</div>
        <p style={S.splashDesc}>Crie hábitos, acompanhe sua jornada e desafie amigos.</p>
        <input style={S.input} placeholder="Como quer ser chamado?" value={name}
          onChange={e=>setName(e.target.value)}
          onKeyDown={e=>e.key==="Enter"&&name.trim()&&onEnter(name.trim())}/>
        <button style={{...S.btn,background:"#E8C547",color:"#111",width:"100%",opacity:name.trim()?1:0.4}}
          onClick={()=>name.trim()&&onEnter(name.trim())}>Entrar →</button>
      </div>
    </div>
  );
}

/* ─── SETUP MODAL ───────────────────────────────────────────────────────── */
function SetupModal({onSave,onCancel,editing}) {
  const [name,setName]=useState(editing?.name||"");
  const [color,setColor]=useState(editing?.color||COLORS[0]);
  const [period,setPeriod]=useState(editing?.periodType||PERIOD_TYPES.FIXED);
  const [fixedDays,setFixedDays]=useState(editing?.totalDays||60);
  const [customDays,setCustomDays]=useState("");
  const [startDate,setStartDate]=useState(editing?.startDate||today());
  const [endDate,setEndDate]=useState(editing?.endDate||"");
  const [failRule,setFailRule]=useState(editing?.failRule||FAIL_RULES.NONE);
  const [habits,setHabits]=useState(editing?.habits||[{id:genId(),name:""}]);

  const save=()=>{
    if(!name.trim()) return alert("Dê um nome ao tracker!");
    const validH=habits.filter(h=>h.name.trim());
    if(!validH.length) return alert("Adicione ao menos 1 hábito!");
    const days=customDays?parseInt(customDays):fixedDays;
    let totalDays=null, resolvedEnd=endDate;
    if(period===PERIOD_TYPES.FIXED){totalDays=days;resolvedEnd=addDays(startDate,days-1);}
    else if(period===PERIOD_TYPES.CUSTOM){if(!endDate)return alert("Escolha a data fim!");totalDays=daysBetween(startDate,endDate)+1;}
    onSave({id:editing?.id||genId(),name,color,periodType:period,totalDays,startDate,endDate:resolvedEnd||null,
      currentStart:editing?.currentStart||startDate,failRule,habits:validH,checks:editing?.checks||{},restarts:editing?.restarts||0});
  };

  return (
    <div style={S.overlay}>
      <div style={S.modal}>
        <div style={S.modalHead}><span style={S.modalTitle}>{editing?"Editar":"Novo Tracker"}</span><button onClick={onCancel} style={S.closeBtn}>✕</button></div>
        <Label>Nome</Label>
        <input style={S.input} placeholder="Ex: Desafio 60 dias" value={name} onChange={e=>setName(e.target.value)}/>
        <Label>Cor</Label>
        <div style={{display:"flex",gap:8,flexWrap:"wrap",marginBottom:18}}>
          {COLORS.map(c=><div key={c} onClick={()=>setColor(c)} style={{width:26,height:26,borderRadius:"50%",background:c,cursor:"pointer",outline:color===c?`3px solid ${c}`:"3px solid transparent",outlineOffset:2,transition:"all .15s"}}/>)}
        </div>
        <Label>Período</Label>
        <Pills options={[{v:PERIOD_TYPES.FIXED,l:"Fixo"},{v:PERIOD_TYPES.CUSTOM,l:"Livre"},{v:PERIOD_TYPES.CONTINUOUS,l:"Contínuo"}]} value={period} onChange={setPeriod} color={color}/>
        {period===PERIOD_TYPES.FIXED&&<>
          <Label>Dias</Label>
          <div style={{display:"flex",gap:8,flexWrap:"wrap",marginBottom:18}}>
            {FIXED_OPTIONS.map(d=><button key={d} onClick={()=>{setFixedDays(d);setCustomDays("");}} style={{...S.pillBtn,background:fixedDays===d&&!customDays?color:"#222",color:"#fff"}}>{d}d</button>)}
            <input style={{...S.input,width:72,marginBottom:0,padding:"6px 10px"}} placeholder="Outro" type="number" min={1} value={customDays} onChange={e=>setCustomDays(e.target.value)}/>
          </div>
        </>}
        <Label>Início</Label>
        <input style={S.input} type="date" value={startDate} onChange={e=>setStartDate(e.target.value)}/>
        {period===PERIOD_TYPES.CUSTOM&&<><Label>Fim</Label><input style={S.input} type="date" value={endDate} min={startDate} onChange={e=>setEndDate(e.target.value)}/></>}
        <Label>Se falhar…</Label>
        <Pills options={[{v:FAIL_RULES.NONE,l:"Registra e segue"},{v:FAIL_RULES.RESTART,l:"Reinicia Dia 1"}]} value={failRule} onChange={setFailRule} color={color}/>
        <Label>Hábitos</Label>
        {habits.map((h,i)=>(
          <div key={h.id} style={{display:"flex",gap:8,marginBottom:8}}>
            <input style={{...S.input,flex:1,marginBottom:0}} placeholder={`Hábito ${i+1}`} value={h.name} onChange={e=>setHabits(hs=>hs.map(x=>x.id===h.id?{...x,name:e.target.value}:x))}/>
            {habits.length>1&&<button onClick={()=>setHabits(hs=>hs.filter(x=>x.id!==h.id))} style={S.closeBtn}>✕</button>}
          </div>
        ))}
        <button onClick={()=>setHabits(h=>[...h,{id:genId(),name:""}])} style={{...S.pillBtn,background:"#222",color:"#777",marginBottom:22}}>+ hábito</button>
        <div style={{display:"flex",gap:10}}>
          <button onClick={save} style={{...S.btn,background:color,color:"#111",flex:1,fontWeight:800}}>{editing?"Salvar":"Criar"}</button>
          <button onClick={onCancel} style={{...S.btn,background:"#222",color:"#888",flex:1}}>Cancelar</button>
        </div>
      </div>
    </div>
  );
}

/* ─── GROUP MODAL ───────────────────────────────────────────────────────── */
function GroupModal({userName,trackers,onClose}) {
  const [tab,setTab]=useState("create");
  const [groupName,setGroupName]=useState("");
  const [trackerId,setTrackerId]=useState(trackers[0]?.id||"");
  const [joinCode,setJoinCode]=useState("");
  const [joinNick,setJoinNick]=useState(userName);
  const [created,setCreated]=useState(null);
  const [joinResult,setJoinResult]=useState(null);
  const [err,setErr]=useState("");

  const createGroup=async()=>{
    if(!groupName.trim()) return setErr("Nome do grupo obrigatório");
    const tracker=trackers.find(t=>t.id===trackerId);
    if(!tracker) return setErr("Selecione um tracker");
    const c=genCode();
    const group={id:genId(),code:c,name:groupName,createdBy:userName,tracker:{...tracker},
      members:[{id:genId(),name:userName,checks:tracker.checks||{},joinedAt:today()}],
      reactions:{},comments:[],createdAt:today()};
    await storageSet(`group:${c}`,group);
    setCreated(group);setErr("");
  };

  const joinGroup=async()=>{
    if(!joinCode.trim()) return setErr("Digite o código");
    const c=joinCode.trim().toUpperCase();
    const group=await storageGet(`group:${c}`);
    if(!group) return setErr("Grupo não encontrado. Verifique o código.");
    if(group.members.find(m=>m.name.toLowerCase()===joinNick.toLowerCase())) return setErr("Esse nome já está no grupo!");
    group.members.push({id:genId(),name:joinNick,checks:{},joinedAt:today()});
    await storageSet(`group:${c}`,group);
    setJoinResult(group);setErr("");
  };

  const shareLink=c=>{
    const url=`${window.location.origin}?group=${c}`;
    navigator.clipboard?.writeText(url).then(()=>alert("Link copiado!")).catch(()=>alert(`Link: ${url}`));
  };

  return (
    <div style={S.overlay}>
      <div style={S.modal}>
        <div style={S.modalHead}><span style={S.modalTitle}>Grupos</span><button onClick={onClose} style={S.closeBtn}>✕</button></div>
        <div style={{display:"flex",marginBottom:20,borderBottom:"1px solid #222"}}>
          {["create","join"].map(t=>(
            <button key={t} onClick={()=>setTab(t)} style={{flex:1,background:"none",border:"none",color:tab===t?"#E8C547":"#555",fontWeight:700,fontSize:14,padding:"10px 0",cursor:"pointer",borderBottom:tab===t?"2px solid #E8C547":"2px solid transparent"}}>
              {t==="create"?"Criar grupo":"Entrar com código"}
            </button>
          ))}
        </div>
        {tab==="create"&&!created&&<>
          <Label>Nome do grupo</Label>
          <input style={S.input} placeholder="Ex: Turma do desafio 💪" value={groupName} onChange={e=>setGroupName(e.target.value)}/>
          <Label>Tracker base</Label>
          <select style={{...S.input,color:"#fff"}} value={trackerId} onChange={e=>setTrackerId(e.target.value)}>
            {trackers.map(t=><option key={t.id} value={t.id}>{t.name}</option>)}
          </select>
          {err&&<div style={S.err}>{err}</div>}
          <button onClick={createGroup} style={{...S.btn,background:"#E8C547",color:"#111",width:"100%",fontWeight:800}}>Criar grupo</button>
        </>}
        {created&&<div style={S.successBox}>
          <div style={{fontSize:32,marginBottom:6}}>🎉</div>
          <div style={{fontWeight:800,fontSize:18,marginBottom:4}}>Grupo criado!</div>
          <div style={{color:"#888",fontSize:13,marginBottom:12}}>{created.name}</div>
          <div style={S.codeBox}>{created.code}</div>
          <div style={{color:"#666",fontSize:12,margin:"8px 0 16px"}}>Compartilhe o código ou o link</div>
          <button onClick={()=>shareLink(created.code)} style={{...S.btn,background:"#222",color:"#E8C547",width:"100%"}}>📋 Copiar link de convite</button>
        </div>}
        {tab==="join"&&!joinResult&&<>
          <Label>Seu nome no grupo</Label>
          <input style={S.input} placeholder="Como quer ser chamado" value={joinNick} onChange={e=>setJoinNick(e.target.value)}/>
          <Label>Código do grupo</Label>
          <input style={{...S.input,letterSpacing:4,textTransform:"uppercase"}} placeholder="ORDO-XXXX" value={joinCode} onChange={e=>setJoinCode(e.target.value.toUpperCase())}/>
          {err&&<div style={S.err}>{err}</div>}
          <button onClick={joinGroup} style={{...S.btn,background:"#E8C547",color:"#111",width:"100%",fontWeight:800}}>Entrar</button>
        </>}
        {joinResult&&<div style={S.successBox}>
          <div style={{fontSize:32,marginBottom:6}}>✅</div>
          <div style={{fontWeight:800,fontSize:18,marginBottom:4}}>Você entrou!</div>
          <div style={{color:"#888",fontSize:13}}>Bem-vindo ao grupo <strong style={{color:"#fff"}}>{joinResult.name}</strong></div>
        </div>}
      </div>
    </div>
  );
}

/* ─── GROUP VIEW ────────────────────────────────────────────────────────── */
function GroupView({code,userName,onBack}) {
  const [group,setGroup]=useState(null);
  const [loading,setLoading]=useState(true);
  const [comment,setComment]=useState("");

  const load=useCallback(async()=>{
    const g=await storageGet(`group:${code}`);
    setGroup(g);setLoading(false);
  },[code]);

  useEffect(()=>{load();const iv=setInterval(load,8000);return()=>clearInterval(iv);},[load]);

  const me=group?.members?.find(m=>m.name.toLowerCase()===userName.toLowerCase());

  const toggleCheck=async(habitId)=>{
    if(!me||!group) return;
    const t=today();
    const updated=JSON.parse(JSON.stringify(group));
    const member=updated.members.find(m=>m.id===me.id);
    if(!member.checks[t]) member.checks[t]={};
    member.checks[t][habitId]=!member.checks[t][habitId];
    await storageSet(`group:${code}`,updated);setGroup(updated);
  };

  const addReaction=async(emoji,memberId)=>{
    if(!group) return;
    const updated=JSON.parse(JSON.stringify(group));
    if(!updated.reactions[memberId]) updated.reactions[memberId]={};
    if(!updated.reactions[memberId][emoji]) updated.reactions[memberId][emoji]=[];
    const arr=updated.reactions[memberId][emoji];
    const idx=arr.indexOf(userName);
    if(idx>-1) arr.splice(idx,1); else arr.push(userName);
    await storageSet(`group:${code}`,updated);setGroup(updated);
  };

  const sendComment=async()=>{
    if(!comment.trim()||!group) return;
    const updated=JSON.parse(JSON.stringify(group));
    updated.comments=[...(updated.comments||[]),{id:genId(),author:userName,text:comment.trim(),date:today(),ts:Date.now()}];
    await storageSet(`group:${code}`,updated);setGroup(updated);setComment("");
  };

  if(loading) return <div style={S.center}><Spinner/></div>;
  if(!group) return <div style={S.center}><p style={{color:"#555"}}>Grupo não encontrado.</p><button onClick={onBack} style={S.backBtn}>← Voltar</button></div>;

  const tracker=group.tracker;
  const dayIdx=getDayIndex(tracker);

  return (
    <div style={{minHeight:"100vh",background:"#0a0a0a",color:"#fff",fontFamily:"'DM Mono',monospace,sans-serif"}}>
      <div style={S.topBar}>
        <button onClick={onBack} style={S.backBtn}>←</button>
        <div><div style={{fontWeight:800,fontSize:16}}>{group.name}</div><div style={{fontSize:11,color:"#555"}}>{group.members.length} membro{group.members.length>1?"s":""} · {group.code}</div></div>
        <button onClick={()=>{const url=`${window.location.origin}?group=${code}`;navigator.clipboard?.writeText(url).then(()=>alert("Link copiado!"));}} style={{...S.pillBtn,background:"#1a1a1a",color:"#E8C547",fontSize:11}}>🔗 Convidar</button>
      </div>
      <div style={{padding:"0 16px 80px",maxWidth:640,margin:"0 auto"}}>
        <div style={{...S.card,borderLeft:`3px solid ${tracker.color}`,marginBottom:16}}>
          <div style={{color:tracker.color,fontWeight:800,fontSize:15}}>{tracker.name}</div>
          {dayIdx!==null&&<div style={{color:"#555",fontSize:12,marginTop:2}}>Dia {dayIdx+1}{tracker.totalDays?` / ${tracker.totalDays}`:""}</div>}
        </div>
        {group.members.map(member=>{
          const isMe=member.name.toLowerCase()===userName.toLowerCase();
          const t=today();
          const doneToday=tracker.habits.filter(h=>member.checks[t]?.[h.id]).length;
          const pct=tracker.habits.length?Math.round(doneToday/tracker.habits.length*100):0;
          return (
            <div key={member.id} style={{...S.card,marginBottom:14}}>
              <div style={{display:"flex",justifyContent:"space-between",alignItems:"flex-start",marginBottom:10}}>
                <div>
                  <div style={{fontWeight:700,fontSize:15}}>{member.name} {isMe&&<span style={{fontSize:11,color:"#E8C547"}}>(você)</span>}</div>
                  <div style={{fontSize:12,color:"#555",marginTop:1}}>Hoje: {doneToday}/{tracker.habits.length} hábitos</div>
                </div>
                <div style={{fontSize:20,fontWeight:900,color:pct===100?"#5CCC8A":pct>50?"#E8C547":"#444"}}>{pct}%</div>
              </div>
              <div style={{...S.progressBg,marginBottom:10}}><div style={{...S.progressBar,width:`${pct}%`,background:pct===100?"#5CCC8A":tracker.color}}/></div>
              <div style={{display:"flex",flexDirection:"column",gap:7}}>
                {tracker.habits.map(h=>{
                  const checked=member.checks[t]?.[h.id]||false;
                  return (
                    <div key={h.id} onClick={()=>isMe&&toggleCheck(h.id)} style={{display:"flex",alignItems:"center",gap:10,cursor:isMe?"pointer":"default"}}>
                      <div style={{width:20,height:20,borderRadius:5,border:`2px solid ${checked?tracker.color:"#333"}`,background:checked?tracker.color:"transparent",display:"flex",alignItems:"center",justifyContent:"center",fontSize:12,color:"#111",flexShrink:0,transition:"all .15s",fontWeight:900}}>{checked?"✓":""}</div>
                      <span style={{fontSize:13,color:checked?"#fff":"#555"}}>{h.name}</span>
                    </div>
                  );
                })}
              </div>
              <div style={{display:"flex",gap:6,flexWrap:"wrap",marginTop:12}}>
                {EMOJIS.map(emoji=>{
                  const arr=group.reactions[member.id]?.[emoji]||[];
                  const reacted=arr.includes(userName);
                  return <button key={emoji} onClick={()=>!isMe&&addReaction(emoji,member.id)} style={{background:reacted?"#1e1e1e":"#141414",border:`1px solid ${reacted?"#E8C547":"#222"}`,borderRadius:20,padding:"4px 10px",cursor:isMe?"default":"pointer",fontSize:13,color:reacted?"#E8C547":"#666",fontWeight:reacted?700:400}}>{emoji}{arr.length>0?` ${arr.length}`:""}</button>;
                })}
              </div>
            </div>
          );
        })}
        <div style={{...S.card,marginTop:8}}>
          <div style={{fontWeight:700,fontSize:13,color:"#888",marginBottom:12,letterSpacing:1,textTransform:"uppercase"}}>Comentários</div>
          <div style={{display:"flex",flexDirection:"column",gap:10,marginBottom:14}}>
            {!(group.comments||[]).length&&<div style={{color:"#333",fontSize:13}}>Nenhum comentário ainda. Encoraje o grupo! 💬</div>}
            {(group.comments||[]).sort((a,b)=>a.ts-b.ts).map(c=>(
              <div key={c.id} style={{background:"#141414",borderRadius:10,padding:"10px 12px"}}>
                <div style={{fontSize:11,color:"#E8C547",fontWeight:700,marginBottom:3}}>{c.author}</div>
                <div style={{fontSize:13,color:"#ccc"}}>{c.text}</div>
              </div>
            ))}
          </div>
          <div style={{display:"flex",gap:8}}>
            <input style={{...S.input,flex:1,marginBottom:0}} placeholder="Diga algo ao grupo…" value={comment} onChange={e=>setComment(e.target.value)} onKeyDown={e=>e.key==="Enter"&&sendComment()}/>
            <button onClick={sendComment} style={{...S.btn,background:"#E8C547",color:"#111",padding:"0 16px",fontWeight:800}}>→</button>
          </div>
        </div>
      </div>
    </div>
  );
}

/* ─── TRACKER DETAIL ────────────────────────────────────────────────────── */
function TrackerDetail({tracker,onUpdate,onBack,onEdit}) {
  const t=today();
  const dayIdx=getDayIndex(tracker);

  const toggle=(dateStr,habitId)=>{
    const checks={...tracker.checks};
    if(!checks[dateStr]) checks[dateStr]={};
    checks[dateStr][habitId]=!checks[dateStr][habitId];
    onUpdate({...tracker,checks});
  };

  const checkAll=()=>{
    const checks={...tracker.checks};
    if(!checks[t]) checks[t]={};
    tracker.habits.forEach(h=>{checks[t][h.id]=true;});
    onUpdate({...tracker,checks});
  };

  const restart=()=>{
    if(!confirm("Reiniciar do Dia 1?")) return;
    const newStart=today();
    onUpdate({...tracker,currentStart:newStart,checks:{},restarts:(tracker.restarts||0)+1,
      endDate:tracker.periodType===PERIOD_TYPES.FIXED?addDays(newStart,tracker.totalDays-1):tracker.endDate});
  };

  const start=tracker.currentStart||tracker.startDate;
  const total=tracker.periodType===PERIOD_TYPES.CONTINUOUS?Math.max(dayIdx!==null?dayIdx+14:30,30):tracker.totalDays;
  const days=Array.from({length:total},(_,i)=>{const d=addDays(start,i);return{dateStr:d,dayNum:i+1,isToday:d===t,isFuture:d>t};});
  const todayDone=dayIdx!==null&&tracker.habits.every(h=>tracker.checks[t]?.[h.id]);

  return (
    <div style={{minHeight:"100vh",background:"#0a0a0a",color:"#fff",fontFamily:"'DM Mono',monospace,sans-serif",paddingBottom:80}}>
      <div style={S.topBar}>
        <button onClick={onBack} style={S.backBtn}>←</button>
        <div style={{color:tracker.color,fontWeight:900,fontSize:17}}>{tracker.name}</div>
        <button onClick={onEdit} style={{...S.pillBtn,background:"#1a1a1a",color:"#fff",fontSize:12}}>✏️ editar</button>
      </div>
      <div style={{padding:"0 16px",maxWidth:700,margin:"0 auto"}}>
        <div style={{display:"flex",gap:12,flexWrap:"wrap",fontSize:12,color:"#555",marginBottom:20}}>
          {tracker.periodType!==PERIOD_TYPES.CONTINUOUS&&<span>{fmtDate(tracker.startDate)} → {fmtDate(tracker.endDate)}</span>}
          {dayIdx!==null&&<span style={{color:tracker.color,fontWeight:700}}>Dia {dayIdx+1}{tracker.totalDays?` / ${tracker.totalDays}`:""}</span>}
          {tracker.failRule===FAIL_RULES.RESTART&&tracker.restarts>0&&<span style={{color:"#F4845F"}}>🔄 {tracker.restarts} reinício(s)</span>}
        </div>
        {dayIdx!==null&&(
          <div style={{...S.card,borderColor:tracker.color,borderWidth:1,marginBottom:20}}>
            <div style={{fontSize:11,fontWeight:700,letterSpacing:1.5,color:"#555",marginBottom:14,textTransform:"uppercase"}}>hoje · dia {dayIdx+1}</div>
            {tracker.habits.map(h=>{
              const checked=tracker.checks[t]?.[h.id]||false;
              return (
                <div key={h.id} onClick={()=>toggle(t,h.id)} style={{display:"flex",alignItems:"center",gap:12,marginBottom:12,cursor:"pointer"}}>
                  <div style={{width:24,height:24,borderRadius:7,border:`2px solid ${checked?tracker.color:"#333"}`,background:checked?tracker.color:"transparent",display:"flex",alignItems:"center",justifyContent:"center",fontSize:13,color:"#111",flexShrink:0,transition:"all .15s",fontWeight:900}}>{checked?"✓":""}</div>
                  <span style={{fontSize:15,color:checked?"#fff":"#555",transition:"color .15s"}}>{h.name}</span>
                </div>
              );
            })}
            <div style={{display:"flex",gap:8,marginTop:4,flexWrap:"wrap"}}>
              <button onClick={checkAll} style={{...S.pillBtn,background:"#5CCC8A22",color:"#5CCC8A"}}>✓ Completar tudo</button>
              {tracker.failRule===FAIL_RULES.RESTART&&!todayDone&&dayIdx>0&&<button onClick={restart} style={{...S.pillBtn,background:"#F4845F22",color:"#F4845F",border:"1px solid #F4845F44"}}>⚠️ Falhei — Reiniciar</button>}
            </div>
            {todayDone&&<div style={{marginTop:10,fontSize:13,color:"#5CCC8A",fontWeight:700}}>✅ Completo hoje!</div>}
          </div>
        )}
        <div style={{fontSize:11,fontWeight:700,letterSpacing:1.5,color:"#555",marginBottom:10,textTransform:"uppercase"}}>Histórico</div>
        <div style={{overflowX:"auto"}}>
          <table style={{borderCollapse:"separate",borderSpacing:3}}>
            <thead>
              <tr>
                <th style={{minWidth:110,textAlign:"left",paddingRight:10,color:"#333",fontSize:11,fontWeight:400}}/>
                {days.map(d=><th key={d.dateStr} style={{width:26,minWidth:26,fontSize:10,fontWeight:700,background:d.isToday?tracker.color:"transparent",color:d.isToday?"#000":"#444",borderRadius:4,textAlign:"center",padding:"2px 0"}}>{d.dayNum}</th>)}
              </tr>
            </thead>
            <tbody>
              {tracker.habits.map(h=>(
                <tr key={h.id}>
                  <td style={{fontSize:11,color:"#555",paddingRight:10,whiteSpace:"nowrap",overflow:"hidden",textOverflow:"ellipsis",maxWidth:110}}>{h.name}</td>
                  {days.map(d=>{
                    const checked=tracker.checks[d.dateStr]?.[h.id]||false;
                    return <td key={d.dateStr} onClick={()=>!d.isFuture&&toggle(d.dateStr,h.id)} style={{width:26,height:26,borderRadius:5,background:checked?tracker.color:d.isToday?"#1a1a1a":"#111",cursor:d.isFuture?"default":"pointer",opacity:d.isFuture?0.2:1,border:d.isToday?`1px solid ${tracker.color}55`:"1px solid #1a1a1a",textAlign:"center",verticalAlign:"middle",fontSize:11,color:checked?"#000":"transparent",fontWeight:900,userSelect:"none",transition:"all .1s"}}>{checked?"✓":""}</td>;
                  })}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}

/* ─── HOME ──────────────────────────────────────────────────────────────── */
function Home({userName,trackers,setTrackers,onOpenTracker,theme,setTheme}) {
  const [showSetup,setShowSetup]=useState(false);
  const [showGroup,setShowGroup]=useState(false);
  const [joinCode,setJoinCode]=useState("");
  const [viewGroup,setViewGroup]=useState(null);
  const [myGroups,setMyGroups]=useState([]);

  useEffect(()=>{
    const p=new URLSearchParams(window.location.search).get("group");
    if(p) setViewGroup(p.toUpperCase());
  },[]);

  useEffect(()=>{
    (async()=>{
      try {
        const allKeys=[];
        if(window.storage?.list){const res=await window.storage.list("group:").catch(()=>null);if(res?.keys)allKeys.push(...res.keys);}
        for(let i=0;i<localStorage.length;i++){const k=localStorage.key(i);if(k?.startsWith("group:")&&!allKeys.includes(k))allKeys.push(k);}
        const groups=await Promise.all(allKeys.map(k=>storageGet(k)));
        setMyGroups(groups.filter(Boolean).filter(g=>g.members?.some(m=>m.name.toLowerCase()===userName.toLowerCase())));
      } catch {}
    })();
  },[userName,showGroup]);

  const saveTracker=t=>{setTrackers(prev=>{const ex=prev.find(x=>x.id===t.id);return ex?prev.map(x=>x.id===t.id?t:x):[...prev,t];});setShowSetup(false);};
  const deleteTracker=id=>{if(confirm("Excluir tracker?"))setTrackers(prev=>prev.filter(t=>t.id!==id));};

  if(viewGroup) return <GroupView code={viewGroup} userName={userName} onBack={()=>{setViewGroup(null);window.history.replaceState({},"",window.location.pathname);}}/>;

  const isDark=theme==="dark";
  const bg=isDark?"#0a0a0a":"#f2f2f0";
  const fg=isDark?"#fff":"#111";

  return (
    <div style={{minHeight:"100vh",background:bg,color:fg,fontFamily:"'DM Mono',monospace,sans-serif",paddingBottom:80}}>
      {showSetup&&<SetupModal onSave={saveTracker} onCancel={()=>setShowSetup(false)}/>}
      {showGroup&&<GroupModal userName={userName} trackers={trackers} onClose={()=>setShowGroup(false)}/>}
      <div style={{padding:"28px 20px 16px",display:"flex",justifyContent:"space-between",alignItems:"center"}}>
        <div>
          <div style={{fontSize:30,fontWeight:900,letterSpacing:"-1.5px"}}>ordo</div>
          <div style={{fontSize:12,color:"#777",marginTop:1}}>olá, {userName}</div>
        </div>
        <div style={{display:"flex",gap:8,alignItems:"center"}}>
          <button onClick={()=>setTheme(isDark?"light":"dark")} style={{background:"#1a1a1a",border:"none",borderRadius:8,padding:"8px 10px",cursor:"pointer",fontSize:16}}>{isDark?"☀️":"🌙"}</button>
          <button onClick={()=>setShowGroup(true)} style={{...S.pillBtn,background:"#1a1a1a",color:"#888",fontSize:12}}>👥 Grupos</button>
          <button onClick={()=>setShowSetup(true)} style={{...S.pillBtn,background:"#E8C547",color:"#111",fontSize:12,fontWeight:800}}>+ Novo</button>
        </div>
      </div>
      <div style={{padding:"0 16px"}}>
        <div style={{display:"flex",gap:8,marginBottom:20}}>
          <input style={{...S.input,flex:1,marginBottom:0,fontSize:13,letterSpacing:2,textTransform:"uppercase"}} placeholder="ORDO-XXXX · entrar num grupo" value={joinCode} onChange={e=>setJoinCode(e.target.value.toUpperCase())} onKeyDown={e=>e.key==="Enter"&&joinCode.trim()&&setViewGroup(joinCode.trim())}/>
          {joinCode.trim()&&<button onClick={()=>setViewGroup(joinCode.trim())} style={{...S.btn,background:"#E8C547",color:"#111",padding:"0 16px",fontWeight:800}}>→</button>}
        </div>
        {myGroups.length>0&&<>
          <div style={S.sectionLabel}>meus grupos</div>
          {myGroups.map(g=>(
            <div key={g.id} onClick={()=>setViewGroup(g.code)} style={{...S.card,marginBottom:10,cursor:"pointer",display:"flex",justifyContent:"space-between",alignItems:"center"}}>
              <div><div style={{fontWeight:700,fontSize:14}}>{g.name}</div><div style={{fontSize:11,color:"#555",marginTop:2}}>{g.members.length} membros · {g.code}</div></div>
              <span style={{color:"#E8C547",fontSize:18}}>→</span>
            </div>
          ))}
        </>}
        <div style={S.sectionLabel}>meus trackers</div>
        {trackers.length===0
          ?<div style={S.emptyState}><div style={{fontSize:40,marginBottom:8}}>📋</div><div style={{color:"#555",fontSize:14}}>Nenhum tracker ainda.</div><button onClick={()=>setShowSetup(true)} style={{...S.btn,background:"#E8C547",color:"#111",marginTop:16,fontWeight:800}}>Criar primeiro tracker</button></div>
          :trackers.map(t=>{
            const dIdx=getDayIndex(t),td=today();
            const doneToday=t.habits.filter(h=>t.checks[td]?.[h.id]).length;
            const pct=t.periodType!==PERIOD_TYPES.CONTINUOUS&&t.totalDays?Math.round(((dIdx||0)+1)/t.totalDays*100):null;
            return (
              <div key={t.id} onClick={()=>onOpenTracker(t)} style={{...S.card,cursor:"pointer",marginBottom:12,borderLeft:`3px solid ${t.color}`}}>
                <div style={{display:"flex",justifyContent:"space-between",alignItems:"flex-start"}}>
                  <div>
                    <div style={{color:t.color,fontWeight:800,fontSize:16}}>{t.name}</div>
                    <div style={{fontSize:11,color:"#777",marginTop:2}}>{dIdx!==null?`Dia ${dIdx+1}${t.totalDays?` / ${t.totalDays}`:""}`:fmtDate(t.startDate)+" · aguardando início"}</div>
                  </div>
                  <div style={{display:"flex",alignItems:"center",gap:8}}>
                    <div style={{fontSize:13,color:doneToday===t.habits.length&&t.habits.length>0?"#5CCC8A":"#555"}}>{doneToday}/{t.habits.length}</div>
                    <button onClick={e=>{e.stopPropagation();deleteTracker(t.id);}} style={{background:"none",border:"none",color:"#333",cursor:"pointer",fontSize:14}}>🗑</button>
                  </div>
                </div>
                {pct!==null&&<><div style={S.progressBg}><div style={{...S.progressBar,width:`${pct}%`,background:t.color}}/></div><div style={{fontSize:10,color:"#555",textAlign:"right",marginTop:3}}>{pct}%</div></>}
                <div style={{display:"flex",gap:5,flexWrap:"wrap",marginTop:8}}>
                  {t.habits.map(h=><span key={h.id} style={{fontSize:11,padding:"2px 8px",borderRadius:20,background:t.checks[td]?.[h.id]?"#1a1a1a":"#111",color:t.checks[td]?.[h.id]?t.color:"#444",border:`1px solid ${t.checks[td]?.[h.id]?t.color+"44":"#1e1e1e"}`}}>{t.checks[td]?.[h.id]?"✓ ":""}{h.name}</span>)}
                </div>
              </div>
            );
          })
        }
      </div>
    </div>
  );
}

/* ─── ROOT ──────────────────────────────────────────────────────────────── */
export default function App() {
  const [theme,setTheme]=useState(()=>localStorage.getItem("ordo_theme")||"dark");
  const [userName,setUserName]=useState(()=>localStorage.getItem("ordo_user")||"");
  const [trackers,setTrackers]=useState(()=>{try{return JSON.parse(localStorage.getItem("ordo_trackers"))||[];}catch{return [];}});
  const [openTracker,setOpenTracker]=useState(null);
  const [showEdit,setShowEdit]=useState(false);

  useEffect(()=>{if(userName)localStorage.setItem("ordo_user",userName);},[userName]);
  useEffect(()=>{localStorage.setItem("ordo_theme",theme);},[theme]);
  useEffect(()=>{localStorage.setItem("ordo_trackers",JSON.stringify(trackers));},[trackers]);
  useEffect(()=>{if(openTracker){const fresh=trackers.find(t=>t.id===openTracker.id);if(fresh)setOpenTracker(fresh);}},[trackers]);

  const updateTracker=updated=>{setTrackers(prev=>prev.map(t=>t.id===updated.id?updated:t));setOpenTracker(updated);};

  if(!userName) return <Splash onEnter={n=>{setUserName(n);localStorage.setItem("ordo_user",n);}}/>;

  if(openTracker){
    if(showEdit) return <>
      <SetupModal editing={openTracker} onSave={t=>{updateTracker(t);setShowEdit(false);}} onCancel={()=>setShowEdit(false)}/>
      <TrackerDetail tracker={openTracker} onUpdate={updateTracker} onBack={()=>setOpenTracker(null)} onEdit={()=>setShowEdit(true)}/>
    </>;
    return <TrackerDetail tracker={openTracker} onUpdate={updateTracker} onBack={()=>setOpenTracker(null)} onEdit={()=>setShowEdit(true)}/>;
  }

  return <Home userName={userName} trackers={trackers} setTrackers={setTrackers} onOpenTracker={t=>{setOpenTracker(t);setShowEdit(false);}} theme={theme} setTheme={setTheme}/>;
}

/* ─── STYLES ────────────────────────────────────────────────────────────── */
const S={
  splash:{minHeight:"100vh",background:"#0a0a0a",display:"flex",alignItems:"center",justifyContent:"center",fontFamily:"'DM Mono',monospace,sans-serif"},
  splashInner:{width:"100%",maxWidth:360,padding:32,textAlign:"center"},
  splashLogo:{fontSize:56,fontWeight:900,letterSpacing:"-3px",color:"#fff",marginBottom:6},
  splashTag:{fontSize:14,color:"#E8C547",letterSpacing:3,textTransform:"uppercase",marginBottom:16},
  splashDesc:{fontSize:14,color:"#444",marginBottom:28,lineHeight:1.6},
  overlay:{position:"fixed",inset:0,background:"rgba(0,0,0,.92)",display:"flex",alignItems:"center",justifyContent:"center",zIndex:1000,padding:16},
  modal:{background:"#111",borderRadius:20,padding:26,width:"100%",maxWidth:460,maxHeight:"92vh",overflowY:"auto",border:"1px solid #1e1e1e"},
  modalHead:{display:"flex",justifyContent:"space-between",alignItems:"center",marginBottom:22},
  modalTitle:{fontWeight:900,fontSize:18,color:"#fff",fontFamily:"'DM Mono',monospace,sans-serif"},
  closeBtn:{background:"#1a1a1a",border:"none",color:"#666",borderRadius:8,padding:"6px 10px",cursor:"pointer",fontSize:14},
  input:{width:"100%",background:"#161616",border:"1px solid #222",borderRadius:10,padding:"11px 14px",color:"#fff",fontSize:14,marginBottom:16,outline:"none",boxSizing:"border-box",fontFamily:"'DM Mono',monospace,sans-serif"},
  btn:{padding:"12px 20px",borderRadius:12,border:"none",fontWeight:700,cursor:"pointer",fontSize:14,fontFamily:"'DM Mono',monospace,sans-serif"},
  pillBtn:{padding:"8px 16px",borderRadius:20,border:"none",cursor:"pointer",fontSize:13,fontWeight:600,fontFamily:"'DM Mono',monospace,sans-serif",transition:"all .15s"},
  card:{background:"#111",borderRadius:14,padding:18,border:"1px solid #1a1a1a"},
  topBar:{display:"flex",justifyContent:"space-between",alignItems:"center",padding:"20px 16px 16px",borderBottom:"1px solid #141414",marginBottom:20},
  backBtn:{background:"#1a1a1a",border:"none",color:"#888",borderRadius:8,padding:"8px 14px",cursor:"pointer",fontSize:14},
  progressBg:{background:"#1a1a1a",borderRadius:8,height:4,overflow:"hidden",marginTop:10},
  progressBar:{height:"100%",borderRadius:8,transition:"width .4s ease"},
  sectionLabel:{fontSize:10,color:"#333",fontWeight:700,letterSpacing:2,textTransform:"uppercase",marginBottom:10,marginTop:4},
  emptyState:{textAlign:"center",padding:"40px 20px"},
  center:{minHeight:"100vh",display:"flex",flexDirection:"column",alignItems:"center",justifyContent:"center",gap:16},
  successBox:{textAlign:"center",padding:"20px 0"},
  codeBox:{background:"#1a1a1a",border:"1px solid #2a2a2a",borderRadius:12,padding:"14px 20px",fontSize:22,fontWeight:900,letterSpacing:6,color:"#E8C547",display:"inline-block"},
  err:{color:"#F4845F",fontSize:13,marginBottom:12},
};

if(typeof document!=="undefined"){
  const st=document.createElement("style");
  st.textContent=`@keyframes spin{to{transform:rotate(360deg)}} @import url('https://fonts.googleapis.com/css2?family=DM+Mono:wght@400;500&display=swap');`;
  document.head.appendChild(st);
}
