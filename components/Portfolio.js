import Head from "next/head";
import { useState, useEffect, useRef } from "react";

const github = "https://github.com/suri9515";
const linkedin =
  "https://www.linkedin.com/in/venkata-surendra-reddy-allampati-11409929a/";
const projects = [
  [
    "OpenVAS assessment",
    "Assessment",
    "I reviewed four reported findings, separated a scanner issue from three host findings and prioritized retiring legacy TLS on the host.",
    "Greenbone · OpenVAS · CVSS",
    "openvas-vulnerability-assessment",
    "M4 3h16v18H4zM8 8h8M8 12h5M8 16h3",
  ],
  [
    "MAC Changer lab",
    "Analysis",
    "I verified a MAC address change in Kali Linux and examined Ethernet frames in Wireshark to understand the limits of MAC-based access controls.",
    "Kali Linux · Wireshark · Ethernet",
    "macchanger-network-lab",
    "M2 9a14 14 0 0 1 20 0M5 13a10 10 0 0 1 14 0M9 17a5 5 0 0 1 6 0M12 21h.01",
  ],
  [
    "AINTA",
    "Analysis",
    "I combined network flow data, Isolation Forest scores and detection rules to flag unusual traffic. The dashboard connects alerts to evidence for review.",
    "Python · Scapy · Streamlit",
    "AINTA_Project",
    "M2 13h5l3-9 4 16 3-10 2 3h3",
  ],
  [
    "Network assessment",
    "Assessment",
    "I documented network scan results and built a review checklist that separates an exposed service from a confirmed vulnerability.",
    "Nmap · Reporting · Retesting",
    "nmap",
    "M3 8V3h5m8 0h5v5m0 8v5h-5m-8 0H3v-5M3 12h18",
  ],
  [
    "Firewall rule lab",
    "Analysis",
    "I built a packet monitor that checks IP and port rules and logs matches for investigation. It observes traffic without dropping packets.",
    "Python · Scapy · JSON",
    "firewall-project",
    "M12 2 3 6v5q0 7 9 11 9-4 9-11V6ZM8 12l3 3 5-6",
  ],
  [
    "System monitor",
    "Tools",
    "I built a desktop dashboard to track CPU, memory and disk usage, visualize trends and notify users of resource spikes.",
    "Python · Tkinter · Matplotlib",
    "system-monitor",
    "M2 4h20v14H2ZM8 22h8M12 18v4M6 14v-3m6 3V7m6 7V9",
  ],
  [
    "Password generator",
    "Tools",
    "I built a Streamlit interface that lets users set password length and choose which character groups to include.",
    "Python · Streamlit",
    "password_generator",
    "M6 10h12v11H6ZM8 10V7a4 4 0 0 1 8 0v3M12 14v3",
  ],
];
const labels = {
  home: "Cybersecurity portfolio",
  projects: "Projects",
  about: "Experience",
  contact: "Contact",
};
function Icon({ path = "M5 19 19 5M6 5h13v13" }) {
  return (
    <svg
      aria-hidden="true"
      viewBox="0 0 24 24"
      width="20"
      height="20"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.7"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <path d={path} />
    </svg>
  );
}
function Header({ page }) {
  const [light, setLight] = useState(false);
  useEffect(() => {
    try {
      setLight(localStorage.getItem("theme") === "light");
    } catch {}
  }, []);
  useEffect(() => {
    document.documentElement.classList.toggle("light", light);
  }, [light]);
  function toggle() {
    setLight(!light);
    try {
      localStorage.setItem("theme", light ? "dark" : "light");
    } catch {}
  }
  return (
    <header>
      <div className="wrap bar">
        <a className="brand" href="/">
          <span className="mark">
            <Icon path="M5 6l6 6-6 6m8 0h6" />
          </span>
          Surendra Reddy
        </a>
        <nav aria-label="Main">
          {[
            ["home", "Home"],
            ["projects", "Projects"],
            ["about", "Experience"],
            ["contact", "Contact"],
          ].map(([id, title]) => (
            <a
              key={id}
              href={id === "home" ? "/" : "/" + id}
              aria-current={page === id ? "page" : undefined}
            >
              {title}
            </a>
          ))}
        </nav>
        <button
          className="theme"
          onClick={toggle}
          aria-label={"Switch to " + (light ? "dark" : "light") + " mode"}
        >
          <Icon
            path={
              light
                ? "M20 15A9 9 0 0 1 9 3a9 9 0 1 0 11 12Z"
                : "M12 2v2m0 16v2M2 12h2m16 0h2M5 5l1 1m12 12 1 1M5 19l1-1M18 6l1-1M17 12a5 5 0 1 1-10 0 5 5 0 1 1 10 0"
            }
          />
        </button>
      </div>
    </header>
  );
}
// A trefoil sampled in 3D. Each rib lies in the plane normal to the curve.
function Sculpture() {
  const surface = useRef(null);
  const [moving, setMoving] = useState(false);
  const engine = useRef(null);
  useEffect(() => {
    const canvas = surface.current, ctx = canvas.getContext("2d");
    if (!ctx) return;
    const {sin,cos,PI,hypot} = Math, tau = 2*PI;
    const point = t => [sin(t)+2*sin(2*t),cos(t)-2*cos(2*t),-sin(3*t)];
    const unit = a => a.map(x=>x/hypot(...a));
    const cross = ([a,b,c],[x,y,z]) => [b*z-c*y,c*x-a*z,a*y-b*x];
    const ribs = Array.from({length:240},(_,i)=>{
      const t=i*tau/240, center=point(t);
      const tangent=unit(point(t+.001).map((v,k)=>v-center[k]));
      const u=unit(cross(tangent,[0,0,1])), v=cross(tangent,u);
      const ring=Array.from({length:32},(_,j)=>{
        const a=j*tau/32;
        return center.map((x,k)=>x+.61*(cos(a)*u[k]+sin(a)*v[k]));
      });
      return {center,ring,i};
    });
    const motion=matchMedia("(prefers-reduced-motion: reduce)");
    let spin=!motion.matches, visible=false, frame, last=0, drag=null;
    let angle=.36, tilt=-.29, phase=0;
    function draw() {
      const light=document.documentElement.classList.contains("light");
      const sx=sin(tilt),cx=cos(tilt),sy=sin(angle),cy=cos(angle);
      function project([x,y,z]){
        const a=x*cy+z*sy,b=z*cy-x*sy,d=b*cx+y*sx;
        const scale=56/(1-d/14);
        return [250+a*scale,225+(y*cx-b*sx)*scale,d];
      }
      ctx.setTransform(canvas.width/500,0,0,canvas.height/500,0,0);
      ctx.clearRect(0,0,500,500);
      const order=ribs.map(r=>({...r,z:project(r.center)[2]})).sort((a,b)=>a.z-b.z);
      for(const {ring,z,i} of order){
        const f=(z+4)/8, glow=Math.pow((1+cos(i*tau/80-phase*3))/2,7);
        const hue=282-52*(1-f)+14*sin(i*tau/240);
        ctx.beginPath();
        for(const p of ring){
          const [x,y]=project(p);
          ctx.lineTo(x,y);
        }
        ctx.closePath();
        ctx.fillStyle=light?'rgba(240,236,255,.21)':'rgba(12,8,35,.21)';
        ctx.fill();
        ctx.strokeStyle='hsl('+hue+' 90% '+(light?29+f*17:34+40*f+glow*15)+'%)';
        ctx.lineWidth=.55+f*.72;
        ctx.stroke();
      }
    }
    function tick(now){
      if(now-last>=32){
        const dt=Math.min(now-last,60)/1000;
        last=now; phase+=dt*.45; angle+=dt*.19;
        draw();
      }
      frame=requestAnimationFrame(tick);
    }
    function update(){
      cancelAnimationFrame(frame);
      if(visible && !document.hidden){
        draw();
        if(spin && !drag) frame=requestAnimationFrame(tick);
      }
      setMoving(spin);
    }
    const resize=new ResizeObserver(()=>{
      canvas.width=canvas.height=Math.round(canvas.clientWidth*Math.min(devicePixelRatio,2));
      update();
    });
    resize.observe(canvas);
    const observer=new IntersectionObserver(([entry])=>{visible=entry.isIntersecting;update()});
    observer.observe(canvas);
    const theme=new MutationObserver(update);
    theme.observe(document.documentElement,{attributes:true,attributeFilter:['class']});
    const preference=()=>{spin=!motion.matches;update()};
    motion.addEventListener('change',preference);
    document.addEventListener('visibilitychange',update);
    engine.current={
      toggle(){spin=!spin;update()},
      start(e){canvas.setPointerCapture(e.pointerId);drag=[e.clientX,e.clientY,angle,tilt];update()},
      move(e){if(!drag)return;angle=drag[2]+(e.clientX-drag[0])*.012;tilt=drag[3]+(e.clientY-drag[1])*.012;draw()},
      end(){drag=null;update()},
      turn(direction){angle+=direction*.26;draw()}
    };
    return ()=>{
      cancelAnimationFrame(frame);resize.disconnect();observer.disconnect();theme.disconnect();
      document.removeEventListener('visibilitychange',update);
      motion.removeEventListener('change',preference);
    };
  },[]);
  return <figure className="sculpt">
    <canvas ref={surface} width="500" height="500" role="img" aria-label="Interactive 3D trefoil knot woven from violet and indigo wire loops"
      onPointerDown={e=>engine.current?.start(e)} onPointerMove={e=>engine.current?.move(e)}
      onLostPointerCapture={()=>engine.current?.end()}/>
    <figcaption>
      <button aria-label="Rotate left" onClick={()=>engine.current?.turn(-1)}>←</button>
      <button onClick={()=>engine.current?.toggle()}>{moving?'Pause':'Play'}</button>
      <button aria-label="Rotate right" onClick={()=>engine.current?.turn(1)}>→</button>
    </figcaption>
  </figure>;
}

