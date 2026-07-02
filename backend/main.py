from fastapi import FastAPI, UploadFile, File
from fastapi.middleware.cors import CORSMiddleware
from fastapi.staticfiles import StaticFiles
import shutil
import os
from processor import process_image_to_pieces

app = FastAPI()

# 1. CORS Setup: React (Frontend) aur FastAPI (Backend) ko connect karne ke liye
app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:3000"], # "0.0.0.0" ki jagah localhost:3000 dal kar dekho
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# 2. Static Files Setup: 'pieces' folder ko public access dene ke liye
if not os.path.exists("pieces"):
    os.makedirs("pieces")
if not os.path.exists("uploads"):
    os.makedirs("uploads")

app.mount("/pieces", StaticFiles(directory="pieces"), name="pieces")

@app.post("/upload")
async def upload_image(file: UploadFile = File(...), rows: int = 3, cols: int = 3):
    # Image ko temporary save karna
    file_path = f"uploads/{file.filename}"
    with open(file_path, "wb") as buffer:
        shutil.copyfileobj(file.file, buffer)
        
    # Image ko pieces mein slice karna
    puzzle_id, pieces = process_image_to_pieces(file_path, rows, cols)
    
    # Har piece ke liye URL generate karna
    for p in pieces:
        p["url"] = f"http://localhost:8000/pieces/{puzzle_id}/{p['path']}"
        
    return {"puzzle_id": puzzle_id, "pieces": pieces}

if __name__ == "__main__":
    import uvicorn
    uvicorn.run(app, host="0.0.0.0", port=8000)