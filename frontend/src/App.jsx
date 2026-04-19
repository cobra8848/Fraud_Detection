import { useState, useEffect, createContext, useContext } from "react";

// ─── API Config ───────────────────────────────────────────────
const API_BASE = "http://localhost:5000/api";

const api = async (endpoint, method = "GET", body = null, token = null) => {
  const headers = { "Content-Type": "application/json" };
  if (token) headers["Authorization"] = `Bearer ${token}`;
  const res = await fetch(`${API_BASE}${endpoint}`, {
    method, headers, body: body ? JSON.stringify(body) : null,
  });
  const data = await res.json();
  if (!res.ok) throw new Error(data.error || "Request failed");
  return data;
};

// ─── Auth Context ─────────────────────────────────────────────
const AuthCtx = createContext(null);
const useAuth = () => useContext(AuthCtx);

// ─── Styles ───────────────────────────────────────────────────
const S = {
  app: { minHeight: "100vh", background: "#0a0e1a", color: "#e2e8f0", fontFamily: "'Segoe UI', system-ui, sans-serif" },
  nav: { background: "rgba(15,20,35,0.97)", borderBottom: "1px solid rgba(59,130,246,0.2)", padding: "0 2rem", display: "flex", alignItems: "center", justifyContent: "space-between", height: 64, position: "sticky", top: 0, zIndex: 100, backdropFilter: "blur(10px)" },
  logo: { display: "flex", alignItems: "center", gap: 10, fontSize: 20, fontWeight: 700, color: "#60a5fa" },
  logoIcon: { width: 36, height: 36, background: "linear-gradient(135deg,#3b82f6,#8b5cf6)", borderRadius: 10, display: "flex", alignItems: "center", justifyContent: "center", fontSize: 18 },
  navLinks: { display: "flex", gap: 8, alignItems: "center" },
  navBtn: (active) => ({ padding: "8px 16px", borderRadius: 8, border: "none", background: active ? "rgba(59,130,246,0.15)" : "transparent", color: active ? "#60a5fa" : "#94a3b8", cursor: "pointer", fontSize: 14, fontWeight: 500, transition: "all 0.2s" }),
  logoutBtn: { padding: "8px 16px", borderRadius: 8, border: "1px solid rgba(239,68,68,0.3)", background: "transparent", color: "#f87171", cursor: "pointer", fontSize: 14 },
  main: { maxWidth: 1100, margin: "0 auto", padding: "2rem 1.5rem" },
  card: { background: "rgba(15,23,42,0.8)", border: "1px solid rgba(59,130,246,0.15)", borderRadius: 16, padding: "1.5rem" },
  pageTitle: { fontSize: 28, fontWeight: 700, color: "#f1f5f9", marginBottom: 4 },
  pageSub: { color: "#64748b", marginBottom: "1.5rem", fontSize: 15 },
  grid2: { display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(220px,1fr))", gap: 16, marginBottom: 24 },
  statCard: (color) => ({ background: `rgba(${color},0.08)`, border: `1px solid rgba(${color},0.25)`, borderRadius: 14, padding: "1.25rem 1.5rem" }),
  statNum: (color) => ({ fontSize: 32, fontWeight: 700, color: `rgb(${color})`, lineHeight: 1.1 }),
  statLabel: { color: "#64748b", fontSize: 13, marginTop: 4 },
  input: { width: "100%", padding: "10px 14px", background: "rgba(30,41,59,0.8)", border: "1px solid rgba(59,130,246,0.2)", borderRadius: 10, color: "#e2e8f0", fontSize: 15, outline: "none", boxSizing: "border-box" },
  label: { fontSize: 13, color: "#94a3b8", marginBottom: 6, display: "block" },
  btn: (variant = "primary") => ({
    padding: "11px 24px", borderRadius: 10, border: "none", cursor: "pointer", fontSize: 15, fontWeight: 600,
    background: variant === "primary" ? "linear-gradient(135deg,#3b82f6,#8b5cf6)" : variant === "danger" ? "rgba(239,68,68,0.1)" : "rgba(59,130,246,0.1)",
    color: variant === "primary" ? "#fff" : variant === "danger" ? "#f87171" : "#60a5fa",
    transition: "all 0.2s", width: "100%"
  }),
  badge: (status) => {
    const map = { SAFE: "rgba(34,197,94,0.15);border:1px solid rgba(34,197,94,0.3);color:#4ade80", SUSPICIOUS: "rgba(234,179,8,0.15);border:1px solid rgba(234,179,8,0.3);color:#facc15", FRAUD: "rgba(239,68,68,0.15);border:1px solid rgba(239,68,68,0.3);color:#f87171" };
    const style = map[status] || map.SAFE;
    const [bg, border, color] = style.split(";");
    return { padding: "3px 10px", borderRadius: 20, fontSize: 12, fontWeight: 600, background: bg.replace("background:", ""), border: border.replace("border:", ""), color: color.replace("color:", "") };
  },
  error: { background: "rgba(239,68,68,0.1)", border: "1px solid rgba(239,68,68,0.3)", borderRadius: 10, padding: "10px 14px", color: "#f87171", fontSize: 14, marginBottom: 12 },
  success: { background: "rgba(34,197,94,0.1)", border: "1px solid rgba(34,197,94,0.3)", borderRadius: 10, padding: "10px 14px", color: "#4ade80", fontSize: 14, marginBottom: 12 },
};

