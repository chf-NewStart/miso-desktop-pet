"""Offline fixtures for Linux release checks."""
import runpy
from pathlib import Path

check = runpy.run_path(str(Path(__file__).resolve().parents[1] / "linux/updates.py"))["available"]
linux = {"name": "Miso-Linux.zip", "state": "uploaded"}
release = {"tag_name": "v1.10.0", "assets": [linux]}
assert check(release) == "v1.10.0"
for tag in ("v1.1.0", "v1.2.0", "v1.3.0", "v1.4.0", "v1.4.0-rc1", "v2.0.0\n", "v2.0.0/other", "v2x0x0"):
    assert check(dict(release, tag_name=tag)) == "current"
for changes in ({"assets": []}, {"prerelease": True}, {"draft": True},
                {"assets": [dict(linux, name="Miso-Mac.zip")]},
                {"assets": [dict(linux, state="starter")]}):
    assert check(dict(release, **changes)) == "current"
print("Linux release checks passed.")
