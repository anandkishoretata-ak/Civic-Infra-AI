
from pathlib import Path
from ultralytics import YOLO
import torch

# Project paths
BASE_DIR = Path(__file__).resolve().parent
DATA_YAML = BASE_DIR / "datasets" / "RDD2022_YOLO_CLEAN" / "data.yaml"

# Check dataset configuration
if not DATA_YAML.exists():
    raise FileNotFoundError(f"Dataset configuration not found: {DATA_YAML}")

print("CivicInfra-AI - YOLOv8 Training")
print("--------------------------------")
print("Dataset:", DATA_YAML)
print("Device: CPU")
print("CUDA available:", torch.cuda.is_available())

# Load pretrained YOLOv8 Nano model
model = YOLO("yolov8n.pt")

print("\nStarting one-epoch training test...")

# CPU-friendly test configuration
results = model.train(
    data=str(DATA_YAML),
    epochs=1,
    imgsz=416,
    batch=2,
    device="cpu",
    workers=0,
    project=str(BASE_DIR / "runs"),
    name="civicinfra_day16_test",
    exist_ok=True,
    cache=False,
    plots=True,
    verbose=True
)

print("\nTraining test completed!")
print("Check the training results inside:")
print(BASE_DIR / "runs" / "civicinfra_day16_test")

print("\nBest model location:")
print(BASE_DIR / "runs" / "civicinfra_day16_test" / "weights" / "best.pt")

