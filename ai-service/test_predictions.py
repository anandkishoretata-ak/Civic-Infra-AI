
from pathlib import Path
from ultralytics import YOLO

BASE_DIR = Path(__file__).resolve().parent

MODEL_PATH = (
    BASE_DIR / "runs" / "civicinfra_day19_training-2"
    / "weights" / "best.pt"
)

IMAGE_PATH = (
    BASE_DIR / "datasets" / "RDD2022_YOLO_CLEAN"
    / "images" / "val" / "India_000027.jpg"
)

if not MODEL_PATH.exists():
    raise FileNotFoundError(f"Model not found: {MODEL_PATH}")

if not IMAGE_PATH.exists():
    raise FileNotFoundError(f"Image not found: {IMAGE_PATH}")

model = YOLO(str(MODEL_PATH))

results = model.predict(
    source=str(IMAGE_PATH),
    conf=0.10,
    imgsz=416,
    device="cpu",
    save=True,
    project=str(BASE_DIR / "runs"),
    name="day19_low_confidence_check"
)

for result in results:
    print("\nDetection results:")
    if result.boxes is None or len(result.boxes) == 0:
        print("No detections found, even at 0.01 confidence.")
    else:
        for box in result.boxes:
            class_id = int(box.cls[0])
            confidence = float(box.conf[0])
            print(
                f"{model.names[class_id]}: "
                f"{confidence:.3f}"
            )

print("\nPrediction test completed.")
