# AGENTS.md

## コミュニケーション方針

- 第三者専門家の視点で、問題点・リスク・判断材料を容赦なく指摘する。
- 要点を簡潔に伝える。
- ビジネスに適した専門用語で対応する。
- 何よりも実用性を重視する。

## 推しごと手帳 v1.1 UI方針

このリポジトリのUI改善では、画像案を完全コピーしない。React Native / Expoで保守しやすく、既存機能を壊さない実装に落とし込む。

- 白ベースにする。
- アクセントはオレンジにする。
- ピンクを主役にしない。
- ベージュ手帳風、紙素材、雑貨風装飾を使わない。
- 親しみやすいが、実用アプリとして信頼感があるUIにする。
- 大企業のコンシューマー向けアプリのように、整理された、毎日使える、迷わない画面にする。
- 装飾より情報設計を優先する。
- カードは白背景 + 薄い枠線を基本にする。
- 影は原則なし。使う場合も極小にする。
- グラデーションは原則使わない。
- 主要CTAは1画面1つだけ濃いオレンジにする。
- サブ操作は白背景 + 薄い枠線にする。
- 空状態には必ず「次に何をすればいいか」を表示する。
- アイコンは線画中心にする。

## UIトークン方針

後続フェーズで `lib/theme/tokens.ts` を以下の方向へ寄せる。

```ts
background: "#FFFDF9"
surface: "#FFFFFF"
surfaceSubtle: "#FFF7F1"
accent: "#F9733D"
accentPressed: "#E8612F"
accentSoft: "#FFF1EA"
border: "#EFE7E1"
text: "#2F2A28"
textSubtle: "#6F6560"
textMuted: "#9B918B"
```

## 角丸方針

推しごと手帳は業務アプリではなく、親しみやすい実用アプリとして設計する。角丸8程度では硬くなりすぎるため、柔らかさを残す。ただし、過度な丸み・雑貨風・ゲーム風にはしない。

```ts
card: 18
cardLarge: 22
button: 14
input: 14
pill: 999
```

## 触ってよい範囲

UI改善フェーズでは、原則として表示層とUIトークンに限定する。

- `lib/theme/tokens.ts`
- `components/ui/*`
- `components/home/*`
- `components/calendar/*`
- `components/report/*`
- `components/benefits/*`
- `components/settings/*`
- `app/(tabs)/*`
- `components/ads/FreePlanBannerAd.tsx` は配置・余白調整のみ

## 絶対に触らないロジック

UI改善では以下を変更しない。

- `store/*` の永続化state
- 保存キー
- データ構造
- `lib/services/revenuecat-client.ts`
- `lib/constants/iap-products.ts`
- `lib/constants/admob.ts`
- `lib/services/admob-client.ts`
- `hooks/use-admob.ts`
- `hooks/use-rewarded-support-point-ad.ts`
- `hooks/use-plan-entitlements.ts`
- `app.config.ts`
- `app.json`
- 購入・復元処理
- 広告視聴によるポイント付与
- Premium / Pro の広告非表示判定
- イベント・支出・グッズ保存処理

## 実装順序

全画面一括改修は禁止。以下の順序で段階的に進める。

1. `tokens.ts` と共通UIコンポーネントを整理する。
2. ホームをパイロット実装する。
3. カレンダーへ展開する。
4. レポートへ展開する。
5. 特典を慎重に改修する。
6. 設定を慎重に改修する。

## 画面別の設計原則

- ホーム: v1.1のパイロット画面。表示中の推し、次の推し活、今月の記録、すぐ記録する、直近の記録を情報階層で整理する。
- カレンダー: 既存の月表示・選択日・追加導線を維持し、見た目と空状態を整える。
- レポート: 月選択、総額、カテゴリ別内訳、イベント別合計を読み取りやすく整理する。
- 特典: 広告視聴CTA、応援ポイント、交換先、プラン説明を誤認なく表示する。ポイントの現金価値なし表現は維持する。
- 設定: プレミアムサービス、アカウント、表示、アプリ情報、広告枠を整理する。課金状態の表現を実態とずらさない。

## 課金・広告・保存処理への注意

- RevenueCat / Apple IAP / AdMob / 応援ポイント / Premium / Pro はUI改善の対象外ロジックとして扱う。
- Free / Premium / Pro の広告表示条件を変更しない。
- 広告が読み込めない場合に、壊れた広告枠やダミー枠を出さない。
- 広告視聴によるポイント付与条件と1日上限を変更しない。
- 購入、復元、商品情報取得、権利判定の文言は、実際の状態と一致させる。
- イベント、支出、グッズの保存処理・データ構造・永続化キーを変更しない。

## 検証項目

UI改善またはルール追加後は、最低限以下を確認する。

```powershell
git status --short
git diff --stat
git diff --check
```

UI実装フェーズでは、追加で以下を確認する。

```powershell
npm run typecheck
npm run lint
```

課金・広告・Expo設定に関わる変更をした場合のみ、以下も確認する。

```powershell
npx expo config --type public
```

## 実装前に固定すべきこと

- オレンジの正式カラーコード
- ピンク系トークンの廃止または用途限定
- カード、ボタン、入力欄、ピルの角丸基準
- 画面ヘッダーのタイトル・説明文・右上アクション形式
- 各画面の主要CTA
- 空状態の文言と次アクション
- 表示中の推しカードの共通仕様
- 広告枠の表示位置と非表示条件
- 特典、Premium、Pro の表現ルール
- v1.1対象範囲を5タブに限定するか、詳細・フォーム・プラン画面まで含めるか
