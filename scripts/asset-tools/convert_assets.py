"""Convert extracted game textures into optimized web assets for the Azur-style launcher."""
import json, hashlib, shutil, sys
from pathlib import Path
from PIL import Image

SRC = Path(sys.argv[1])
DST = Path(sys.argv[2])
for sub in ("bg", "loading", "ui", "hero", "brand"):
    (DST / sub).mkdir(parents=True, exist_ok=True)

prov = []

def save(name, out, max_w=None, q=82, lossless=False, crop=None):
    im = Image.open(SRC / f"{name}.png").convert("RGBA")
    if crop:
        im = im.crop(crop)
    if max_w and im.width > max_w:
        im = im.resize((max_w, round(im.height * max_w / im.width)), Image.LANCZOS)
    p = DST / out
    if im.getextrema()[3][0] == 255:
        im = im.convert("RGB")
    im.save(p, "WEBP", quality=q, lossless=lossless, method=6)
    prov.append(dict(output=f"assets/azur/{out}", source=name, size=list(im.size), bytes=p.stat().st_size))

save("tex_bg_login", "bg/login_day.webp", 2048, 80)
save("tex_bg_login_new", "bg/login_night.webp", 2048, 80)
save("tex_common_bg_001", "bg/common.webp", 1600, 78)
save("tex_gacha_bg_ckhd", "bg/mist.webp", 1600, 76)
for n in [101, 102, 103, 104, 105, 106, 107, 109, 110, 111, 112, 113, 114, 115, 116, 117, 118, 119]:
    save(f"tex_bg_loading_{n}", f"loading/{n}.webp", 2048, 78)
    save(f"tex_bg_loading_{n}", f"loading/{n}_s.webp", 720, 72)

save("tex_login_icon_logo2", "brand/logo.webp", 932, 90)
save("tex_login_icon", "brand/logo_text.webp", None, 92)
save("tex_welcome_icon_logo2", "brand/manjuu.webp", None, 90)
save("tex_loadtip_juu", "brand/juu.webp", None, 92)
save("tex_loading_dec_zs2", "brand/pammy.webp", None, 90)
save("tex_notice_dec_logo", "brand/pammy_news.webp", None, 90)

ui = {
    "tex_downloading_btn_03": "btn_gold.webp",
    "tex_downloading_btn_02": "btn_gold_2.webp",
    "tex_common_btn_002": "btn_blue.webp",
    "tex_common_btn_001": "btn_dark.webp",
    "tex_commom_dec_01": "star_compass.webp",
    "tex_downloading_bar_03": "sparkle.webp",
    "tex_common_dec_tc": "crest.webp",
    "tex_loading_dec_zsline_s": "ornament_line.webp",
    "tex_downloading_line1": "curve_line.webp",
    "tex_downloading_bar_04": "glow_line.webp",
    "tex_login_bar_dec": "blue_line.webp",
    "tex_downloading_btn_01": "check.webp",
    "tex_downloading_icon_01": "cloud.webp",
    "tex_common_bg_tc_top_2": "popup_head.webp",
    "tex_common_bg_tc_top_3_s": "popup_head_red.webp",
    "tex_common_btn_tc_x": "close.webp",
    "tex_downloading_bg_03_circle_1": "orbit.webp",
    "tex_downloading_bg_03_circle_3": "ring.webp",
    "tex_downloading_bg_03_sphere": "sphere.webp",
    "tex_downloading_bg_03": "capsule_light.webp",
    "tex_downloading_bg_04": "capsule_dark.webp",
    "tex_loading_dec_xx": "star_tiny.webp",
}
for k, v in ui.items():
    save(k, f"ui/{v}", None, 92)

for hid in ["199003", "112001", "101010", "107003", "109002", "108002", "102001"]:
    save(f"tex_icon_hero_gacha_{hid}", f"hero/full_{hid}.webp", None, 86)
for hid in ["199003", "112001", "101010", "107003", "109002", "108002", "102001", "103002"]:
    save(f"tex_icon_hero_l_{hid}", f"hero/bust_{hid}.webp", None, 86)
for hid in ["199003", "112001", "101010", "107003", "109002"]:
    save(f"tex_icon_hero_bgfull_{hid}__z81", f"hero/art_{hid}.webp", 1200, 80)

(DST / "PROVENANCE.json").write_text(json.dumps(dict(
    note="Authentic Azur Promilia (JP) client textures, extracted read-only from the local game install (F:/YostarGames/AZUPRO_JP) for this community fan-translation portal. © Manjuu / Yostar.",
    items=prov), ensure_ascii=False, indent=1), "utf-8")
print(len(prov), "files", sum(p["bytes"] for p in prov) // 1024, "KB")
