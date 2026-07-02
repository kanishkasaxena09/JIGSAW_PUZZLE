from PIL import Image
import os
import uuid

def process_image_to_pieces(file_path, rows, cols):
    img = Image.open(file_path)
    img_width, img_height = img.size
    
    tile_w = img_width // cols
    tile_h = img_height // rows
    
    puzzle_id = str(uuid.uuid4())
    output_dir = f"pieces/{puzzle_id}"
    os.makedirs(output_dir, exist_ok=True)
    
    metadata = []
    for r in range(rows):
        for c in range(cols):
            left = c * tile_w
            top = r * tile_h
            right = (c + 1) * tile_w
            bottom = (r + 1) * tile_h
            
            tile = img.crop((left, top, right, bottom))
            file_name = f"tile_{r}_{c}.png"
            tile.save(f"{output_dir}/{file_name}")
            
            metadata.append({"id": f"{r}_{c}", "path": file_name})
            
    return puzzle_id, metadata