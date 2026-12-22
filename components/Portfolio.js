import Head from "next/head";
import { useState, useEffect } from "react";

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
      <div className="visual">
        <div className="orbit">
          <img
            src="/surendra.webp"
            width="760"
            height="760"
            alt="Venkata Surendra Reddy Allampati"
          />
        </div>
      </div>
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
      <div className="kicker">02 / Background</div>
      <H>Experience</H>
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
