// Eccharikkai: speech in, analysis, verdict and report summary

const $ = (s) => document.querySelector(s),
  w = (ms) => new Promise((r) => setTimeout(r, ms));
let text = "",
  ex = new Set(),
  asked = false,
  run = false,
  fails = 0,
  rec = null,
  live = false,
  tm = null,
  pc = null;
const SR = window.SpeechRecognition || window.webkitSpeechRecognition;
$("#chips").innerHTML = S.map(
  (s, i) => `<button data-i="${i}">${s[0]}</button>`,
).join("");
$("#chips").onclick = (e) => {
  const i = e.target.dataset.i;
  if (i !== undefined) begin(S[i][1], 1);
};
$("#big").onclick = () => document.documentElement.classList.toggle("big");
function note(t) {
  const h = $("#hint");
  h.textContent = t;
  h.classList.toggle("hide", !t);
}
function say(t) {
  try {
    speechSynthesis.cancel();
    const u = new SpeechSynthesisUtterance(t);
    u.lang = "ta-IN";
    u.rate = 0.85;
    const v = speechSynthesis
      .getVoices()
      .find((x) => x.lang && x.lang.toLowerCase().startsWith("ta"));
    if (v) u.voice = v;
    else note("No Tamil voice on this device, so answers are shown as text.");
    speechSynthesis.speak(u);
  } catch (e) {}
}
function analyze(t) {
  t = t.toLowerCase();
  const hit = F.filter((f) => f.k.some((x) => t.includes(x)) || ex.has(f.id));
  let sc = hit.reduce((a, f) => a + f.w, 0);
  const id = new Set(hit.map((f) => f.id));
  if (id.has("otp") && id.size > 1) sc += 3;
  if ((id.has("police") || id.has("digital")) && id.has("money")) sc += 3;
  const paid = PAID.some((x) => t.includes(x));
  if (paid) sc += 3;
  return { hit, sc, paid, lv: sc >= 7 ? "scam" : sc >= 4 ? "careful" : "low" };
}
function begin(t, direct, conf) {
  clearTimeout(tm);
  text = t;
  ex = new Set();
  asked = false;
  fails = 0;
  note("");
  $("#out").innerHTML = "";
  $("#bar").classList.add("hide");
  $("#askc").classList.add("hide");
  $("#heardc").classList.remove("hide");
  $("#heard").textContent = t;
  const low = conf !== undefined && conf < 0.6 && !direct;
  $("#cf").classList.toggle("hide", !low);
  if (low) {
    say("இது சரியா?");
    return;
  }
  go();
}
$("#yes").onclick = () => {
  $("#cf").classList.add("hide");
  go();
};
$("#edit").onclick = () => {
  $("#tp").open = true;
  $("#typed").value = text;
  $("#typed").focus();
};
$("#send").onclick = () => {
  const v = $("#typed").value.trim();
  if (v) {
    begin(v, 1);
    $("#typed").value = "";
  }
};
function go() {
  const a = analyze(text);
  if (!run && !asked && a.sc > 0 && a.sc < 7) {
    $("#askc").classList.remove("hide");
    say("அவங்க பணம், OTP, இல்ல ஆப் எதாவது கேட்டாங்களா?");
    res(a, true);
    return;
  }
  $("#askc").classList.add("hide");
  res(a);
}
$("#askb").onclick = (e) => {
  const x = e.target.dataset.x;
  if (!x) return;
  asked = true;
  if (x != "none") ex.add(x);
  go();
};
function esc(s) {
  return s.replace(
    /[&<>]/g,
    (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;" })[c],
  );
}
function res(a, soft) {
  const v = V[a.lv],
    top = [...a.hit].sort((x, y) => y.w - x.w).slice(0, 2);
  const asks =
    [
      a.hit.some((f) => f.id == "money") && "money",
      a.hit.some((f) => f.id == "otp") && "OTP or PIN",
      a.hit.some((f) => f.id == "remote") && "installing an app",
    ]
      .filter(Boolean)
      .join(", ") || "nothing clear";
  const rep = `Cyber fraud report summary (prepared on ${new Date().toLocaleString()})\nWhat happened, in the person’s words: ${text}\nCaller’s tactics noticed: ${a.hit.map((f) => f.lab).join("; ") || "none clearly noticed"}\nThey asked for: ${asks}\nMoney already sent: ${a.paid ? "yes, reported in the account" : "not stated"}\nNext: call 1930 or report at cybercrime.gov.in`;
  let h = `${a.paid ? `<div class="ban paid"><b>உடனே 1930-க்கு அழையுங்க!</b><span>Call 1930 right now. Speed matters when money has been sent.</span></div>` : ""}
 <div class="ban ${a.lv}"><i class="ic"><span>${a.lv == "low" ? "✓" : "!"}</span></i><div><b>${v[0]}</b><small>${v[1]}${a.lv == "low" ? " Still, never share an OTP or PIN." : ""}</small></div></div>
 <div class="card"><h2>Why I think so</h2><div class="meter"><i style="width:${Math.min(100, a.sc * 10)}%"></i></div><div class="fl">${a.hit.map((f) => `<span>${f.lab}</span>`).join("") || "<span>No warning signs found</span>"}</div>
 ${top.length ? `<ul>${top.map((f) => `<li>${f.ta}<small>${f.en}</small></li>`).join("")}</ul>` : ""}</div>
 <div class="card"><h2>இப்ப இதைச் செய்யுங்க · Do this now</h2><ol><li>பணம் அனுப்பாதீங்க<small>Do not send any money.</small></li><li>OTP, PIN யாருக்கும் சொல்லாதீங்க<small>Do not share any OTP or PIN.</small></li><li>போனை வச்சிட்டு 1930-க்கு அழையுங்க<small>Hang up and call 1930.</small></li></ol>
 <a class="btn call" href="tel:1930">📞 1930 · அழையுங்க</a></div>
 <div class="card"><h2>புகார் சுருக்கம் · Report summary</h2><textarea id="rep" readonly>${esc(rep)}</textarea><div class="row"><button class="pri" id="cp">Copy summary</button><button id="again">மறுபடி · Check another</button></div></div>`;
  $("#out").innerHTML = h;
  $("#bar").classList.remove("hide");
  $("#cp").onclick = async () => {
    try {
      await navigator.clipboard.writeText($("#rep").value);
    } catch (e) {
      $("#rep").select();
      document.execCommand("copy");
    }
    $("#cp").textContent = "Copied ✓";
  };
  $("#again").onclick = () => {
    $("#out").innerHTML = "";
    $("#bar").classList.add("hide");
    $("#heardc").classList.add("hide");
    $("#askc").classList.add("hide");
    scrollTo({ top: 0 });
  };
  if (!soft)
    say(
      (a.paid ? "உடனே 1930-க்கு அழையுங்க. " : "") +
        v[0] +
        " " +
        (top[0] ? top[0].ta : "") +
        " பணம் அனுப்பாதீங்க. OTP சொல்லாதீங்க. 1930-க்கு அழையுங்க.",
    );
  $("#out").scrollIntoView({ behavior: "smooth", block: "start" });
}
function fail() {
  fails++;
  say("மன்னிக்கவும், புரியவில்லை. மறுபடியும் சொல்லுங்க.");
  note("Sorry, I did not understand. Please say it again, or type it below.");
  if (fails >= 2) $("#tp").open = true;
}
$("#orb").onclick = () => {
  if (!SR) {
    note(
      "Speech recognition is not available in this browser. Type below or tap a sample.",
    );
    $("#tp").open = true;
    return;
  }
  if (live) {
    rec.stop();
    return;
  }
  try {
    speechSynthesis.cancel();
  } catch (e) {}
  rec = new SR();
  rec.lang = "ta-IN";
  rec.maxAlternatives = 1;
  let got = false;
  rec.onstart = () => {
    live = true;
    $("#orb").classList.add("on");
    $("#lbl").textContent = "கேட்கிறேன்… · Listening";
    tm = setTimeout(() => {
      if (!got) say("பயப்பட வேண்டாம், மெதுவா சொல்லுங்க.");
    }, 15000);
  };
  rec.onend = () => {
    live = false;
    $("#orb").classList.remove("on");
    $("#lbl").textContent = "தட்டிப் பேசுங்க · Tap and speak";
    clearTimeout(tm);
  };
  rec.onresult = (e) => {
    got = true;
    const r = e.results[0][0];
    begin(r.transcript, 0, r.confidence);
  };
  rec.onerror = (e) => {
    if (e.error == "not-allowed" || e.error == "service-not-allowed") {
      note(
        "Microphone is blocked here. Type below, tap a sample, or run the guided demo.",
      );
      $("#tp").open = true;
    } else fail();
  };
  try {
    rec.start();
  } catch (x) {}
};
async function demo() {
  if (run) return;
  run = true;
  $("#demo").disabled = true;
  note("Guided demo: three scripted situations, no microphone needed.");
  for (const s of S) {
    begin(s[1], 1);
    await w(11000);
  }
  note(
    "Demo complete: a digital arrest scam, a KYC and OTP scam, and an ordinary call that is not flagged.",
  );
  $("#demo").disabled = false;
  run = false;
}
$("#demo").onclick = demo;
