# HarmonyOS CI setup

Huawei provides HarmonyOS Command Line Tools from the official [DevEco Studio download center](https://developer.huawei.com/consumer/cn/deveco-studio/). Download the **Linux x64 Command Line Tools** ZIP; the SDK is included with the tools. Huawei's current CI guide requires 64-bit Linux, at least 8 GB RAM, and about 100 GB disk space.

The web builder now includes **鸿蒙 NEXT**. Selecting it submits the HarmonyOS target to `Build Custom Web App`; the workflow builds a debug HAP and includes it in the same public GitHub Release as the other selected platforms. To enable that target:

1. Download the Linux x64 Command Line Tools ZIP from Huawei. A Huawei ID may be required.
2. In the WEBAPP GitHub repository, open **Settings → Secrets and variables → Actions → Variables**.
3. Add a repository variable named \`HARMONY_COMMANDLINE_TOOLS_URL\` containing a direct HTTPS download URL for that ZIP.
4. Set \`HARMONY_RUNNER_LABEL\` to a Linux runner label with at least 8 GB RAM and 90 GiB free disk. If omitted, the workflow tries \`ubuntu-24.04\`; the preflight check will stop early if that runner is too small.
5. Run **Build HarmonyOS** manually or push a change to \`config/**\`.

The custom workflow publishes the debug HAP in the public Release. It is not yet a Huawei AppGallery-ready signed `.app` package; release signing and AppGallery submission still require Huawei developer credentials and signing configuration. A store-ready signed HAP still requires the app's Huawei signing credentials and release signing configuration; no signing keys are stored in the repository.

Official Huawei guide: [Command-line CI build](https://developer.huawei.com/consumer/en/doc/harmonyos-guides/ide-command-line-building-app/).
