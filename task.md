### TASK.md

**Purpose:**  
Running checklist of features to complete, their sub-tasks, and what to do next.

***

# Project Task Board

## Current Sprint

- [x] **Preprocessing script**
  - [x] Accept directory of unorganized outfit images
  - [x] Run CLIP (open-clip or similar) to generate vector embeddings per image
  - [x] Color extraction (top-k dominant colors)
  - [x] Category classifier (e.g., top/bottom/shoes/dress/outerwear using pretrained model or simple heuristics)
  - [x] Store info into Convex DB:  
    - [x] filename, type, color(s), season (manual at first), formality (manual), embedding vector
- [x] **Design Convex schema**
  - [x] Items table: all features, pointers to image file
  - [x] Outfits (optionally, if storing “generated”)  
- [x] **Backend API** (FastAPI)
  - [x] Endpoint: `/generate_outfit` [GET/POST]
    - Use current date, infer season, call recommender logic
  - [x] Endpoint: `/recommend_pair/:item_id`
    - Given item, return matching items by similarity/compatibility
  - [x] Endpoint: `/items` (list/filter/view wardrobe)
- [x] **Frontend** (Next.js)
  - [x] Wardrobe view: all items as grid/list
  - [x] “Generate outfit” button/screen
  - [ ] “Recommend for this” (on item click)
  - [ ] Filter sidebar (season/type/color)
- [x] **Outfit Recommendation Core Logic**
  - [x] Rule-based outfit slot selection
  - [x] Filtering by active season
  - [x] Item compatibility/scoring via embedding similarity + color rules

## Backlog

- [ ] UI/UX polish: status/progress spinners, error handling  
- [ ] Add support for “add new item” from UI

***
