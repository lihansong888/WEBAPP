# WEBAPP

把网站打包成 Android、鸿蒙 NEXT、Windows、macOS、Linux 应用。

## 使用方法

1. 打开配置页面（`builder/index.html`，由 GitHub Pages 发布）。
2. 填写网址、应用名称、包名（如 `com.example.myapp`），选择平台。
3. 用仓库所有者账号提交自动生成的 Issue，构建随即开始。
4. 构建完成后到仓库的 **Releases** 页面下载安装包。部分平台失败时，成功的平台仍会发布。

注意：Release 是公开的，其中会写明你填写的网址。

## 说明

- 桌面端会同时构建 Windows、macOS、Linux。
- 启动页背景色目前只用于 Android / 鸿蒙。
- 鸿蒙生成的是调试版 HAP，需先按 [docs/HARMONY_CI.md](docs/HARMONY_CI.md) 配置。
- 签名配置见 [Android](docs/ANDROID_SIGNING.md)、[iOS](docs/IOS_SIGNING.md)（iOS 构建页面暂未开放）。
