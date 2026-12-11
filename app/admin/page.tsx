"use client";
import Link from "next/link";
import {useCallback,useEffect,useState} from "react";
import {useRouter} from "next/navigation";
import {createClient} from "@/lib/supabase/client";

type Listing={id:string;title:string;price:number;status:string;campus_name:string;category:string;created_at:string};
type Stats={students:number;listings:number;active:number;removed:number};
export default function Admin(){
 const [items,setItems]=useState<Listing[]>([]);
 const [stats,setStats]=useState<Stats>({students:0,listings:0,active:0,removed:0});
 const [allowed,setAllowed]=useState(false),[loading,setLoading]=useState(true),[error,setError]=useState("Checking administrator access…"),[filter,setFilter]=useState("all"),[busy,setBusy]=useState("");
 const router=useRouter();
 const load=useCallback(async()=>{
  const sb=createClient();
  const {data:{user},error:userError}=await sb.auth.getUser();
  if(userError)throw userError;
  if(!user){router.replace("/login");return}
  const {data:profile,error:profileError}=await sb.from("profiles").select("role").eq("id",user.id).single();
  if(profileError)throw profileError;
  if(!profile||profile.role!=="admin"){setAllowed(false);setError("Access denied. This page is reserved for Campus Soko administrators.");setLoading(false);return}
  setAllowed(true);
  const [listingResult,studentResult]=await Promise.all([
   sb.from("listings").select("id,title,price,status,campus_name,category,created_at").order("created_at",{ascending:false}).limit(200),
   sb.from("profiles").select("id",{count:"exact",head:true})
  ]);
  if(listingResult.error)throw listingResult.error;
  if(studentResult.error)throw studentResult.error;
  const rows=(listingResult.data||[]) as Listing[];
  setItems(rows);
  setStats({students:studentResult.count||0,listings:rows.length,active:rows.filter(x=>x.status==="active").length,removed:rows.filter(x=>x.status==="removed").length});
  setError("");
 },[router]);
 useEffect(()=>{load().catch(e=>setError(e instanceof Error?e.message:"Could not load administrator dashboard.")).finally(()=>setLoading(false))},[load]);
 async function setStatus(id:string,status:"active"|"removed"|"hidden"|"sold"){
  setBusy(id);setError("");
  try{const sb=createClient();const {error}=await sb.from("listings").update({status}).eq("id",id);if(error)throw error;await load()}
  catch(e){setError(e instanceof Error?e.message:"Could not update listing.")}
  finally{setBusy("")}
 }
 async function logout(){const sb=createClient();await sb.auth.signOut();router.replace("/");router.refresh()}
 const visible=items.filter(x=>filter==="all"||x.status===filter);
 const money=(n:number)=>"KSh "+Number(n).toLocaleString("en-KE");
 return <><header className="nav"><div className="container navinner"><Link className="logo" href="/">campus<span>soko.</span></Link><nav className="navlinks"><Link href="/">View marketplace</Link><Link href="/account">My account</Link></nav><button className="btn dark" onClick={logout}>Log out</button></div></header>
 <main className="section"><div className="container">
  <div className="eyebrow">Campus Soko · Platform control</div><h1 style={{fontFamily:"Manrope",color:"var(--green)"}}>Admin dashboard</h1><p className="muted">Manage the marketplace, monitor student activity and keep campus trading safe.</p>
  {error&&<div className="notice" style={{margin:"16px 0"}}>{error}</div>}
  {loading?<div className="empty">Loading administrator dashboard…</div>:allowed&&<>
   <div className="cards" style={{margin:"24px 0"}}>
    {[{label:"Registered accounts",value:stats.students},{label:"Listings loaded",value:stats.listings},{label:"Active listings",value:stats.active},{label:"Removed listings",value:stats.removed}].map(x=><div className="card cardBody" key={x.label}><div className="meta">{x.label}</div><div style={{fontSize:30,fontWeight:800,color:"var(--green)"}}>{x.value.toLocaleString("en-KE")}</div></div>)}
   </div>
   <div className="cards" style={{marginBottom:24}}>
    <Link className="card cardBody" href="/"><strong>🛍️ Marketplace</strong><span className="meta">View the public student marketplace</span></Link>
    <Link className="card cardBody" href="/sell"><strong>＋ Create a listing</strong><span className="meta">Open the listing form</span></Link>
    <Link className="card cardBody" href="/messages"><strong>💬 Messages</strong><span className="meta">Open marketplace conversations</span></Link>
    <Link className="card cardBody" href="/account"><strong>👤 My account</strong><span className="meta">View your account details</span></Link>
   </div>
   <div className="sectionhead"><div><h2>Marketplace listings</h2><p className="muted">Review and manage recently published listings.</p></div><button className="btn" onClick={()=>{setLoading(true);load().catch(e=>setError(e.message)).finally(()=>setLoading(false))}}>Refresh</button></div>
   <div className="filters"><select className="control" value={filter} onChange={e=>setFilter(e.target.value)}><option value="all">All statuses</option><option value="active">Active</option><option value="hidden">Hidden</option><option value="sold">Sold</option><option value="removed">Removed</option></select></div>
   <div className="formCard">{visible.map(x=><div className="row" key={x.id} style={{padding:"14px 0",borderBottom:"1px solid var(--line)",gap:16,flexWrap:"wrap"}}><div style={{flex:1,minWidth:190}}><strong>{x.title}</strong><div className="meta">{x.campus_name} · {x.category} · {money(x.price)}</div><div className="meta">Status: {x.status} · {new Date(x.created_at).toLocaleDateString("en-KE")}</div></div><div className="toolbar" style={{flexWrap:"wrap"}}>{x.status!=="active"&&<button className="btn" disabled={busy===x.id} onClick={()=>setStatus(x.id,"active")}>Restore</button>}{x.status==="active"&&<button className="btn" disabled={busy===x.id} onClick={()=>setStatus(x.id,"hidden")}>Hide</button>}{x.status!=="removed"&&<button className="btn" disabled={busy===x.id} onClick={()=>setStatus(x.id,"removed")}>Remove</button>}</div></div>)}{!visible.length&&<p className="muted">No listings match this filter.</p>}</div>
   <p className="meta" style={{marginTop:18}}>Account totals reflect registered profiles. Listing totals show the latest 200 records loaded.</p>
  </>}
 </div></main></>
}
