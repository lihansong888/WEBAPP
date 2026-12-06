# HarmonyOS CI setup

Huawei provides HarmonyOS Command Line Tools from the official [developer download center](https://developer.huawei.com/consumer/en/deveco-studio/). The SDK is bundled with those tools. WEBAPP's HarmonyOS workflow uses Huawei's supported Hvigor command-line build flow.

To enable the HAP job:

1. Download the current **Linux x64 Command Line Tools** ZIP from Huawei.
2. In the WEBAPP GitHub repository, open **Settings → Secrets and variables → Actions → Variables**.
3. Add a repository variable named `HARMONY_COMMANDLINE_TOOLS_URL` containing a direct HTTPS download URL for that ZIP.
4. Push a change to `config/**` or run **Build HarmonyOS** manually.

The workflow builds a debug HAP and uploads it as an Actions artifact. A store-ready signed HAP still requires the app's Huawei signing credentials and release signing configuration; no signing keys are stored in the repository.
