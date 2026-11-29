# KoeTalk — conversation practice

KoeTalk helps beginners practice speaking Japanese, Spanish, French, Korean, Mandarin Chinese, German, and Italian. Lessons show English meanings and learner-facing spelling, play a phrase using your system voice, and invite you to repeat it. Japanese, Korean, and Mandarin use romanized guides, so reading their scripts is not required.

Japanese has four short stages. Each of the six new languages has a three-stage starter path with six lessons and 18 phrases covering greetings, meeting people, and everyday situations. Select a language on the learning page, complete lessons to unlock the next, and revisit completed lessons in **Review**. These starter courses are not comprehensive fluency or mastery programs.

You can optionally record and play back your voice. After recording, the local backend transcribes it and checks whether the recognized speech approximately matches the phrase. For personalized phrases, it checks the sentence pattern rather than your name or country. Recognition can make mistakes and is not a pronunciation score; completing a lesson still reflects self-reported practice.

The recording is sent to your local backend for processing, held in a temporary file during transcription, and then deleted. It is not saved in the database. Playback is discarded when you leave the phrase.

Existing accounts and Japanese progress remain in the local database. Each speaking language has separate lesson progress; XP and streaks are shared.

## Requirements

- Python 3.10–3.12 and Node.js 20 or newer.
- A modern browser with speech synthesis and an installed system voice for each language you wish to hear.
- A microphone is optional for recording, playback, and speech checks.

The first speech check downloads the local Whisper `base` model from Hugging Face (internet access and disk space required); subsequent checks use the cached model. `WHISPER_MODEL` can be set in the backend environment to select another faster-whisper model. The speaking course does not need Ollama. Listening and practicing without a speech check do not require a Whisper model download.

## Run locally

From the project directory on macOS or Linux:

```sh
cd backend
python3 -m venv .venv
source .venv/bin/activate
pip install -r requirements.txt
uvicorn main:app --reload
```

In a second terminal:

```sh
cd frontend
npm install
npm run dev
```

On Windows, activate the environment using `.venv\Scripts\Activate.ps1`; otherwise the commands are the same. Open the Vite URL, normally http://localhost:5173, and create an account.

For hosting and database choices, see the [deployment guide](./DEPLOYMENT.md).

## Audio and troubleshooting

- Select **Listen to the phrase** to hear a system voice in the selected language. Install or enable a matching voice in your operating system if none is available.
- Select **Record my voice**, allow microphone access, then stop recording. Wait for the speech check and optionally play back your recording. If the check fails, try again in a quiet place. Recording is optional.
- If the speech model cannot load, check your internet connection for the first download and ensure there is enough disk space and memory.
- If the app cannot connect, ensure both frontend and backend terminals are running and the backend is listening on port 8000.
- The database is stored locally in `backend/linguapath.db`; keep a backup if you want to preserve accounts and progress.
