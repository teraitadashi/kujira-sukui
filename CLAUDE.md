# Pushとビルドのルール
- 「Pushして」「TestFlightに送って」等の指示があるまでは、ローカルの`git commit`まで。複数の修正は1回にまとめてPushする。
- 通常のpushではビルドしない。TestFlight配信は`ios-testflight`を手動起動（workflow_dispatch）する。`v*`タグは本番リリースのときだけ。
- このブランチは「クジラとシャチすくい」（jp.teraitadashi.kujirasukui2）。`main`は別アプリ「シャチとクジラの育成アクアリウム」（jp.teraitadashi.kujirasukui）。混ぜない。
