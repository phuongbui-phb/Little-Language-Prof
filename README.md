# Little Language Prof

A bright, colorful prototype of a language-learning voice tutor app for **Chinese** or **Spanish** learners.

## What this app does

- Lets learners choose a target language (Chinese or Spanish).
- Lets learners set a proficiency level (Beginner, Intermediate, Advanced).
- Uses a teacher-style system prompt that:
  - prioritizes speaking in the target language,
  - falls back to English when the learner struggles,
  - adapts lesson style by proficiency mode.
- Provides a voice-call-like interface with:
  - push-to-talk style speech recognition (browser dependent),
  - text input fallback,
  - spoken AI replies using text-to-speech.
- Uses a bright palette centered on red, orange, and yellow.

## Project structure

- `index.html` — UI shell.
- `styles.css` — bright visual style.
- `app.js` — interaction logic, lesson mode behavior, and simulated teacher responses.

## Run locally

Because this is a static web app prototype, you can run it with any file server.

Example:

```bash
python3 -m http.server 8000
```

Then open `http://localhost:8000` in your browser.

## Notes

- This prototype currently simulates the AI teacher responses in-browser.
- To connect to a real AI voice model later, replace `buildTeacherReply` with API-backed responses and stream audio.
