"""Read only public release metadata. GTK handles notices and the decision to visit GitHub."""
import http.client
import json
import re
import sys

VERSION = (1, 4, 0)
REPOSITORY = "chf-NewStart/miso-desktop-pet"


def available(release):
    if not isinstance(release, dict) or not isinstance(release.get("tag_name"), str):
        raise ValueError("No release tag")
    tag = release["tag_name"]
    if (release.get("prerelease") or release.get("draft") or
            not re.fullmatch(r"v[0-9]{1,6}\.[0-9]{1,6}\.[0-9]{1,6}", tag)):
        return "current"
    if tuple(map(int, tag[1:].split("."))) <= VERSION:
        return "current"
    for asset in release.get("assets", []):
        if (isinstance(asset, dict) and asset.get("name") == "Miso-Linux.zip"
                and asset.get("state") == "uploaded"):
            return tag
    return "current"


def latest():
    connection = http.client.HTTPSConnection("api.github.com", timeout=8)
    try:
        connection.request("GET", f"/repos/{REPOSITORY}/releases/latest", headers={
            "Accept": "application/vnd.github+json", "User-Agent": "Miso-Desktop-Pet"
        })
        response = connection.getresponse()
        if response.status != 200:
            raise ValueError("No release information")
        return available(json.loads(response.read(512 * 1024)))
    finally:
        connection.close()


if __name__ == "__main__":
    try:
        print(latest())
    except (ValueError, TypeError, OSError, http.client.HTTPException):
        sys.exit(1)
