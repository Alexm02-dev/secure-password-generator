const SETS = {
  upper: "ABCDEFGHIJKLMNOPQRSTUVWXYZ",
  lower: "abcdefghijklmnopqrstuvwxyz",
  numbers: "0123456789",
  symbols: "!@#$%^&*()-_=+[]{}|;:,.<>?",
};
const AMBIGUOUS = /[0Ol1I]/g;

const output = document.getElementById("passwordOutput");
const copyBtn = document.getElementById("copyBtn");
const lengthRange = document.getElementById("lengthRange");
const lengthValue = document.getElementById("lengthValue");
const optUpper = document.getElementById("optUpper");
const optLower = document.getElementById("optLower");
const optNumbers = document.getElementById("optNumbers");
const optSymbols = document.getElementById("optSymbols");
const optNoAmbiguous = document.getElementById("optNoAmbiguous");
const generateBtn = document.getElementById("generateBtn");
const strengthFill = document.getElementById("strengthFill");
const strengthText = document.getElementById("strengthText");
const historyList = document.getElementById("historyList");
const clearHistoryBtn = document.getElementById("clearHistory");

let history = JSON.parse(sessionStorage.getItem("pw_history") || "[]");

function randomIndex(max) {
  const arr = new Uint32Array(1);
  crypto.getRandomValues(arr);
  return arr[0] % max;
}

function updateStrength(length, poolSize) {
  const entropy = poolSize > 1 ? length * Math.log2(poolSize) : 0;
  let pct = Math.min(100, Math.round((entropy / 100) * 100));
  let label = "Weak";
  let color = "#ef4444";

  if (entropy >= 80) { label = "Very Strong"; color = "#22c55e"; }
  else if (entropy >= 60) { label = "Strong"; color = "#4ade80"; }
  else if (entropy >= 40) { label = "Moderate"; color = "#f59e0b"; }

  strengthFill.style.width = `${pct}%`;
  strengthFill.style.background = color;
  strengthText.textContent = label;
  strengthText.style.color = color;
}

function renderHistory() {
  historyList.innerHTML = "";
  if (history.length === 0) {
    historyList.innerHTML = `<li style="color:#64748b;font-size:0.84rem;text-align:center;padding:8px;">No passwords generated yet</li>`;
    return;
  }
  history.forEach((pw) => {
    const li = document.createElement("li");
    li.className = "history-item";
    const span = document.createElement("span");
    span.textContent = pw;
    const btn = document.createElement("button");
    btn.type = "button";
    btn.textContent = "Copy";
    btn.addEventListener("click", () => copyText(pw, btn));
    li.append(span, btn);
    historyList.appendChild(li);
  });
}

async function copyText(text, btn) {
  try {
    await navigator.clipboard.writeText(text);
    const prev = btn.textContent;
    btn.textContent = "Copied!";
    setTimeout(() => { btn.textContent = prev; }, 1200);
  } catch {
    output.select();
    document.execCommand("copy");
  }
}

function generate() {
  const length = parseInt(lengthRange.value, 10);
  lengthValue.textContent = length;

  let activeSets = [];
  if (optUpper.checked) activeSets.push(SETS.upper);
  if (optLower.checked) activeSets.push(SETS.lower);
  if (optNumbers.checked) activeSets.push(SETS.numbers);
  if (optSymbols.checked) activeSets.push(SETS.symbols);

  if (activeSets.length === 0) {
    optLower.checked = true;
    activeSets.push(SETS.lower);
  }

  if (optNoAmbiguous.checked) {
    activeSets = activeSets.map((s) => s.replace(AMBIGUOUS, "")).filter(Boolean);
  }

  const pool = activeSets.join("");
  const chars = [];

  activeSets.forEach((s) => chars.push(s[randomIndex(s.length)]));
  while (chars.length < length) {
    chars.push(pool[randomIndex(pool.length)]);
  }

  for (let i = chars.length - 1; i > 0; i--) {
    const j = randomIndex(i + 1);
    [chars[i], chars[j]] = [chars[j], chars[i]];
  }

  const password = chars.join("");
  output.value = password;
  updateStrength(length, pool.length);

  history = [password, ...history.filter((p) => p !== password)].slice(0, 5);
  sessionStorage.setItem("pw_history", JSON.stringify(history));
  renderHistory();
}

lengthRange.addEventListener("input", generate);
[optUpper, optLower, optNumbers, optSymbols, optNoAmbiguous].forEach((el) =>
  el.addEventListener("change", generate)
);
generateBtn.addEventListener("click", generate);
copyBtn.addEventListener("click", () => copyText(output.value, copyBtn));
clearHistoryBtn.addEventListener("click", () => {
  history = [];
  sessionStorage.removeItem("pw_history");
  renderHistory();
});

generate();
