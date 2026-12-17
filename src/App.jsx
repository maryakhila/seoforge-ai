import React, { useMemo, useState } from 'react'
import {
  Activity, Bot, BriefcaseBusiness, Building2, ChartNoAxesCombined, CheckCircle2,
  ChevronDown, CircleDollarSign, ClipboardList, FileText, Gauge, Globe2, LayoutDashboard,
  Link2, Mail, Menu, Plus, Search, Settings, ShieldCheck, Sparkles, Users, X
} from 'lucide-react'
import { supabase, isSupabaseConfigured } from './supabase'

const agents = [
  ['AGT-01','SEO Director / Project Manager','Coordinates projects, reviews work and assigns tasks.','Coordinator'],
  ['AGT-02','Lead Generator / Marketing Agent','Discovers and qualifies business leads using approved data sources.','Growth'],
  ['AGT-03','SEO Strategist / Consultant','Keyword research, competitor analysis and SEO roadmaps.','Strategy'],
  ['AGT-04','SEO / Web Analytics Specialist','Measures traffic, conversions and search performance.','Analytics'],
  ['AGT-05','SEO Specialist / Executive','Handles keyword mapping, on-page work and campaign tasks.','Execution'],
  ['AGT-06','Technical SEO Specialist','Reviews crawlability, indexability, speed and structured data.','Technical'],
  ['AGT-07','SEO Content Writer / Strategist','Plans and drafts search-focused content.','Content'],
  ['AGT-08','Link Building / Digital PR Specialist','Finds link opportunities and prepares outreach drafts.','Off-page']
]
const nav = [
  ['Overview',LayoutDashboard],['Leads',Users],['Clients',Building2],['Proposals',FileText],
  ['Projects',BriefcaseBusiness],['AI Employees',Bot],['Tasks',ClipboardList],
  ['Deliverables',CheckCircle2],['Reports & Analytics',ChartNoAxesCombined],
  ['Billing & Invoices',CircleDollarSign],['Integrations',Link2],['Audit Logs',ShieldCheck]
]
const initialTasks = [
  {id:'TSK-001',title:'Review new lead records',agent:'AGT-02',status:'Needs review',priority:'High'},
  {id:'TSK-002',title:'Prepare initial SEO discovery checklist',agent:'AGT-03',status:'Queued',priority:'Medium'},
  {id:'TSK-003',title:'Check technical SEO baseline',agent:'AGT-06',status:'Waiting for approval',priority:'Medium'}
]

