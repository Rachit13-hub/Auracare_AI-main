import base64
import cv2
import numpy as np

TARGET_SIZE = (300, 300)   # concern model v2 (EfficientNetV2B0) uses 300×300


def base64_to_cv2(b64_string: str) -> np.ndarray:
    """Decode base64 string (with or without data URI prefix) to BGR numpy array."""
    if "," in b64_string:
        b64_string = b64_string.split(",", 1)[1]
    img_bytes = base64.b64decode(b64_string)
    arr = np.frombuffer(img_bytes, np.uint8)
    img = cv2.imdecode(arr, cv2.IMREAD_COLOR)
    if img is None:
        raise ValueError("Could not decode image — unsupported format or corrupted data")
    return img


def detect_face_box(image_bgr: np.ndarray):
    """
    OpenCV Haar cascade face detection — no MediaPipe dependency.
    Returns (x, y, w, h) bounding box or None.
    """
    face_cascade = cv2.CascadeClassifier(
        cv2.data.haarcascades + "haarcascade_frontalface_default.xml"
    )
    gray = cv2.cvtColor(image_bgr, cv2.COLOR_BGR2GRAY)
    faces = face_cascade.detectMultiScale(gray, scaleFactor=1.1, minNeighbors=5, minSize=(80, 80))
    if len(faces) == 0:
        return None
    x, y, w, h = faces[0]
    pad_x = int(w * 0.20)
    pad_y = int(h * 0.20)
    ih, iw = image_bgr.shape[:2]
    x = max(0, x - pad_x)
    y = max(0, y - pad_y)
    w = min(w + 2 * pad_x, iw - x)
    h = min(h + 2 * pad_y, ih - y)
    return (x, y, w, h)


def apply_clahe(image_bgr: np.ndarray) -> np.ndarray:
    """CLAHE on the L-channel in LAB space for perceptual lighting normalisation."""
    lab = cv2.cvtColor(image_bgr, cv2.COLOR_BGR2LAB)
    l, a, b = cv2.split(lab)
    clahe = cv2.createCLAHE(clipLimit=2.0, tileGridSize=(8, 8))
    lab_eq = cv2.merge([clahe.apply(l), a, b])
    return cv2.cvtColor(lab_eq, cv2.COLOR_LAB2BGR)


def white_balance_grayworld(image_bgr: np.ndarray) -> np.ndarray:
    """Gray-world white balance assumption."""
    b, g, r = cv2.split(image_bgr.astype(np.float32))
    avg = (np.mean(b) + np.mean(g) + np.mean(r)) / 3
    b = np.clip(b * (avg / (np.mean(b) + 1e-6)), 0, 255)
    g = np.clip(g * (avg / (np.mean(g) + 1e-6)), 0, 255)
    r = np.clip(r * (avg / (np.mean(r) + 1e-6)), 0, 255)
    return cv2.merge([b, g, r]).astype(np.uint8)


def preprocess_image(b64_string: str):
    """
    Full preprocessing pipeline.

    Returns:
        tensor: float32 ndarray of shape (1, 224, 224, 3), values in [0, 1], RGB order.
        metadata: dict with face_detected, crop_box, lighting_score, image_quality.
    """
    image_bgr = base64_to_cv2(b64_string)
    original_h, original_w = image_bgr.shape[:2]

    metadata = {
        "face_detected": False,
        "crop_box": None,
        "lighting_score": 75,
        "image_quality": "good",
    }

    # Face detection + crop
    box = detect_face_box(image_bgr)
    if box:
        x, y, w, h = box
        image_bgr = image_bgr[y:y + h, x:x + w]
        metadata["face_detected"] = True
        metadata["crop_box"] = {
            "x": x, "y": y, "w": w, "h": h,
            "img_w": original_w, "img_h": original_h,
        }

    # Noise reduction (bilateral preserves skin edges better than Gaussian)
    image_bgr = cv2.bilateralFilter(image_bgr, d=9, sigmaColor=75, sigmaSpace=75)

    # White balance before CLAHE
    image_bgr = white_balance_grayworld(image_bgr)
    image_bgr = apply_clahe(image_bgr)

    # Lighting quality via Laplacian variance on grayscale
    gray = cv2.cvtColor(image_bgr, cv2.COLOR_BGR2GRAY)
    metadata["lighting_score"] = min(100, int(cv2.Laplacian(gray, cv2.CV_64F).var() / 5))

    # Image quality from original resolution
    pixels = original_h * original_w
    if pixels > 1_000_000:
        metadata["image_quality"] = "excellent"
    elif pixels > 400_000:
        metadata["image_quality"] = "good"
    elif pixels > 100_000:
        metadata["image_quality"] = "fair"
    else:
        metadata["image_quality"] = "poor"

    # Resize → RGB → float32 in [0, 255] (each model applies its own preprocess_input)
    image_rgb = cv2.cvtColor(image_bgr, cv2.COLOR_BGR2RGB)
    image_resized = cv2.resize(image_rgb, TARGET_SIZE, interpolation=cv2.INTER_AREA)
    tensor = image_resized.astype(np.float32)
    tensor = np.expand_dims(tensor, axis=0)  # (1, 300, 300, 3)

    return tensor, metadata
