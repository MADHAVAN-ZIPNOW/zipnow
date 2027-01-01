# ZipNow website

- `frontend/`: React + TypeScript (Vite). 3D scenes use three.js (`src/scene.ts`).
- `backend/`: FastAPI. Receives the contact form and e-mails it by Gmail SMTP from a GitHub Actions job (`.github/workflows/mail.yml`), because Render's free plan blocks SMTP.

    cd frontend && npm install && npm run dev
    cd backend && pip install -r requirements.txt && python -m uvicorn main:app --port 8000
    python -m pytest backend/tests

Contact details: `frontend/src/site.ts`. Colours: top of `frontend/src/styles.css`.
Earth textures come from the three.js examples.
