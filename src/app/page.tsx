"use client";
const institutions = [
  {name:"Universitas Nusantara",type:"Perguruan Tinggi",status:"Review"},
  {name:"Institut Teknologi Cendekia",type:"Institut",status:"Verified"},
  {name:"Sekolah Tinggi Harapan",type:"Sekolah Tinggi",status:"Pending"},
  {name:"Politeknik Digital Indonesia",type:"Politeknik",status:"Verified"},
];
const metrics = [
  {label:"Institusi Pilot",value:"25",note:"Target pilot"},
  {label:"Anggota Akademik",value:"1.284",note:"Data demonstrasi"},
  {label:"Menunggu Verifikasi",value:"46",note:"Data demonstrasi"},
  {label:"Terverifikasi",value:"872",note:"Data demonstrasi"},
];
export default function Home() {
 return <main className="shell"><aside className="sidebar"><div className="brand"><b>ERAMARINDO</b><small>ACADEMIC NETWORK</small></div><p>WORKSPACE</p>{["Overview","Academic Members","Institutions","Verification Queue","Credentials","Integrations","Security & Audit"].map((x,i)=><div className={i===0?"nav active":"nav"} key={x}>{x}</div>)}<small className="motto">ONE GATE · ONE STANDARD · ONE COMMAND</small></aside>
 <section className="main"><header><div><small>ERAMARINDO ACADEMIC NETWORK</small><h1>Institutional Overview</h1></div><a className="signin-link" href="/sign-in">Sign in to EAN</a></header>
 <div className="notice"><b>STAGING BLUEPRINT</b> All figures are illustrative demo data. Live verification and administrative actions are disabled.</div>
 <section className="hero"><small>ACADEMIC ECOSYSTEM</small><h2>Building a trusted network<br/>for knowledge and progress.</h2><p>One connected platform for academic identity, institutional trust, and collaboration.</p><strong>EAN · 25 PILOT INSTITUTIONS</strong></section>
 <h3>Network at a glance</h3><div className="metrics">{metrics.map(m=><article key={m.label}><small>{m.label}</small><b>{m.value}</b><span>{m.note}</span></article>)}</div>
 <div className="columns"><section className="panel"><h3>Institution directory</h3><p>Sample institutions for interface preview</p><table><thead><tr><th>Institution</th><th>Category</th><th>Status</th></tr></thead><tbody>{institutions.map(r=><tr key={r.name}><td>{r.name}</td><td>{r.type}</td><td>{r.status}</td></tr>)}</tbody></table></section><section className="panel"><h3>Verification queue</h3><p>Workflow preview only</p><div className="review"><b>Human review required</b><p>Reviewer actions remain disabled until identity, authorization, and audit services are integrated.</p></div></section></div><footer>© 2026 Eramarindo Academic Network · Development / Staging only</footer></section></main>;
}
