# ハモソ公式サイトのUI制作資料

公開サイトでは新入生が演奏の雰囲気を知り、見学に進めることを優先する。管理画面では次の担当者が変更結果を判断し、直前の公開を戻せることを優先する。以下は設計・検証の参照先と適用例。

| 参照先 | ハモソでの使いどころ |
| --- | --- |
| [UI UX Pro Max](https://github.com/nextlevelbuilder/ui-ux-pro-max-skill) | 本文はZen Maru Gothic、大見出しはDela Gothic One、英字アクセントはWDXL。新しい画面もこの役割分担から始める。 |
| [Excalidraw](https://github.com/excalidraw/excalidraw) | 写真と見学ボタンの位置をPC・スマホの2枚で比較してから組む。 |
| [shadcn/ui](https://github.com/shadcn-ui/ui) | 写真選択や公開ボタンの部品設計を管理画面のHTMLとCSSに活かす。 |
| [Radix UI](https://github.com/radix-ui/primitives) | ダイアログを追加する際はEsc、フォーカス移動、閉じた後の操作位置を確認する。 |
| [Tailwind CSS](https://github.com/tailwindlabs/tailwindcss) | スマホを起点に、写真と説明を横に置ける幅で2列にする。 |
| [Lucide](https://github.com/lucide-icons/lucide) | 管理画面のアイコンを刷新するときは線幅とサイズを統一する。 |
| [Motion](https://github.com/motiondivision/motion) | 見出しの出現や写真の移動を、その操作の意味が伝わるタイミングで設計する。 |
| [Magic UI](https://github.com/magicuidesign/magicui) | 演奏会告知で短い強調演出を比較する。中央の光や反復する星飾りは使わない。 |
| [Floating UI](https://github.com/floating-ui/floating-ui) | 編集対象の近くに操作メニューを出す場合、画面端とスクロール位置に合わせる。 |
| [cmdk](https://github.com/dip/cmdk) | 編集する文章が増えたら、見出しや本文の一部で候補を検索できる選択欄を検討する。 |
| [Sonner](https://github.com/emilkowalski/sonner) | 公開・復元の進行と結果を区別する。現在は既存のステータス欄で伝える。 |
| [Embla Carousel](https://github.com/davidjerleke/embla-carousel) | 演奏会の写真が複数揃ったら、指で送れるギャラリーを試す。 |
| [dnd kit](https://github.com/clauderic/dnd-kit) | 写真の掲載順を変更する際はドラッグと上下ボタンを併用する。 |
| [Recharts](https://github.com/recharts/recharts) | 推移を見たい運営指標とデータが揃った段階で管理用グラフを検討する。 |
| [Storybook](https://github.com/storybookjs/storybook) | 部品を変更する際は通常・未入力・通信中・エラー・スマホ表示を比較する。 |
| [axe-core](https://github.com/dequelabs/axe-core) | 表示設定と編集フォームの変更時に自動検査を組み合わせる候補。 |
| [Playwright](https://github.com/microsoft/playwright) | 次の回帰テスト候補は「見出し変更→スマホ確認→公開→再読み込み→復元」。試験データで確認する。 |
