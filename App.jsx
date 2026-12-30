import React, { useEffect, useMemo, useState } from "react";

const API = "http://localhost:5000/api";
const empty = { attendance: 80, internal: 70, assignments: 80, previous: 72 };

function Metric({ label, value, hint }) {
  return <div className="metric"><span>{label}</span><strong>{value}</strong><small>{hint}</small></div>;
}

export default function App() {
  const [students, setStudents] = useState([]);
  const [selected, setSelected] = useState(null);
  const [form, setForm] = useState(empty);
  const [result, setResult] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    fetch(`${API}/students`)
      .then(r => { if (!r.ok) throw new Error(); return r.json(); })
      .then(data => { setStudents(data); setSelected(data[0] || null); })
      .catch(() => setError("Could not connect to backend. Start the Express API on port 5000."));
  }, []);

  useEffect(() => {
    if (selected) {
      setForm({
        attendance: selected.attendance,
        internal: selected.internal,
        assignments: selected.assignments,
        previous: selected.previous
      });
      setResult(null);
    }
  }, [selected]);

  const average = useMemo(() => students.length
    ? Math.round(students.reduce((sum, s) => sum + s.internal, 0) / students.length) : 0, [students]);

  function update(key, value) {
    setForm(old => ({ ...old, [key]: Number(value) }));
    setResult(null);
  }

  async function predict(e) {
    e.preventDefault();
    setLoading(true); setError(""); setResult(null);
    try {
      const response = await fetch(`${API}/predict`, {
        method: "POST", headers: { "Content-Type": "application/json" },
        body: JSON.stringify(form)
      });
      const data = await response.json();
      if (!response.ok) throw new Error(data.error || "Prediction failed");
      setResult(data);
    } catch (err) { setError(err.message || "Unable to get prediction."); }
    finally { setLoading(false); }
  }

  return <div className="app-shell">
    <aside className="sidebar">
      <div className="brand"><div className="brand-icon">SP</div><div><b>ScholarPulse</b><small>ACADEMIC INSIGHTS</small></div></div>
      <div className="nav-label">WORKSPACE</div>
      <div className="nav active">▦ <span>Overview</span></div>
      <div className="nav">◷ <span>Performance</span></div>
      <div className="nav">♧ <span>Student records</span></div>
      <div className="nav">▤ <span>Reports</span></div>
      <div className="sidebar-bottom"><div className="avatar">AD</div><div><b>Faculty Demo</b><small>Demo workspace</small></div></div>
    </aside>

    <main className="main">
      <header className="topbar"><div><span className="eyebrow">ACADEMIC ANALYTICS / OVERVIEW</span><h1>Student performance</h1><p>Understand progress and identify where supportive guidance may help.</p></div><div className="top-pill"><i/> Demo environment</div></header>

      <section className="metrics">
        <Metric label="STUDENTS IN DEMO" value={students.length || "—"} hint="Sample student profiles"/>
        <Metric label="AVG. INTERNAL MARK" value={students.length ? `${average}%` : "—"} hint="Across demo profiles"/>
        <Metric label="TRACKING INPUTS" value="04" hint="Attendance, marks, tasks, history"/>
      </section>

      <section className="content-grid">
        <div className="panel students-panel">
          <div className="panel-head"><div><h2>Student records</h2><p>Select a profile to explore academic indicators.</p></div><span className="count">{students.length} records</span></div>
          <div className="student-list">
            {students.map(s => <button key={s.id} className={`student ${selected?.id === s.id ? "chosen" : ""}`} onClick={() => setSelected(s)}>
              <div className="student-avatar">{s.name.split(" ").map(x => x[0]).join("").slice(0,2)}</div>
              <div className="student-info"><b>{s.name}</b><small>{s.department} · {s.year}</small></div>
              <span className="chevron">›</span>
            </button>)}
          </div>
          <div className="privacy-note"><span>ⓘ</span><p>Demo records only. Use approved, consented data for any real evaluation.</p></div>
        </div>

        <div className="panel predictor-panel">
          <div className="panel-head"><div><h2>Performance estimator</h2><p>{selected ? `Adjust indicators for ${selected.name}.` : "Choose a student profile to begin."}</p></div><span className="ai-tag">✦ AI ASSIST</span></div>
          <form onSubmit={predict}>
            {[
              ["attendance","Attendance","Attendance percentage"],
              ["internal","Internal assessment","Internal marks percentage"],
              ["assignments","Assignment completion","Completed assignments percentage"],
              ["previous","Previous academic result","Previous result percentage"]
            ].map(([key,label,hint]) => <label className="range-field" key={key}>
              <span><b>{label}</b><strong>{form[key]}%</strong></span>
              <input type="range" min="0" max="100" value={form[key]} onChange={e => update(key,e.target.value)}/>
              <small>{hint}</small>
            </label>)}
            <button className="predict-btn" type="submit" disabled={loading || !selected}>{loading ? "Analysing..." : "✦  Generate performance insight"}</button>
          </form>
          {error && <div className="error">{error}</div>}
          {result && <div className="result">
            <div className="result-top"><div><span className="eyebrow">ESTIMATED OUTCOME</span><h3>{result.category}</h3></div><div className="score">{Math.round(result.estimated_score)}<small>/100</small></div></div>
            <div className="score-track"><div style={{width:`${result.estimated_score}%`}}/></div>
            <b className="suggest-title">Suggested next steps</b>
            <ul>{result.suggestions?.map((s,i)=><li key={i}>{s}</li>)}</ul>
            <p className="result-note">{result.note}</p>
          </div>}
        </div>
      </section>
      <footer>© 2026 ScholarPulse · AI Student Performance Predictor <span>Designed for academic support, not automated decisions.</span></footer>
    </main>
  </div>;
}
