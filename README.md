# PitchCraft

[Open the speaking studio](https://sunomath.github.io/pitchcraft/)

Pick a topic, rehearse a timed response, and listen back. Practise with your own transcript to measure pace and possible fillers. Use Progress to revisit a take and compare scores. On iPhone, open in Safari and choose Share, Add to Home Screen, then Open as Web App.

## Optional private AI coaching

Recordings stay in the browser unless you explicitly request a review. That request sends one clip (or its editable transcript), prompt, time and framework through your Cloudflare Worker to Groq. Do not practise with confidential client data. No keys belong in this repository.

1. Sign into [Groq](https://console.groq.com/keys) on the free plan. Create a dedicated key.
2. Use the [Cloudflare deployment wizard](https://deploy.workers.cloudflare.com/?url=https://github.com/SunoMath/pitchcraft) on the free Workers plan. Alternatively, create a Hello World Worker in Workers & Pages, choose Edit code, replace the sample with the contents of [worker.mjs](worker.mjs), and deploy.
3. In the Worker under Settings, Variables and Secrets, add two secrets. Set GROQ_API_KEY to the Groq key and APP_TOKEN to a separate, randomly generated 40 character password containing only letters and digits. A password manager can generate and save it. Deploy the changes. Never put these values in files or chat.
4. In PitchCraft, open Coach. Enter your HTTPS workers.dev address and the APP_TOKEN access code. Select Test connection. This checks model availability without sending a recording. Re-enter the access code for new tab sessions.
5. Open a take and choose Transcribe and review. For manual transcripts only text is sent. Results are estimates. Fix transcription errors before reviewing your score.

The Worker only handles requests from the configured browser origin with the access code. If hosting a fork, edit the origin in worker.mjs before deployment. Keep free plans active. Rate limits or API changes may temporarily prevent coaching.

## Local data

History and transcripts are kept in local storage. Audio uses IndexedDB unless disabled in preferences. Browser data is device-specific and can be lost. Export your history as JSON and download clips separately. The service worker caches only static studio files. Increase its cache version when publishing asset changes.

## Score

At least ten words and ten seconds are required. A take earns up to 30 points for duration, 35 for pace and 35 for fluency. See the session report for details. Coaching feedback is separate from the local score.
