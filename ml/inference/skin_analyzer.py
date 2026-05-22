import json
import os
import numpy as np
import tensorflow as tf

MODEL_DIR = os.environ.get(
    "MODEL_DIR",
    os.path.join(os.path.dirname(__file__), "..", "models")
)
SKIN_TYPE_MODEL_PATH  = os.path.join(MODEL_DIR, "skin_type_model.h5")
CONCERN_MODEL_PATH    = os.path.join(MODEL_DIR, "concern_model_v2.keras")
CONCERN_METADATA_PATH = os.path.join(MODEL_DIR, "concern_metadata_v2.json")

# Skin-type model outputs 3 classes in alphabetical order
MODEL_CLASSES = ["dry", "normal", "oily"]  # index 0=dry, 1=normal, 2=oily

# Load per-label thresholds + concern names from metadata
with open(CONCERN_METADATA_PATH) as f:
    _concern_meta = json.load(f)
CONCERN_NAMES      = _concern_meta["concern_names"]          # ['acne','pigmentation','pores','redness','wrinkles']
CONCERN_THRESHOLDS = _concern_meta["thresholds"]             # per-label optimal thresholds
CONCERN_IMG_SIZE   = _concern_meta["img_size"]               # 300


def map_to_5_types(probs: "np.ndarray"):
    """
    Map 3-class softmax probabilities to 5 skin types using confidence thresholds.
    probs: float array shape (3,) → [p_dry, p_normal, p_oily]
    Returns (skin_type: str, confidence: float 0-100)
    """
    p_dry, p_normal, p_oily = float(probs[0]), float(probs[1]), float(probs[2])
    top_prob = max(p_dry, p_normal, p_oily)

    # Combination: both oily and dry signals present, neither clearly dominates
    if p_oily > 0.28 and p_dry > 0.28 and top_prob < 0.60:
        return "combination", round(min(p_oily + p_dry, 0.99) * 100, 1)

    # Sensitive: no class is confident — diffuse/uncertain prediction
    if top_prob < 0.45:
        return "sensitive", round((1 - top_prob) * 70, 1)

    # Clear single-class winners
    if p_oily >= p_dry and p_oily >= p_normal:
        return "oily", round(p_oily * 100, 1)
    if p_dry >= p_oily and p_dry >= p_normal:
        return "dry", round(p_dry * 100, 1)
    return "normal", round(p_normal * 100, 1)

# Per-concern metadata: regions use {cx, cy, r} to match SkinReportCard.jsx heatmap overlay
CONCERNS_META = {
    "acne": {
        "label": "Acne · T-zone",
        "color": "#FF8E7A",
        "description": (
            "Comedones and inflammatory lesions detected across the T-zone. "
            "BHA exfoliation (salicylic acid 2%) and niacinamide 10% serum will clear "
            "this in 4–6 weeks."
        ),
        "regions": [
            {"cx": 50, "cy": 38, "r": 22},
            {"cx": 45, "cy": 65, "r": 16},
            {"cx": 55, "cy": 65, "r": 14},
        ],
    },
    "pigmentation": {
        "label": "Pigmentation / Dark Spots",
        "color": "#F5BE3A",
        "description": (
            "Melanin clustering detected, likely sun-induced or post-inflammatory. "
            "Vitamin C 15% serum + SPF 50+ daily will lighten this over 8–12 weeks."
        ),
        "regions": [
            {"cx": 62, "cy": 48, "r": 26},
            {"cx": 38, "cy": 52, "r": 20},
        ],
    },
    "pores": {
        "label": "Enlarged Pores",
        "color": "#6B58F2",
        "description": (
            "Dilated follicular openings detected on the nose and cheek zone. "
            "Niacinamide 10% and clay mask 2×/week will minimise their appearance "
            "within 6–8 weeks."
        ),
        "regions": [
            {"cx": 50, "cy": 50, "r": 18},
            {"cx": 44, "cy": 42, "r": 12},
            {"cx": 56, "cy": 42, "r": 12},
        ],
    },
    "redness": {
        "label": "Redness / Rosacea",
        "color": "#FF6B6B",
        "description": (
            "Diffuse erythema detected on cheek areas, indicative of mild rosacea or "
            "sensitivity. Centella asiatica, azelaic acid 10%, and fragrance-free "
            "products are your allies."
        ),
        "regions": [
            {"cx": 35, "cy": 55, "r": 24},
            {"cx": 65, "cy": 55, "r": 24},
        ],
    },
    "wrinkles": {
        "label": "Fine Lines / Wrinkles",
        "color": "#B8D8B0",
        "description": (
            "Fine expression lines detected around the forehead and eye corners. "
            "Retinoids + peptide serum used consistently will visibly improve these "
            "over 12 weeks."
        ),
        "regions": [
            {"cx": 50, "cy": 28, "r": 28},
            {"cx": 30, "cy": 62, "r": 14},
            {"cx": 70, "cy": 62, "r": 14},
        ],
    },
}

MAX_CONCERNS = 5
MIN_CONCERNS = 2

# Baseline health scores per skin type before concern severity penalty
BASE_HEALTH = {
    "normal": 82,
    "oily": 70,
    "dry": 68,
    "combination": 72,
    "sensitive": 65,
}


