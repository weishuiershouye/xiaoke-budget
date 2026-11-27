# 小克记账本

## 用 GitHub 云端打包 APK（不用装任何开发工具）
1. 注册/登录 https://github.com
2. 右上角 + → New repository，名字随便填（xiaoke-budget），选 Private 或 Public 都行，创建
3. 在新仓库页面点 "uploading an existing file"，把本文件夹里的所有文件拖进去
   （注意 .github 文件夹也要传上去；传不上去的话看下面的备用办法）
4. 点 Commit changes，之后会自动开始打包
5. 点仓库上方的 Actions 标签，等绿色对勾（约 10~15 分钟）
6. 点进这次运行，页面底部 Artifacts 里下载 xiaoke-budget-apk，解压得到 .apk
7. 把 apk 发到手机，点开安装（需要允许"安装未知来源应用"）

## 备用：在电脑上本地运行
npm install
npx expo start
然后用手机的 Expo Go 扫码