function App(){
  const [active,setActive] = useState('Overview')
  const [mobileOpen,setMobileOpen] = useState(false)
  const [tasks,setTasks] = useState(initialTasks)
  const [query,setQuery] = useState('')
  const [showProposal,setShowProposal] = useState(false)
  const [notice,setNotice] = useState('')
  const [proposal,setProposal] = useState({client:'',website:'',service:'SEO Growth Plan',budget:'750'})
  const filteredTasks = useMemo(()=>tasks.filter(t => `${t.title} ${t.agent} ${t.status}`.toLowerCase().includes(query.toLowerCase())),[tasks,query])

  const addTask = () => {
    const id = `TSK-${String(tasks.length+1).padStart(3,'0')}`
    setTasks([...tasks,{id,title:'New task — define scope',agent:'AGT-01',status:'Queued',priority:'Medium'}])
    setNotice('Task added to the local task queue. Connect Supabase to persist it.')
  }
  const createProposal = async (e) => {
    e.preventDefault()
    if (!proposal.client.trim()) { setNotice('Please enter a client name.'); return }
    if (supabase) {
      const { error } = await supabase.from('proposals').insert([{
        client_name: proposal.client, website: proposal.website || null,
        service_name: proposal.service, amount: Number(proposal.budget), status: 'draft'
      }])
      if (error) { setNotice(`Could not save proposal: ${error.message}`); return }
      setNotice('Proposal draft saved to Supabase.')
    } else {
      setNotice('Proposal preview created locally. Configure Supabase to save it permanently and enable PDF/email workflows.')
    }
    setShowProposal(false)
  }

  const content = () => {
    if(active==='Overview') return <Overview tasks={tasks} onProposal={()=>setShowProposal(true)} />
    if(active==='AI Employees') return <Agents />
    if(active==='Tasks') return <Tasks tasks={filteredTasks} query={query} setQuery={setQuery} addTask={addTask}/>
    if(active==='Proposals') return <Proposals onCreate={()=>setShowProposal(true)} />
    if(active==='Integrations') return <Integrations configured={isSupabaseConfigured}/>
    if(active==='Billing & Invoices') return <Billing />
    if(active==='Reports & Analytics') return <Reports />
    if(active==='Leads') return <SimplePage title="Lead Generation" desc="Capture, qualify and manage real business leads. Connect the Apify actor and save verified results to your database." action="Connect Apify integration"/>
    if(active==='Clients') return <SimplePage title="Client Management" desc="Manage client accounts, project access, onboarding status and contact details."/>
    if(active==='Projects') return <SimplePage title="Projects" desc="Approved client projects appear here. Project execution should start only after client approval."/>
    if(active==='Deliverables') return <SimplePage title="Deliverables" desc="Review SEO reports, content drafts, technical recommendations and approved published work."/>
    return <SimplePage title="Audit Logs" desc="A production deployment should record every agent action, API call, approval and failure with timestamps."/>
  }

  return <div className="app-shell">
    <aside className={`sidebar ${mobileOpen?'open':''}`}>
      <div className="brand"><div className="brand-mark"><Sparkles size={19}/></div><div><b>SEOForge</b><span>AI AGENCY OS</span></div><button className="mobile-close" onClick={()=>setMobileOpen(false)}><X size={18}/></button></div>
      <div className="workspace"><div className="workspace-icon">S</div><div><b>SEOForge Agency</b><small>Super Admin workspace</small></div><ChevronDown size={15}/></div>
      <div className="nav-label">WORKSPACE</div>
      <nav>{nav.map(([label,Icon])=><button key={label} className={`nav-item ${active===label?'selected':''}`} onClick={()=>{setActive(label);setMobileOpen(false)}}><Icon size={17}/><span>{label}</span>{label==='Tasks'&&<i>{tasks.length}</i>}</button>)}</nav>
      <div className="sidebar-bottom"><div className="status-dot"></div><span>Agency systems</span><b>Setup</b><button onClick={()=>setActive('Integrations')}><Settings size={16}/></button></div>
      <div className="profile"><div className="avatar">SA</div><div><b>Super Admin</b><small>Owner account</small></div><ChevronDown size={15}/></div>
    </aside>
    {mobileOpen&&<div className="scrim" onClick={()=>setMobileOpen(false)} />}
    <main className="main">
      <header className="topbar"><button className="mobile-menu" onClick={()=>setMobileOpen(true)}><Menu/></button><div className="crumb">Workspace <span>/</span> <b>{active}</b></div><div className="top-actions"><div className={`connection ${isSupabaseConfigured?'connected':''}`}><span/>{isSupabaseConfigured?'Database connected':'Demo mode'}</div><button className="icon-btn"><Activity size={17}/></button><div className="avatar small">SA</div></div></header>
      <section className="page">{content()}</section>
    </main>
    {showProposal&&<div className="modal-backdrop"><form className="modal" onSubmit={createProposal}><div className="modal-head"><div><span className="eyebrow">SALES WORKFLOW</span><h2>Create proposal</h2></div><button type="button" className="icon-btn" onClick={()=>setShowProposal(false)}><X/></button></div><label>Client / business name<input value={proposal.client} onChange={e=>setProposal({...proposal,client:e.target.value})} placeholder="Example: Northstar Dental" required/></label><label>Website<input value={proposal.website} onChange={e=>setProposal({...proposal,website:e.target.value})} placeholder="https://example.com"/></label><label>Service package<select value={proposal.service} onChange={e=>setProposal({...proposal,service:e.target.value})}><option>SEO Growth Plan</option><option>Local SEO Plan</option><option>E-commerce SEO Plan</option><option>Technical SEO Plan</option></select></label><label>Proposed monthly amount (USD)<input type="number" min="0" value={proposal.budget} onChange={e=>setProposal({...proposal,budget:e.target.value})}/></label><p className="muted small-note">This creates a draft record. PDF generation and Gmail sending require the server-side integrations to be configured.</p><div className="modal-actions"><button type="button" className="btn secondary" onClick={()=>setShowProposal(false)}>Cancel</button><button className="btn primary" type="submit">Create draft <Plus size={16}/></button></div></form></div>}
    {notice&&<div className="toast" onClick={()=>setNotice('')}>{notice}<button><X size={14}/></button></div>}
  </div>
}

