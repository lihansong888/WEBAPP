import base64
import os
import sys
from pathlib import Path

gradle_file = Path(sys.argv[1] if len(sys.argv) > 1 else ".build/webox/androidApp/build.gradle.kts")
secret_names = (
    "ANDROID_KEYSTORE_BASE64",
    "ANDROID_KEYSTORE_PASSWORD",
    "ANDROID_KEY_ALIAS",
    "ANDROID_KEY_PASSWORD",
)
secrets = {name: os.environ.get(name, "").strip() for name in secret_names}

if not any(secrets.values()):
    print("Android signing secrets not configured; release APK/AAB will be unsigned.")
    raise SystemExit(0)
missing = [name for name, value in secrets.items() if not value]
if missing:
    raise SystemExit("Incomplete Android signing secrets. Missing: " + ", ".join(missing))

try:
    keystore = base64.b64decode(secrets["ANDROID_KEYSTORE_BASE64"], validate=True)
except Exception as exc:
    raise SystemExit("ANDROID_KEYSTORE_BASE64 is not valid base64.") from exc
if not keystore:
    raise SystemExit("Decoded Android keystore is empty.")

keystore_path = Path(os.environ.get("ANDROID_KEYSTORE_PATH", ".build/webox/ci-release.keystore")).resolve()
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