// ─── Gauge Component ──────────────────────────────────────────
const RiskGauge = ({ score }) => {
  const color = score >= 70 ? "#ef4444" : score >= 40 ? "#eab308" : "#22c55e";
  const pct = score / 100;
  const r = 54, cx = 70, cy = 70;
  const circ = 2 * Math.PI * r;
  const dash = pct * circ * 0.75;
  return (
    <svg width={140} height={100} viewBox="0 0 140 100">
      <circle cx={cx} cy={cy} r={r} fill="none" stroke="rgba(255,255,255,0.05)" strokeWidth={10} strokeDasharray={`${circ * 0.75} ${circ * 0.25}`} strokeDashoffset={circ * 0.125} strokeLinecap="round" />
      <circle cx={cx} cy={cy} r={r} fill="none" stroke={color} strokeWidth={10} strokeDasharray={`${dash} ${circ - dash}`} strokeDashoffset={circ * 0.125} strokeLinecap="round" style={{ transition: "all 0.5s" }} />
      <text x={cx} y={cy + 6} textAnchor="middle" fill={color} fontSize={20} fontWeight={700}>{score}</text>
      <text x={cx} y={cy + 20} textAnchor="middle" fill="#64748b" fontSize={11}>Risk Score</text>
    </svg>
  );
};

