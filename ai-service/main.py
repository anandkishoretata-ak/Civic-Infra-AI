from io import BytesIO

from fastapi import FastAPI, File, HTTPException, UploadFile
from PIL import Image, UnidentifiedImageError
from ultralytics import YOLO

app = FastAPI(
    title="CivicInfra AI Service",
    description="AI-powered image analysis for infrastructure monitoring",
    version="1.0.0"
)

# Load the pretrained YOLO model
model = YOLO("yolov8n.pt")

MAX_FILE_SIZE = 5 * 1024 * 1024  # 5 MB

ALLOWED_TYPES = {
    "image/jpeg",
    "image/png",
    "image/webp"
}


@app.get("/")
def home():
    return {
        "success": True,
        "message": "Welcome to CivicInfra AI Detection Service"
    }


@app.get("/health")
def health():
    return {
        "success": True,
        "status": "AI service is running"
    }


@app.post("/detect")
async def detect_image(file: UploadFile = File(...)):

    # Validate image type
    if file.content_type not in ALLOWED_TYPES:
        raise HTTPException(
            status_code=400,
            detail="Only JPG, PNG and WEBP images are allowed."
        )

    # Read uploaded image
    contents = await file.read()

    if not contents:
        raise HTTPException(
            status_code=400,
            detail="Uploaded image is empty."
        )

    if len(contents) > MAX_FILE_SIZE:
        raise HTTPException(
            status_code=400,
            detail="Image size must not exceed 5 MB."
        )

    try:
        image = Image.open(BytesIO(contents))
        image.verify()

        image = Image.open(BytesIO(contents)).convert("RGB")

    except (UnidentifiedImageError, OSError):
        raise HTTPException(
            status_code=400,
            detail="Invalid image file."
        )

    # Run YOLO detection
    try:
        results = model.predict(
            source=image,
            conf=0.25,
            verbose=False
        )

        detections = []

        for result in results:
            for box in result.boxes:
                class_id = int(box.cls[0].item())

                detections.append({
                    "class": result.names[class_id],
                    "confidence": round(
                        float(box.conf[0].item()), 3
                    ),
                    "bounding_box": [
                        round(float(value), 2)
                        for value in box.xyxy[0].tolist()
                    ]
                })

        return {
            "success": True,
            "filename": file.filename,
            "image_width": image.width,
            "image_height": image.height,
            "total_detections": len(detections),
            "detections": detections
        }

    except Exception as error:
        print("Detection error:", error)

        raise HTTPException(
            status_code=500,
            detail="Image detection failed."
        )