class SkinAnalyzer:
    """Loads both EfficientNet-B0 models once at startup and runs inference."""

    def __init__(self):
        self.skin_type_model = None
        self.concern_model = None
        self._models_loaded = False

    def load_models(self):
        """Called once during FastAPI lifespan startup."""
        try:
            self.skin_type_model = tf.keras.models.load_model(
                SKIN_TYPE_MODEL_PATH, compile=False
            )
            self.concern_model = tf.keras.models.load_model(
                CONCERN_MODEL_PATH, compile=False
            )
            self._models_loaded = True
            print("[SkinAnalyzer] Both models loaded successfully.")
            print(f"[SkinAnalyzer] Concern model: EfficientNetV2B0 {CONCERN_IMG_SIZE}×{CONCERN_IMG_SIZE}, {len(CONCERN_NAMES)} classes")
            print(f"[SkinAnalyzer] Thresholds: {CONCERN_THRESHOLDS}")
        except Exception as e:
            print(f"[SkinAnalyzer] WARNING: Could not load models — {e}")
            print(
                "[SkinAnalyzer] Place skin_type_model.h5 and concern_model_v2.keras "
                "in ml/models/ then restart."
            )
            self._models_loaded = False

    @property
    def ready(self) -> bool:
        return self._models_loaded

    def infer(self, tensor: np.ndarray, metadata: dict) -> dict:
        """
        Run both models and return the full analysis payload.

        Args:
            tensor: float32 ndarray shape (1, 300, 300, 3), values in [0, 255]
            metadata: dict from preprocessing.preprocess_image()

        Returns:
            dict matching the Analysis MongoDB schema shape expected by Node.js
        """
        # ── Skin type — resize to 224×224 (EfficientNetB0) ───────────────────
        import cv2
        st_input = cv2.resize(tensor[0], (224, 224), interpolation=cv2.INTER_AREA)
        st_input = np.expand_dims(st_input, axis=0)                  # (1, 224, 224, 3)
        st_logits = self.skin_type_model.predict(st_input, verbose=0) # (1, 3)
        st_probs  = tf.nn.softmax(st_logits[0]).numpy()

        skin_type, skin_type_confidence = map_to_5_types(st_probs)

        # ── Concern detection — EfficientNetV2 preprocessing ─────────────────
        concern_input = tf.keras.applications.efficientnet_v2.preprocess_input(
            tensor.copy()
        )                                                              # scales [0,255] → [-1,1]
        concern_logits = self.concern_model.predict(concern_input, verbose=0)  # (1, 5)
        concern_probs  = tf.nn.sigmoid(concern_logits[0]).numpy()              # 5 values [0,1]

        detected = []
        for name, prob in zip(CONCERN_NAMES, concern_probs):
            threshold = CONCERN_THRESHOLDS.get(name, 0.50)
            if prob >= threshold:
                meta      = CONCERNS_META[name]
                severity  = round(float(prob) * 100)
                confidence = round(min(float(prob) * 110, 99))
                detected.append({
                    "name":        name,
                    "label":       meta["label"],
                    "severity":    severity,
                    "confidence":  confidence,
                    "regions":     meta["regions"],
                    "description": meta["description"],
                    "color":       meta["color"],
                })

        # Sort by severity descending, cap at MAX_CONCERNS
        detected.sort(key=lambda c: c["severity"], reverse=True)
        detected = detected[:MAX_CONCERNS]

        # Guarantee at least MIN_CONCERNS entries using top probabilities
        if len(detected) < MIN_CONCERNS:
            names_added = {c["name"] for c in detected}
            ranked = sorted(zip(CONCERN_NAMES, concern_probs), key=lambda x: x[1], reverse=True)
            for name, prob in ranked:
                if name not in names_added and len(detected) < MIN_CONCERNS:
                    meta = CONCERNS_META[name]
                    detected.append({
                        "name":        name,
                        "label":       meta["label"],
                        "severity":    max(20, round(float(prob) * 100)),
                        "confidence":  round(float(prob) * 80),
                        "regions":     meta["regions"],
                        "description": meta["description"],
                        "color":       meta["color"],
                    })
                    names_added.add(name)

        # ── Health score ──────────────────────────────────────────────────────
        base = BASE_HEALTH.get(skin_type, 70)
        severity_penalty = sum(c["severity"] * 0.15 for c in detected)
        health_score = int(max(35, min(95, round(base - severity_penalty + len(detected) * 2))))

        # ── Fitzpatrick scale (heuristic from mean luminance) ─────────────────
        fitzpatrick = _estimate_fitzpatrick(tensor[0])

        return {
            "skinType": skin_type,
            "skinTypeConfidence": skin_type_confidence,
            "fitzpatrickScale": fitzpatrick,
            "concerns": detected,
            "healthScore": health_score,
            "metadata": {
                "imageQuality": metadata.get("image_quality", "good"),
                "lightingScore": metadata.get("lighting_score", 75),
                "faceDetected": metadata.get("face_detected", False),
            },
        }


def _estimate_fitzpatrick(rgb_tensor: np.ndarray) -> int:
    """
    Rough Fitzpatrick type estimation (I–VI) from mean brightness.
    rgb_tensor: float32 (300, 300, 3) in [0, 255].
    """
    brightness = float(np.mean(rgb_tensor)) / 255.0
    if brightness > 0.78:
        return 1
    if brightness > 0.65:
        return 2
    if brightness > 0.52:
        return 3
    if brightness > 0.40:
        return 4
    if brightness > 0.28:
        return 5
    return 6


# Module-level singleton imported by main.py
analyzer = SkinAnalyzer()
