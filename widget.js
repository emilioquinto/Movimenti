// movimenti-widget
// Widget per iPhone (app Scriptable). Riceve CFG dal piccolo codice copiato da ⚙︎: qui dentro non c'è nessun dato personale.
const NOTTE=new Color("#0A1226"), BIANCO=Color.white(), VELO=new Color("#FFFFFF",.11), GRIGIO=new Color("#FFFFFF",.68);
const COL={"Casa":"#2F6FD6","Spesa":"#1F9E62","Ristorante":"#E8890C","Mediche":"#E0483E","Bambino":"#D6469A","Cane":"#A86A2C","Sport":"#0E9AB0","Divertimento":"#8A55D6","Viaggi":"#1AA3D9","Abbigliamento Emi":"#B84FC2","Abbigliamento Ele":"#C760A8","Auto Emi":"#56687D","Auto Ele":"#6B7A90","Cell Emi":"#5E6FA3","Cell Ele":"#7383B0","Cura della persona":"#E46A9A","Regali -":"#D9445C","Mutuo":"#2A4F9C","Prestito":"#C99300","Trasferte":"#00A3A3","Stipendio Emi":"#18A058","Stipendio Ele":"#2DB46C","Regali +":"#3BAA5C","Interessi conto deposito":"#0F8F6A","Investimento":"#2F6FD6"};
const SIM={"Casa":"house.fill","Spesa":"cart.fill","Ristorante":"fork.knife","Mediche":"cross.case.fill","Bambino":"figure.and.child.holdinghands","Cane":"pawprint.fill","Sport":"figure.walk","Divertimento":"ticket.fill","Viaggi":"airplane","Abbigliamento Emi":"tshirt.fill","Abbigliamento Ele":"tshirt.fill","Auto Emi":"car.fill","Auto Ele":"car.fill","Cell Emi":"iphone","Cell Ele":"iphone","Cura della persona":"sparkles","Regali -":"gift.fill","Regali +":"gift.fill","Mutuo":"key.fill","Prestito":"banknote.fill","Trasferte":"briefcase.fill","Stipendio Emi":"banknote.fill","Stipendio Ele":"banknote.fill","Interessi conto deposito":"percent","Investimento":"chart.line.uptrend.xyaxis"};
const NASCOSTI=["BPER","PayPal"], FISSE=["Mutuo","Prestito"], GIORNALIERE=["Spesa","Ristorante","Bambino"], MESI=["gennaio","febbraio","marzo","aprile","maggio","giugno","luglio","agosto","settembre","ottobre","novembre","dicembre"];
const p2=n=>String(n).padStart(2,"0"), iso=d=>`${d.getFullYear()}-${p2(d.getMonth()+1)}-${p2(d.getDate())}`;
const eu=v=>CFG.hide?"•••":Math.round(v).toLocaleString("it-IT")+" €";

