# X Post Analyzer

A trading terminal-styled web app that scores your draft tweets on two dimensions: how well they play the X algorithm, and how much they match your personal taste.

## What This Is

Most advice on "posting for the algorithm" is generic. This tool is personalized. It analyzes your X liked tweets archive to build a taste profile using sentence embeddings, then scores any draft post against both your taste and X's open-source ranking weights — so you can optimize for reach, authenticity, or both.

## Features

- **Algorithm Score** — based on X's published open-source ranking weights (media, hashtags, links, length, thread structure)
- **Taste Score** — semantic similarity to your liked tweets corpus using Twitter4SSE embeddings
- Adjustable algorithm/taste weight slider
- Similar tweet retrieval from your liked corpus
- Optimization suggestions
- Dark terminal aesthetic with monospace fonts

## Algorithm Scoring Weights

| Factor | Effect |
|--------|--------|
| Video | +20 |
| Image | +10 |
| GIF | +8 |
| Single hashtag | +2 |
| Multiple hashtags | −40% |
| External link | −40% |
| Thread | +15 |
| Optimal length (200–280 chars) | +5 |
| Short post (<50 chars) | −10 |

## Getting Started

Requires Python 3.11+ and Node.js 18+. You'll also need your X data archive (request it from Settings → Your Account → Download an archive).

### Backend

```bash
cd backend
python -m venv venv && source venv/bin/activate
pip install -r requirements.txt
uvicorn app.main:app --reload --port 8000
```

### Frontend

```bash
cd frontend
npm install
npm run dev
```

Open [http://localhost:3000](http://localhost:3000).

### Loading Your Taste Corpus

```bash
cd backend

# Parse your X archive
python scripts/parse_archive.py /path/to/your/data/like.js

# Hydrate tweets (fetches full text — takes a while for large archives)
python scripts/hydrate_tweets.py

# Generate embeddings
python scripts/generate_embeddings.py
```

Restart the backend after generating embeddings.

## Stack

| Layer | Tech |
|-------|------|
| Backend | Python, FastAPI |
| Frontend | Next.js 14, TypeScript, Tailwind CSS |
| Embeddings | Twitter4SSE (768-dim) |
| Vector Store | ChromaDB |
| Deployment | Railway (backend) + Vercel (frontend) |

## License

MIT
