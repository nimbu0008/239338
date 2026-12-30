"""
enforce_gate.py — Hard Pre-Render Compliance Gate for Ricks Clips 2.5D/3D Shorts.

Turns soft Markdown checklists into a NON-NEGOTIABLE executable build gate.
Run BEFORE rendering any frame:
    python enforce_gate.py <scene_html_or_dir>

Exits with code 0 ONLY if every mandatory rule passes.
Exits with code 1 and prints exact FILE:LINE violations on ANY shortcut.
"""

import hashlib
import json
import re
import sys
from pathlib import Path

PACK_DIR = Path(__file__).resolve().parent
RULES_JSON = PACK_DIR / "06_MACHINE_READABLE_CHECKLIST_AND_MEASUREMENTS.json"
SYS_ROOT = Path(r"C:\Users\Acer\Desktop\ricks-clips-system")

# ---------------------------------------------------------------------------
# HARD STATIC BANS — Any match inside scene code FAILS the build (exit code 1)
# ---------------------------------------------------------------------------
HARD_BANS = [
    (
        "BAN_UNLIT_BASIC_MATERIAL",
        re.compile(r"new\s+THREE\.MeshBasicMaterial\s*\("),
        "MeshBasicMaterial ignores directional sun, sunset/night tint, lamps, and cast shadows.",
    ),
    (
        "BAN_UNIFORM_PUPPET_OUTLINE",
        re.compile(r"ctx\.lineWidth\s*=\s*4\.(?:6|8)\s*;"),
        "Uniform flat outline width detected; must use strokeVariableWidthOutline (thick shadow side).",
    ),
    (
        "BAN_MOUTH_HARD_POP",
        re.compile(r"const\s+mouthB\s*=\s*FACE_PARTS\.mouths\["),
        "mouthB used without mouthA lerp; breaks MODULAR_FACIAL_EXPRESSIONS_108 bounce curve.",
    ),
    (
        "BAN_BAKED_PUPPET_PROPS",
        re.compile(r"\b(?:showFenceProp|showPostProp)\b"),
        "Furniture/fence/post props baked inside puppet Canvas2D instead of real 3D world meshes.",
    ),
    (
        "BAN_CUBE_RAIN",
        re.compile(r"BoxGeometry\s*\(\s*0\.025\s*,\s*0\.65\s*,\s*0\.025\s*\)"),
        "Flat rectangular cube rain detected; must use createStormRainStreaks() translucent streaks.",
    ),
    (
        "BAN_PRIMITIVE_ENERGY_CONE",
        re.compile(r"ConeGeometry\s*\(\s*0\.85\s*,\s*16\.0"),
        "Raw ConeGeometry used as light reflection/geyser; must use volumetric Fresnel beam shader.",
    ),
    (
        "BAN_ISOLATED_SHOT_SPLINE",
        re.compile(r"curveCache\.get\s*\(\s*shot\s*\)"),
        "Isolated per-shot CatmullRomCurve3 detected; use unified continuous spline (continuous_spline_camera_v2.js).",
    ),
    (
        "BAN_HARD_CUT_FLAG",
        re.compile(r"isCut\s*:\s*true"),
        "Hard cut flag detected; verify location teleport is eliminated or replaced by whip-transit.",
    ),
    (
        "BAN_TELEPORTED_ROOM_X140",
        re.compile(r"\b140(?:\.0|\.5|\.15)?\s*,\s*0\s*,\s*0\b|\[\s*140\b"),
        "Isolated interior room teleported to x=140 instead of placed behind a real doorway.",
    ),
    (
        "BAN_PRIMITIVE_DRAGON_BOX",
        re.compile(r"const\s+(?:headBase|snout)\s*=\s*new\s+THREE\.Mesh\s*\(\s*new\s+THREE\.BoxGeometry"),
        "BoxGeometry primitive dragon head detected; must use 2D-to-3D relief/normal/displacement map.",
    ),
    (
        "BAN_CRAB_WALK_LOOKAT",
        re.compile(r"planeMesh\.lookAt\s*\(\s*camera\.position\.x"),
        "Camera-locked billboard causes crab walk when moving sideways; use heading-aligned bodyTurn stride.",
    ),
]

