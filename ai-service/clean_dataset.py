
from pathlib import Path
import shutil
import xml.etree.ElementTree as ET

BASE_DIR = Path(__file__).resolve().parent

SOURCE_DIR = BASE_DIR / "datasets" / "RDD2022_YOLO"
XML_DIR = (
    BASE_DIR / "datasets" / "RDD2022"
    / "India" / "train" / "annotations" / "xmls"
)
OUTPUT_DIR = BASE_DIR / "datasets" / "RDD2022_YOLO_CLEAN"

SPLITS = ["train", "val"]

excluded_images = 0
kept_images = 0
missing_images = 0


def has_original_objects(xml_path):
    """Check whether the original XML contains any objects."""
    if not xml_path.exists():
        return False

    root = ET.parse(xml_path).getroot()
    return len(root.findall("object")) > 0


def find_image(image_folder, image_name):
    """Find the corresponding image file."""
    for extension in [".jpg", ".jpeg", ".png", ".webp"]:
        candidate = image_folder / (image_name + extension)

        if candidate.exists():
            return candidate

    return None


print("Preparing clean YOLO dataset...")

for split in SPLITS:
    source_images = SOURCE_DIR / "images" / split
    source_labels = SOURCE_DIR / "labels" / split

    output_images = OUTPUT_DIR / "images" / split
    output_labels = OUTPUT_DIR / "labels" / split

    output_images.mkdir(parents=True, exist_ok=True)
    output_labels.mkdir(parents=True, exist_ok=True)

    for label_file in source_labels.glob("*.txt"):

        xml_file = XML_DIR / (label_file.stem + ".xml")

        # Empty YOLO label + original XML objects:
        # These objects belonged only to excluded categories.
        if label_file.stat().st_size == 0:
            if has_original_objects(xml_file):
                excluded_images += 1
                continue

        image_file = find_image(source_images, label_file.stem)

        if image_file is None:
            missing_images += 1
            continue

        shutil.copy2(
            image_file,
            output_images / image_file.name
        )

        shutil.copy2(
            label_file,
            output_labels / label_file.name
        )

        kept_images += 1

# Create YOLO configuration.
yaml_content = f"""path: {OUTPUT_DIR.as_posix()}
train: images/train
val: images/val

names:
  0: longitudinal_crack
  1: transverse_crack
  2: alligator_crack
  3: pothole
"""

(OUTPUT_DIR / "data.yaml").write_text(
    yaml_content,
    encoding="utf-8"
)

print("\nCLEAN DATASET REPORT")
print("--------------------")
print(f"Images retained: {kept_images}")
print(f"Images excluded: {excluded_images}")
print(f"Images missing: {missing_images}")
print(f"Output folder: {OUTPUT_DIR}")
print("\nClean dataset preparation completed.")