function Intro() {
  return (
    <section className="hero wrap">
      <div>
        <div className="status">
          <i />
          Available for work
        </div>
        <h1>
          Surendra Reddy<span>.</span>
        </h1>
        <h2>Offensive security &amp; vulnerability assessment</h2>
        <p>
          I use Python and network analysis to investigate security findings,
          document risk and verify fixes. I’m a 2026 Computer Science graduate
          seeking my first full-time role in VAPT.
        </p>
        <div className="actions">
          <a className="primary" href="#work">
            View projects <Icon path="M12 4v16m-7-7 7 7 7-7" />
          </a>
          <a className="secondary" href="/contact">
            Get in touch <Icon />
          </a>
        </div>
      </div>
      <Sculpture />
    </section>
  );
}
function Work({ full }) {
  const [filter, setFilter] = useState("All");
  const H = full ? "h1" : "h2";
  return (
    <section id="work" className="wrap block">
      <div className="kicker">01 / Portfolio</div>
      <div className="row">
        <H>{full ? "Projects" : "Selected projects"}</H>
        {!full && (
          <a href="/projects">
            All projects <Icon />
          </a>
        )}
      </div>
      {full && (
        <div className="filters">
          {["All", "Assessment", "Analysis", "Tools"].map((f) => (
            <button
              key={f}
              aria-pressed={filter === f}
              onClick={() => setFilter(f)}
            >
              {f}
            </button>
          ))}
        </div>
      )}
      <div className="cards">
        {projects
          .slice(0, full ? projects.length : 3)
          .filter((p) => filter === "All" || p[1] === filter)
          .map(([title, group, body, tech, repo, path]) => (
            <a
              className="card"
              href={github + "/" + repo}
              key={repo}
              aria-label={title + " on GitHub"}
            >
              <div className="row">
                <span className="badge">
                  <Icon path={path} />
                </span>
                <Icon />
              </div>
              <h3>{title}</h3>
              <p>{body}</p>
              <small>{tech}</small>
            </a>
          ))}
      </div>
      {full && ["All","Assessment","Analysis"].includes(filter) && (
        <section aria-label="Lab screenshots" style={{marginTop:42}}>
          <h2>Inside the labs</h2>
          {[
            ["Assessment","OpenVAS","openvas","Four selected results for one host. The 10.0 warning concerns the scanner. The host findings cover legacy TLS and two timestamp disclosures."],
            ["Analysis","MAC Changer","mac","The first excerpt shows a temporary change. The second shows the restored VMware vendor label. Both hardware addresses are masked."]
          ].filter(([category])=>filter==="All" || filter===category).map(([,name,file,caption])=>(
            <figure key={file} style={{margin:"28px 0",maxWidth:1000}}>
              <h3>{name}</h3>
              <a href={"/labs/"+file+".png"} target="_blank" rel="noopener noreferrer">
                <img style={{width:"100%",maxWidth:file==="mac"?640:995,height:"auto",margin:"12px 0"}} src={"/labs/"+file+".png"} alt={name+" screenshot, open full size. "+caption}/>
              </a>
              <figcaption>{caption}</figcaption>
            </figure>
          ))}
        </section>
      )}
    </section>
  );
}
function Experience({ full }) {
  const H = full ? "h1" : "h2";
  return (
    <section className="wrap block">
      <div className="profileHeading"><img src="/surendra.webp" width="78" height="78" alt="Surendra Reddy"/><div><div className="kicker">02 / Background</div>
      <H>Experience</H></div></div>
      <div className="timeline">
        {[
          [
            "May – Sep 2026",
            "DigitDefence",
            "Cyber Security Intern",
            "I contributed to proof-of-concept projects and client assignments through the Cyber Security Professional Program.",
          ],
          [
            "May – Jul 2025",
            "Elevate Labs",
            "Cyber Security Intern",
            "I used Python and Scapy to inspect packets and log rule matches. I reviewed suspicious traffic with the team to reduce false positives.",
          ],
          [
            "2022 – 2026",
            "Kakinada Institute of Technology and Science",
            "B.Tech in Computer Science and Engineering",
            "My coursework covered computer networks, operating systems, cryptography and database management.",
          ],
        ].map(([dates, org, role, description]) => (
          <article key={org}>
            <small>{dates}</small>
            <div>
              <h3>{org}</h3>
              <strong>{role}</strong>
              <p>{description}</p>
            </div>
          </article>
        ))}
      </div>
      {full && (
        <>
          <h2>Security lab work</h2>
          <p>
            I reviewed OpenVAS findings for outdated software and configuration
            issues, prioritized fixes using CVSS and exploitability, and wrote
            remediation recommendations. In a separate Wazuh lab, I investigated
            endpoint alerts and ran follow-up scans to verify fixes.
          </p>
          <p>
            My web security studies cover Burp Suite and the OWASP Top 10. I
            work in Kali Linux, Ubuntu and Windows.
          </p>
        </>
      )}
    </section>
  );
}
function Contact({ full }) {
  const H = full ? "h1" : "h2";
  return (
    <section className="wrap block contact">
      <div className="kicker">03 / Contact</div>
      <H>Get in touch</H>
      <p>
        I’m available immediately for entry-level security roles and internships
        in Bengaluru or Hyderabad.
      </p>
      <div className="actions">
        <a className="primary" href={linkedin}>
          LinkedIn <Icon />
        </a>
        <a className="secondary" href={github}>
          GitHub <Icon />
        </a>
      </div>
    </section>
  );
}
export default function Portfolio({ page }) {
  const home = page === "home";
  const title = labels[page] + " | Venkata Surendra Reddy Allampati";
  return (
    <>
      <Head>
        <title>{title}</title>
        <meta
          name="description"
          content="Surendra Reddy’s cybersecurity projects, vulnerability assessment labs and Python network monitoring work. Available for entry-level VAPT roles in Bengaluru and Hyderabad."
        />
        <meta property="og:title" content={title} />
      </Head>
      <style jsx global>{`
        .hero {grid-template-columns:1.13fr 1fr;gap:1%;padding:42px 0 50px}
        .hero h1 {font-size:clamp(44px,5.25vw,73px)}
        .hero h2 {color:var(--accent);font-size:clamp(19px,1.62vw,23px)}
        .hero p {max-width:48ch}
        .sculpt {position:relative;isolation:isolate;min-width:0}
        .sculpt:before {content:"";position:absolute;inset:0;z-index:-1;background:radial-gradient(ellipse,#8958ff35,transparent 68%),radial-gradient(var(--line) .9px,transparent 1px) center/19px 19px;mask-image:radial-gradient(ellipse,black 40%,transparent 73%)}
        .sculpt canvas {width:100%;aspect-ratio:1;cursor:grab;touch-action:pan-y}
        .sculpt canvas:active {cursor:grabbing}
        .sculpt figcaption {display:flex;justify-content:center;gap:6px;margin-top:-26px;position:relative}
        .sculpt button {font:13px monospace;color:var(--muted);min-width:42px;height:40px;border-radius:22px;border:1px solid var(--line);background:var(--bg);padding:0 13px}
        .sculpt button:hover,.sculpt button:focus-visible {color:var(--accent);border-color:currentColor}
        .profileHeading {display:flex;gap:20px;align-items:center}
        .profileHeading img {width:78px;border-radius:50%;border:2px solid var(--accent)}
        .profileHeading .kicker {margin:0 0 5px}
        @media (hover:hover) and (prefers-reduced-motion:no-preference){
          .card {transform-style:preserve-3d;transition:transform .22s,box-shadow .22s}
          .card:hover {transform:perspective(900px) rotateX(5deg) rotateY(-4deg) translateY(-5px);box-shadow:0 18px 34px #21105436}
          .card .badge {transform:translateZ(24px)}
        }
        @media(max-width:680px){
          .hero {flex-direction:column;gap:18px;padding:42px 0 30px}
          .hero h1 {font-size:clamp(31px,10vw,56px)}
          .sculpt {width:min(100%,370px);align-self:center}
          .sculpt figcaption {margin-top:-12px}
        }
      `}</style>
      <Header page={page} />
      <main>
        {home && <Intro />}
        {(home || page === "projects") && <Work full={!home} />}
        {(home || page === "about") && <Experience full={!home} />}
        {page !== "projects" && <Contact full={page === "contact"} />}
      </main>
      <footer>
        <div className="wrap row">
          © {new Date().getFullYear()} Venkata Surendra Reddy Allampati
          <a href={github}>
            GitHub <Icon />
          </a>
        </div>
      </footer>
    </>
  );
}
