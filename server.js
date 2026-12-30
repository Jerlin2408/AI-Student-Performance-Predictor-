import express from "express";
import cors from "cors";

const app = express();
app.use(cors());
app.use(express.json());

const students = [
  { id: 1, name: "Aarav Kumar", department: "Information Technology", year: "II Year", attendance: 92, internal: 86, assignments: 95, previous: 82 },
  { id: 2, name: "Meera S", department: "Information Technology", year: "II Year", attendance: 78, internal: 71, assignments: 80, previous: 74 },
  { id: 3, name: "Kavin R", department: "Computer Science", year: "III Year", attendance: 64, internal: 55, assignments: 58, previous: 61 },
  { id: 4, name: "Nila P", department: "Electronics", year: "II Year", attendance: 88, internal: 79, assignments: 90, previous: 77 }
];

app.get("/api/health", (_req, res) => res.json({ status: "ok" }));
app.get("/api/students", (_req, res) => res.json(students));

app.post("/api/predict", async (req, res) => {
  const { attendance, internal, assignments, previous } = req.body;
  const values = [attendance, internal, assignments, previous];
  if (values.some(v => typeof v !== "number" || !Number.isFinite(v) || v < 0 || v > 100)) {
    return res.status(400).json({ error: "Enter numeric values between 0 and 100." });
  }
  try {
    const response = await fetch("http://127.0.0.1:5001/predict", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ attendance, internal, assignments, previous })
    });
    if (!response.ok) throw new Error("ML service unavailable");
    res.json(await response.json());
  } catch {
    // Transparent fallback so the UI can still be demonstrated without Python running.
    const score = Math.round(attendance * .2 + internal * .4 + assignments * .15 + previous * .25);
    const category = score >= 80 ? "Strong progress" : score >= 65 ? "Steady progress" : "May benefit from support";
    res.json({
      estimated_score: score,
      category,
      suggestions: score >= 80
        ? ["Continue the current learning routine.", "Try extension activities to deepen understanding."]
        : score >= 65
          ? ["Review topics with lower assessment scores.", "Keep assignment submissions consistent."]
          : ["Offer a supportive check-in with a faculty mentor.", "Identify topics where extra practice may help."],
      note: "Demo estimate from a simple weighted formula because the Python ML service was unavailable."
    });
  }
});

const PORT = process.env.PORT || 5000;
app.listen(PORT, () => console.log(`API running at http://localhost:${PORT}`));