// ─── Auth Page ────────────────────────────────────────────────
const AuthPage = ({ onLogin }) => {
  const [mode, setMode] = useState("login");
  const [form, setForm] = useState({ name: "", email: "", password: "" });
  const [err, setErr] = useState(""); const [loading, setLoading] = useState(false);
  const set = (k) => (e) => setForm(f => ({ ...f, [k]: e.target.value }));

  const submit = async () => {
    setErr(""); setLoading(true);
    try {
      if (mode === "register") {
        await api("/register", "POST", form);
        setMode("login"); setErr("");
        setForm(f => ({ ...f, name: "" }));
      } else {
        const data = await api("/login", "POST", { email: form.email, password: form.password });
        localStorage.setItem("token", data.token);
        localStorage.setItem("user", JSON.stringify(data.user));
        onLogin(data.token, data.user);
      }
    } catch (e) { setErr(e.message); }
    setLoading(false);
  };

  return (
    <div style={{ ...S.app, display: "flex", alignItems: "center", justifyContent: "center", padding: "2rem" }}>
      <div style={{ width: "100%", maxWidth: 420 }}>
        <div style={{ textAlign: "center", marginBottom: 32 }}>
          <div style={{ ...S.logoIcon, width: 56, height: 56, fontSize: 28, margin: "0 auto 16px", borderRadius: 16 }}>🛡️</div>
          <h1 style={{ color: "#f1f5f9", fontSize: 26, fontWeight: 700, marginBottom: 6 }}>FraudGuard</h1>
          <p style={{ color: "#64748b", fontSize: 15 }}>Online Fraud Detection System</p>
        </div>

        <div style={{ ...S.card, padding: "2rem" }}>
          <div style={{ display: "flex", background: "rgba(30,41,59,0.6)", borderRadius: 10, padding: 4, marginBottom: 24 }}>
            {["login", "register"].map(m => (
              <button key={m} onClick={() => setMode(m)} style={{ flex: 1, padding: "8px 0", borderRadius: 8, border: "none", background: mode === m ? "rgba(59,130,246,0.2)" : "transparent", color: mode === m ? "#60a5fa" : "#64748b", cursor: "pointer", fontSize: 14, fontWeight: 500, transition: "all 0.2s" }}>
                {m === "login" ? "Sign In" : "Register"}
              </button>
            ))}
          </div>

          {err && <div style={S.error}>{err}</div>}

          {mode === "register" && (
            <div style={{ marginBottom: 16 }}>
              <label style={S.label}>Full Name</label>
              <input style={S.input} placeholder="Your full name" value={form.name} onChange={set("name")} />
            </div>
          )}
          <div style={{ marginBottom: 16 }}>
            <label style={S.label}>Email</label>
            <input style={S.input} type="email" placeholder="you@email.com" value={form.email} onChange={set("email")} />
          </div>
          <div style={{ marginBottom: 24 }}>
            <label style={S.label}>Password</label>
            <input style={S.input} type="password" placeholder="••••••••" value={form.password} onChange={set("password")} onKeyDown={e => e.key === "Enter" && submit()} />
          </div>
          <button style={S.btn("primary")} onClick={submit} disabled={loading}>
            {loading ? "Please wait..." : mode === "login" ? "Sign In →" : "Create Account →"}
          </button>
        </div>
      </div>
    </div>
  );
};

