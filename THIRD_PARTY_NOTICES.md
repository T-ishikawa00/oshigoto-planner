# 第三者ライセンスと素材

この公開用ソースは依存ライブラリをパッケージ名で参照します。各パッケージの完全な一覧と解決バージョンは[package-lock.json](package-lock.json)に記録しています。インストールされるパッケージの著作権表示とライセンスは各配布物を参照してください。

## 画面上の素材

- 画面のアイコンにはIoniconsを使用しています。IoniconsはMITライセンスです。著作権表示と全文を[同梱のIoniconsライセンス](licenses/ionicons-mit.txt)に掲載しています。 [Ioniconsの上流ライセンス](https://github.com/ionic-team/ionicons/blob/04978c04e223118019807752f46b396f674b3e5c/LICENSE)
- Expoのアイコンラッパーと同梱のReact Native Vector Iconsにも、個別の[Expo Vector Iconsライセンス](licenses/expo-vector-icons-mit.txt)と[React Native Vector Iconsライセンス](licenses/react-native-vector-icons-mit.txt)が適用されます。
- イベント詳細の戻るアイコンはReact Navigation Elements 2.9.14の素材です。 [React Navigation ElementsのMITライセンス](licenses/react-navigation-elements-mit.txt)
- アプリアイコンとスプラッシュは公開用コピーのために作成した代替素材です。幾何図形から描画し、画像、書体、第三者ロゴを素材として使っていません。
- スクリーンショットは公開用コピーをChromeで動かして撮影した画像です。架空データを使用しています。画面内のアイコンには上記の第三者ライセンスが適用されます。文字は撮影環境のシステムフォントで描画し、フォントファイルは同梱していません。

## 主なパッケージのライセンス

| パッケージ | 固定バージョン | ライセンス | 用途 |
| --- | --- | --- | --- |
| [@react-native-async-storage/async-storage](https://www.npmjs.com/package/@react-native-async-storage/async-storage/v/2.2.0) | 2.2.0 | MIT | アプリ・Expo環境 |
| [expo](https://www.npmjs.com/package/expo/v/54.0.34) | 54.0.34 | MIT | アプリ・Expo環境 |
| [expo-constants](https://www.npmjs.com/package/expo-constants/v/18.0.13) | 18.0.13 | MIT | アプリ・Expo環境 |
| [expo-dev-client](https://www.npmjs.com/package/expo-dev-client/v/6.0.21) | 6.0.21 | MIT | アプリ・Expo環境 |
| [expo-image-picker](https://www.npmjs.com/package/expo-image-picker/v/17.0.11) | 17.0.11 | MIT | アプリ・Expo環境 |
| [expo-linking](https://www.npmjs.com/package/expo-linking/v/8.0.12) | 8.0.12 | MIT | アプリ・Expo環境 |
| [expo-router](https://www.npmjs.com/package/expo-router/v/6.0.23) | 6.0.23 | MIT | アプリ・Expo環境 |
| [expo-status-bar](https://www.npmjs.com/package/expo-status-bar/v/3.0.9) | 3.0.9 | MIT | アプリ・Expo環境 |
| [react](https://www.npmjs.com/package/react/v/19.1.0) | 19.1.0 | MIT | アプリ・Expo環境 |
| [react-dom](https://www.npmjs.com/package/react-dom/v/19.1.0) | 19.1.0 | MIT | アプリ・Expo環境 |
| [react-native](https://www.npmjs.com/package/react-native/v/0.81.5) | 0.81.5 | MIT | アプリ・Expo環境 |
| [react-native-google-mobile-ads](https://www.npmjs.com/package/react-native-google-mobile-ads/v/16.3.3) | 16.3.3 | Apache-2.0 | アプリ・Expo環境 |
| [react-native-purchases](https://www.npmjs.com/package/react-native-purchases/v/10.0.1) | 10.0.1 | MIT | アプリ・Expo環境 |
| [react-native-safe-area-context](https://www.npmjs.com/package/react-native-safe-area-context/v/5.6.2) | 5.6.2 | MIT | アプリ・Expo環境 |
| [react-native-screens](https://www.npmjs.com/package/react-native-screens/v/4.16.0) | 4.16.0 | MIT | アプリ・Expo環境 |
| [react-native-web](https://www.npmjs.com/package/react-native-web/v/0.21.2) | 0.21.2 | MIT | アプリ・Expo環境 |
| [zustand](https://www.npmjs.com/package/zustand/v/4.3.9) | 4.3.9 | MIT | アプリ・Expo環境 |
| [@playwright/test](https://www.npmjs.com/package/@playwright/test/v/1.59.1) | 1.59.1 | Apache-2.0 | 開発・検証 |
| [@types/react](https://www.npmjs.com/package/@types/react/v/19.1.17) | 19.1.17 | MIT | 開発・検証 |
| [eslint](https://www.npmjs.com/package/eslint/v/9.39.4) | 9.39.4 | MIT | 開発・検証 |
| [eslint-config-expo](https://www.npmjs.com/package/eslint-config-expo/v/10.0.0) | 10.0.0 | MIT | 開発・検証 |
| [typescript](https://www.npmjs.com/package/typescript/v/5.9.3) | 5.9.3 | Apache-2.0 | 開発・検証 |
| [@expo/vector-icons](https://www.npmjs.com/package/@expo/vector-icons/v/15.1.1) | 15.1.1 | MIT | 画面アイコン |

Google Mobile Ads SDKとGoogle User Messaging Platformのネイティブ配布物には各SDKの条件が適用されます。このリポジトリにSDKバイナリは同梱していません。 [Google Mobile Ads SDKの利用条件](https://developers.google.com/admob/ios/download)
