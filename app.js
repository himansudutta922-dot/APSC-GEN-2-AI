
(() => {
"use strict";

const $ = id => document.getElementById(id);
const KEY = "apsc2030_v2";

window.APSC_CONFIG = window.APSC_CONFIG || {
  aiEndpoint: "",
  newsFile: "news.json",
  targetHours: 6
};

const topics = {
  "Foundation": [
    "Indian history: ancient",
    "Indian history: medieval",
    "Modern India and freedom movement",
    "Indian geography",
    "Indian polity and Constitution",
    "Indian economy basics",
    "Environment and ecology",
    "General science",
    "English comprehension",
    "CSAT: reasoning and numeracy"
  ],
  "Assam Studies": [
    "History of Assam",
    "Ahom kingdom",
    "Geography of Assam",
    "Assam society and culture",
    "Assam economy",
    "Assam polity and administration",
    "Assam movements and modern history"
  ],
  "APSC Mains practice": [
    "Essay writing",
    "Ethics and integrity",
    "Governance",
    "Indian society",
    "Answer writing: 150 words",
    "Answer writing: 250 words"
  ]
};

const bank = [
  ["Who founded the Maurya Empire?", "Chandragupta Maurya", ["Ashoka", "Bindusara", "Harsha"]],
  ["The Battle of Saraighat was fought in which year?", "1671", ["1526", "1757", "1826"]],
  ["Which Article deals with equality before law?", "Article 14", ["Article 19", "Article 21", "Article 32"]],
  ["Kaziranga is famous for which animal?", "One-horned rhinoceros", ["Asiatic lion", "Snow leopard", "Red panda"]],
  ["The Brahmaputra enters Assam near which area?", "Sadiya", ["Dhubri", "Silchar", "Goalpara"]],
  ["Who was the first President of India?", "Rajendra Prasad", ["S. Radhakrishnan", "Zakir Husain", "V. V. Giri"]],
  ["The largest planet in the Solar System is:", "Jupiter", ["Saturn", "Earth", "Neptune"]],
  ["The headquarters of RBI is in:", "Mumbai", ["New Delhi", "Kolkata", "Chennai"]],
  ["Which gas is most abundant in Earth's atmosphere?", "Nitrogen", ["Oxygen", "Carbon dioxide", "Argon"]],
  ["The Constitution of India was adopted on:", "26 November 1949", ["15 August 1947", "26 January 1950", "2 October 1950"]],
  ["Who was the founder of the Ahom kingdom in Assam?", "Sukapha", ["Rudra Singha", "Lachit Borphukan", "Gadadhar Singha"]],
  ["The capital of Assam is:", "Dispur", ["Guwahati", "Jorhat", "Tezpur"]],
  ["Which river is known as Tsangpo in Tibet?", "Brahmaputra", ["Ganga", "Indus", "Teesta"]],
  ["Fundamental Duties were added by which amendment?", "42nd Amendment", ["44th", "52nd", "73rd"]],
  ["The Planning Commission was replaced by:", "NITI Aayog", ["Finance Commission", "UPSC", "CAG"]],
  ["Which soil is generally suitable for tea cultivation in Assam?", "Well-drained acidic soil", ["Saline soil", "Desert soil", "Alkaline marsh soil"]],
  ["The term biodiversity refers to:", "Variety of life", ["Climate only", "Soil types only", "Mineral resources"]],
  ["Who led the Battle of Saraighat for the Ahoms?", "Lachit Borphukan", ["Maniram Dewan", "Piyali Phukan", "Gopinath Bordoloi"]],
  ["Which body conducts the Civil Services Examination?", "UPSC", ["SSC", "NTA", "CAG"]],
  ["The minimum age to vote in India is:", "18 years", ["16 years", "21 years", "25 years"]]
];

const defaults = {
  done: {},
  logs: [],
  exams: [],
  tasks: {},
  settings: {
    target: 6,
    alarm: "06:00",
    ai: "",
    cloud: ""
  }
};

function load() {
  try {
    const old = JSON.parse(localStorage.getItem(KEY)) || {};
    return {
      ...defaults,
      ...old,
      done: old.done || {},
      logs: old.logs || [],
      exams: old.exams || [],
      tasks: old.tasks || {},
      settings: {
        ...defaults.settings,
        ...(old.settings || {})
      }
    };
  } catch (e) {
    return JSON.parse(JSON.stringify(defaults));
  }
}

let data = load();
let currentExam = null;

function save() {
  localStorage.setItem(KEY, JSON.stringify(data));
  render();
}

function today() {
  const d = new Date();
  const offset = d.getTimezoneOffset();
  return new Date(d.getTime() - offset * 60000).toISOString().slice(0, 10);
}

function shuffle(arr) {
  return [...arr].sort(() => Math.random() - 0.5);
}

function esc(s) {
  return String(s).replace(/[&<>"']/g, c => ({
    "&": "&amp;",
    "<": "&lt;",
    ">": "&gt;",
    '"': "&quot;",
    "'": "&#39;"
  }[c]));
}

function setTab(id) {
  document.querySelectorAll(".tab").forEach(x => {
    x.classList.toggle("show", x.id === id);
  });

  document.querySelectorAll("nav button").forEach(x => {
    x.classList.toggle("active", x.dataset.tab === id);
  });
}

document.querySelectorAll("nav button").forEach(b => {
  b.onclick = () => setTab(b.dataset.tab);
});

function render() {
  const all = Object.values(topics).flat();
  const completed = all.filter(t => data.done[t]).length;
  const coverage = Math.round(completed / all.length * 100);

  const hrs = data.logs.reduce((s, x) => s + Number(x.hours || 0), 0);
  const avg = data.exams.length
    ? data.exams.reduce((s, x) => s + x.pct, 0) / data.exams.length
    : 0;

  const consistency = Math.min(
    100,
    new Set(data.logs.map(x => x.date)).size / 30 * 100
  );

  $("coverage").textContent = coverage + "%";
  $("topicCount").textContent = `${completed}/${all.length} topics completed`;
  $("hours").textContent = hrs.toFixed(1);
  $("examCount").textContent = data.exams.length;

  $("readiness").textContent = Math.round(
    coverage * 0.4 + avg * 0.4 + consistency * 0.2
  ) + "%";

  $("todayTasks").innerHTML = [
    "Study at least " + (data.settings.target || 6) + " hours",
    "Revise yesterday's notes",
    "Solve 10 practice questions",
    "Read current affairs"
  ].map(x => `<p>• ${esc(x)}</p>`).join("");

  $("studyHistory").innerHTML =
    data.logs.slice(-12).reverse().map(x =>
      `<p>${esc(x.date)} · ${esc(x.subject)} · ${esc(x.hours)}h — ${esc(x.note || "")}</p>`
    ).join("") || "No study sessions yet.";

  $("recentResults").innerHTML =
    data.exams.slice(-5).reverse().map(x =>
      `<p>${esc(x.date)} · ${esc(x.type)} · ${x.score}/${x.total} (${x.pct}%)</p>`
    ).join("") || "No exams attempted yet.";

  $("syllabusList").innerHTML = Object.entries(topics).map(([group, arr]) =>
    `<article><h3>${esc(group)}</h3>` +
    arr.map(t =>
      `<div class="topic"><label><input type="checkbox" data-topic="${esc(t)}" ${data.done[t] ? "checked" : ""}> ${esc(t)}</label></div>`
    ).join("") +
    `</article>`
  ).join("");

  document.querySelectorAll("[data-topic]").forEach(c => {
    c.onchange = () => {
      data.done[c.dataset.topic] = c.checked;
      save();
    };
  });
}

$("studyDate").value = today();

$("saveStudy").onclick = () => {
  const h = Number($("studyHours").value);

  if (!(h > 0 && h <= 16)) {
    return alert("Enter study hours between 0 and 16.");
  }

  data.logs.push({
    date: $("studyDate").value || today(),
    subject: $("subject").value,
    hours: h,
    note: $("studyNote").value
  });

  $("studyHours").value = "";
  $("studyNote").value = "";

  save();
  alert("Study session saved.");
};

$("quickStudy").onclick = () => {
  data.logs.push({
    date: today(),
    subject: "General study",
    hours: 1,
    note: "Quick study log"
  });
  save();
  alert("One study hour added.");
};

document.querySelectorAll("[data-exam]").forEach(b => {
  b.onclick = () => startExam(b.dataset.exam);
});

function startExam(type) {
  const n = type === "daily" ? 10 : type === "weekly" ? 25 : 50;
  const qs = shuffle(bank).slice(0, Math.min(n, bank.length));

  currentExam = { type, qs };

  let html = `<h3>${type.toUpperCase()} TEST · ${qs.length} Questions</h3>`;
  html += `<p>Choose one answer for each question.</p>`;

  qs.forEach((q, i) => {
    const opts = shuffle([q[1], ...q[2]]);
    html += `<div class="exam-question"><b>${i + 1}. ${esc(q[0])}</b>`;

    opts.forEach(o => {
      html += `<label><input type="radio" name="q${i}" value="${esc(o)}"> ${esc(o)}</label>`;
    });

    html += `</div>`;
  });

  $("examArea").innerHTML = html + `<button id="submitExam">Submit Exam</button>`;
  $("submitExam").onclick = finishExam;
}

function finishExam() {
  if (!currentExam) return;

  let score = 0;

  currentExam.qs.forEach((q, i) => {
    const a = document.querySelector(`input[name="q${i}"]:checked`);
    if (a && a.value === q[1]) score++;
  });

  const total = currentExam.qs.length;
  const pct = Math.round(score / total * 100);

  data.exams.push({
    date: today(),
    type: currentExam.type,
    score,
    total,
    pct
  });

  save();

  $("examArea").innerHTML =
    `<h3>Result: ${score}/${total} (${pct}%)</h3>` +
    `<p>${pct >= 70
      ? "Good progress. Keep revising."
      : "Review incorrect answers and revise weak areas."}</p>`;

  currentExam = null;
}

function getEndpoint() {
  return (
    data.settings.ai ||
    window.APSC_CONFIG.aiEndpoint ||
    $("aiEndpoint").value.trim()
  ).trim();
}

async function askAI(question, output) {
  const endpoint = getEndpoint();

  if (!endpoint) {
    output.textContent = "AI is not connected. Add your Cloudflare Worker URL in Settings.";
    return;
  }

  output.textContent = "AI is thinking...";

  try {
    const response = await fetch(endpoint, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        question,
        mode: "teacher_and_strict_examiner"
      })
    });

    const result = await response.json();

    if (!response.ok) {
      throw new Error(result.error || "AI request failed.");
    }

    output.textContent = result.answer || result.error || "No answer received.";
  } catch (e) {
    output.textContent = "AI connection error: " + e.message;
  }
}

