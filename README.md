# Nim’s InterVerse

[Play the game](https://keith-punches.github.io/Success-Prep-Park/) · [Maze tutorial, 60 seconds](./maze-play.mp4) · [Interview tutorial, 60 seconds](./my-interview.mp4) · [Run your own copy](#run-your-own-copy)

I’m Keith Punches. I built this game from 27 years of recruiting experience to help job seekers practice the questions they hope nobody asks. Pick a maze, find Nim’s wisdom scrolls, and build an interview around what you want to work on. The game is free to play. Have your résumé and a target job description ready. The live game requires both and your consent for AI personalization.

If you’re looking for work, please keep your money and enjoy the game. Sharing it with a friend helps, too. [Why I built this](https://www.patreon.com/NimsInterVerse/posts/everyone-someone-178226180) · [Support Nim on Patreon](https://www.patreon.com/NimsInterVerse)

**Example practice run** — Take *Your opening pitch* from Recruiter Screen, add *Setting priorities* from Manager Screen, then open **My Interview**. Choose **Recruiter Screen** to rehearse your pitch. Use **Change interview type** to switch to **Manager Screen**. Your drafts and progress stay with each type.

## Run your own copy

A disconnected preview runs in a modern browser with WebGL. You don’t need an API key, database, Node.js, or a build step. The HTML includes the game, Three.js, lesson content, and other bundled dependencies. Keep these three files together, with their names unchanged.

| File | Purpose |
| --- | --- |
| `index.html` | The game, styles, scripts, graphics, and video transcripts |
| `maze-play.mp4` | How to play, opened from the welcome screen |
| `my-interview.mp4` | How to practice and download results, opened from the interview types page |

Keep [LICENSE](./LICENSE) and the embedded third-party notices with copies you distribute.

> [!IMPORTANT]
> This repository also serves the live game. Its checked-in `index.html` points to the original Supabase project. **Disconnect your copy before entering any details or turning on hosting.** Otherwise it can send check-ins and coaching requests to the original operator.

### Option A — Copy and paste in Terminal

Use Git and Python 3 on macOS, Linux, or WSL. Run this in a directory where you want a new copy. The Python step replaces just the connection data in your local HTML. The server starts only if the steps succeed.

```bash
git clone https://github.com/keith-punches/Success-Prep-Park.git &&
cd Success-Prep-Park &&
python3 - <<'PY' &&
from pathlib import Path

page = Path("index.html")
html = page.read_bytes()
tag = b'<script id="connection" type="application/json">'
assert html.count(tag) == 1, "Check the connection tag before continuing"
start = html.index(tag) + len(tag)
end = html.index(b"</script>", start)
page.write_bytes(html[:start] + b'{"url":"","key":""}' + html[end:])
print("Preview mode enabled")
PY
python3 -m http.server 8000 --bind 127.0.0.1
```

Open [http://127.0.0.1:8000/](http://127.0.0.1:8000/). Press **Ctrl+C** in Terminal to stop the server.

### Option B — Download a ZIP or edit a fork

1. Choose **Code → Download ZIP** and extract it, or click **Fork** to create your own GitHub copy. Keep Pages off until step 3 is saved.
2. Open `index.html` in a plain-text code editor. Find `id="connection"` near the start of the file. The first line also contains other code.
3. Replace only the connection script from its opening `<script` through the next `</script>` with the line below. Save the file. If you’re using a fork, commit this change to your fork.

```html
<script id="connection" type="application/json">{"url":"","key":""}</script>
```

4. To play locally, open a terminal in the extracted folder containing `index.html`. On Windows with Python 3 installed, run the following in PowerShell.

```powershell
py -m http.server 8000 --bind 127.0.0.1
```

On macOS or Linux, use `python3 -m http.server 8000 --bind 127.0.0.1`. Visit [http://127.0.0.1:8000/](http://127.0.0.1:8000/).

### Check your copy

- Look for **Preview mode** under the entry form **before** typing anything. If it’s missing, stop and recheck the connection script.
- Use `Alex` and `alex@example.com`. Select **Continue**. Close setup to check that the mazes stay locked, then reopen it. Paste a fictional résumé and a different fictional job description (40–20,000 characters each). Enter the job title, then choose **Practice this job** to see 16 interview types. Open Recruiter Screen and look for eight scrolls.
- Try **Video Library**. Both videos should load from your own site. In your browser’s developer tools, the Network tab should show no requests to `supabase.co` during preview play.
- Repeat these checks whenever you replace `index.html` or merge updates from upstream. A fresh upstream file can restore the original connection.

## Publish a disconnected preview on GitHub Pages

1. Use your disconnected fork, or create a new repository and upload the edited HTML, both MP4s, and the license to the top level of `main`. Include the README and update its play link to your site.
2. Open **Settings → Pages**. Under **Build and deployment**, select **Deploy from a branch**, choose **main** and **/(root)**, then **Save**.
3. After deployment, follow **Visit site** in Pages settings. A project site usually looks like `https://YOUR-USERNAME.github.io/YOUR-REPOSITORY/`.
4. Open that address in a private window and repeat the checks above. Share the Pages URL with players.

Any static HTTPS host can serve the same files. Keep video paths relative. [GitHub Pages publishing guide](https://docs.github.com/en/pages/getting-started-with-github-pages/configuring-a-publishing-source-for-your-github-pages-site)

## Practice for several jobs

1. Add your résumé, a job title and one job description. Upload one PDF, DOCX or TXT at a time, or paste the text.
2. Choose **Add to My jobs** to keep a job for later, or **Practice this job** to start. To keep your reviewed text and progress across visits, check **Save my résumé, this job and practice on this browser** on a private device.
3. Open **My jobs** to add another role with the same résumé or select an existing one. Each job has its own questions, interview picks, answers, stars and maze progress. Nim reads the company from the selected job description when you start practice. Saving another job leaves your current interview unchanged. The company appears on the building or reception monitor and beside the interview title. If the name is missing or incorrect, open **My jobs** and add or edit it on the selected job.
4. Remove individual jobs from the list. Removing the last job that uses the saved résumé removes that résumé from browser storage. **Reset my Data** clears the entire collection for this player.

Choosing a job starts its route and practice profile in parallel. While you choose an interview, Nim prepares up to two nearby scrolls in the top recommended maze. You can enter any maze immediately. Up to three scrolls load at once, including during the five-second flight between mazes. Each time a slot opens, Nim checks which scroll you’re reading and how far the others are by walking distance.

A connected scroll shows one personalized lesson and one question. If you arrive early, a quill appears until the text is ready. You can keep playing, bookmark it for later, or retry if generation fails. Adding a topic to **My Interview** starts preparation of the scenario, follow-up and answer choices. The original question stays the same.

## Play a round

Choose any maze. Each has eight scrolls and twelve daisies. The order is up to you.

The maze uses a fixed perspective camera 36° from overhead. Raised hedges cast short shadows onto the paths. White dots mark the center of each path. Nim cheers “Woo hoo!” when he eats an orange and lets out a trailing “Nooooo!” when he loses a life. A quiet 40-second tune plays continuously in the maze, including while you read scrolls or pause. It fades out for interviews and videos. **Sound** controls the music, voices and effects. All play locally.

| Practice area | Mazes |
| --- | --- |
| Interview conversations | Recruiter Screen, Manager Screen, Technical Screen, Panel Interview |
| Showing your work | Demo, Take-Home Test, Coding Challenge |
| Culture and motivation | Core Values, AI Familiarity, Start with Why |
| Working with others | Management, Leading Without Authority, Leadership |
| Navigating a search | Protocol, Negotiations, Networking |

- **Scrolls** unfurl with a soft paper sound and show a lesson and one interview question. You earn knowledge points and gold. Pick **Add to My Interview** to save a topic for practice. Collect all eight for a star.
- **Daisies** stay fixed on the hedges. Turn toward a flower when you’re directly beside it, or run onto it from the hedge. The flower stays highlighted until you close its tip. The tip goes into your workbook.
- **Seven enemies** roam each maze. Dodge two red clocks, a coffee mug, a printer and a snapping briefcase. Two evil robot heads take turns chasing Nim. Watch for the gold exclamation mark and jump to escape. Each hit costs a life.
- **Power-ups** help you turn the chase around. Grab an orange clock to turn all seven enemies yellow for 8.1 seconds and earn 20 gold for each one you catch. Eat an orange for a nine-second sprint at 1.5× speed, with puffs of dust at each footfall. Eat an apple to teleport.
- **Hedges** are walkable. Aim toward a nearby hedge and press Space twice quickly. Run along the top and press Space twice again to jump down. Enemies and pickups stay on the paths.
- **Gates** require two outward presses while Nim is at the gate. Press left twice for blue or right twice for green. The first press highlights the destination for three seconds. Press again during that time to travel. Holding the key or running into the gate won’t take you through. Turning away, jumping or pausing cancels the prompt. Leave through the green gate on the right to arrive on the left of the next maze. The blue gate on the left brings you to the right side of the previous maze. A biplane flies just above Nim with a banner showing the employer and interview, such as **Anthropic - Demo Interview**. Play pauses for five seconds. The propeller sound follows the plane and respects mute. Reduced motion keeps the banner still for the same five seconds. Returning through a gate preserves what you collected during the run.

| Action | Controls |
| --- | --- |
| Move and flip | Use arrows or WASD to jog and Space to do a tucked front flip. On touchscreens, swipe to move and tap to flip. |
| Jump onto or off a hedge | Double-press Space or double-tap the screen. Get a running start to jump down. |
| Pause or resume | P. Tab pauses and moves focus to the controls. |
| Navigate menus | Tab, Shift+Tab, or arrows. Enter selects. Esc closes or resumes. |
| Practice | On a choice, use ↑ ↓ for answers and ← → for questions. In a text box, Enter adds a line and Ctrl+Enter or ⌘+Enter requests review. |

### Practice one interview type at a time

Open **My Interview** from a maze, the completion screen or the interview types page. Choose a type with saved questions and select **Start My Interview**. Use **Change interview type** to return to the list. Each job keeps a separate question list, drafts, practice history and results for each type. Older mixed interviews are split by type when opened.

- Speak or type your own answer to the question you saved. Use **Get a hint** for help. Optional choice drills let you practice a decision without changing your answer or score.
- Nim may ask one follow-up about a missing detail. Answer it or choose **Use my first answer**. Review the feedback, try again or continue. In a private self-check, you mark your own strengths and gaps.
- On the closing question, ask the interviewer something you want to know. Example questions stay behind a hint. The simulated interviewer reply uses local practice scenarios and does not represent the employer.
- Review results by topic and download the workbook. AI reviews and self-checks are listed separately. The 70% graduation goal uses the best main response score on each topic, including self-checks. Follow-ups and optional choice drills are ungraded.

### Practice a shorter answer

Nim shows a target before each question. In Voice mode, a quiet bar tracks elapsed time. Short cues suggest when to move to the result or wrap up. Recording begins after microphone access and stops automatically at the limit. You can stop earlier, replay, re-record or discard the clip. Only **Transcribe audio** sends it for transcription.

| Question | Aim for | Recording stops |
| --- | --- | --- |
| Introduction or elevator pitch | 0:45–1:00 | 1:30 |
| STAR story | 1:30 | 2:30 |
| Technical explanation | 1:30–2:00 | 3:00 |
| Leadership or strategy | 1:30–2:00 | 2:30 |
| Situational response | 1:00–1:30 | 2:00 |
| Follow-up | 0:30–0:45 | 1:15 |
| Your closing question | 0:15–0:30 | 1:00 |

For a 90-second STAR story, try 15 seconds for the situation, 10 for your task, 45 for your actions and 20 for the result. Timing is for practice. Going over the target carries no score penalty.

After review, **Communication efficiency** compares your recording with the target. Edited transcripts show the original clip duration. Typed answers use an estimate of 140 words per minute. When a shorter draft is available, open **Show me a tighter version** to compare it with your own answer. Check facts, numbers and who did what before practicing it. **Let me try again** gives you the same question and a fresh answer box. Your earlier attempt and best score stay in the interview.

AI review requests a specific edit and rehearsal draft in the same request. Opening the draft makes no further AI call. Private self-check can trim simple fillers and exact repeats on your device. It never sends your answer for AI review.

Run the interview checks with `node --test interview-flow.test.cjs` using Node.js 20 or later. They exercise the interview module with synthetic questions, simulated coaching, a fake microphone, a controllable clock and a minimal dialog. No accounts or network access are needed.

### Hear your questions

**Read aloud** is on by default in My Interview. Choose Marin, Cedar, or an available English device voice. Select a speed from 0.75× to 1.5×. Replay, pause or resume a question at any time. The AI-generated interviewer reads the prompt on screen. Choosing **Text** or **Voice** controls how you answer. Recording stops narration before microphone access. Muting game sound silences the interviewer too.

With Marin or Cedar selected, the game can send the first question to OpenAI when you select an interview type, then prepare the next while you answer. The narration request contains the question and voice choice alongside your check-in ticket. It sends no separate documents, recorded response or answer history. Up to 24 recent clips stay in memory for replay and are cleared on job change, sign-out, page exit or turning off reading. Choose **Device voice** for local playback. If cloud narration is unavailable, Nim tries an installed English voice. Text stays visible even when no voice is available.

## What the connected game adds

The live deployment uses separate services for attendance, résumé-based examples, voice transcription, and AI feedback. **This repository contains the browser client.** The database setup, owner console, and deployed coaching service are separate. Copying the files gives you a browser game with built-in practice questions. A new Supabase project alone won’t enable coaching.

### Player privacy

- On the original hosted site, entry shares your first name, email, and activity times with the operator for attendance. The email is self-reported. It is not a password or identity check.
- After check-in, paste or upload **both a résumé and a job description** (PDF, DOCX or TXT, up to 8 MB and 40–20,000 characters each). Review the extracted text and remove contact details and confidential information before consenting.
- The original files stay on your device. Reviewed text can go to TypeSafe AI (Jev) for route planning, matching job requirements to résumé passages and identifying practice opportunities. OpenAI uses reviewed text and available matches to write coaching content. For previously saved jobs, choose **Enable Jev matching** under **My jobs** to opt in to matching. Existing personalized questions are retained. Transcription sends recorded audio, and AI review sends submitted responses and relevant context. Later reviews may include excerpts from up to three earlier AI-reviewed answers for the current interview type. Uncheck **Include excerpts** to turn that off. A follow-up review includes the original exchange. Drafts and private self-checks are excluded from AI review history.
- Saving is optional and local to this browser. Saved jobs include the full reviewed résumé and job descriptions, drafts, answers and progress. Anyone with this browser and the same email can reopen them. Leave saving off on shared devices. A reset leaves attendance records and downloaded files intact.
- An earlier saved plan with both sets of excerpts remains available separately. To build a reusable library, supply your full reviewed résumé once.
- The browser checks that the two inputs contain distinct text. It cannot authenticate a résumé or job posting. A disconnected preview requires both inputs and uses built-in questions without sending the documents to a coach.

### Developer notes for an independent backend

If you want connected features, build and test your own services first. Use synthetic data throughout development. The table summarizes what the browser sends and expects back.

| POST path | Request and expected response |
| --- | --- |
| `/rest/v1/rpc/park_enter` | JSON `{"given":"Alex","mail":"alex@example.com"}` → a JSON string containing an opaque, unpredictable session ticket |
| `/rest/v1/rpc/park_pulse` | JSON `{"ticket":"…","is_active":true}` → JSON boolean. Called about every 30 seconds and on activity changes. |
| `/rest/v1/rpc/park_out` | JSON `{"ticket":"…"}` → end the session. An empty HTTP 204 is accepted. |
| `/functions/v1/park-coach` | JSON with a ticket and action (`route`, `profile`, `batch`, `drills`, `grade`, or `narrate`), or multipart `ticket`, `track`, and `audio` for transcription |

For `grade`, the browser supplies a `rehearsalWords` target at 130 words per minute for the question type. Actual duration, pauses and speaking rate stay out of the scoring request. The hosted coach returns `brevity` (one specific editing tip) and `revision` (a spoken edit grounded only in the current answer) alongside normal rubric feedback. If the edit adds words, changes numeric figures or appears to change ownership, the browser can fall back to a local edit. A draft is a rehearsal aid and always needs a human check.

The client requests a single scroll per batch using a one-element `indices` array. The route action uses a separate `matchConsent` flag for evidence matching. A successful route and matches are reused for the selected pair. A batch with `format: "preview1"` asks for only the topic, source references, coaching sentence and example question. The drills action with `format: "expand1"` fills in the rest for selected topics. Earlier complete cards remain supported.

The hosted service chooses models server-side. Operators can set `PARK_ROUTE_MODEL` (Jev), `PARK_PROFILE_MODEL`, `PARK_SCROLL_MODEL`, `PARK_INTERVIEW_MODEL` and `PARK_REVIEW_MODEL` (GPT-6 Luna), `PARK_TRANSCRIPTION_MODEL` (GPT-Transcribe) and `PARK_SPEECH_MODEL` (GPT-Realtime-2.1 Mini). Choose models compatible with the respective endpoints. `PARK_PROFILE_EFFORT` and `PARK_SCROLL_EFFORT` default to medium and support low for testing. The browser cannot select the server model.

The browser records local User Timing entries for collections (`nim.scroll.ready` or `nim.scroll.miss`), synchronous rendering of available scrolls (`nim.scroll.render`) and the wait until a late question appears (`nim.scroll.wait`). These contain no document text and aren’t sent to a server. Rendering time excludes the unfurl animation. A missed scroll closed before completion has no wait measurement.

The client sends the public key in the `apikey` header. Search `index.html` for `/functions/v1/park-coach` and each action to inspect payloads and the expected fields inside `result`. The client checks for medium reasoning in coaching results. It also accepts low reasoning on profile and scroll requests that opt in with `flexEffort`. Routing, narration and transcription use separate response formats. The `narrate` action takes a question and voice and returns a private, uncached 24 kHz mono WAV. Transcription expects `{"result":{"text":"…"}}`.

Follow these steps to connect your fork.

1. Restrict database access, keep reporting private, validate tickets server-side, and add abuse protection for paid operations. A public key and an origin check alone cannot authenticate a player. Plan for provider charges.
2. Keep AI credentials and privileged database keys in server-side secrets. Configure CORS for your own origin, such as `https://YOUR-USERNAME.github.io`, without the repository path. Support browser preflight requests.
3. Update the operator notice (search for `Keith Punches runs`), consent text, and retention information to describe your own deployment.
4. Only then replace the empty connection values with **your** Supabase project URL and browser publishable key. Never put a secret or service-role key in HTML, a commit, an issue, or a screenshot.

```html
<script id="connection" type="application/json">{"url":"https://YOUR-PROJECT-REF.supabase.co","key":"sb_publishable_YOUR_KEY"}</script>
```

Test check-in, sign-out, and consent with sample data. Verify every request goes to your own project before sharing. To disconnect, restore the empty configuration from Option B.

## Troubleshooting

| Symptom | What to try |
| --- | --- |
| Check-in is unavailable | For a local copy, empty both connection fields, save, and reload. Use localhost or HTTPS so browser cryptography is available. |
| Port 8000 is busy | Replace `8000` with `8080` in both the command and browser address. |
| Blank maze | Try an updated browser with WebGL and hardware acceleration enabled. Check the browser console for errors. |
| Video won’t play | Check both filenames, capitalization, and the folder. Open the MP4 directly. The in-game player also has transcripts. |
| Progress looks missing | Use the same browser profile, site address, port, and email. Private windows and cleared site data can lose progress. |
| Coaching is unavailable | Preview mode does not call a live coach. Use fictional documents for local testing. A connected host needs its own working services. |

## Contribute

[Report a bug or suggest a lesson](https://github.com/keith-punches/Success-Prep-Park/issues). Include the maze, device, browser, steps, and expected result. Use fictional examples. Leave out résumés, emails, tickets, keys, and personal interview answers.

For a change, fork the repository, create a branch, and test a disconnected working copy. The shipped HTML is bundled and partly minified. Search for an existing lesson title, `daisyAdvice` for the tip lists, `petalColors` for the flowers, or `cinTranscript` for tutorial text. Preserve topic order and third-party notices. Avoid reformatting the entire file.

Before opening a pull request, check the diff for accidental configuration changes. Keep your preview or deployment settings out of the proposed patch. Include what changed and what you tested. A useful smoke test is to play a video, enter a maze, collect a scroll and a daisy, switch gates and return, then finish a short Classic interview and open the downloaded workbook.

## License

Copyright © 2026 Keith Punches. The [MIT License](./LICENSE) applies to all original code and creative assets in this repository, including the original artwork, lessons, and tutorial videos. You can use, modify, redistribute, and sell copies. Include the copyright and permission notices in copies or substantial portions.

Third-party libraries, fonts, and other third-party material retain their own licenses. Preserve the notices embedded in `index.html`. The license does not include access to the original operator’s accounts, player data, or paid services.
