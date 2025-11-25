

### PLANNING.md

**Purpose:**  
Summarize the project’s vision, the architecture, the stack you’ve chosen, and all important design constraints for this “Cher’s Clueless” solo AI wardrobe app.

***

# AI Closet Organizer & Outfit Generator – Planning

## Vision
- **Problem:** Simplify outfit planning and maximize wardrobe rotation using a personalized digital closet.
- **Solution:** Local-first Python + Next.js web app. Preprocessing script auto-tags images; web UI gives outfit recommendations and smart pairings.
- **Scope:** No authentication, no cloud deployment, fully local storage and compute.
- **Inspired by:** Clueless movie’s wardrobe scene.

***

## Architecture

```
User
  ↕︎        ┌───────────────┐      ┌───────────────┐
 Web App ⇄  │   Backend     │  ⇄ │ Convex DB     │
 (Next.js)  │ (FastAPI)     │     │               │
            └───────────────┘     └───────────────┘

                ↑
           Preprocessing
             Script
```

- **Frontend:** Next.js app for single-user, all local, connects to backend API.
- **Backend:** FastAPI (Python) handles:
  - Requesting outfit generations/recommendations.
  - Serving item metadata/images from Convex DB.
- **Preprocessing script:** Python CLI—notebook or script—takes a directory of images, runs ML tagging/embedding, stores metadata in Convex.
- **Storage:**  
  - **Images** kept on disk;  
  - **Metadata/embeddings** in Convex (as DB or embedded key–value store).

***

## Tech Stack

- **Frontend:** Next.js (React)  
  - Styled with your choice (Tailwind, Chakra, plain CSS, etc.)
- **Backend:** Python (FastAPI)
- **ML/AI:**  
  - Pretrained CLIP (e.g. `open-clip`), color extractors (`colorthief` or `Pillow` + k-means)
  - Outfit rules + embedding-based similarity search in Python (`faiss`, `numpy`)
- **Database:** Convex (for metadata, embeddings, tags, item features)
- **Local environment:** Targeted for your personal machine; no deployment headaches

***

## Constraints

- **No user auth, no cloud — 100% personal/local**
- **Images dumped into one folder, not further hand-organized**
- **Preprocessing is a one-time heavy step** (run with new clothes added only as needed)
- **No need to support avatars, try-on, or remote notifications**
- **Performance and accuracy matter only as much as “satisfying for you”**

***

## Main Tools

- Python 3.11+  
- FastAPI, convex DB Python client  
- open-clip/CLIP, Pillow  
- Convex JS client (Next.js)
- Next.js (frontend)

***

## High-Level Features

- **Preprocessing**:  
  - Ingest image dump → auto-tag category, color, embedding.
- **Web UI**:  
  - Browse wardrobe, filter by season/type/color  
  - Generate full outfits (auto, by constraints)  
  - Recommend best pairs for a selected item  
- **AI logic**:
  - Hybrid: rule-based slots + similarity on embeddings
  - Season filter always applied up front

***

## On AI Model/API

- **All main inference (embeddings, color, category) runs in Python, locally**
- **No need for LLM**—CLIP/ViT handles vision; recommendations via classic ML (cosine sim, top-k)

