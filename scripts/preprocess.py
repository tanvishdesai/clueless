import os
import sys
import glob
from pathlib import Path
from typing import List, Dict, Any
import torch
from PIL import Image
import open_clip
from convex import ConvexClient
from dotenv import load_dotenv

# Load environment variables
load_dotenv()

# Configuration
WARDROBE_DIR = os.path.join(os.path.dirname(__file__), "..", "test_wardrobe")
CONVEX_URL = os.getenv("CONVEX_URL")
MODEL_NAME = "ViT-B-32"
PRETRAINED = "laion2b_s34b_b79k"

def setup_convex():
    if not CONVEX_URL:
        print("Error: CONVEX_URL not found. Please set it in .env or environment variables.")
        sys.exit(1)
    return ConvexClient(CONVEX_URL)

def load_model():
    print(f"Loading CLIP model: {MODEL_NAME} ({PRETRAINED})...")
    model, _, preprocess = open_clip.create_model_and_transforms(MODEL_NAME, pretrained=PRETRAINED)
    return model, preprocess

def get_image_embedding(image_path: str, model, preprocess) -> List[float]:
    image = preprocess(Image.open(image_path)).unsqueeze(0)
    with torch.no_grad():
        image_features = model.encode_image(image)
        image_features /= image_features.norm(dim=-1, keepdim=True)
    return image_features.cpu().numpy()[0].tolist()

def classify_category(image_path: str, model, preprocess) -> str:
    # Simple zero-shot classification
    categories = ["top", "bottom", "shoes", "outerwear", "dress", "accessory"]
    tokenizer = open_clip.get_tokenizer(MODEL_NAME)
    text = tokenizer([f"a photo of a {c}" for c in categories])
    
    image = preprocess(Image.open(image_path)).unsqueeze(0)
    
    with torch.no_grad():
        image_features = model.encode_image(image)
        text_features = model.encode_text(text)
        
        image_features /= image_features.norm(dim=-1, keepdim=True)
        text_features /= text_features.norm(dim=-1, keepdim=True)
        
        text_probs = (100.0 * image_features @ text_features.T).softmax(dim=-1)
        
    return categories[text_probs.argmax().item()]

def process_wardrobe():
    client = setup_convex()
    model, preprocess = load_model()
    
    image_files = glob.glob(os.path.join(WARDROBE_DIR, "*.jpg")) + \
                  glob.glob(os.path.join(WARDROBE_DIR, "*.png")) + \
                  glob.glob(os.path.join(WARDROBE_DIR, "*.jpeg"))
    
    print(f"Found {len(image_files)} images in {WARDROBE_DIR}")
    
    for img_path in image_files:
        filename = os.path.basename(img_path)
        print(f"Processing {filename}...")
        
        try:
            # Generate embedding
            embedding = get_image_embedding(img_path, model, preprocess)
            
            # Classify
            category = classify_category(img_path, model, preprocess)
            
            # TODO: Color extraction
            
            # Store in Convex
            # We'll need a way to store the image itself or a reference. 
            # For local-first, we might just store the path or serve it locally.
            # Here we store the metadata.
            
            item_data = {
                "filename": filename,
                "category": category,
                "embedding": embedding,
                "path": img_path, # Storing absolute path for local serving
                "season": "all", # Default
            }
            
            # Check if item exists to avoid duplicates (naive check)
            # In a real app, we'd query by filename
            
            client.mutation("items:addItem", item_data)
            print(f"  Saved {filename} as {category}")
            
        except Exception as e:
            print(f"  Error processing {filename}: {e}")

if __name__ == "__main__":
    process_wardrobe()