// ---------- lettura del file Excel (zip + xml), solo ciò che serve ----------
function utf8(b){ let s="", o=[]; for(let i=0;i<b.length;){ const c=b[i++]; let p=c; if(c>=0xF0) p=(c&7)<<18|(b[i++]&63)<<12|(b[i++]&63)<<6|b[i++]&63; else if(c>=0xE0) p=(c&15)<<12|(b[i++]&63)<<6|b[i++]&63; else if(c>=0xC0) p=(c&31)<<6|b[i++]&63; if(p>0xFFFF){ p-=0x10000; o.push(0xD800+(p>>10),0xDC00+(p&1023)); } else o.push(p); if(o.length>4000){ s+=String.fromCharCode.apply(null,o); o=[]; } } return s+String.fromCharCode.apply(null,o); }
function inflate(src,size){ const out=new Uint8Array(size); let op=0, ip=0, bb=0, bn=0;
  const bits=n=>{ while(bn<n){ bb|=src[ip++]<<bn; bn+=8; } const v=bb&((1<<n)-1); bb>>>=n; bn-=n; return v; };
  const tree=l=>{ const c=new Uint16Array(16), of=new Uint16Array(16), s=new Uint16Array(l.length); for(const x of l) c[x]++; c[0]=0; for(let i=1;i<16;i++) of[i]=of[i-1]+c[i-1]; l.forEach((x,i)=>{ if(x) s[of[x]++]=i; }); return {c,s}; };
  const sym=t=>{ let code=0, first=0, idx=0; for(let i=1;i<16;i++){ code|=bits(1); const n=t.c[i]; if(code-n<first) return t.s[idx+code-first]; idx+=n; first=(first+n)<<1; code<<=1; } throw new Error("file Excel non leggibile"); };
  const LB=[3,4,5,6,7,8,9,10,11,13,15,17,19,23,27,31,35,43,51,59,67,83,99,115,131,163,195,227,258], LX=[0,0,0,0,0,0,0,0,1,1,1,1,2,2,2,2,3,3,3,3,4,4,4,4,5,5,5,5,0], DB=[1,2,3,4,5,7,9,13,17,25,33,49,65,97,129,193,257,385,513,769,1025,1537,2049,3073,4097,6145,8193,12289,16385,24577], DX=[0,0,0,0,1,1,2,2,3,3,4,4,5,5,6,6,7,7,8,8,9,9,10,10,11,11,12,12,13,13];
  for(let fin=0;!fin;){ fin=bits(1); const ty=bits(2); if(ty===0){ bb=0; bn=0; const n=src[ip]|src[ip+1]<<8; ip+=4; out.set(src.subarray(ip,ip+n),op); op+=n; ip+=n; continue; } let L,D;
    if(ty===1){ const a=[]; for(let i=0;i<288;i++) a.push(i<144?8:i<256?9:i<280?7:8); L=tree(a); D=tree(new Array(30).fill(5)); }
    else { const nl=bits(5)+257, nd=bits(5)+1, nc=bits(4)+4, cl=new Array(19).fill(0), or=[16,17,18,0,8,7,9,6,10,5,11,4,12,3,13,2,14,1,15]; for(let i=0;i<nc;i++) cl[or[i]]=bits(3); const ct=tree(cl), a=[]; while(a.length<nl+nd){ const s=sym(ct); if(s<16) a.push(s); else { const v=s===16?a[a.length-1]:0; let n=s===16?3+bits(2):s===17?3+bits(3):11+bits(7); while(n--) a.push(v); } } L=tree(a.slice(0,nl)); D=tree(a.slice(nl)); }
    for(;;){ const s=sym(L); if(s<256) out[op++]=s; else if(s===256) break; else { let n=LB[s-257]+bits(LX[s-257]); const ds=sym(D), d=DB[ds]+bits(DX[ds]); while(n--){ out[op]=out[op-d]; op++; } } } }
  return out; }
function zip(b){ const u2=i=>b[i]|b[i+1]<<8, u4=i=>(b[i]|b[i+1]<<8|b[i+2]<<16|b[i+3]<<24)>>>0; let e=b.length-22; while(e>=0&&u4(e)!==0x06054b50) e--; if(e<0) throw new Error("il relay non restituisce il file Excel"); const f={}; let p=u4(e+16);
  for(let n=u2(e+10);n--;){ const nl=u2(p+28), name=utf8(b.subarray(p+46,p+46+nl)); f[name]={m:u2(p+10),c:u4(p+20),s:u4(p+24),o:u4(p+42)}; p+=46+nl+u2(p+30)+u2(p+32); }
  return n=>{ const x=f[n]; if(!x) return ""; const st=x.o+30+u2(x.o+26)+u2(x.o+28), d=b.subarray(st,st+x.c); return utf8(x.m?inflate(d,x.s):d); }; }