$("askMentor").onclick = () => {
  const question = $("mentorQuestion").value.trim();

  if (!question) {
    return alert("Write your question first.");
  }

  askAI(question, $("mentorAnswer"));
};

$("generatePlan").onclick = () => {
  const all = Object.values(topics).flat();
  const completed = all.filter(t => data.done[t]);
  const pending = all.filter(t => !data.done[t]);

  const hoursToday = data.logs
    .filter(x => x.date === today())
    .reduce((s, x) => s + Number(x.hours || 0), 0);

  const recentExams = data.exams.slice(-5);
  const average = recentExams.length
    ? Math.round(recentExams.reduce((s, x) => s + x.pct, 0) / recentExams.length)
    : "No exam attempted yet";

  const question = `
You are my APSC 2030 personal teacher and strict examiner.

Create a realistic and detailed study plan for today.

My preparation data:
Target study hours: ${data.settings.target}
Hours already studied today: ${hoursToday}
Completed topics: ${completed.join(", ") || "None"}
Pending topics: ${pending.join(", ")}
Recent exam average: ${average}

Requirements:
1. Give a timetable with exact study durations.
2. Prioritise pending syllabus topics.
3. Include Assam-specific preparation.
4. Include current affairs and revision.
5. Include answer writing or MCQ practice.
6. Include short breaks.
7. Give measurable targets.
8. Be strict and realistic.
9. Do not claim to have checked live news unless you actually have current verified information.

Return a clear, structured plan for today.
`;

  askAI(question, $("dailyPlanOutput"));
};

