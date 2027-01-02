
from pathlib import Path
from ultralytics import YOLO
import torch

# Project paths
BASE_DIR = Path(__file__).resolve().parent
DATA_YAML = BASE_DIR / "datasets" / "RDD2022_YOLO_CLEAN" / "data.yaml"

# Training configuration
EPOCHS = 5
IMAGE_SIZE = 416
BATCH_SIZE = 2
RUN_NAME = "civicinfra_day19_training"

# Check dataset configuration
if not DATA_YAML.exists():
    raise FileNotFoundError(
        f"Dataset configuration not found: {DATA_YAML}"
    )

print("CivicInfra-AI - Day 19 Training")
print("--------------------------------")
print("Dataset:", DATA_YAML)
print("Epochs:", EPOCHS)
print("Image size:", IMAGE_SIZE)
print("Batch size:", BATCH_SIZE)
print("Device: CPU")
print("CUDA available:", torch.cuda.is_available())

# Load pretrained YOLOv8 Nano model
model = YOLO("yolov8n.pt")

print("\nStarting Day 19 training experiment...")

# Train model
results = model.train(
    data=str(DATA_YAML),
    epochs=EPOCHS,
    imgsz=IMAGE_SIZE,
    batch=BATCH_SIZE,
    device="cpu",
    workers=0,
    project=str(BASE_DIR / "runs"),
    name=RUN_NAME,
    exist_ok=False,
    cache=False,
    plots=True,
    patience=7,
    verbose=True,
    seed=42
)

print("\nDay 19 training completed!")

RUN_DIR = BASE_DIR / "runs" / RUN_NAME

print("Results folder:", RUN_DIR)
print("Best model:", RUN_DIR / "weights" / "best.pt")
print("Last model:", RUN_DIR / "weights" / "last.pt")
