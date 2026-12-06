import base64
import os
import sys
from pathlib import Path

gradle_file = Path(sys.argv[1] if len(sys.argv) > 1 else ".build/webox/androidApp/build.gradle.kts")
encoded = os.environ.get("ANDROID_KEYSTORE_BASE64", "").strip()
password = os.environ.get("ANDROID_KEYSTORE_PASSWORD", "")
alias = os.environ.get("ANDROID_KEY_ALIAS", "")
key_password = os.environ.get("ANDROID_KEY_PASSWORD", "")

if not encoded:
    print("Android signing secrets not configured; release APK/AAB will be unsigned.")
    raise SystemExit(0)
if not all((password, alias, key_password)):
    raise SystemExit("Incomplete Android signing secrets. Set all four ANDROID_* secrets.")

try:
    keystore = base64.b64decode(encoded, validate=True)
except Exception as exc:
    raise SystemExit("ANDROID_KEYSTORE_BASE64 is not valid base64.") from exc
if not keystore:
    raise SystemExit("Decoded Android keystore is empty.")

keystore_path = Path(".build/webox/ci-release.keystore").resolve()
keystore_path.parent.mkdir(parents=True, exist_ok=True)
keystore_path.write_bytes(keystore)

source = gradle_file.read_text()
if "signingConfigs {" in source:
    raise SystemExit("Signing configuration already exists; refusing to patch twice.")
signing_block = """
    signingConfigs {
        create("release") {
            storeFile = file(System.getenv("ANDROID_KEYSTORE_PATH"))
            storePassword = System.getenv("ANDROID_KEYSTORE_PASSWORD")
            keyAlias = System.getenv("ANDROID_KEY_ALIAS")
            keyPassword = System.getenv("ANDROID_KEY_PASSWORD")
        }
    }

"""
if "    buildTypes {" not in source:
    raise SystemExit("Could not locate Android buildTypes block.")
source = source.replace("    buildTypes {", signing_block + "    buildTypes {", 1)
release_marker = "        release {\n"
if release_marker not in source:
    raise SystemExit("Could not locate Android release build type.")
source = source.replace(
    release_marker,
    release_marker + '            signingConfig = signingConfigs.getByName("release")\n',
    1,
)
gradle_file.write_text(source)
print("Android release signing configured from GitHub Actions secrets.")
