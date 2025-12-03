# TASK.md

## Current Focus: Phase 1 - Ingestion Pipeline
We cannot build the UI until we have data. The priority is the Python script that processes raw images and populates Convex.

## Backlog

### Phase 1: Setup & Data Ingestion (Python + Convex)
- [ ] **Environment Setup**
    - [ ] Initialize Convex project (`npx convex dev`).
    - [ ] Install dependencies: `convex`, `transformers`, `torch`, `google-generativeai`, `Pillow`.
- [ ] **Database Schema**
    - [ ] Define `garments` schema in `convex/schema.ts` (include vector index support if Convex supports it, otherwise standard array).
- [ ] **Ingestion Script (`ingest.py`)**
    - [ ] **Step A:** Write function to load images from local `wardrobe_images/` directory.
    - [ ] **Step B:** Implement Gemini 2.5 Flash call.
        - [ ] Create Prompt: "Analyze this image. Return JSON: category, color, season, formality (0-1)."
    - [ ] **Step C:** Implement Fashion-CLIP.
        - [ ] Load `patrickjohncyh/fashion-clip`.
        - [ ] Extract features (embeddings).
        - [ ] Normalize vector.
    - [ ] **Step D:** Upload to Convex.
        - [ ] Use Convex Python client to upload image blob and insert document.
- [ ] **Verification**
    - [ ] Run script on 5 test images.
    - [ ] Verify data integrity in Convex Dashboard.

### Phase 2: Frontend Foundation (Next.js)
- [ ] **Project Init**
    - [ ] `npx create-next-app`
    - [ ] Setup Tailwind CSS.
    - [ ] Connect Convex React Client.
- [ ] **Wardrobe View**
    - [ ] Create `useQuery` to fetch all garments.
    - [ ] Build Grid Component (display images).
    - [ ] Add Category Filters (Tabs: All, Tops, Bottoms, Shoes).

### Phase 3: The Styling Logic (The "Brain")
- [ ] **Compatibility Utilities (`utils/styling.ts`)**
    - [ ] Implement `cosineSimilarity(vecA, vecB)` function.
    - [ ] Implement `calculateRuleScore(itemA, itemB)` (Color/Formality logic).
    - [ ] Implement `getTotalScore(itemA, itemB)`.
- [ ] **Feature: "Find Matching Pieces"**
    - [ ] Create Item Detail Modal.
    - [ ] logic: When Item A is open, fetch all items from complementary categories -> Sort by `getTotalScore`.
- [ ] **Feature: Auto-Dress**
    - [ ] Create "Generate Outfit" button.
    - [ ] Implement greedy algorithm: Pick random Top -> Find best Bottom -> Find best Shoe.

### Phase 4: Outfit Builder & Blocking
- [ ] **Builder UI**
    - [ ] Drag-and-drop or Slot-based interface (Top Slot, Bottom Slot, etc.).
- [ ] **Blocking Logic**
    - [ ] Add reactive check: Whenever 2 items are in builder, calculate score.
    - [ ] If Score < Threshold, apply "Red Flash" CSS animation and warning badge.

### Phase 5: Virtual Try-On Integration
- [ ] **User Setup**
    - [ ] Add a settings page to upload the "Base User Image" to Convex.
- [ ] **API Integration**
    - [ ] Create Convex Action (backend function) to hide API keys.
    - [ ] Implement call to **Nano Banana Pro**.
    - [ ] Handle response (image URL) and display in UI.

## Notes & Discoveries
*   *Note:* Ensure the Python script handles image resizing before uploading to save DB storage space.
*   *Refinement:* The `patrickjohncyh/fashion-clip` model is used to generate the *vectors* during ingestion. The Next.js app will only do the math on those vectors, it will not run the model itself.