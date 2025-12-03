import os
import requests
from convex import ConvexClient
from dotenv import load_dotenv

load_dotenv(".env.local")
load_dotenv()

CONVEX_URL = os.getenv("NEXT_PUBLIC_CONVEX_URL")
USER_IMAGE_PATH = "wardrobe_images/user.png"

if not CONVEX_URL:
    print("Error: NEXT_PUBLIC_CONVEX_URL not found.")
    exit(1)

client = ConvexClient(CONVEX_URL)

def upload_user_image():
    if not os.path.exists(USER_IMAGE_PATH):
        print(f"Error: {USER_IMAGE_PATH} not found.")
        return

    print(f"Uploading {USER_IMAGE_PATH}...")

    # 1. Get Upload URL
    # We can reuse the same upload mutation or create a new one. 
    # Let's assume we can use the same one or a generic one.
    # If garments:generateUploadUrl is strictly for garments, we might need another one.
    # But usually it just returns a storage URL.
    try:
        upload_url = client.mutation("garments:generateUploadUrl")
    except Exception as e:
        print(f"Error getting upload URL: {e}")
        return

    # 2. Upload Image
    with open(USER_IMAGE_PATH, "rb") as f:
        response = requests.post(upload_url, data=f, headers={"Content-Type": "application/octet-stream"})
    
    if response.status_code != 200:
        print(f"Failed to upload image: {response.text}")
        return

    storage_id = response.json()["storageId"]
    print(f"Uploaded! Storage ID: {storage_id}")

    # 3. Save to user_profile table
    # We need a mutation for this. Since we don't have one yet, we might fail here.
    # Let's check if we can use a generic insert or if we need to add a mutation to schema.
    # The plan didn't explicitly say we'd add a mutation for this, but we need one.
    # For now, let's try to define it inline or assume we will add it.
    # Actually, I should add the mutation to convex/garments.ts or a new file first.
    # But since I'm writing this script now, I'll assume the mutation exists or I'll add it in the next step.
    # Let's call "garments:upsertUserProfile"
    
    try:
        client.mutation("garments:upsertUserProfile", {"baseImage": storage_id})
        print("User profile updated!")
    except Exception as e:
        print(f"Error updating user profile (mutation might be missing): {e}")

if __name__ == "__main__":
    upload_user_image()