function PageHeader({eyebrow,title,desc,action,onAction}){return <div className="page-heading"><div><div className="eyebrow">{eyebrow}</div><h1>{title}</h1><p>{desc}</p></div>{action&&<button className="btn primary" onClick={onAction}><Plus size={16}/>{action}</button>}</div>}
function Overview({tasks,onProposal}){
 return <><PageHeader eyebrow="AGENCY OVERVIEW" title="Good morning, Admin" desc="Your autonomous SEO agency workspace at a glance." action="New proposal" onAction={onProposal}/>
 <div className="welcome"><div><div className="welcome-tag"><Sparkles size={14}/> AUTONOMOUS WORKFLOW</div><h2>One workspace. Eight AI specialists.</h2><p>Monitor leads, client projects, agent activity and revenue from one control center.</p></div><div className="welcome-art"><div className="orb orb1"></div><div className="orb orb2"></div><Bot size={65}/><span>AGENT NETWORK</span></div></div>
 <div className="stats-grid"><Stat icon={Building2} label="Active clients" value="—" note="Connect client records" /><Stat icon={CircleDollarSign} label="Monthly recurring revenue" value="$—" note="Connect Stripe billing"/><Stat icon={Users} label="New leads" value="—" note="Connect Apify data"/><Stat icon={Gauge} label="Agent tasks" value={tasks.length} note="Local preview queue"/></div>
 <div className="content-grid"><div className="panel"><div className="panel-head"><div><h3>Agent workforce</h3><p>Eight defined AI employee roles</p></div><span className="subtle-link">8 TOTAL</span></div><div className="mini-agents">{agents.slice(0,4).map(a=><div className="mini-agent" key={a[0]}><div className="agent-avatar"><Bot size={17}/></div><div><b>{a[1]}</b><small>{a[0]} · {a[3]}</small></div><span className="pill neutral">Configured</span></div>)}</div><div className="panel-foot">+ 4 more specialists in AI Employees</div></div><div className="panel"><div className="panel-head"><div><h3>Task activity</h3><p>Latest workflow items</p></div><span className="live"><i/> LIVE VIEW</span></div>{tasks.slice(0,4).map(t=><div className="activity-row" key={t.id}><div className="activity-icon"><ClipboardList size={16}/></div><div><b>{t.title}</b><small>{t.agent} · {t.id}</small></div><span className="pill neutral">{t.status}</span></div>)}</div></div>
 <div className="notice-box"><ShieldCheck size={18}/><div><b>Human approval is enabled by design</b><p>Client project execution starts after proposal approval. Publishing, external outreach and financial actions require configured permissions and approval gates.</p></div></div></>
}
function Stat({icon:Icon,label,value,note}){return <div className="stat-card"><div className="stat-top"><span>{label}</span><div className="stat-icon"><Icon size={17}/></div></div><strong>{value}</strong><small>{note}</small></div>}
function Agents(){return <><PageHeader eyebrow="AI WORKFORCE" title="AI Employees" desc="Exactly eight role-based agents. The central orchestrator is a workflow service, not a ninth employee."/><div className="agent-grid">{agents.map(a=><div className="agent-card" key={a[0]}><div className="agent-card-top"><div className="agent-avatar large"><Bot size={21}/></div><span className="pill blue">{a[3]}</span></div><small>{a[0]}</small><h3>{a[1]}</h3><p>{a[2]}</p><div className="agent-card-foot"><span><i className="status-dot"></i> Role defined</span><span>View role <ChevronDown size={13}/></span></div></div>)}</div><div className="notice-box"><ShieldCheck size={18}/><div><b>Specialties stay within these eight roles</b><p>Local SEO, e-commerce SEO and AI/AEO/GEO work are assigned to the relevant existing specialists—not added as extra employees.</p></div></div></>}
function Tasks({tasks,query,setQuery,addTask}){return <><PageHeader eyebrow="WORK MANAGEMENT" title="Task queue" desc="Track work created by the project manager and assigned to specialist agents." action="Add task" onAction={addTask}/><div className="panel"><div className="toolbar"><div className="searchbox"><Search size={16}/><input value={query} onChange={e=>setQuery(e.target.value)} placeholder="Search tasks or agents..."/></div><span className="muted">{tasks.length} tasks shown</span></div><div className="table-wrap"><table><thead><tr><th>TASK</th><th>ASSIGNED AGENT</th><th>PRIORITY</th><th>STATUS</th></tr></thead><tbody>{tasks.map(t=><tr key={t.id}><td><b>{t.title}</b><small>{t.id}</small></td><td>{t.agent}</td><td><span className="pill neutral">{t.priority}</span></td><td><span className="pill neutral">{t.status}</span></td></tr>)}</tbody></table></div></div></>}
function Proposals({onCreate}){return <><PageHeader eyebrow="SALES PIPELINE" title="Proposals" desc="Create proposal drafts, review them, then send through the connected Gmail workflow." action="Create proposal" onAction={onCreate}/><div className="empty-panel"><div className="empty-icon"><FileText size={25}/></div><h3>Your proposal workspace</h3><p>Create a proposal draft to begin. PDF export, Gmail delivery and client approval tracking activate after backend integrations are configured.</p><button className="btn primary" onClick={onCreate}><Plus size={16}/> Create first proposal</button></div></>}
function Integrations({configured}){const items=[['Supabase','Database, authentication and file storage','Required',configured],['Gemini API','Role-based AI generation for the eight agents','Required',false],['Apify','Business lead discovery and enrichment','Lead generation',false],['Gmail API','Send approved proposals and email notifications','Email',false],['Google Sheets API','Sync lead and reporting records','Optional',false],['Stripe','Subscriptions, invoices and MRR (test mode first)','Billing',false],['Google Analytics + Search Console','Real client SEO performance data','Analytics',false],['PageSpeed Insights','Technical performance checks','Technical SEO',false]];return <><PageHeader eyebrow="PLATFORM CONNECTIONS" title="Integrations" desc="Connect provider accounts using server-side secrets and OAuth. Never commit API keys to GitHub."/><div className="integration-list">{items.map(x=><div className="integration-row" key={x[0]}><div className="integration-logo"><Globe2 size={19}/></div><div className="integration-copy"><b>{x[0]}</b><p>{x[1]}</p></div><span className="pill neutral">{x[2]}</span><span className={`integration-state ${x[3]?'on':''}`}>{x[3]?'Connected':'Not connected'}</span></div>)}</div></>}
function Billing(){return <><PageHeader eyebrow="REVENUE OPERATIONS" title="Billing & revenue" desc="Manage proposals, invoices, subscriptions and recurring revenue. Stripe starts in test mode."/><div className="stats-grid"><Stat icon={CircleDollarSign} label="MRR" value="$—" note="From Stripe subscriptions"/><Stat icon={FileText} label="Invoices" value="—" note="No invoice records yet"/><Stat icon={Activity} label="Payments" value="—" note="Connect Stripe"/></div><div className="notice-box"><ShieldCheck size={18}/><div><b>Payment safety</b><p>Use Stripe test mode for the college MVP. Never store card details in this application; Stripe Checkout handles payment collection.</p></div></div></>}
function Reports(){return <><PageHeader eyebrow="PERFORMANCE" title="Reports & analytics" desc="Connect client-authorized GA4 and Search Console properties to display genuine SEO metrics."/><div className="empty-panel"><div className="empty-icon"><ChartNoAxesCombined size={25}/></div><h3>Waiting for real analytics data</h3><p>Organic clicks, impressions, CTR, average position, sessions and conversions will appear after the client grants access to their Google properties. No sample numbers are presented as real results.</p></div></>}
function SimplePage({title,desc,action}){return <><PageHeader eyebrow="AGENCY WORKSPACE" title={title} desc={desc}/><div className="empty-panel"><div className="empty-icon"><BriefcaseBusiness size={25}/></div><h3>{title} workspace</h3><p>{desc} Connect Supabase and the relevant provider integration to enable persistent live records.</p>{action&&<span className="pill neutral">{action}</span>}</div></>}
export default App
