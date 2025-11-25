from fastapi import FastAPI, HTTPException
from pydantic import BaseModel
from typing import List, Optional
import os
from convex import ConvexClient
from dotenv import load_dotenv

load_dotenv()

from fastapi.staticfiles import StaticFiles

from fastapi.middleware.cors import CORSMiddleware

app = FastAPI()

app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:3000"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Mount wardrobe directory
WARDROBE_DIR = os.path.join(os.path.dirname(__file__), "..", "test_wardrobe")
if not os.path.exists(WARDROBE_DIR):
    os.makedirs(WARDROBE_DIR)
app.mount("/images", StaticFiles(directory=WARDROBE_DIR), name="images")

CONVEX_URL = os.getenv("CONVEX_URL")
if CONVEX_URL:
    client = ConvexClient(CONVEX_URL)
else:
    client = None
    print("Warning: CONVEX_URL not set.")

@app.get("/")
def read_root():
    return {"message": "Cher's Clueless Wardrobe API"}

@app.get("/items")
def get_items():
    if not client:
        return []
    return client.query("items:listItems")

import random

@app.post("/generate_outfit")
def generate_outfit():
    if not client:
        return {"outfit": []}
    
    items = client.query("items:listItems")
    if not items:
        return {"outfit": []}
    
    # Simple random selection
    tops = [i for i in items if i.get("category") == "top"]
    bottoms = [i for i in items if i.get("category") == "bottom"]
    shoes = [i for i in items if i.get("category") == "shoes"]
    
    outfit = []
    if tops: outfit.append(random.choice(tops))
    if bottoms: outfit.append(random.choice(bottoms))
    if shoes: outfit.append(random.choice(shoes))
    
    # If we don't have a full outfit, just pick random items
    if not outfit:
        outfit = random.sample(items, min(3, len(items)))
        
    return {"outfit": outfit}