# ---------------------------------------------------------------------------
# MANDATORY MODULE IMPORTS — Scene entry HTML MUST actually import all of these
# ---------------------------------------------------------------------------
REQUIRED_IMPORTS = [
    "sky_3_methods_threejs.js",
    "realistic_sun_shadow_rig.js",
    "ghibli_anime_water_factory.js",
    "terrain_heightmap_factory.js",
    "anime_grass_factory.js",
    "anime_tree_factory.js",
    "ghibli_tree_bush_factory.js",
    "continuous_spline_camera_v2.js",
    "puppet_lit_variable_outline_v2.js",
    "storm_vfx_and_cloth_v2.js",
]

# ---------------------------------------------------------------------------
# OPTIONAL CHECKSUM LOCK — Verifies core reference modules were not rewritten
# ---------------------------------------------------------------------------
def sha256_file(path: Path) -> str:
    return hashlib.sha256(path.read_bytes()).hexdigest()


def collect_source_files(target: Path) -> list[Path]:
    if target.is_file():
        files = [target]
        sibling_dir = target.with_suffix("")
        if sibling_dir.is_dir():
            files.extend(sorted(sibling_dir.rglob("*.js")))
        return files
    if target.is_dir():
        return sorted(list(target.rglob("*.html")) + list(target.rglob("*.js")))
    return []


def check_target(target_path: Path, lock_hashes_path: Path | None = None) -> int:
    violations: list[str] = []
    files = collect_source_files(target_path)
    if not files:
        print(f"[GATE ERROR] No .html/.js files found at: {target_path}")
        return 1

    all_text = ""
    for fp in files:
        text = fp.read_text(encoding="utf-8", errors="replace")
        all_text += "\n" + text
        lines = text.splitlines()
        for lineno, line in enumerate(lines, start=1):
            stripped = line.strip()
            if stripped.startswith("//") or stripped.startswith("*"):
                continue
            for rule_id, pattern, reason in HARD_BANS:
                if pattern.search(line):
                    violations.append(
                        f"  [{rule_id}] {fp.name}:{lineno} -> {reason}\n    code: {stripped[:140]}"
                    )

    # Check mandatory imports in combined scene source
    missing_imports = [m for m in REQUIRED_IMPORTS if m not in all_text]
    for m in missing_imports:
        violations.append(f"  [MISSING_REQUIRED_IMPORT] '{m}' is NOT imported anywhere in scene code.")

    # Optional SHA-256 tamper lock against core reference modules
    if lock_hashes_path and lock_hashes_path.is_file():
        locked = json.loads(lock_hashes_path.read_text(encoding="utf-8"))
        for rel, expected_hash in locked.items():
            full = SYS_ROOT / rel
            if not full.is_file():
                violations.append(f"  [MISSING_LOCKED_FILE] {rel}")
            elif sha256_file(full) != expected_hash:
                violations.append(f"  [HASH_MISMATCH] {rel} was modified/rewritten!")

    print("=" * 72)
    print(f"ENFORCE GATE AUDIT: {target_path}")
    print(f"Scanned {len(files)} file(s) | Rules loaded: {len(HARD_BANS)} bans + {len(REQUIRED_IMPORTS)} required imports")
    print("=" * 72)

    if violations:
        print(f"\nGATE RESULT: FAIL ({len(violations)} blocking violation(s))\n")
        for v in violations:
            print(v)
        print("\nRender is BLOCKED until every violation above is fixed.")
        return 1

    print("\nGATE RESULT: PASS (0 violations — safe to render)")
    return 0


def generate_hash_lock(out_path: Path) -> int:
    ref_dir = PACK_DIR / "07_CORRECTED_REFERENCE_MODULES"
    hashes = {}
    for fp in sorted(ref_dir.glob("*.js")):
        rel = fp.relative_to(SYS_ROOT).as_posix()
        hashes[rel] = sha256_file(fp)
    out_path.write_text(json.dumps(hashes, indent=2), encoding="utf-8")
    print(f"[LOCK SAVED] {out_path} ({len(hashes)} files locked)")
    return 0


if __name__ == "__main__":
    if len(sys.argv) < 2:
        print("Usage:")
        print("  python enforce_gate.py <scene.html_or_dir>")
        print("  python enforce_gate.py --write-lock <hashes.json>")
        sys.exit(2)

    if sys.argv[1] == "--write-lock":
        lock_out = Path(sys.argv[2]) if len(sys.argv) > 2 else PACK_DIR / "locked_module_hashes.json"
        sys.exit(generate_hash_lock(lock_out))

    lock_file = PACK_DIR / "locked_module_hashes.json"
    sys.exit(check_target(Path(sys.argv[1]), lock_file if lock_file.is_file() else None))
