# 推しごと手帳

推し活の予定、支出、グッズ、レポート、特典をまとめて管理する個人開発アプリです。

サブタイトル案: 推し活の予定・支出・グッズをひとつに

現在は **v1.0 / build 5 App Store 提出候補版** です。初回リリースから課金あり・広告あり・Trackingなしの前提で整理しています。

## 現在地

- v1 完了
- v2 完了
- v3 完了
- v4 完了
- v1.0 / build 5 App Store 提出候補版

## 開発ロードマップ

### v1: 最小実用品

自分で実データを入れて使える最小状態を目指した段階です。

- 推し管理
- イベント管理
- 支出管理
- グッズ管理
- 基本CRUD
- 推し切替
- 実データで使える最小状態

### v2: β品質

他人に見せても大きく破綻しないテスト版を目指した段階です。

- 初回導線
- current推し表示
- Event detailの多件数整理
- プレミアム導線の見た目改善
- 推し写真
- 最小プロフィール
- Free / Premium / Pro の表示整理

### v3: 継続利用品質

毎日使う前提で、主要導線の摩擦を減らした段階です。

- Calendarの日付別追加導線
- ReportからEvent detailへの導線
- Event detailのHome導線
- 保存後の戻り先整理
- 推し切替後の戻り先整理
- タイポグラフィ整理
- `（tabs）` のような内部ルート名表示の解消

### v4: 商品感・特典タブ・応援ポイント

商品感と差別化の検証として、特典タブと応援ポイント制度を追加した段階です。

- 下タブに「特典」を追加
- 応援ポイント残高表示
- リワード広告による応援ポイント付与
- 交換カード
- 広告なし特典
- Premium / Pro / Free の表示整合
- 開発用プラン切替UIの `__DEV__` 隔離

## 主な機能

- 推し管理
- イベント管理
- 支出管理
- グッズ管理
- カレンダー
- レポート
- 特典 / 応援ポイント
- プラン表示
- 開発用プラン切替UIの隔離

## 画面構成

- ホーム
- カレンダー
- レポート
- 特典
- 設定

## プラン定義

- Free = 無料
- Premium = サブスク
- Pro = 買い切り
- Premium / Pro 有効ユーザーは広告非表示
- 応援ポイントは現金価値なし、譲渡不可、換金不可

## 応援ポイントについて

応援ポイントは、リワード広告の視聴完了時に付与されるアプリ内特典用ポイントです。

現在の仕様:

- 初期残高: 0pt
- リワード広告視聴完了: 1回10pt
- 1日上限: 3回
- 広告なし1日: 60pt

現時点の扱い:

- 広告SDKは `react-native-google-mobile-ads` を利用
- 課金状態はRevenueCatで管理
- Premium / Pro有効ユーザーには広告を表示しない
- 現金交換、外部ギフト券交換、他ユーザーへの譲渡、換金、売買は行わない

## 技術スタック

`package.json` に基づく主な構成です。

- Expo `~54.0.34`
- React `19.1.0`
- React Native `0.81.5`
- Expo Router `~6.0.23`
- TypeScript `~5.9.2`
- Zustand `4.3.9`
- AsyncStorage `@react-native-async-storage/async-storage`
- React Native Web
- react-native-google-mobile-ads
- expo-image-picker
- expo-constants
- expo-linking
- react-native-safe-area-context
- react-native-screens
- ESLint / eslint-config-expo
- @playwright/test

## セットアップ

依存関係をインストールします。

```bash
npm install
```

開発サーバーを起動します。

```bash
npm run start
```

利用できる npm scripts:

```bash
npm run start
npm run android
npm run ios
npm run web
npm run lint
npm run typecheck
```

## RevenueCat / development build note

- IAP checks require a development build.
- Expo Go cannot verify real in-app purchases.
- Use only the RevenueCat Public API key in `EXPO_PUBLIC_REVENUECAT_IOS_API_KEY`.
- Never commit RevenueCat Secret API keys.

## AdMob / ads note

- iOS native App ID: `EXPO_PUBLIC_ADMOB_IOS_APP_ID`
- iOS banner unit ID: `EXPO_PUBLIC_ADMOB_IOS_BANNER_UNIT_ID`
- iOS rewarded unit ID: `EXPO_PUBLIC_ADMOB_IOS_REWARDED_UNIT_ID`
- Development or explicit test mode: `EXPO_PUBLIC_ADMOB_USE_TEST_ADS=true`
- Production ad unit IDs and Google test IDs are separated. If production unit IDs are missing, ad requests are not shown instead of crashing the app.
- Initial release policy is ads enabled without ATT/IDFA tracking. Ad requests specify non-personalized ads where supported.

## 公開ドキュメント

GitHub Pagesで `docs` ディレクトリを公開し、App Store Connectに公開URLを設定します。公開URLはGitHub Pages有効化後に確認します。

- プライバシーポリシー: `docs/privacy-policy.html`
- 日本語利用規約: `docs/terms-ja.html`
- 特定商取引法に基づく表記: `docs/tokushoho.html`
- Apple標準EULA: `https://www.apple.com/legal/internet-services/itunes/dev/stdeula/`
- サポート: `docs/support.html`
- ドキュメント一覧: `docs/index.html`

想定URL:

- Privacy Policy URL: `https://t-ishikawa00.github.io/oshikatsu-manager/privacy-policy.html`
- Support URL: `https://t-ishikawa00.github.io/oshikatsu-manager/support.html`
- Japanese Terms URL: `https://t-ishikawa00.github.io/oshikatsu-manager/terms-ja.html`
- Specified Commercial Transactions Act URL: `https://t-ishikawa00.github.io/oshikatsu-manager/tokushoho.html`

内部メモは `docs/internal/` に分離し、公開導線に混ぜません。

## App Store 提出候補版設定

- 表示名: 推しごと手帳
- 開発用ID / slug: `oshikatsu-manager`
- scheme: `oshikatsumanager`
- iOS bundle identifier: `com.ojip.oshikatsumanager`
- アプリ version: `1.0.0`
- iOS build number: `5`
- iOS tablet support: `false`
- 静的な Expo メタデータは `app.json` で管理します。
- `app.config.ts` は public runtime config とAdMob config plugin設定を注入します。
- `.env` は Git 管理しません。`.env.example` はRevenueCat Public API keyおよびAdMob IDのプレースホルダーとして維持します。
- `expo-image-picker` は写真ライブラリ利用に限定します。カメラとマイクの権限は明示的に無効化しています。
- App icon は `assets/icon.png`、splash image は `assets/splash.png` を使用します。
- splash background color は `#0B0B0C` です。

## 注意事項

- App Store 提出前です
- RevenueCat / IAP導線は本番提出前提です
- 広告SDKは導入済みです
- 応援ポイントは現金交換、外部ギフト券交換、譲渡、換金不可です
- 開発用プラン切替UIは `__DEV__` で隔離済みです

## 今後の予定

提出前に以下を確認します。

- App Store ConnectのApp Privacy回答をRevenueCat / AdMob導入後の実態に合わせる
- App Description末尾にサブスクリプション説明、Apple標準EULA、プライバシーポリシーURLを入れる
- 本番AdMob IDをEAS/App Store提出環境に設定する
- プライバシーポリシー / 利用規約 / 特商法 / サポートURLの公開状態を確認する
