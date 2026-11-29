# LinguaPath — Japanese-first language-learning app

LinguaPath is a gamified Japanese learning app with five locked stages, from hiragana and katakana foundations through JLPT N5–N1 mastery. Learners must complete lessons in order and answer each question correctly to advance. It also includes lesson review, daily XP, streaks, hearts, learner profiles, and an optional French course. Progress and accounts are stored locally in SQLite. The optional voice tutor uses **Ollama** and **faster-whisper** on your computer; no paid API key is required.

## Requirements

1. Python 3.10–3.12 (64-bit).
2. Node.js 20 or later.
3. A modern browser such as Chrome, Edge, or Firefox.
4. Ollama and a microphone are optional and only needed for the AI voice tutor.
5. Recommended for the voice tutor: 8 GB RAM minimum; 16 GB or more is preferable. A GPU is optional.

## 1. Install the local language model

Install Ollama from https://ollama.com/download, then run:

```sh
ollama pull qwen2.5:3b
```

Ollama normally runs as a background service. Confirm it is available with:

```sh
ollama list
```

For a more capable tutor, if your computer has enough memory, use `ollama pull qwen2.5:7b` and set `OLLAMA_MODEL=qwen2.5:7b` in `backend/.env`.

## 2. Start the backend

From the project folder, create and activate a virtual environment and install the backend dependencies.

```powershell
cd backend
python -m venv .venv
.venv\Scripts\Activate.ps1
pip install -r requirements.txt
Copy-Item .env.example .env
uvicorn main:app --reload
```

On macOS or Linux, use:

```sh
cd backend
python3 -m venv .venv
source .venv/bin/activate
pip install -r requirements.txt
cp .env.example .env
uvicorn main:app --reload
```

The first time the voice tutor is used, faster-whisper downloads the selected speech-recognition model (`base`) once. This download is free; after it is cached, transcription runs locally. The first transcription can take longer while the model loads.

If PowerShell blocks environment activation, run this in that same terminal and retry:

```powershell
Set-ExecutionPolicy -Scope Process -ExecutionPolicy Bypass
```

## 3. Start the frontend

Open a second terminal in the frontend folder:

```powershell
cd path\to\language-learning-app\frontend
npm install
npm run dev
```

On macOS or Linux, the equivalent is:

```sh
cd path/to/language-learning-app/frontend
npm install
npm run dev
```

Open the local URL printed by Vite, usually `http://localhost:5173`.

## 4. Use the voice tutor

1. Sign in or create an account.
2. Open **AI voice tutor**.
3. Choose French (A1–C2) or Japanese (N5–N1).
4. Select **Start conversation**.
5. Select **Speak to your tutor**, allow microphone access, speak for a few seconds, then select **Stop recording & send**.
6. The local Whisper model transcribes your speech. Ollama generates a level-aware reply and correction. Your browser reads the reply aloud using an installed French or Japanese system voice.

Lesson **Listen** buttons speak the target Japanese text using your browser's speech synthesis and installed Japanese voice. The voice tutor also needs microphone permission. Available Japanese and French speech voices depend on your operating system; install or enable a Japanese system voice if playback is silent.

## Local processing and costs

- No OpenAI API key, paid voice API, or per-message charge is used.
- Audio is sent from the browser to your own local FastAPI server, transcribed locally by faster-whisper, and the transcript is sent to your own local Ollama service.
- Browser speech synthesis uses voices installed on your computer.
- Internet is needed for the initial Ollama and Whisper model downloads. After downloads, the tutor can run offline as long as the local services and models are available.
- The app does not promise human-level pronunciation scoring. Whisper provides speech transcription; the language model gives conversational corrections based on that transcript.

## Optional performance settings

Edit `backend/.env`:

```env
OLLAMA_URL=http://127.0.0.1:11434/api/chat
OLLAMA_MODEL=qwen2.5:3b
WHISPER_MODEL=base
WHISPER_DEVICE=cpu
```

For a lighter Whisper model on a slower computer, use `WHISPER_MODEL=tiny`. For better transcription quality, use `small` (more memory and processing time). Restart the backend after changing settings.

## Troubleshooting

- **Cannot reach Ollama:** Start the Ollama application and run `ollama list` in a terminal.
- **Model not found:** Run `ollama pull qwen2.5:3b`.
- **Microphone denied:** Allow microphone access for `localhost` in browser site settings.
- **No French/Japanese audio:** Install a matching speech voice for your operating system; available voices vary.
- **Slow response:** Try `qwen2.5:3b` and `WHISPER_MODEL=tiny`; CPU inference speed depends on your computer.
- **Whisper installation issue:** Use 64-bit Python 3.10–3.12, recreate the virtual environment, and reinstall `requirements.txt`.

## Learning features

Japanese is the first course in the learning dashboard. Its beginner path starts with kana sounds and characters before moving to greetings, vocabulary, and essential sentence patterns. Lessons unlock in sequence, completed lessons can be reviewed, and daily XP and streaks are saved with your progress.
