"""Prepare curated, authentic Azur Promilia assets for the Web Launcher Portal.

100% READ-ONLY against local game archives and extracted project UI resources.
Generates public/assets/ASSET_PROVENANCE.json with source & output SHA-256 digests.
"""
from __future__ import annotations

import csv
import datetime
import hashlib
import json
import shutil
import sys
from pathlib import Path

from PIL import Image

WEB_ROOT = Path(__file__).resolve().parent.parent
AZUR_ROOT = WEB_ROOT.parent
PUBLIC_DIR = WEB_ROOT / "public"
ASSETS_OUT = PUBLIC_DIR / "assets"
CSV_PATH = AZUR_ROOT / "work" / "audit_viet_hoa_20261128" / "all_assets.csv"
OFFICIAL_APP_ICON = AZUR_ROOT / "launcher-android" / "app" / "src" / "main" / "res" / "drawable" / "app_icon.png"
BUILTIN_RES_ASSETS = Path(r"F:\YostarGames\AZUPRO_JP\AzurPromiliaJP_Data\resources.assets")

sys.path[:0] = [
    str(AZUR_ROOT / "launcher-android-amee" / "tools"),
    str(AZUR_ROOT / "work"),
    str(AZUR_ROOT / "work" / "audit_pylibs"),
]
from port_common import UnityPy  # noqa: E402
from game_archive import Archive  # noqa: E402
from export_game_ui import find as find_in_archive  # noqa: E402

_LIVE_ARCHIVE: Archive | None = None


def get_live_archive() -> Archive:
    global _LIVE_ARCHIVE
    if _LIVE_ARCHIVE is None:
        _LIVE_ARCHIVE = Archive()
    return _LIVE_ARCHIVE


def sha256_bytes(data: bytes) -> str:
    return hashlib.sha256(data).hexdigest()


def sha256_file(path: Path) -> str:
    return sha256_bytes(path.read_bytes())


def to_white_alpha(im: Image.Image, alpha_gain: float = 1.0) -> Image.Image:
    rgba = im.convert("RGBA")
    _, _, _, a = rgba.split()
    if alpha_gain != 1.0:
        a = a.point(lambda v: min(255, int(round(v * alpha_gain))))
    white = Image.new("L", rgba.size, 255)
    return Image.merge("RGBA", (white, white, white, a))