$("saveSettings").onclick = () => {
  data.settings = {
    target: Number($("targetHours").value) || 6,
    alarm: $("alarmTime").value || "06:00",
    ai: $("aiEndpoint").value.trim(),
    cloud: $("cloudEndpoint").value.trim()
  };

  save();
  alert("Settings saved.");
};

$("targetHours").value = data.settings.target || 6;
$("alarmTime").value = data.settings.alarm || "06:00";
$("aiEndpoint").value = data.settings.ai || window.APSC_CONFIG.aiEndpoint || "";
$("cloudEndpoint").value = data.settings.cloud || "";

$("exportData").onclick = () => {
  const blob = new Blob(
    [JSON.stringify(data, null, 2)],
    { type: "application/json" }
  );

  const a = document.createElement("a");
  a.href = URL.createObjectURL(blob);
  a.download = "apsc2030-progress.json";
  a.click();
  URL.revokeObjectURL(a.href);
};

$("importData").onchange = async e => {
  try {
    const file = e.target.files[0];
    if (!file) return;

    const imported = JSON.parse(await file.text());

    if (!imported || typeof imported !== "object") {
      throw new Error("Invalid backup");
    }

    data = {
      ...defaults,
      ...imported,
      settings: {
        ...defaults.settings,
        ...(imported.settings || {})
      }
    };

    save();
    alert("Backup imported.");
  } catch (e) {
    alert("Invalid backup file.");
  }
};

