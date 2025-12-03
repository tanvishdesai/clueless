import os
import json
import glob
from PIL import Image
import google.generativeai as genai
from transformers import CLIPProcessor, CLIPModel
import torch
from convex import ConvexClient
from dotenv import load_dotenv

# Load environment variables
load_dotenv(".env.local")
load_dotenv()

# Configuration
WARDROBE_DIR = "wardrobe_images"
CONVEX_URL = os.getenv("NEXT_PUBLIC_CONVEX_URL")
GENAI_API_KEY = os.getenv("GEMINI_API_KEY")

if not CONVEX_URL:
    print("Error: NEXT_PUBLIC_CONVEX_URL not found in environment variables.")
    exit(1)

if not GENAI_API_KEY:
    print("Error: GEMINI_API_KEY not found in environment variables.")
    exit(1)

# Initialize Clients
client = ConvexClient(CONVEX_URL)
genai.configure(api_key=GENAI_API_KEY)

# Load Fashion-CLIP (or standard CLIP as fallback if specific model issues arise)
# Using standard CLIP for stability in this environment, but can swap to patrickjohncyh/fashion-clip
# Load Fashion-CLIP
MODEL_ID = "patrickjohncyh/fashion-clip"
print(f"Loading CLIP model: {MODEL_ID}...")
model = CLIPModel.from_pretrained(MODEL_ID)
processor = CLIPProcessor.from_pretrained(MODEL_ID)

def load_images(directory):
    """Iterate through the directory and yield image paths."""
    if not os.path.exists(directory):
        print(f"Directory {directory} does not exist.")
        return

    extensions = ['*.jpg', '*.jpeg', '*.png', '*.webp']
    for ext in extensions:
        for filename in glob.glob(os.path.join(directory, ext)):
            yield filename
        for filename in glob.glob(os.path.join(directory, ext.upper())):
            yield filename

def analyze_image(image_path):
    """Call Gemini 2.5 Flash to get metadata."""
    print(f"Analyzing {image_path} with Gemini...")
    
    try:
        file = genai.upload_file(image_path)
        model = genai.GenerativeModel("gemini-2.5-flash-lite-preview-09-2025") # Using 1.5 Flash as 2.5 might not be available in this lib version yet
        
        prompt = """
        Analyze this clothing item. Return a strictly valid JSON object with these fields:
        - category: string (e.g., Top, Bottom, Shoes, Outerwear, Accessory)
        - subCategory: string (e.g., T-Shirt, Jeans, Sneakers)
        - colors: list of strings
        - season: list of strings (Spring, Summer, Fall, Winter)
        - formality: number between 0.0 and 1.0 (0 is casual, 1 is formal)
        
        Do not include markdown formatting like ```json ... ```. Just the raw JSON string.
        """
        
        response = model.generate_content([file, prompt])
        text = response.text.strip()
        
        # Clean up markdown if present
        if text.startswith("```json"):
            text = text[7:]
        if text.endswith("```"):
            text = text[:-3]
            
        return json.loads(text)
    except Exception as e:
        print(f"Error analyzing image: {e}")
        return {
            "category": "Unknown",
            "colors": [],
            "season": [],
            "formality": 0.5
        }

def get_embedding(image_path):
    """Get embedding from CLIP."""
    print(f"Generating embedding for {image_path}...")
    try:
        image = Image.open(image_path)
        inputs = processor(images=image, return_tensors="pt")
        
        with torch.no_grad():
            image_features = model.get_image_features(**inputs)
        
        # Normalize
        image_features = image_features / image_features.norm(p=2, dim=-1, keepdim=True)
        return image_features[0].tolist()
    except Exception as e:
        print(f"Error generating embedding: {e}")
        return [0.0] * 512

def upload_to_convex(image_path, metadata, embedding):
    """Upload data to Convex."""
    print(f"Uploading {image_path} to Convex...")
    
    try:
        # 1. Get Upload URL
        upload_url = client.mutation("garments:generateUploadUrl")
        
        # 2. Upload Image
        import requests
        with open(image_path, "rb") as f:
            response = requests.post(upload_url, data=f, headers={"Content-Type": "application/octet-stream"})
        
        if response.status_code != 200:
            print(f"Failed to upload image: {response.text}")
            return

        storage_id = response.json()["storageId"]
        
        # 3. Save Metadata
        garment_data = {
            "storageId": storage_id,
            "embedding": embedding,
            "metadata": metadata,
            "blockedPairs": []
        }
        
        client.mutation("garments:insert", garment_data)
        print("Saved to Convex!")
    except Exception as e:
        print(f"Error uploading to Convex: {e}")

def main():
    print("Starting ingestion...")
    count = 0
    for image_path in load_images(WARDROBE_DIR):
        metadata = analyze_image(image_path)
        embedding = get_embedding(image_path)
        upload_to_convex(image_path, metadata, embedding)
        count += 1
    
    if count == 0:
        print("No images found in wardrobe_images/ directory.")
    else:
        print(f"Ingestion complete. Processed {count} items.")

if __name__ == "__main__":
    main()