def to_icon_mask(im: Image.Image, carve: bool = False) -> Image.Image:
    rgba = im.convert("RGBA").resize((64, 64), Image.Resampling.LANCZOS)
    px = list(rgba.tobytes())
    out = bytearray(len(px))
    for i in range(0, len(px), 4):
        r, g, b, a = px[i], px[i + 1], px[i + 2], px[i + 3]
        if carve:
            lum = (r * 299 + g * 587 + b * 114) // 1000
            eff_a = 255 if (a > 160 and lum > 175) else int((a * lum) // 320)
        else:
            eff_a = min(255, int(a * 1.35))
        out[i] = 255
        out[i + 1] = 255
        out[i + 2] = 255
        out[i + 3] = eff_a
    return Image.frombytes("RGBA", (64, 64), bytes(out))


UI_RAW_SPEC: list[tuple[str, str, str, float]] = [
    ("Assets/Arts/UI/Page/Common/tex_commom_dec_01.png", "ui/star-polaris.png", "white_alpha", 1.15),
    ("Assets/ResourcesAssets/UI/Texture/TimeLoopNew/tex_timeskip_dec_01.png", "ui/astrolabe-arc.png", "white_alpha", 2.2),
    ("Assets/Arts/UI_FX/AAACommon/Tex/tex_ui_common_dec_ring_02.png", "ui/compass-ring.png", "white_alpha", 2.2),
    ("Assets/Arts/UI/Page/DownLoading/tex_downloading_bg_03_circle_1.png", "ui/orbit-ellipse.png", "white_alpha", 1.25),
    ("Assets/Arts/UI/Page/DownLoading/tex_downloading_bg_03_circle_2.png", "ui/ring-off.png", "white_alpha", 1.3),
    ("Assets/Arts/UI/Page/DownLoading/tex_downloading_bg_03_circle_3.png", "ui/ring-on.png", "white_alpha", 1.15),
    ("Assets/ResourcesAssets/UI/Texture/Common/tex_common_dec_tc.png", "ui/crest-divider.png", "white_alpha", 1.2),
    ("Assets/Arts/UI/Page/Loading/tex_loading_dec_zsline_s.png", "ui/filigree-line.png", "rgba", 1.0),
    ("Assets/Arts/UI/Page/Login/tex_login_bar_dec.png", "ui/cyan-beam.png", "rgba", 1.0),
    ("Assets/ResourcesAssets/UI/Texture/Notice/tex_notice_dec_logo.png", "ui/pammy-news.png", "rgba", 1.0),
]

BRAND_UNITY_SPEC: list[tuple[str, str, str]] = [
    ("Assets/ResourcesAssets/UI/Texture/Login/tex_login_icon_logo2.png", "brand/logo-full.webp", "WEBP"),
    ("Assets/Arts/UI/Page/Login/tex_login_icon.png", "brand/logo-wordmark.png", "PNG"),
    ("Assets/ResourcesAssets/UI/Texture/Login/tex_welcome_icon_logo2.png", "brand/manjuu.webp", "WEBP"),
]

ICON_UNITY_MAP: dict[str, str] = {
    "home": "tex_battlefailed_icon_home",
    "download": "tex_common_icon_arrow",
    "guide": "tex_common_icon_lock_unlock_01",
    "notice": "tex_mail_icon_weidu",
    "info": "tex_common_btn_help01",
    "copy": "builtin:copy_icon",
    "check": "tex_common_btn_confirm_icon",
    "refresh": "tex_common_btn_refresh",
    "shield": "tex_common_icon_lock03",
    "wifi": "builtin:net_status_good",
    "warning": "tex_common_icon_warning",
    "sparkle": "tex_common_star_01",
    "star": "tex_common_icon_star01",
    "globe": "builtin:ys_device_web",
    "external": "builtin:arrow-forward-outline",
    "folder": "builtin:outline_folder_white_48dp",
    "adb": "builtin:ys_device_android",
    "restore": "tex_common_btn_return_2",
}


def load_csv_index() -> dict[str, dict[str, str]]:
    by_asset: dict[str, dict[str, str]] = {}
    by_stem: dict[str, dict[str, str]] = {}
    with CSV_PATH.open(encoding="utf-8-sig") as f:
        for row in csv.DictReader(f):
            asset = row["asset"]
            by_asset.setdefault(asset, row)
            by_stem.setdefault(Path(asset).stem, row)
    return {"by_asset": by_asset, "by_stem": by_stem}


def decode_unity_texture(index: dict[str, dict[str, str]], asset_path: str) -> tuple[Image.Image, dict]:
    stem = Path(asset_path).stem
    row = index["by_asset"].get(asset_path) or index["by_stem"].get(stem)
    if row and Path(row["localFile"]).is_file():
        try:
            local_file = Path(row["localFile"])
            with local_file.open("rb") as bf:
                bf.seek(int(row["offset"]))
                raw = bf.read(int(row["size"]))
            bundle_sha = sha256_bytes(raw)
            env = UnityPy.load(raw)
            texs = [o for o in env.objects if o.type.name == "Texture2D"]
            ob = next((o for o in texs if o.read().m_Name == stem), None)
            if ob is not None:
                im = ob.read().image.convert("RGBA")
                return im, {
                    "asset": row["asset"],
                    "bundle": row["bundle"],
                    "bundle_sha256": bundle_sha,
                    "object_id": ob.path_id,
                }
        except Exception:
            pass

    obj, im, live_path = find_in_archive(get_live_archive(), stem)
    return im.convert("RGBA"), {
        "asset": live_path,
        "object_id": getattr(obj, "path_id", 0),
    }


def main() -> None:
    for sub in ["azur", "art", "brand", "ui"]:
        target = ASSETS_OUT / sub
        if target.exists():
            shutil.rmtree(target)
    prov_file = ASSETS_OUT / "ASSET_PROVENANCE.json"
    if prov_file.exists():
        prov_file.unlink()

    ASSETS_OUT.mkdir(parents=True, exist_ok=True)
    art_dir = ASSETS_OUT / "art"
    art_dir.mkdir(parents=True, exist_ok=True)
    index = load_csv_index()
    provenance: list[dict] = []

    # 1a. Hero Starry Sky Backdrop (1280x720 — low decoded RAM, atmospheric backdrop)
    sky_im, sky_meta = decode_unity_texture(index, "Assets/ResourcesAssets/UI/Texture/Login/tex_bg_login_new.png")
    sky_crop = sky_im.crop((0, 0, 1440, 810)).resize((1280, 720), Image.Resampling.LANCZOS).convert("RGB")
    dst_sky = art_dir / "hero-keyart.webp"
    sky_crop.save(dst_sky, format="WEBP", quality=80, method=6)
    provenance.append({
        "kind": "unity_decoded_art",
        **sky_meta,
        "transform": "crop(0,0,1440,810) -> resize(1280x720) RGB WebP (q=80)",
        "output": "public/assets/art/hero-keyart.webp",
        "size_px": list(sky_crop.size),
        "bytes": dst_sky.stat().st_size,
        "output_sha256": sha256_file(dst_sky),
    })
    print(f"ART   -> {'art/hero-keyart.webp':34s} {sky_crop.size[0]}x{sky_crop.size[1]} ({dst_sky.stat().st_size:,} B)")

    # 1b. Hero Focal Illustration — Hanbi Aurora Starfield Splash (820px RGBA — crisp yet low VRAM)
    hanbi_im, hanbi_meta = decode_unity_texture(index, "tex_icon_hero_bgfull_107003__z81")
    bbox = hanbi_im.getbbox()
    if bbox:
        hanbi_im = hanbi_im.crop(bbox)
    target_w = 820
    target_h = int(round(hanbi_im.height * (target_w / hanbi_im.width)))
    hanbi_resized = hanbi_im.resize((target_w, target_h), Image.Resampling.LANCZOS)
    dst_focal = art_dir / "hero-focal.webp"
    hanbi_resized.save(dst_focal, format="WEBP", quality=86, method=6)
    provenance.append({
        "kind": "unity_decoded_hero_splash",
        **hanbi_meta,
        "transform": f"trim_alpha -> resize({target_w}x{target_h}) RGBA WebP (q=86)",
        "output": "public/assets/art/hero-focal.webp",
        "size_px": list(hanbi_resized.size),
        "bytes": dst_focal.stat().st_size,
        "output_sha256": sha256_file(dst_focal),
    })
    print(f"ART   -> {'art/hero-focal.webp':34s} {hanbi_resized.size[0]}x{hanbi_resized.size[1]} ({dst_focal.stat().st_size:,} B)")

    # 1c. Download Showcase Banner — Cilia & Winged Pegasus (960x600 — exact 16:10 display budget)
    cilia_im, cilia_meta = decode_unity_texture(index, "Assets/ResourcesAssets/UI/Texture/Loading/tex_bg_loading_109.png")
    cilia_crop = cilia_im.crop((340, 0, 1518, 736)).resize((960, 600), Image.Resampling.LANCZOS).convert("RGB")
    dst_stage = art_dir / "stage-apk.webp"
    cilia_crop.save(dst_stage, format="WEBP", quality=85, method=6)
    provenance.append({
        "kind": "unity_decoded_art",
        **cilia_meta,
        "transform": "crop(340,0,1518,736) -> resize(960x600) RGB WebP (q=85)",
        "output": "public/assets/art/stage-apk.webp",
        "size_px": list(cilia_crop.size),
        "bytes": dst_stage.stat().st_size,
        "output_sha256": sha256_file(dst_stage),
    })
    print(f"ART   -> {'art/stage-apk.webp':34s} {cilia_crop.size[0]}x{cilia_crop.size[1]} ({dst_stage.stat().st_size:,} B)")

    # 1d. Changelog & Footer Panoramas (downscaled from 2048px to 1280px to save >60% decoded RAM)
    for asset_path, rel_out, max_w, quality in [
        ("Assets/ResourcesAssets/UI/Texture/Loading/tex_bg_loading_110.png", "art/changelog-panorama.webp", 1280, 80),
        ("Assets/ResourcesAssets/UI/Texture/Login/tex_bg_login.png", "art/footer-panorama.webp", 1280, 78),
    ]:
        im, meta = decode_unity_texture(index, asset_path)
        new_h = int(round(im.height * (max_w / im.width)))
        im_small = im.resize((max_w, new_h), Image.Resampling.LANCZOS).convert("RGB")
        dst = ASSETS_OUT / rel_out
        im_small.save(dst, format="WEBP", quality=quality, method=6)
        provenance.append({
            "kind": "unity_decoded_art",
            **meta,
            "transform": f"Texture2D -> resize({max_w}x{new_h}) RGB WebP (q={quality})",
            "output": f"public/assets/{rel_out}",
            "size_px": list(im_small.size),
            "bytes": dst.stat().st_size,
            "output_sha256": sha256_file(dst),
        })
        print(f"ART   -> {rel_out:34s} {im_small.size[0]}x{im_small.size[1]} ({dst.stat().st_size:,} B)")

    # 2. Brand Logos & Official Starry Abby Icon
    for asset_path, rel_out, fmt in BRAND_UNITY_SPEC:
        im, meta = decode_unity_texture(index, asset_path)
        dst = ASSETS_OUT / rel_out
        dst.parent.mkdir(parents=True, exist_ok=True)
        if fmt == "WEBP":
            if im.width > 640:
                new_h = int(round(im.height * (640 / im.width)))
                im = im.resize((640, new_h), Image.Resampling.LANCZOS)
            im.save(dst, format="WEBP", quality=92, method=6)
        else:
            im.save(dst, format="PNG", optimize=True)
        provenance.append({
            "kind": "brand_logo",
            **meta,
            "output": f"public/assets/{rel_out}",
            "size_px": list(im.size),
            "bytes": dst.stat().st_size,
            "output_sha256": sha256_file(dst),
        })
        print(f"BRAND -> {rel_out:34s} {im.size[0]}x{im.size[1]} ({dst.stat().st_size:,} B)")

    icon_sha = sha256_file(OFFICIAL_APP_ICON)
    brand_dir = ASSETS_OUT / "brand"
    brand_dir.mkdir(parents=True, exist_ok=True)
    with Image.open(OFFICIAL_APP_ICON) as app_im:
        rgba = app_im.convert("RGBA")
        for out_path, sz, kind in [
            (brand_dir / "app-icon.png", 256, "brand_app_icon"),
            (brand_dir / "companion.png", 192, "companion_avatar"),
            (PUBLIC_DIR / "favicon.png", 64, "favicon"),
        ]:
            resized = rgba.resize((sz, sz), Image.Resampling.LANCZOS)
            resized.save(out_path, format="PNG", optimize=True)
            rel_str = out_path.relative_to(WEB_ROOT).as_posix()
            provenance.append({
                "kind": kind,
                "source": "launcher-android/app/src/main/res/drawable/app_icon.png",
                "source_sha256": icon_sha,
                "output": rel_str,
                "size_px": [sz, sz],
                "bytes": out_path.stat().st_size,
                "output_sha256": sha256_file(out_path),
            })

    # 3. Authentic Celestial UI Ornaments & Step Rings
    for asset_path, rel_out, mode, gain in UI_RAW_SPEC:
        im, meta = decode_unity_texture(index, asset_path)
        if im.width > 640:
            new_h = int(round(im.height * (640 / im.width)))
            im = im.resize((640, new_h), Image.Resampling.LANCZOS)
        out_im = to_white_alpha(im, gain) if mode == "white_alpha" else im
        dst = ASSETS_OUT / rel_out
        dst.parent.mkdir(parents=True, exist_ok=True)
        out_im.save(dst, format="PNG", optimize=True)
        provenance.append({
            "kind": "game_ui_ornament",
            **meta,
            "transform": f"{mode} (gain={gain})",
            "output": f"public/assets/{rel_out}",
            "size_px": list(out_im.size),
            "bytes": dst.stat().st_size,
            "output_sha256": sha256_file(dst),
        })

    # 4. Authentic Game UI Alpha Mask Icons
    builtin_env = UnityPy.load(str(BUILTIN_RES_ASSETS))
    builtin_texs = {o.read().m_Name: o for o in builtin_env.objects if o.type.name == "Texture2D"}
    icons_out = ASSETS_OUT / "ui" / "icons"
    icons_out.mkdir(parents=True, exist_ok=True)
    for name, unity_key in sorted(ICON_UNITY_MAP.items()):
        if unity_key.startswith("builtin:"):
            bname = unity_key.split(":", 1)[1]
            ob = builtin_texs[bname]
            raw_im = ob.read().image.convert("RGBA")
            meta = {"source": "AzurPromiliaJP_Data/resources.assets", "name": bname, "object_id": ob.path_id}
        else:
            raw_im, meta = decode_unity_texture(index, unity_key)
        norm = to_icon_mask(raw_im, carve=(name in {"info", "warning"}))
        dst = icons_out / f"icon_{name}.png"
        norm.save(dst, format="PNG", optimize=True)
        provenance.append({
            "kind": "game_ui_icon",
            **meta,
            "output": f"public/assets/ui/icons/icon_{name}.png",
            "size_px": [64, 64],
            "bytes": dst.stat().st_size,
            "output_sha256": sha256_file(dst),
        })

    # 5. Record self-hosted Be Vietnam Pro WOFF2 fonts
    fonts_dir = ASSETS_OUT / "fonts"
    if fonts_dir.exists():
        for fp in sorted(fonts_dir.iterdir()):
            if fp.is_file():
                provenance.append({
                    "kind": "web_font",
                    "output": fp.relative_to(WEB_ROOT).as_posix(),
                    "bytes": fp.stat().st_size,
                    "output_sha256": sha256_file(fp),
                })

    total_bytes = sum(p.stat().st_size for p in ASSETS_OUT.rglob("*") if p.is_file())
    prov_doc = {
        "schema": 1,
        "generated_at": datetime.datetime.now(datetime.timezone(datetime.timedelta(hours=7))).isoformat(),
        "game": "Azur Promilia (JP)",
        "total_asset_bytes": total_bytes,
        "count": len(provenance),
        "assets": provenance,
    }
    prov_file.write_text(json.dumps(prov_doc, ensure_ascii=False, indent=2), encoding="utf-8")
    print(f"DONE  -> {len(provenance)} curated assets, total {total_bytes / 1024:.1f} KB")


if __name__ == "__main__":
    main()
