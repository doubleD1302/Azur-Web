"""Read-only extraction of authentic Azur Promilia UI textures for the web launcher redesign."""
import sys, json, hashlib
from pathlib import Path

AZUR = Path(r"c:\Users\chann\OneDrive\Máy tính\Azur")
sys.path[:0] = [str(AZUR / "launcher-android-amee/tools"), str(AZUR / "work"), str(AZUR / "work/audit_pylibs")]
from game_archive import Archive  # noqa
from export_game_ui import find  # noqa  (module import runs no main)

OUT = Path(sys.argv[1])
OUT.mkdir(parents=True, exist_ok=True)
names = [n.strip() for n in Path(sys.argv[2]).read_text("utf-8").splitlines() if n.strip()]

ar = Archive()
manifest = []
for name in names:
    if (OUT / f"{name}.png").exists():
        continue
    try:
        obj, im, path = find(ar, name)
        dest = OUT / f"{name}.png"
        im.save(dest)
        border = {}
        try:
            border = obj.read_typetree().get("m_Border", {})
        except Exception:
            pass
        manifest.append(dict(name=name, w=im.width, h=im.height, border=border, asset=path,
                             sha256=hashlib.sha256(dest.read_bytes()).hexdigest()))
        print("OK", name, im.size, border, flush=True)
    except Exception as e:
        print("FAIL", name, str(e)[:160], flush=True)

mf = OUT / "manifest.json"
old = json.loads(mf.read_text("utf-8")) if mf.exists() else []
mf.write_text(json.dumps(old + manifest, ensure_ascii=False, indent=1), "utf-8")
