import os
import requests
import time
from pathlib import Path

# Configuration
UNSPLASH_ACCESS_KEY = "b2-a0ba1YOXJS_vNlVstlF9L1_daPcOc6i35OFIoq44"  # Replace with your actual access key
OUTPUT_DIR = "./test_wardrobe"
IMAGES_PER_CATEGORY = 5

# Clothing categories with specific product-focused search terms
CLOTHING_CATEGORIES = [
    "white t-shirt flat lay",
    "black jeans product photography",
    "blue denim jeans isolated",
    "dress shirt white background",
    "sweater flat lay",
    "hoodie product photo",
    "blazer isolated white background",
    "leather jacket product photography",
    "winter coat flat lay",
    "summer dress product photo",
    "casual dress white background",
    "skirt product photography",
    "shorts flat lay",
    "white sneakers product photo",
    "black boots isolated",
    "sandals white background",
    "formal shoes product photography",
    "running shoes isolated",
    "scarf flat lay",
    "baseball cap product photo"
]

def create_output_directory():
    """Create the output directory if it doesn't exist."""
    Path(OUTPUT_DIR).mkdir(parents=True, exist_ok=True)
    print(f"✓ Created output directory: {OUTPUT_DIR}")

def search_unsplash(query, per_page=15):
    """Search Unsplash API for images matching the query."""
    url = "https://api.unsplash.com/search/photos"
    headers = {
        "Authorization": f"Client-ID {UNSPLASH_ACCESS_KEY}"
    }
    params = {
        "query": query,
        "per_page": per_page,
        "orientation": "portrait"
    }
    
    try:
        response = requests.get(url, headers=headers, params=params)
        response.raise_for_status()
        return response.json()
    except requests.exceptions.RequestException as e:
        print(f"✗ Error searching for '{query}': {e}")
        return None

def download_image(url, filepath):
    """Download an image from URL to filepath."""
    try:
        response = requests.get(url, timeout=10)
        response.raise_for_status()
        
        with open(filepath, 'wb') as f:
            f.write(response.content)
        return True
    except requests.exceptions.RequestException as e:
        print(f"✗ Error downloading image: {e}")
        return False

def sanitize_filename(text):
    """Convert text to valid filename."""
    # Remove 'flat lay', 'product photography', etc. from filename
    text = text.replace('flat lay', '').replace('product photography', '')
    text = text.replace('product photo', '').replace('isolated', '')
    text = text.replace('white background', '')
    return "".join(c if c.isalnum() or c in (' ', '-', '_') else '_' for c in text).strip()

def trigger_download(download_location):
    """Trigger download endpoint as per Unsplash API guidelines."""
    try:
        requests.get(download_location)
    except:
        pass  # Non-critical, just for API compliance

def generate_wardrobe():
    """Main function to generate test wardrobe."""
    create_output_directory()
    
    total_downloaded = 0
    failed = 0
    
    print(f"\n🎨 Generating test wardrobe with {len(CLOTHING_CATEGORIES)} categories...")
    print(f"📸 Downloading up to {IMAGES_PER_CATEGORY} images per category\n")
    
    for category in CLOTHING_CATEGORIES:
        print(f"Searching for: {category}...")
        
        # Search Unsplash
        results = search_unsplash(category, per_page=IMAGES_PER_CATEGORY * 2)
        
        if not results or 'results' not in results:
            print(f"  ⚠ No results found for '{category}'")
            continue
        
        photos = results['results']
        downloaded_count = 0
        
        # Download images
        for i, photo in enumerate(photos):
            if downloaded_count >= IMAGES_PER_CATEGORY:
                break
            
            # Use regular size image for balance between quality and size
            image_url = photo['urls']['regular']
            
            # Get download location for API compliance
            download_location = photo['links'].get('download_location')
            
            # Create filename
            safe_category = sanitize_filename(category)
            filename = f"{safe_category}_{i+1}.jpg"
            filepath = os.path.join(OUTPUT_DIR, filename)
            
            # Skip if already exists
            if os.path.exists(filepath):
                print(f"  ⊘ Skipping (exists): {filename}")
                downloaded_count += 1
                continue
            
            # Download
            if download_image(image_url, filepath):
                print(f"  ✓ Downloaded: {filename}")
                downloaded_count += 1
                total_downloaded += 1
                
                # Trigger download endpoint (Unsplash API requirement)
                if download_location:
                    trigger_download(download_location)
            else:
                failed += 1
            
            # Be nice to the API
            time.sleep(0.5)
        
        print(f"  → Downloaded {downloaded_count}/{IMAGES_PER_CATEGORY} for '{category}'\n")
        
        # Longer pause between categories
        time.sleep(1)
    
    print("\n" + "="*50)
    print(f"✨ Wardrobe generation complete!")
    print(f"📊 Total images downloaded: {total_downloaded}")
    print(f"❌ Failed downloads: {failed}")
    print(f"📁 Location: {os.path.abspath(OUTPUT_DIR)}")
    print("="*50)
    print("\n📝 Note: Images from Unsplash - attribution appreciated!")
    print("   Visit: https://unsplash.com for photographer credits")

if __name__ == "__main__":
    # Check if API key is set
    if UNSPLASH_ACCESS_KEY == "YOUR_ACCESS_KEY_HERE":
        print("⚠️  Please set your UNSPLASH_ACCESS_KEY in the script first!")
        print("Get one for free at: https://unsplash.com/developers")
        print("\nSteps:")
        print("1. Create account at unsplash.com")
        print("2. Go to https://unsplash.com/oauth/applications")
        print("3. Create 'New Application'")
        print("4. Copy the 'Access Key'")
        exit(1)
    
    generate_wardrobe()