# Eccharikkai (எச்சரிக்கை)

A Tamil-first voice scam checker. You speak what happened on a suspicious call or message, in Tamil or mixed Tamil and English, and it gives a spoken verdict within seconds, the red flags it found, what to do next, and a report summary to copy into the national cybercrime portal.

## Run it

With Docker (one command):

    docker compose up --build

Then open http://localhost:8080 in Chrome or Edge. Using localhost lets the browser ask for microphone access.

Without Docker: open `index.html` with the Live Server extension in VS Code, or serve this folder with any static web server.

Without Docker: run `python -m http.server 8080` in this folder, or use the Live Server extension in VS Code.

Fastest way to see everything: press **Run guided demo**. No microphone is needed.

## Files

- `index.html`: the page
- `styles.css`: design
- `rules.js`: red-flag rules, sample situations and verdict lines
- `app.js`: speech input, analysis, verdict and report summary
- `Dockerfile`, `docker-compose.yml`: start the app with one command (serves on port 8080)

The app needs no keys or environment variables, so there is no `.env` file.

## What it does

1. You say what happened (or type it, or tap a sample situation).
2. It repeats what it understood and asks Yes or Edit if speech recognition is unsure.
3. A rule engine scores red flags (police or CBI claims, arrest threats on video calls, requests for money, OTP, PIN or app installs, KYC links, parcel and prize stories, pressure to act at once).
4. It shows a verdict (scam, be careful, no clear warning signs), the reasons, three next steps with a Call 1930 button, and a copyable report summary.

## Honest limits

- It is a screening aid, not a legal ruling, and it never says "safe".
- It cannot verify who is really calling, and a new scam pattern can be missed.
- Tamil speech recognition and Tamil voices depend on the browser and device. A typed box, sample buttons and the guided demo work without a microphone.

## Privacy

Runs entirely in the browser. No server logic, no secret keys, nothing stored or sent.