// ─── Dashboard ────────────────────────────────────────────────
const Dashboard = ({ token, user }) => {
  const [stats, setStats] = useState({ SAFE: 0, SUSPICIOUS: 0, FRAUD: 0, avg_risk: 0 });
  const [transactions, setTransactions] = useState([]);

  useEffect(() => {
    api("/dashboard/stats", "GET", null, token).then(setStats).catch(() => {});
    api("/transactions", "GET", null, token).then(setTransactions).catch(() => {});
  }, [token]);

  const total = stats.SAFE + stats.SUSPICIOUS + stats.FRAUD;

  return (
    <div>
      <h2 style={S.pageTitle}>Welcome back, {user.name} 👋</h2>
      <p style={S.pageSub}>Here's your fraud detection overview</p>

      <div style={S.grid2}>
        {[
          { label: "Total Transactions", val: total, color: "96,165,250" },
          { label: "Safe Transactions", val: stats.SAFE, color: "34,197,94" },
          { label: "Suspicious", val: stats.SUSPICIOUS, color: "234,179,8" },
          { label: "Fraud Detected", val: stats.FRAUD, color: "239,68,68" },
        ].map(({ label, val, color }) => (
          <div key={label} style={S.statCard(color)}>
            <div style={S.statNum(color)}>{val}</div>
            <div style={S.statLabel}>{label}</div>
          </div>
        ))}
      </div>

      <div style={{ ...S.card, marginBottom: 24 }}>
        <h3 style={{ color: "#94a3b8", fontSize: 15, marginBottom: 16 }}>Average Risk Score</h3>
        <div style={{ display: "flex", alignItems: "center", gap: 24 }}>
          <RiskGauge score={stats.avg_risk} />
          <div>
            <div style={{ color: stats.avg_risk >= 70 ? "#f87171" : stats.avg_risk >= 40 ? "#facc15" : "#4ade80", fontSize: 22, fontWeight: 700 }}>
              {stats.avg_risk >= 70 ? "High Risk" : stats.avg_risk >= 40 ? "Moderate" : "Healthy"}
            </div>
            <p style={{ color: "#64748b", fontSize: 14, marginTop: 6 }}>Based on {total} transactions analyzed</p>
          </div>
        </div>
      </div>

      <div style={S.card}>
        <h3 style={{ color: "#94a3b8", fontSize: 15, marginBottom: 16 }}>Recent Transactions</h3>
        {transactions.length === 0 ? (
          <p style={{ color: "#475569", textAlign: "center", padding: "2rem 0" }}>No transactions yet. Add one to get started!</p>
        ) : (
          <div style={{ overflowX: "auto" }}>
            <table style={{ width: "100%", borderCollapse: "collapse", fontSize: 14 }}>
              <thead>
                <tr>
                  {["Date", "Amount", "Type", "Location", "Status", "Risk"].map(h => (
                    <th key={h} style={{ textAlign: "left", padding: "8px 12px", color: "#64748b", fontWeight: 500, borderBottom: "1px solid rgba(59,130,246,0.1)" }}>{h}</th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {transactions.slice(0, 8).map(tx => (
                  <tr key={tx.id} style={{ borderBottom: "1px solid rgba(255,255,255,0.04)" }}>
                    <td style={{ padding: "10px 12px", color: "#64748b" }}>{new Date(tx.created_at).toLocaleDateString()}</td>
                    <td style={{ padding: "10px 12px", fontWeight: 600, color: "#e2e8f0" }}>₹{tx.amount.toLocaleString()}</td>
                    <td style={{ padding: "10px 12px", color: "#94a3b8", textTransform: "capitalize" }}>{tx.transaction_type.replace("_", " ")}</td>
                    <td style={{ padding: "10px 12px", color: "#94a3b8" }}>{tx.location}</td>
                    <td style={{ padding: "10px 12px" }}><span style={S.badge(tx.status)}>{tx.status}</span></td>
                    <td style={{ padding: "10px 12px" }}>
                      <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
                        <div style={{ width: 60, height: 6, background: "rgba(255,255,255,0.08)", borderRadius: 3 }}>
                          <div style={{ height: "100%", width: `${tx.risk_score}%`, background: tx.risk_score >= 70 ? "#ef4444" : tx.risk_score >= 40 ? "#eab308" : "#22c55e", borderRadius: 3 }} />
                        </div>
                        <span style={{ color: "#64748b", fontSize: 12 }}>{tx.risk_score}%</span>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
};

// ─── Check Transaction ─────────────────────────────────────────
const CheckTransaction = ({ token }) => {
  const [form, setForm] = useState({ amount: "", transaction_type: "credit_card", location: "", description: "" });
  const [result, setResult] = useState(null);
  const [err, setErr] = useState(""); const [loading, setLoading] = useState(false);
  const set = (k) => (e) => setForm(f => ({ ...f, [k]: e.target.value }));

  const submit = async () => {
    if (!form.amount || !form.location) { setErr("Amount and location are required"); return; }
    setErr(""); setLoading(true); setResult(null);
    try {
      const data = await api("/transactions", "POST", { ...form, amount: parseFloat(form.amount) }, token);
      setResult(data);
    } catch (e) { setErr(e.message); }
    setLoading(false);
  };

  return (
    <div>
      <h2 style={S.pageTitle}>Check Transaction</h2>
      <p style={S.pageSub}>Analyze any transaction for fraud risk instantly</p>

      <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 24 }}>
        <div style={S.card}>
          <h3 style={{ color: "#60a5fa", marginBottom: 20, fontSize: 16 }}>Transaction Details</h3>
          {err && <div style={S.error}>{err}</div>}

          <div style={{ marginBottom: 16 }}>
            <label style={S.label}>Amount (₹)</label>
            <input style={S.input} type="number" placeholder="Enter amount" value={form.amount} onChange={set("amount")} />
          </div>
          <div style={{ marginBottom: 16 }}>
            <label style={S.label}>Transaction Type</label>
            <select style={{ ...S.input }} value={form.transaction_type} onChange={set("transaction_type")}>
              {["credit_card", "debit_card", "wire_transfer", "upi", "net_banking"].map(t => (
                <option key={t} value={t}>{t.replace("_", " ").toUpperCase()}</option>
              ))}
            </select>
          </div>
          <div style={{ marginBottom: 16 }}>
            <label style={S.label}>Location / Merchant</label>
            <input style={S.input} placeholder="e.g. Mumbai, Amazon India" value={form.location} onChange={set("location")} />
          </div>
          <div style={{ marginBottom: 24 }}>
            <label style={S.label}>Description (optional)</label>
            <input style={S.input} placeholder="What is this transaction for?" value={form.description} onChange={set("description")} />
          </div>
          <button style={S.btn("primary")} onClick={submit} disabled={loading}>
            {loading ? "🔍 Analyzing..." : "🔍 Analyze Transaction"}
          </button>
        </div>

        <div style={S.card}>
          <h3 style={{ color: "#60a5fa", marginBottom: 20, fontSize: 16 }}>Analysis Result</h3>
          {!result ? (
            <div style={{ textAlign: "center", padding: "3rem 1rem", color: "#475569" }}>
              <div style={{ fontSize: 48, marginBottom: 12 }}>🔒</div>
              <p>Submit a transaction to see fraud analysis</p>
            </div>
          ) : (
            <div>
              <div style={{ display: "flex", justifyContent: "center", marginBottom: 20 }}>
                <RiskGauge score={result.risk_score} />
              </div>

              <div style={{ textAlign: "center", marginBottom: 20 }}>
                <span style={{ ...S.badge(result.status), fontSize: 16, padding: "6px 20px" }}>{result.status}</span>
              </div>

              {result.flags && result.flags.length > 0 && (
                <div>
                  <p style={{ color: "#94a3b8", fontSize: 13, marginBottom: 10 }}>⚠️ Flags Detected:</p>
                  {result.flags.map((f, i) => (
                    <div key={i} style={{ background: "rgba(239,68,68,0.08)", border: "1px solid rgba(239,68,68,0.2)", borderRadius: 8, padding: "8px 12px", marginBottom: 8, fontSize: 13, color: "#fca5a5" }}>
                      • {f}
                    </div>
                  ))}
                </div>
              )}

              {result.status === "SAFE" && (
                <div style={S.success}>✅ Transaction looks safe! No suspicious activity detected.</div>
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

// ─── All Transactions ─────────────────────────────────────────
const Transactions = ({ token }) => {
  const [transactions, setTransactions] = useState([]);
  const [filter, setFilter] = useState("ALL");

  useEffect(() => {
    api("/transactions", "GET", null, token).then(setTransactions).catch(() => {});
  }, [token]);

  const filtered = filter === "ALL" ? transactions : transactions.filter(t => t.status === filter);

  return (
    <div>
      <h2 style={S.pageTitle}>All Transactions</h2>
      <p style={S.pageSub}>Complete history of analyzed transactions</p>

      <div style={{ display: "flex", gap: 8, marginBottom: 20 }}>
        {["ALL", "SAFE", "SUSPICIOUS", "FRAUD"].map(f => (
          <button key={f} onClick={() => setFilter(f)} style={{ padding: "7px 16px", borderRadius: 8, border: `1px solid ${filter === f ? "#3b82f6" : "rgba(59,130,246,0.2)"}`, background: filter === f ? "rgba(59,130,246,0.15)" : "transparent", color: filter === f ? "#60a5fa" : "#64748b", cursor: "pointer", fontSize: 13, fontWeight: 500 }}>
            {f} {f !== "ALL" && `(${transactions.filter(t => t.status === f).length})`}
          </button>
        ))}
      </div>

      <div style={S.card}>
        {filtered.length === 0 ? (
          <p style={{ color: "#475569", textAlign: "center", padding: "3rem 0" }}>No transactions found.</p>
        ) : filtered.map(tx => (
          <div key={tx.id} style={{ padding: "14px 0", borderBottom: "1px solid rgba(255,255,255,0.05)", display: "grid", gridTemplateColumns: "1fr auto", gap: 16 }}>
            <div>
              <div style={{ display: "flex", alignItems: "center", gap: 10, marginBottom: 6 }}>
                <span style={{ color: "#e2e8f0", fontWeight: 600 }}>₹{tx.amount.toLocaleString()}</span>
                <span style={S.badge(tx.status)}>{tx.status}</span>
                <span style={{ color: "#64748b", fontSize: 12, textTransform: "capitalize" }}>{tx.transaction_type.replace("_", " ")}</span>
              </div>
              <div style={{ color: "#64748b", fontSize: 13 }}>📍 {tx.location} · {new Date(tx.created_at).toLocaleString()}</div>
              {tx.flags && tx.flags !== "None" && <div style={{ color: "#f87171", fontSize: 12, marginTop: 4 }}>⚠️ {tx.flags}</div>}
            </div>
            <div style={{ textAlign: "right" }}>
              <div style={{ color: tx.risk_score >= 70 ? "#f87171" : tx.risk_score >= 40 ? "#facc15" : "#4ade80", fontSize: 22, fontWeight: 700 }}>{tx.risk_score}</div>
              <div style={{ color: "#475569", fontSize: 12 }}>risk score</div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};

// ─── About Page ───────────────────────────────────────────────
const About = () => (
  <div>
    <h2 style={S.pageTitle}>About This Project</h2>
    <p style={S.pageSub}>BCA 2nd Year Project — Online Fraud Detection System</p>
    <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 20 }}>
      {[
        { icon: "⚛️", title: "Frontend", desc: "React.js with modern hooks, dynamic UI, and real-time fraud analysis display." },
        { icon: "🐍", title: "Backend", desc: "Python Flask REST API with JWT authentication, bcrypt password hashing." },
        { icon: "🗄️", title: "Database", desc: "MySQL for storing users, transactions, and fraud analysis reports." },
        { icon: "☁️", title: "Hosting", desc: "Frontend on Vercel, Backend on Render/Railway, DB on PlanetScale." },
        { icon: "🔍", title: "Detection Logic", desc: "Rule-based scoring: amount thresholds, time-of-day, location, transaction type." },
        { icon: "🔐", title: "Security", desc: "JWT tokens, bcrypt hashing, CORS protection, input validation on all routes." },
      ].map(({ icon, title, desc }) => (
        <div key={title} style={{ ...S.card, display: "flex", gap: 16 }}>
          <span style={{ fontSize: 28 }}>{icon}</span>
          <div>
            <h3 style={{ color: "#60a5fa", marginBottom: 6, fontSize: 16 }}>{title}</h3>
            <p style={{ color: "#64748b", fontSize: 14, lineHeight: 1.6 }}>{desc}</p>
          </div>
        </div>
      ))}
    </div>
  </div>
);

// ─── Main App ─────────────────────────────────────────────────
export default function App() {
  const [token, setToken] = useState(() => localStorage.getItem("token"));
  const [user, setUser] = useState(() => { try { return JSON.parse(localStorage.getItem("user")); } catch { return null; } });
  const [page, setPage] = useState("dashboard");

  const handleLogin = (t, u) => { setToken(t); setUser(u); setPage("dashboard"); };
  const handleLogout = () => {
    localStorage.removeItem("token"); localStorage.removeItem("user");
    setToken(null); setUser(null);
  };

  if (!token || !user) return <AuthPage onLogin={handleLogin} />;

  const pages = { dashboard: <Dashboard token={token} user={user} />, check: <CheckTransaction token={token} />, transactions: <Transactions token={token} />, about: <About /> };
  const navItems = [{ id: "dashboard", label: "🏠 Dashboard" }, { id: "check", label: "🔍 Check Transaction" }, { id: "transactions", label: "📋 History" }, { id: "about", label: "ℹ️ About" }];

  return (
    <div style={S.app}>
      <nav style={S.nav}>
        <div style={S.logo}>
          <div style={S.logoIcon}>🛡️</div>
          FraudGuard
        </div>
        <div style={S.navLinks}>
          {navItems.map(({ id, label }) => (
            <button key={id} onClick={() => setPage(id)} style={S.navBtn(page === id)}>{label}</button>
          ))}
          <button onClick={handleLogout} style={S.logoutBtn}>Sign Out</button>
        </div>
      </nav>
      <main style={S.main}>
        {pages[page]}
      </main>
    </div>
  );
}