const ent=s=>s.replace(/&#(x?)([0-9a-f]+);/gi,(_,x,n)=>String.fromCodePoint(parseInt(n,x?16:10))).replace(/&lt;/g,"<").replace(/&gt;/g,">").replace(/&quot;/g,'"').replace(/&apos;/g,"'").replace(/&amp;/g,"&");
const testo=x=>ent([...x.replace(/<rPh[\s\S]*?<\/rPh>/g,"").matchAll(/<t(?:\s[^>]*)?>([\s\S]*?)<\/t>/g)].map(m=>m[1]).join(""));
function leggi(bytes){ const g=zip(bytes), wb=g("xl/workbook.xml"), rel=g("xl/_rels/workbook.xml.rels"), at=(t,a)=>(t.match(new RegExp(`\\s${a}="([^"]*)"`))||[])[1]||"";
  const ss=[...g("xl/sharedStrings.xml").matchAll(/<si>([\s\S]*?)<\/si>|<si\/>/g)].map(m=>testo(m[1]||""));
  const foglio=n=>{ const s=(wb.match(/<sheet\s[^>]*>/g)||[]).find(x=>ent(at(x,"name"))===n); if(!s) throw new Error("manca il foglio "+n); const r=(rel.match(/<Relationship\s[^>]*>/g)||[]).find(x=>at(x,"Id")===at(s,"r:id")), t=at(r,"Target"), out={};
    const x=g(t[0]==="/"?t.slice(1):"xl/"+t), re=/<c\s([^>]*?)(?:\/>|>([\s\S]*?)<\/c>)/g; let m; while((m=re.exec(x))){ if(!m[2]) continue; const a=" "+m[1], ref=at(a,"r"), ty=at(a,"t"), v=(m[2].match(/<v[^>]*>([\s\S]*?)<\/v>/)||[])[1]; if(ty==="inlineStr") out[ref]=testo(m[2]); else if(v!=null) out[ref]=ty==="s"?ss[+v]:ty==="str"?ent(v):ty==="e"?null:+v; } return out; };
  const data=v=>{ if(typeof v==="number"){ const d=new Date(Date.UTC(1899,11,30)+Math.round(v)*864e5); return d.toISOString().slice(0,10); } const s=String(v||"").trim(); let m=s.match(/^(\d{1,2})\/(\d{1,2})\/(\d{2,4})/); if(m) return `${+m[3]<100?2000+ +m[3]:m[3]}-${p2(m[2])}-${p2(m[1])}`; m=s.match(/^\d{4}-\d\d-\d\d/); return m?m[0]:null; };
  const M=foglio("Movimenti"), I=foglio("Impostazioni"), Z=foglio("Patrimonio"), rows=[], cats=[], att=[], sto=[]; let base=0;
  for(let r=5;r<=5024;r++){ const d=data(M["A"+r]), e=M["E"+r], v=typeof e==="number"?e:parseFloat(String(e||"").replace(",",".")); if(!d||isNaN(v)||!M["B"+r]) continue; rows.push({d,n:String(M["B"+r]).trim(),c:String(M["C"+r]||"").trim(),k:String(M["D"+r]||"").trim(),v:Math.round(v*100)/100}); }
  for(let r=5;r<=31;r++) if(I["B"+r]) cats.push({n:String(I["B"+r]).trim(),t:String(I["D"+r]||"").trim(),b:Math.abs(+I["E"+r]||0)});
  for(let r=5;r<=13;r++) if(I["G"+r]&&!NASCOSTI.includes(String(I["G"+r]).trim())) base+=+I["H"+r]||0;
  for(let r=31;r<=36;r++) if(Z["B"+r]){ const q=Z["C"+r], z=Z["D"+r]; att.push({n:String(Z["B"+r]),q:typeof q==="number"?q:null,v:typeof q==="number"&&typeof z==="number"?q*z:typeof z==="number"?z:+Z["E"+r]||0}); }
  for(let r=58;r<=200;r++){ const d=data(Z["B"+r]), v=Z["C"+r]; if(d&&typeof v==="number"&&d>="2026-01-01") sto.push({d,v}); else if(r>60&&!Z["B"+r]) break; }
  // valore degli investimenti a inizio mese = patrimonio meno conti e carte (stessa regola dell'app)
  const serie=sto.map(p=>({d:p.d,v:Math.round(p.v-base-rows.reduce((a,r)=>r.d<p.d&&!NASCOSTI.includes(r.k)?a+r.v:a,0))}));
  return {rows,cats,att,serie}; }

// ---------- conti: spese più grandi degli ultimi 30 giorni e investimenti ----------
function conti(X,ora){ const oggi=iso(ora), ind=n=>iso(new Date(ora.getFullYear(),ora.getMonth(),ora.getDate()-n)), sp=new Set(X.cats.filter(c=>c.t==="Spesa"&&!FISSE.includes(c.n)).map(c=>c.n)), rec=X.rows.filter(r=>r.d<=oggi&&r.v<0&&sp.has(r.c)), mese=rec.filter(r=>r.d>ind(30)), uso={};
  rec.filter(r=>r.d>ind(90)).forEach(r=>{ uso[r.c]=(uso[r.c]||0)+1; }); const top=Object.keys(uso).sort((a,b)=>uso[b]-uso[a]); GIORNALIERE.concat("Casa").forEach(c=>{ if(!top.includes(c)) top.push(c); });
  const val=X.att.reduce((a,x)=>a+x.v,0), serie=(X.serie||[]).filter(p=>p.d<oggi&&p.v>0).slice(-12).concat(val?[{d:oggi,v:val}]:[]);
  return {spese:mese.slice().sort((a,b)=>a.v-b.v).slice(0,6),tot:-mese.reduce((a,r)=>a+r.v,0),top,val,serie}; }
const FM=FileManager.local(), CACHE=FM.joinPath(FM.documentsDirectory(),"movimenti-dati.json");
async function dati(){ let err=""; try{ const r=new Request(CFG.share+(CFG.share.includes("?")?"&":"?")+"t="+Date.now()); r.timeoutInterval=12; const d=await r.load(), b=Uint8Array.from(d.getBytes()); if(b[0]!==0x50||b[1]!==0x4B) throw new Error("il relay non restituisce il file Excel"); const x=leggi(b); try{ const q=new Request(CFG.share+(CFG.share.includes("?")?"&":"?")+"q=prices&t="+Date.now()); q.timeoutInterval=6; const j=await q.loadJSON(), pz=j.prices||j; x.att.forEach(a=>{ const p=pz[a.n]; if(a.q!=null&&typeof p==="number"&&p>0) a.v=a.q*p; }); }catch(e){}
  const k={rows:x.rows.slice(-1200),cats:x.cats,att:x.att,serie:x.serie,ts:Date.now()}; FM.writeString(CACHE,JSON.stringify(k)); return {P:conti(k,new Date()),ts:k.ts}; }catch(e){ err=e.message||String(e); }
  try{ const k=JSON.parse(FM.readString(CACHE)); return {P:conti(k,new Date()),ts:k.ts,err}; }catch(e){ return {P:null,err}; } }

// ---------- disegno ----------
const LATI=[[950,170,364,382],[920,170,364,382],[890,169,360,379],[870,162,342,358],[840,158,338,354],[800,155,329,345],[730,157,348,351],[660,148,321,324],[0,141,292,311]];
function misure(){ const s=Device.screenSize(), h=Math.max(s.width,s.height), l=LATI.find(x=>h>=x[0]); return {s:l[1],m:l[2],l:l[3]}; }
// grafico ad area: linea chiara, sfumatura sotto, punto su oggi
function grafico(w,h,se){ const D=new DrawContext(); D.size=new Size(w,h); D.opaque=false; D.respectScreenScale=true; if(se.length<2) return D.getImage(); const v=se.map(p=>p.v), lo=Math.min(...v), hi=Math.max(...v), t=x=>new Date(x+"T12:00:00").getTime(), t0=t(se[0].d), t1=t(se[se.length-1].d)||1, X=p=>4+(w-10)*(t(p.d)-t0)/(t1-t0||1), Y=p=>6+(h-14)*(1-(p.v-lo)/(hi-lo||1)), pt=se.map(p=>[X(p),Y(p)]);
  const su=x=>{ let i=1; while(i<pt.length-1&&pt[i][0]<x) i++; const [a,b]=[pt[i-1],pt[i]]; return a[1]+(b[1]-a[1])*Math.max(0,Math.min(1,(x-a[0])/(b[0]-a[0]||1))); };
  for(let x=pt[0][0];x<pt[pt.length-1][0];x+=1){ const y=su(x); for(let i=0;i<14;i++){ D.setFillColor(new Color("#4ADE94",.34*(1-i/14))); D.fillRect(new Rect(x,y+(h-y)*i/14,1,(h-y)/14)); } }
  const l=new Path(); pt.forEach((p,i)=>{ const z=new Point(p[0],p[1]); i?l.addLine(z):l.move(z); }); D.addPath(l); D.setStrokeColor(new Color("#4ADE94")); D.setLineWidth(2.4); D.strokePath(); const u=pt[pt.length-1]; D.setFillColor(BIANCO); D.fillEllipse(new Rect(u[0]-3.5,u[1]-3.5,7,7)); return D.getImage(); }
const base=()=>URLScheme.forRunningScript(), vai=(go,cat)=>base()+(base().includes("?")?"&":"?")+"go="+go+(cat?"&cat="+encodeURIComponent(cat):"");
function T(st,t,f,c,min){ const x=st.addText(String(t)); x.font=f; x.textColor=c||BIANCO; x.lineLimit=1; x.minimumScaleFactor=min||.7; return x; }
function ic(st,n,s,c){ const y=SFSymbol.named(n)||SFSymbol.named("tag.fill"); y.applyFont(Font.semiboldSystemFont(s)); const i=st.addImage(y.image); i.imageSize=new Size(s*1.25,s*1.25); i.tintColor=c||BIANCO; i.resizable=true; return i; }
const F13=Font.semiboldSystemFont(13), F12=Font.semiboldSystemFont(12);
function vecchio(R){ return R.P&&R.err?"dati delle "+new Date(R.ts).toLocaleTimeString("it-IT",{hour:"2-digit",minute:"2-digit"}):""; }
function carta(st,w,h,go){ st.size=new Size(w,h); st.cornerRadius=18; st.backgroundColor=VELO; st.layoutVertically(); st.setPadding(9,12,8,12); if(go) st.url=vai(go); }
function testa(st,w,a,b){ const t=st.addStack(); t.size=new Size(w,17); t.centerAlignContent(); T(t,a,F13,BIANCO,.7); t.addSpacer(6); t.addSpacer(); if(b) T(t,b,F12,GRIGIO,.6); }
// importo in uno spazio fisso: le descrizioni lunghe non lo tagliano mai
function cifra(x,r){ const t=eu(-r.v), b=x.addStack(); b.size=new Size(t.length*7.6+4,17); b.centerAlignContent(); b.addSpacer(); T(b,t,F13,BIANCO,.7); }
function spese(st,R,w,n,passo){ const P=R.P; if(!P||!P.spese.length){ st.addSpacer(); T(st,P?"Nessuna spesa in 30 giorni":"Tocca per aprire",F12,GRIGIO,.6); st.addSpacer(); return; }
  P.spese.slice(0,n).forEach(r=>{ const x=st.addStack(); x.size=new Size(w,passo); x.centerAlignContent(); const k=x.addStack(); k.size=new Size(17,17); k.cornerRadius=6; k.backgroundColor=new Color(COL[r.c]||"#7C8899"); k.centerAlignContent(); ic(k,SIM[r.c]||"tag.fill",9); x.addSpacer(6); T(x,r.n,Font.mediumSystemFont(12.5),BIANCO,.85); x.addSpacer(5); x.addSpacer(); cifra(x,r); }); st.addSpacer(); }
function investimenti(st,R,w,h){ const P=R.P, se=P?P.serie:[], d=se.length>1?se[se.length-1].v-se[0].v:0, mesi=se.length>1?"da "+MESI[+se[0].d.slice(5,7)-1]:""; carta(st,w,h,"riepilogo"); const largo=w>240, W=w-24, val=P&&P.val?eu(P.val):"–", var_=mesi?(CFG.hide?mesi:(d<0?"-":"+")+eu(Math.abs(d))+" "+mesi):"", nota=vecchio(R)||(largo?var_:"");
  testa(st,W,"Investimenti",nota); T(st,val,Font.boldRoundedSystemFont(largo?25:19),BIANCO,.6); const hg=h-17-17-(largo?31:24); const g=st.addStack(); g.size=new Size(W,hg); g.backgroundImage=grafico(W,hg,se); }
function tasto(st,c,w,h){ st.size=new Size(w,h); st.cornerRadius=16; st.backgroundColor=new Color(COL[c]||"#7C8899",.92); st.layoutVertically(); st.centerAlignContent(); st.url=vai("nuovo",c); const a=st.addStack(); a.addSpacer(); ic(a,SIM[c]||"tag.fill",h>58?19:17); a.addSpacer(); st.addSpacer(3); const b=st.addStack(); b.addSpacer(); T(b,c,Font.semiboldSystemFont(11),BIANCO,.5); b.addSpacer(); st.setPadding(4,1,4,1); }
function nuova(st,w,h){ st.size=new Size(w,h); st.cornerRadius=18; st.centerAlignContent(); st.url=vai("nuovo"); const g=new LinearGradient(); g.colors=[new Color("#5B8DFF"),new Color("#6A5BFF")]; g.locations=[0,1]; g.startPoint=new Point(0,0); g.endPoint=new Point(1,1); st.backgroundGradient=g; ic(st,"plus",17); st.addSpacer(7); T(st,"Nuova spesa",Font.boldSystemFont(15)); }
function widget(R,fam){ const W=new ListWidget(), P=R.P, Z=misure(), g=8; W.backgroundColor=NOTTE; W.refreshAfterDate=new Date(Date.now()+15*6e4); const TOP=P?P.top:GIORNALIERE.concat("Casa");
  if(fam==="accessoryInline"){ W.url=vai("nuovo"); T(W,P&&P.val?"Investimenti "+eu(P.val):"Nuova spesa",Font.systemFont(14)); return W; }
  if(fam==="accessoryCircular"){ W.addAccessoryWidgetBackground=true; W.url=vai("nuovo"); const s=W.addStack(); s.addSpacer(); ic(s,"plus",24); s.addSpacer(); return W; }
  if(fam==="accessoryRectangular"){ W.url=vai("nuovo"); T(W,"Spese più grandi",F13); (P?P.spese.slice(0,2):[]).forEach(r=>{ const x=W.addStack(); T(x,r.n,Font.systemFont(13),BIANCO,.8); x.addSpacer(5); x.addSpacer(); cifra(x,r); }); return W; }
  if(fam==="small"){ W.url=vai("nuovo"); W.setPadding(12,12,12,12); const w=Z.s-24, st=W.addStack(); st.size=new Size(w,w-44); st.layoutVertically(); testa(st,w,"Spese più grandi",""); st.addSpacer(3); spese(st,R,w,3,Math.floor((w-66)/3)); W.addSpacer(8); nuova(W.addStack(),w,36); return W; }
  W.setPadding(11,11,11,11); const w=Z.m-22;
  if(fam!=="large"&&fam!=="extraLarge"){ const h=Z.s-22, a=Math.round((w-g)*.53), b=w-a-g, r=W.addStack(); r.spacing=g; const c=r.addStack(); carta(c,a,h,"movimenti"); testa(c,a-24,"Spese più grandi",""); c.addSpacer(3); spese(c,R,a-24,4,Math.floor((h-38)/4)); const d=r.addStack(); d.layoutVertically(); d.spacing=g; nuova(d.addStack(),b,42); investimenti(d.addStack(),R,b,h-42-g); return W; }
  const H=Z.l-22, hn=44, hi=108, ht=52, hs=H-hn-hi-ht-g*3; const n=W.addStack(); n.spacing=g; nuova(n.addStack(),w-hn-g,hn); const ce=n.addStack(); ce.size=new Size(hn,hn); ce.cornerRadius=18; ce.backgroundColor=VELO; ce.centerAlignContent(); ce.url=vai("cerca"); ic(ce,"magnifyingglass",17); W.addSpacer(g);
  const c=W.addStack(); c.spacing=7; TOP.slice(0,4).forEach(x=>tasto(c.addStack(),x,(w-21)/4,ht)); W.addSpacer(g);
  const q=W.addStack(); carta(q,w,hs,"movimenti"); testa(q,w-24,"Spese più grandi",P?eu(P.tot)+" in 30 giorni":""); q.addSpacer(3); const nr=Math.max(1,Math.min(5,Math.floor((hs-37)/20))); spese(q,R,w-24,nr,Math.floor((hs-37)/nr)); W.addSpacer(g);
  investimenti(W.addStack(),R,w,hi); return W; }

// ---------- avvio ----------
async function apri(){ const q=args.queryParameters||{}, wv=new WebView(), chiusa=wv.present(true); try{ await wv.loadURL(CFG.base); const dati={hook:CFG.hook,share:CFG.share,dateFmt:CFG.dateFmt,defConto:CFG.defConto,budget:CFG.bud,xlPath:CFG.xlPath,wa:CFG.wa}; const ok=await wv.evaluateJavaScript(`typeof wStart==="function"?(wStart(${JSON.stringify(dati)},${JSON.stringify(q.go||"nuovo")},${JSON.stringify(q.cat||"")}),1):0`); if(!ok) throw new Error("versione vecchia dell'app: riprova tra un minuto"); }catch(e){ const a=new Alert(); a.title="Movimenti non si apre"; a.message=e.message||String(e); a.addCancelAction("Ok"); await a.present(); } await chiusa; await dati_(); }
const dati_=()=>dati().catch(()=>null);
if(config.runsInWidget||config.runsInAccessoryWidget){ Script.setWidget(widget(await dati(),config.widgetFamily||"medium")); }
else { const F=FM.joinPath(FM.documentsDirectory(),"movimenti-pronto"); if(!FM.fileExists(F)){ const R=await dati(), a=new Alert(); if(R.P&&!R.err){ FM.writeString(F,"1"); a.title="Widget pronto"; a.message="Ho letto Excel. Ora vai nella Home e aggiungi il widget Scriptable."; a.addAction("Fammi vedere"); await a.present(); await widget(R,"medium").presentMedium(); } else { a.title="Excel non si legge"; a.message=R.err||"Riprova tra poco"; a.addCancelAction("Ok"); await a.present(); } } else await apri(); }
Script.complete();
// fine
