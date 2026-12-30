
import random
import shutil
import xml.etree.ElementTree as ET
from pathlib import Path
from collections import Counter

# Project paths
BASE_DIR = Path(__file__).resolve().parent

SOURCE_DIR = BASE_DIR / "datasets" / "RDD2022" / "India"
IMAGE_DIR = SOURCE_DIR / "train" / "images"
XML_DIR = SOURCE_DIR / "train" / "annotations" / "xmls"

OUTPUT_DIR = BASE_DIR / "datasets" / "RDD2022_YOLO"

# Reproducible split
random.seed(42)
VALIDATION_RATIO = 0.20

# Four official challenge categories.
# D01 and D11 are grouped with their corresponding crack categories.
CLASS_MAPPING = {
    "D00": 0,
    "D01": 0,
    "D10": 1,
    "D11": 1,
    "D20": 2,
    "D40": 3,
}

CLASS_NAMES = [
    "longitudinal_crack",
    "transverse_crack",
    "alligator_crack",
    "pothole",
]


def convert_box(obj, image_width, image_height):
    box = obj.find("bndbox")

    if box is None:
        return None

    xmin = float(box.findtext("xmin", "0"))
    ymin = float(box.findtext("ymin", "0"))
    xmax = float(box.findtext("xmax", "0"))
    ymax = float(box.findtext("ymax", "0"))

    # Validate coordinates
    if not (
        0 <= xmin < xmax <= image_width
        and 0 <= ymin < ymax <= image_height
    ):
        return None

    # Convert Pascal VOC coordinates to YOLO normalized format
    x_center = ((xmin + xmax) / 2) / image_width
    y_center = ((ymin + ymax) / 2) / image_height
    width = (xmax - xmin) / image_width
    height = (ymax - ymin) / image_height

    return x_center, y_center, width, height


def main():
    if not IMAGE_DIR.exists() or not XML_DIR.exists():
        raise FileNotFoundError("RDD2022 India training folders not found.")

    images = sorted(
        path for path in IMAGE_DIR.iterdir()
        if path.suffix.lower() in {".jpg", ".jpeg", ".png"}
    )

    if not images:
        raise RuntimeError("No training images found.")

    # Create output folders
    for split in ["train", "val"]:
        (OUTPUT_DIR / "images" / split).mkdir(
            parents=True, exist_ok=True
        )
        (OUTPUT_DIR / "labels" / split).mkdir(
            parents=True, exist_ok=True
        )

    random.shuffle(images)

    validation_count = int(len(images) * VALIDATION_RATIO)

    validation_images = images[:validation_count]
    training_images = images[validation_count:]

    stats = Counter()
    skipped_labels = Counter()
    missing_xml = []
    invalid_boxes = 0

    def process_split(image_list, split):
        nonlocal invalid_boxes

        for image_path in image_list:
            xml_path = XML_DIR / f"{image_path.stem}.xml"

            if not xml_path.exists():
                missing_xml.append(image_path.name)
                continue

            try:
                root = ET.parse(xml_path).getroot()
            except ET.ParseError:
                print(f"Invalid XML: {xml_path.name}")
                continue

            size = root.find("size")

            if size is None:
                print(f"Missing image dimensions: {xml_path.name}")
                continue

            image_width = int(size.findtext("width", "0"))
            image_height = int(size.findtext("height", "0"))

            if image_width <= 0 or image_height <= 0:
                print(f"Invalid image dimensions: {xml_path.name}")
                continue

            yolo_lines = []

            for obj in root.findall("object"):
                class_name = obj.findtext("name", "").strip()

                if class_name not in CLASS_MAPPING:
                    skipped_labels[class_name] += 1
                    continue

                coordinates = convert_box(
                    obj, image_width, image_height
                )

                if coordinates is None:
                    invalid_boxes += 1
                    continue

                class_id = CLASS_MAPPING[class_name]

                line = (
                    f"{class_id} "
                    + " ".join(f"{value:.6f}" for value in coordinates)
                )

                yolo_lines.append(line)
                stats[class_id] += 1

            # Copy image
            destination_image = (
                OUTPUT_DIR / "images" / split / image_path.name
            )
            shutil.copy2(image_path, destination_image)

            # Write labels, including empty files for negative images
            destination_label = (
                OUTPUT_DIR / "labels" / split /
                f"{image_path.stem}.txt"
            )

            destination_label.write_text(
                "\n".join(yolo_lines),
                encoding="utf-8"
            )

    print("Preparing training data...")
    process_split(training_images, "train")

    print("Preparing validation data...")
    process_split(validation_images, "val")

    # Create YOLO configuration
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

    # Save conversion report
    report = [
        "RDD2022 INDIA - YOLO CONVERSION REPORT",
        f"Source images: {len(images)}",
        f"Training split: {len(training_images)}",
        f"Validation split: {len(validation_images)}",
        f"Missing XML files: {len(missing_xml)}",
        f"Invalid bounding boxes: {invalid_boxes}",
        "",
        "Converted annotation counts:",
    ]

    for class_id, class_name in enumerate(CLASS_NAMES):
        report.append(
            f"{class_id} {class_name}: {stats[class_id]}"
        )

    report.append("")
    report.append("Skipped annotation categories:")

    for name, count in sorted(skipped_labels.items()):
        report.append(f"{name}: {count}")

    report_text = "\n".join(report)

    (OUTPUT_DIR / "conversion_report.txt").write_text(
        report_text,
        encoding="utf-8"
    )

    print("\n" + report_text)
    print(f"\nYOLO dataset created at: {OUTPUT_DIR}")


if __name__ == "__main__":
    main()
