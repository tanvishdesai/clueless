# PLANNING.md

## 1. Project Vision
A personal, single-user wardrobe management and styling application. The system digitizes a physical wardrobe, automates categorization using LLMs, uses computer vision embeddings for outfit compatibility (styling), and integrates generative AI for virtual try-ons.

**Core Philosophy:** "Heavy lifting offline, lightweight logic online."
Complex ML tasks (labeling, embedding) happen once during ingestion. The live application relies on vector math and rules, not live LLM calls, ensuring speed and zero runtime cost.

## 2. Architecture Overview

### A. Data Ingestion Pipeline (Local / Offline)
*   **Input:** A local directory containing raw images of clothing.
*   **Process (Python Script):**
    1.  **Labeling:** Sends image to **Gemini 2.5 Flash API**.
        *   *Output:* JSON metadata (Category, Color, Season, Formality, etc.).
    2.  **Embedding:** Passes image to **Hugging Face Model (`patrickjohncyh/fashion-clip`)**.
        *   *Output:* A vector embedding (float array) representing the visual style.
    3.  **Storage:** Uploads image, metadata, and embedding to the database.

### B. Runtime Application (Web Client)
*   **Platform:** Next.js (React).
*   **Backend/DB:** Convex.
*   **Logic:**
    *   **Browsing:** Filter/Sort by metadata.
    *   **Styling Engine:** Uses Cosine Similarity on stored embeddings + Rule-based logic (Color/Season) to determine compatibility.
    *   **Mismatch Blocking:** Mathematical thresholding (if distance > X, flag red).

### C. Virtual Try-On (On-Demand)
*   **Trigger:** User selects an outfit -> Clicks "Try On".
*   **Process:** Sends selected garment images + 1 pre-stored user base image to **Nano Banana Pro API**.
*   **Output:** A generated image of the user wearing the outfit.

## 3. Tech Stack

| Component | Technology | Reasoning |
| :--- | :--- | :--- |
| **Frontend** | **Next.js** (React) | Web-based interface (corrected from React Native), easy integration with Convex. |
| **Styling** | **Tailwind CSS** | Fast, clean UI development. |
| **Backend & DB** | **Convex** | Real-time database, easy schema handling, handles vector storage well. |
| **Ingestion Language**| **Python** | Required for PyTorch/Transformers and easy file I/O. |
| **Labeling LLM** | **Gemini 2.5 Flash** | Cost-effective, high-speed multimodal capabilities for initial tagging. |
| **Embedding Model** | **Fashion-CLIP** | `patrickjohncyh/fashion-clip` (Hugging Face) for style vectors. |
| **VTON Model** | **Nano Banana Pro** | External API for Generative AI try-on. |

## 4. Data Schema Strategy

**`garments` Table**
*   `imageUrl`: String (Storage URL)
*   `embedding`: Array<Float> (Derived from Fashion-CLIP)
*   `metadata`: Object
    *   `category`: String (Top, Bottom, etc.)
    *   `subCategory`: String
    *   `colors`: Array<String>
    *   `season`: Array<String>
    *   `formality`: Number (0-1)
*   `blockedPairs`: Reference List (Manual overrides)

**`user_profile` Table**
*   `baseImage`: String (The photo used for Virtual Try-On)

## 5. Feature Specifications

### 1. The Ingestion Script
*   Must iterate through a local folder.
*   Must check if an item already exists (deduplication) or strictly add new ones.
*   Must normalize embeddings before storage to simplify runtime math.

### 2. The "Brain" (Outfit Recommendations)
*   **"What goes with this?":**
    *   Select Item A.
    *   Query DB for items in complementary categories (e.g., if Top selected, search Bottoms).
    *   Rank by `(VectorSimilarity * 0.6) + (RuleScore * 0.4)`.
*   **"Auto Dress Me":**
    *   Randomly select a "Hero Item" (or user input).
    *   Greedy search for best matches in other slots (Shoes, Outerwear).

### 3. Mix & Match Blocking
*   Visual indicator (Red Flash/Border) in the Outfit Builder.
*   Triggered if `SimilarityScore` drops below a specific threshold (e.g., -0.2) or if specific hard rules are violated (e.g., Pattern Clash).

### 4. Virtual Try-On
*   Simple UI button.
*   Async operation (User waits for generation).
*   Result displayed in a modal.

## 6. Constraints & Assumptions
*   **Single User:** No authentication or multi-tenancy required.
*   **No Scalability Ops:** No AWS S3/Lambda complexity; stick to Convex built-ins.
*   **Budget:** Minimal. LLM costs only occur during ingestion (one-time) and VTON (per generation).