$("clearData").onclick = () => {
  if (confirm("Delete all progress from this browser?")) {
    localStorage.removeItem(KEY);
    data = load();
    render();
    alert("Progress cleared.");
  }
};

$("notifyBtn").onclick = async () => {
  if (!("Notification" in window)) {
    return alert("Notifications are not supported in this browser.");
  }

  const permission = await Notification.requestPermission();

  alert("Notification permission: " + permission);
};

function reminder() {
  const now = new Date();
  const t = data.settings.alarm || "06:00";

  const key = "apsc-alarm-" + today() + "-" + t;

  if (
    now.getHours() === Number(t.slice(0, 2)) &&
    now.getMinutes() === Number(t.slice(3)) &&
    !sessionStorage.getItem(key)
  ) {
    sessionStorage.setItem(key, "1");

    if (Notification.permission === "granted") {
      new Notification("APSC 2030 Study Reminder", {
        body: "Time to start your planned study session."
      });
    } else {
      alert("APSC 2030: Time to study!");
    }
  }
}

setInterval(reminder, 30000);

async function loadNews() {
  try {
    const file = window.APSC_CONFIG.newsFile || "news.json";
    const response = await fetch(file + "?v=" + Date.now());

    if (!response.ok) throw new Error("News unavailable");

    const arr = await response.json();

    $("newsList").innerHTML = arr.length
      ? arr.map(n =>
          `<div class="newsitem">
            <b>${esc(n.title || "Headline")}</b>
            <p>${esc(n.source || "Source")} · ${esc(n.date || "")}</p>
            <a href="${esc(n.url || "#")}" target="_blank" rel="noopener">Read source</a>
          </div>`
        ).join("")
      : "No headlines available yet.";
  } catch (e) {
    $("newsList").textContent =
      "News feed unavailable. Check your news.json file and scheduled workflow.";
  }
}

const installBtn = $("installBtn");

if (installBtn) {
  installBtn.onclick = () => alert("Use browser menu → Add to Home screen.");
}

if ("serviceWorker" in navigator) {
  window.addEventListener("load", () => {
    navigator.serviceWorker.register("sw.js").catch(() => {});
  });
}

render();
loadNews();

})();
