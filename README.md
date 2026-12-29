<!-- このファイルは tools/readme.mjs が生成します -->
<a href="https://kumi0708.github.io/game-vfx-lab/"><img src="docs/images/hero.webp" width="100%" alt="12種類の2Dエフェクト"></a>

# Game VFX Lab

**日本語** · [English](README.en.md)

three.js で作られた3Dエフェクト集 [GameDev-AI](https://github.com/csdjk/GameDev-AI) の注目12作品を、**2Dの描画だけ**で作り直した実験室です。3Dモデルもカメラも画像素材も使わず、騎士も草も鏡も、すべてコードで描いています。

### ▶ [ブラウザーで遊ぶ](https://kumi0708.github.io/game-vfx-lab/)

クリックやドラッグで反応します。画面右の「途中の絵を見る」を押すと、法線や距離場など、完成する前の絵に切り替わります。

<table>
<tr>
<td align="center" valign="top" width="25%"><a href="#fx-parallax-foil"><img src="docs/images/thumbs/parallax-foil.webp" width="100%" alt="視差で輝くホロカード"><br><b>視差で輝くホロカード</b></a></td>
<td align="center" valign="top" width="25%"><a href="#fx-interactive-grass"><img src="docs/images/thumbs/interactive-grass.webp" width="100%" alt="草原のインタラクション"><br><b>草原のインタラクション</b></a></td>
<td align="center" valign="top" width="25%"><a href="#fx-vortex-portal"><img src="docs/images/thumbs/vortex-portal.webp" width="100%" alt="渦のポータル"><br><b>渦のポータル</b></a></td>
<td align="center" valign="top" width="25%"><a href="#fx-ember-brand"><img src="docs/images/thumbs/ember-brand.webp" width="100%" alt="炎の刻印と炭化"><br><b>炎の刻印と炭化</b></a></td>
</tr>
<tr>
<td align="center" valign="top" width="25%"><a href="#fx-frost-shatter"><img src="docs/images/thumbs/frost-shatter.webp" width="100%" alt="氷結と砕氷"><br><b>氷結と砕氷</b></a></td>
<td align="center" valign="top" width="25%"><a href="#fx-mirror-fracture"><img src="docs/images/thumbs/mirror-fracture.webp" width="100%" alt="砕ける鏡"><br><b>砕ける鏡</b></a></td>
<td align="center" valign="top" width="25%"><a href="#fx-rift-strike"><img src="docs/images/thumbs/rift-strike.webp" width="100%" alt="次元を裂く雷撃"><br><b>次元を裂く雷撃</b></a></td>
<td align="center" valign="top" width="25%"><a href="#fx-magnetic-aegis"><img src="docs/images/thumbs/magnetic-aegis.webp" width="100%" alt="磁気嵐の盾"><br><b>磁気嵐の盾</b></a></td>
</tr>
<tr>
<td align="center" valign="top" width="25%"><a href="#fx-point-cloud"><img src="docs/images/thumbs/point-cloud.webp" width="100%" alt="人型の点群"><br><b>人型の点群</b></a></td>
<td align="center" valign="top" width="25%"><a href="#fx-astral-seal"><img src="docs/images/thumbs/astral-seal.webp" width="100%" alt="星軌の魔法陣"><br><b>星軌の魔法陣</b></a></td>
<td align="center" valign="top" width="25%"><a href="#fx-snow-trail"><img src="docs/images/thumbs/snow-trail.webp" width="100%" alt="雪に残る足跡"><br><b>雪に残る足跡</b></a></td>
<td align="center" valign="top" width="25%"><a href="#fx-rain-ripples"><img src="docs/images/thumbs/rain-ripples.webp" width="100%" alt="水たまりの波紋"><br><b>水たまりの波紋</b></a></td>
</tr>
</table>

- [2Dだけで立体的に見せる工夫](#2dだけで立体的に見せる工夫)
- [作品ごとの技術](#作品ごとの技術)
- [手元で動かす](#手元で動かす)

## 2Dだけで立体的に見せる工夫

描画には WebGL2 を直接使い、外部ライブラリーは入れていません。GPUへ渡す形は、画面を覆う三角形、2Dの四角形と帯、点だけです。3Dなら当たり前に使う機能を、次のように置き換えています。

| 3Dでの作り方 | ここでの2Dの作り方 | 使っている作品 |
|---|---|---|
| 3Dモデルとライト | 輪郭を「膨張」させて法線マップを作り、光を当てる | [炎の刻印と炭化](#fx-ember-brand)、[磁気嵐の盾](#fx-magnetic-aegis)、[視差で輝くホロカード](#fx-parallax-foil) |
| 奥行きの判定(深度バッファ) | 奥から手前へ、順番に塗り重ねる | [草原のインタラクション](#fx-interactive-grass)、[雪に残る足跡](#fx-snow-trail) |
| カメラを回す | 層ごとに違う量だけ横へずらす、射影変換で台形にする | [渦のポータル](#fx-vortex-portal)、[人型の点群](#fx-point-cloud)、[視差で輝くホロカード](#fx-parallax-foil) |
| 破片のメッシュ | 四角形の中でボロノイのセル1つ分だけを残す | [氷結と砕氷](#fx-frost-shatter)、[砕ける鏡](#fx-mirror-fracture) |
| 床や水面の反射 | 絵を上下に折り返し、ぼかすか波で揺らす | [水たまりの波紋](#fx-rain-ripples)、[渦のポータル](#fx-vortex-portal) |
| 体積のある光 | 同じ絵をずらしながら何度も足す | [星軌の魔法陣](#fx-astral-seal) |
| 床の遠近 | 縦に潰す、走査線ごとに拡大率を変える | [星軌の魔法陣](#fx-astral-seal)、[水たまりの波紋](#fx-rain-ripples) |

### 平面の絵を「膨張」させる

<img src="docs/images/inflate.webp" width="100%" alt="輪郭、距離、高さ、法線、照明の5段階">

左から順に、輪郭 → 縁までの距離 → 高さ → 法線 → 光を当てた完成形です。

1. 兜、肩当て、剣などの部品を、輪郭の点だけで描きます。右半分を書けば、左は反転して作られます。
2. 画素ごとに縁までの距離を求めます(距離変換)。
3. 距離を円弧の式に通すと、縁で落ち込み中央でふくらむ「高さ」になります。金の縁取りや胸当ての段も、この高さに足し引きして彫ります。
4. 隣の画素との高さの差が、面の向き(法線)です。あとは普通のライティングで金属に見えます。

処理は [`src/inflate.js`](src/inflate.js)、騎士の部品表は [`src/art/knight.js`](src/art/knight.js) にあります。同じ騎士の絵を、炎、氷、点群の3作品で使い回しています。

### 1フレームができるまで

<table>
<tr>
<td align="center" valign="top" width="25%"><img src="docs/images/pipe-0.webp" width="100%" alt="1. 主役だけを描く"><br>1. 主役だけを描く</td>
<td align="center" valign="top" width="25%"><img src="docs/images/pipe-1.webp" width="100%" alt="2. 舞台と床の映り込みを足す"><br>2. 舞台と床の映り込みを足す</td>
<td align="center" valign="top" width="25%"><img src="docs/images/pipe-2.webp" width="100%" alt="3. 明るい所をぼかす"><br>3. 明るい所をぼかす</td>
<td align="center" valign="top" width="25%"><img src="docs/images/pipe-3.webp" width="100%" alt="4. 重ねて色を整える"><br>4. 重ねて色を整える</td>
</tr>
</table>

```mermaid
flowchart LR
  A["起動時に描く絵<br/>Canvas 2D"] --> C
  B["毎フレーム更新する画像<br/>温度・波・雪・草の曲がり"] --> C
  C["主役<br/>HDR"] --> D["舞台と反射<br/>HDR"]
  D --> E["ブルーム<br/>6段の縮小と拡大"]
  D --> F["合成<br/>色収差・階調・周辺減光"]
  E --> F --> G["画面"]
```

- 途中の画像は16bit浮動小数で持ちます。1.0を超える明るさが残るので、強い光ほど大きくにじみます。
- 色は「乗算済みアルファ」で書きます。不透明度を0にすれば光の加算、1にすれば普通の重ね塗りになり、炎と鎧を同じ画像に描けます。
- 床の映り込みは、主役の画像を床の線で折り返し、離れるほど広くぼかしたものです。舞台を使う9作品で共通です。
- 草原、雪、雨は舞台を使わず、背景から自分で描きます。

## 作品ごとの技術

動画の下にある小さな絵は、デモの「途中の絵を見る」で切り替わる画面です。

<a id="fx-parallax-foil"></a>

### 視差で輝くホロカード

カードを傾けると絵の層が別々にずれ、虹と金箔が走ります。

<a href="https://kumi0708.github.io/game-vfx-lab/#parallax-foil"><img src="docs/images/fx/parallax-foil.webp" width="640" alt="カードを傾けると絵の層が別々にずれ、虹と金箔が走ります。"></a>

**[ブラウザーで動かす](https://kumi0708.github.io/game-vfx-lab/#parallax-foil)** · 操作: 動かして傾ける / クリックで裏返す · コード: [`src/fx/parallax-foil.js`](src/fx/parallax-foil.js)

<table>
<tr>
<td align="center" valign="top" width="33%"><img src="docs/images/views/parallax-foil-0.webp" width="100%" alt="完成"><br>完成</td>
<td align="center" valign="top" width="33%"><img src="docs/images/views/parallax-foil-1.webp" width="100%" alt="箔の強さ"><br>箔の強さ</td>
<td align="center" valign="top" width="33%"><img src="docs/images/views/parallax-foil-2.webp" width="100%" alt="虹の位相"><br>虹の位相</td>
</tr>
<tr>
<td align="center" valign="top" width="33%"><img src="docs/images/views/parallax-foil-3.webp" width="100%" alt="ラメの小片"><br>ラメの小片</td>
<td align="center" valign="top" width="33%"><img src="docs/images/views/parallax-foil-4.webp" width="100%" alt="金の線画"><br>金の線画</td>
<td align="center" valign="top" width="33%"><img src="docs/images/views/parallax-foil-5.webp" width="100%" alt="射影変換"><br>射影変換</td>
</tr>
</table>

- カードは「長方形を台形へ写す3×3の射影変換」で描きます。シェーダーは画面の点を逆変換してカード上の位置に戻し、そこで絵を読みます。
- 月、金雲、九尾、狐面、枠を別々の平面に分け、傾き × 深さだけ読む位置をずらします。奥の層と手前の層は逆向きに動きます。
- 虹は、カード上の位置と傾きの内積を位相にした余弦波です。ラメはボロノイの小片ごとに向きを持たせ、傾きと一致した瞬間だけ光らせます。

<a id="fx-interactive-grass"></a>

### 草原のインタラクション

旅人が駆けると草が分かれ、通り過ぎるとゆっくり起き上がります。

<a href="https://kumi0708.github.io/game-vfx-lab/#interactive-grass"><img src="docs/images/fx/interactive-grass.webp" width="640" alt="旅人が駆けると草が分かれ、通り過ぎるとゆっくり起き上がります。"></a>

**[ブラウザーで動かす](https://kumi0708.github.io/game-vfx-lab/#interactive-grass)** · 操作: ポインターへ走る / 押している間は草をかき分ける · コード: [`src/fx/interactive-grass.js`](src/fx/interactive-grass.js)

<table>
<tr>
<td align="center" valign="top" width="33%"><img src="docs/images/views/interactive-grass-0.webp" width="100%" alt="完成"><br>完成</td>
<td align="center" valign="top" width="33%"><img src="docs/images/views/interactive-grass-1.webp" width="100%" alt="奥行きの順番"><br>奥行きの順番</td>
<td align="center" valign="top" width="33%"><img src="docs/images/views/interactive-grass-2.webp" width="100%" alt="曲げマップ"><br>曲げマップ</td>
</tr>
<tr>
<td align="center" valign="top" width="33%"><img src="docs/images/views/interactive-grass-3.webp" width="100%" alt="突風"><br>突風</td>
</tr>
</table>

- 草は1本ずつ、二次曲線で曲がる12頂点の2Dの帯です。同じ帯を番号だけ変えて繰り返すインスタンス描画で、3万本を並べます。
- 深度バッファは使いません。通し番号がそのまま「奥から手前」の順になるよう並べ、旅人や木は番号の途中に挟んで前後を作ります。
- 足元の押し出しは384×240の「曲げマップ」に書き込みます。値は時間とともに減衰するので、通った跡がしばらく残ります。

<a id="fx-vortex-portal"></a>

### 渦のポータル

星屑が、ねじれた光の輪の奥へ吸い込まれていきます。

<a href="https://kumi0708.github.io/game-vfx-lab/#vortex-portal"><img src="docs/images/fx/vortex-portal.webp" width="640" alt="星屑が、ねじれた光の輪の奥へ吸い込まれていきます。"></a>

**[ブラウザーで動かす](https://kumi0708.github.io/game-vfx-lab/#vortex-portal)** · 操作: 左右にドラッグして向きを変える · コード: [`src/fx/vortex-portal.js`](src/fx/vortex-portal.js)

<table>
<tr>
<td align="center" valign="top" width="33%"><img src="docs/images/views/vortex-portal-0.webp" width="100%" alt="完成"><br>完成</td>
<td align="center" valign="top" width="33%"><img src="docs/images/views/vortex-portal-1.webp" width="100%" alt="対数らせん"><br>対数らせん</td>
<td align="center" valign="top" width="33%"><img src="docs/images/views/vortex-portal-2.webp" width="100%" alt="筋のノイズ"><br>筋のノイズ</td>
</tr>
<tr>
<td align="center" valign="top" width="33%"><img src="docs/images/views/vortex-portal-3.webp" width="100%" alt="内側の4層"><br>内側の4層</td>
<td align="center" valign="top" width="33%"><img src="docs/images/views/vortex-portal-4.webp" width="100%" alt="光の輪"><br>光の輪</td>
</tr>
</table>

- 角度に「ねじれ × log(半径)」を足すと、直線の縞が対数らせんになります。角度は単位ベクトルでノイズへ渡し、継ぎ目を消しています。
- 内側は同じ模様を4枚重ねたものです。奥の層ほど小さく、向きを変えたときに大きくずらすことで、穴の深さを感じさせます。
- 横向きの姿は、x座標をcosで割って潰しただけです。塵も同じらせんの式に乗せ、中心へ落とします。

<a id="fx-ember-brand"></a>

### 炎の刻印と炭化

足元から火が登り、鎧は赤く脈打つひび割れだらけの炭になります。

<a href="https://kumi0708.github.io/game-vfx-lab/#ember-brand"><img src="docs/images/fx/ember-brand.webp" width="640" alt="足元から火が登り、鎧は赤く脈打つひび割れだらけの炭になります。"></a>

**[ブラウザーで動かす](https://kumi0708.github.io/game-vfx-lab/#ember-brand)** · 操作: 押したままなぞると火を描ける · コード: [`src/fx/ember-brand.js`](src/fx/ember-brand.js)

<table>
<tr>
<td align="center" valign="top" width="33%"><img src="docs/images/views/ember-brand-0.webp" width="100%" alt="完成"><br>完成</td>
<td align="center" valign="top" width="33%"><img src="docs/images/views/ember-brand-1.webp" width="100%" alt="ひび割れの距離"><br>ひび割れの距離</td>
<td align="center" valign="top" width="33%"><img src="docs/images/views/ember-brand-2.webp" width="100%" alt="温度場"><br>温度場</td>
</tr>
<tr>
<td align="center" valign="top" width="33%"><img src="docs/images/views/ember-brand-3.webp" width="100%" alt="炎だけ"><br>炎だけ</td>
</tr>
</table>

- 炎は粒子ではなく、2Dの温度の画像です。前フレームの温度を渦と上昇気流で運び、冷ましながら次の画像へ書き込みます。
- 熱源は、騎士の輪郭までの距離が0に近い画素です。そのため炎が体の形に沿って立ち上がります。
- ぼけた温度場を細かいノイズで削って炎の舌を出し、温度を赤 → 橙 → 白の色に置き換えます。炭のひびはボロノイの辺までの距離です。

<a id="fx-frost-shatter"></a>

### 氷結と砕氷

足元から全身を氷が覆い、胸のひびから一気に砕け散ります。

<a href="https://kumi0708.github.io/game-vfx-lab/#frost-shatter"><img src="docs/images/fx/frost-shatter.webp" width="640" alt="足元から全身を氷が覆い、胸のひびから一気に砕け散ります。"></a>

**[ブラウザーで動かす](https://kumi0708.github.io/game-vfx-lab/#frost-shatter)** · 操作: クリックで砕く / もう一度で凍らせる · コード: [`src/fx/frost-shatter.js`](src/fx/frost-shatter.js)

<table>
<tr>
<td align="center" valign="top" width="33%"><img src="docs/images/views/frost-shatter-0.webp" width="100%" alt="完成"><br>完成</td>
<td align="center" valign="top" width="33%"><img src="docs/images/views/frost-shatter-1.webp" width="100%" alt="騎士の法線"><br>騎士の法線</td>
<td align="center" valign="top" width="33%"><img src="docs/images/views/frost-shatter-2.webp" width="100%" alt="氷のセル"><br>氷のセル</td>
</tr>
<tr>
<td align="center" valign="top" width="33%"><img src="docs/images/views/frost-shatter-3.webp" width="100%" alt="面の向き"><br>面の向き</td>
</tr>
</table>

- ボロノイのセルごとに、中心が騎士の輪郭に近いかを判定します。画素単位ではなくセル単位で決めるので、氷の輪郭が角ばります。
- セルごとに違う傾きを与えて照らし、その傾きの分だけ中の騎士の絵をずらして読むと、屈折して見えます。
- 砕ける瞬間の絵を1枚保存し、「セル1つ = 四角形1枚」で切り分けます。片方の軸をcosで縮めると、平らな絵が裏返りながら飛びます。

<a id="fx-mirror-fracture"></a>

### 砕ける鏡

月夜の湖を映した鏡が割れ、奥から別の宇宙が現れます。

<a href="https://kumi0708.github.io/game-vfx-lab/#mirror-fracture"><img src="docs/images/fx/mirror-fracture.webp" width="640" alt="月夜の湖を映した鏡が割れ、奥から別の宇宙が現れます。"></a>

**[ブラウザーで動かす](https://kumi0708.github.io/game-vfx-lab/#mirror-fracture)** · 操作: 鏡をクリックした場所から割れる / もう一度で巻き戻す · コード: [`src/fx/mirror-fracture.js`](src/fx/mirror-fracture.js)

<table>
<tr>
<td align="center" valign="top" width="33%"><img src="docs/images/views/mirror-fracture-0.webp" width="100%" alt="完成"><br>完成</td>
<td align="center" valign="top" width="33%"><img src="docs/images/views/mirror-fracture-1.webp" width="100%" alt="映っている絵"><br>映っている絵</td>
<td align="center" valign="top" width="33%"><img src="docs/images/views/mirror-fracture-2.webp" width="100%" alt="破片の分割"><br>破片の分割</td>
</tr>
</table>

- 割れ方は、衝突点を囲む6重の輪に置いた72個の種点で決まります。中心ほど種が密なので、破片は中心で細かく外側で大きくなります。
- 破片1枚は四角形1枚です。自分の種が最も近い画素だけを残し、縁までの距離でガラスの断面を光らせます。
- 破片の位置は時刻だけの式で求めます。だから時刻を0へ戻すだけで、割れた鏡が正確に元へ組み上がります。

<a id="fx-rift-strike"></a>

### 次元を裂く雷撃

紫の一閃が空間を切り開き、裂け目の奥に惑星が浮かびます。

<a href="https://kumi0708.github.io/game-vfx-lab/#rift-strike"><img src="docs/images/fx/rift-strike.webp" width="640" alt="紫の一閃が空間を切り開き、裂け目の奥に惑星が浮かびます。"></a>

**[ブラウザーで動かす](https://kumi0708.github.io/game-vfx-lab/#rift-strike)** · 操作: ドラッグした向きに斬る · コード: [`src/fx/rift-strike.js`](src/fx/rift-strike.js)

<table>
<tr>
<td align="center" valign="top" width="33%"><img src="docs/images/views/rift-strike-0.webp" width="100%" alt="完成"><br>完成</td>
<td align="center" valign="top" width="33%"><img src="docs/images/views/rift-strike-1.webp" width="100%" alt="裂け目の距離場"><br>裂け目の距離場</td>
<td align="center" valign="top" width="33%"><img src="docs/images/views/rift-strike-2.webp" width="100%" alt="窓の奥"><br>窓の奥</td>
</tr>
</table>

- 裂け目は、細長いレンズ形の距離場です。長さ方向のノイズで縁をぎざぎざにし、内側だけに別の絵を描く「窓」として使います。
- 奥の星雲、星、惑星は、ポインターに対する動きの量を変えています。惑星の環は、球の後ろと前の2回に分けて重ねます。
- 稲妻は、線分の中点を横へずらす処理を6回繰り返した折れ線です。1区間を1枚の四角形にし、線までの距離で芯とにじみを描きます。

<a id="fx-magnetic-aegis"></a>

### 磁気嵐の盾

光の槍が当たるたび、装甲板が弾けて磁力で戻ります。

<a href="https://kumi0708.github.io/game-vfx-lab/#magnetic-aegis"><img src="docs/images/fx/magnetic-aegis.webp" width="640" alt="光の槍が当たるたび、装甲板が弾けて磁力で戻ります。"></a>

**[ブラウザーで動かす](https://kumi0708.github.io/game-vfx-lab/#magnetic-aegis)** · 操作: 盾をクリックした場所へ撃ち込む(3発に1発は強打) · コード: [`src/fx/magnetic-aegis.js`](src/fx/magnetic-aegis.js)

<table>
<tr>
<td align="center" valign="top" width="33%"><img src="docs/images/views/magnetic-aegis-0.webp" width="100%" alt="完成"><br>完成</td>
<td align="center" valign="top" width="33%"><img src="docs/images/views/magnetic-aegis-1.webp" width="100%" alt="板の法線"><br>板の法線</td>
<td align="center" valign="top" width="33%"><img src="docs/images/views/magnetic-aegis-2.webp" width="100%" alt="六角の力場"><br>六角の力場</td>
</tr>
</table>

- 11枚の装甲板は、多角形を「膨張」させて溝と縁取りを彫った絵です。1枚の画像に並べておき、板ごとに四角形で貼ります。
- 板はそれぞれ減衰の弱い2Dのバネを持ちます。着弾点に近いほど強く押されるので、当たった場所から順に弾けます。
- 板を回すと法線も同じ角度だけ回します。核と着弾点の光の向きが正しく変わり、平らな絵が金属に見えます。

<a id="fx-point-cloud"></a>

### 人型の点群

3万個の光点が騎士を形づくり、風にほどけて流れます。

<a href="https://kumi0708.github.io/game-vfx-lab/#point-cloud"><img src="docs/images/fx/point-cloud.webp" width="640" alt="3万個の光点が騎士を形づくり、風にほどけて流れます。"></a>

**[ブラウザーで動かす](https://kumi0708.github.io/game-vfx-lab/#point-cloud)** · 操作: 動かして向きを変える / クリックで爆散 · コード: [`src/fx/point-cloud.js`](src/fx/point-cloud.js)

<table>
<tr>
<td align="center" valign="top" width="33%"><img src="docs/images/views/point-cloud-0.webp" width="100%" alt="完成"><br>完成</td>
<td align="center" valign="top" width="33%"><img src="docs/images/views/point-cloud-1.webp" width="100%" alt="点の濃さ"><br>点の濃さ</td>
</tr>
</table>

- 点は騎士の絵から乱数で拾います。法線の傾きが急な画素ほど選ばれやすいので、輪郭や鎧の継ぎ目に点が集まります。
- 点は「膨張」で得た高さも持ちます。高さ × 振り角だけ横へずらすと、3Dモデルなしで厚みが見えます。
- 一部の点は回転するノイズの流れに乗って体を離れます。動きはすべて頂点シェーダーの式で、CPUは毎フレーム何も計算しません。

<a id="fx-astral-seal"></a>

### 星軌の魔法陣

三重の輪が逆向きに回り、線そのものから光の柱が立ち上がります。

<a href="https://kumi0708.github.io/game-vfx-lab/#astral-seal"><img src="docs/images/fx/astral-seal.webp" width="640" alt="三重の輪が逆向きに回り、線そのものから光の柱が立ち上がります。"></a>

**[ブラウザーで動かす](https://kumi0708.github.io/game-vfx-lab/#astral-seal)** · 操作: クリックで発動し直す · コード: [`src/fx/astral-seal.js`](src/fx/astral-seal.js)

<table>
<tr>
<td align="center" valign="top" width="33%"><img src="docs/images/views/astral-seal-0.webp" width="100%" alt="完成"><br>完成</td>
<td align="center" valign="top" width="33%"><img src="docs/images/views/astral-seal-1.webp" width="100%" alt="線画(RGB = 3つの輪)"><br>線画(RGB = 3つの輪)</td>
<td align="center" valign="top" width="33%"><img src="docs/images/views/astral-seal-2.webp" width="100%" alt="床へ潰した絵"><br>床へ潰した絵</td>
</tr>
<tr>
<td align="center" valign="top" width="33%"><img src="docs/images/views/astral-seal-3.webp" width="100%" alt="光の柱"><br>光の柱</td>
</tr>
</table>

- 魔法陣は起動時に描く1枚の線画です。外輪、中輪、内輪を赤、緑、青に分けて収め、色ごとに違う速さで回します。
- 床に寝かせる処理は、縦方向を潰すだけです。
- 光の柱は、同じ絵を上へ少しずつずらしながら28回足したものです。線のある所からだけ光が伸びるので、模様と柱がぴたりと合います。

<a id="fx-snow-trail"></a>

### 雪に残る足跡

雪原を駆けると深い溝と足跡が残り、降る雪が少しずつ埋めていきます。

<a href="https://kumi0708.github.io/game-vfx-lab/#snow-trail"><img src="docs/images/fx/snow-trail.webp" width="640" alt="雪原を駆けると深い溝と足跡が残り、降る雪が少しずつ埋めていきます。"></a>

**[ブラウザーで動かす](https://kumi0708.github.io/game-vfx-lab/#snow-trail)** · 操作: ポインターへ走る · コード: [`src/fx/snow-trail.js`](src/fx/snow-trail.js)

<table>
<tr>
<td align="center" valign="top" width="33%"><img src="docs/images/views/snow-trail-0.webp" width="100%" alt="完成"><br>完成</td>
<td align="center" valign="top" width="33%"><img src="docs/images/views/snow-trail-1.webp" width="100%" alt="へこみと盛り上がり"><br>へこみと盛り上がり</td>
<td align="center" valign="top" width="33%"><img src="docs/images/views/snow-trail-2.webp" width="100%" alt="雪面の法線"><br>雪面の法線</td>
</tr>
</table>

- 雪面は、へこみと盛り上がりを書き込む1枚の画像です。移動した線分までの距離で溝を掘り、その両脇を盛り上げます。
- 高さの傾きから法線を作り、光の方向へ8歩たどって高さを比べると、溝の中に影が落ちます。
- 木や柵の長い影は、同じ絵を横に倒して描いた「せん断」です。きらめきは粒ごとに決めた角度が合った瞬間だけ光ります。

<a id="fx-rain-ripples"></a>

### 水たまりの波紋

夜の路地の石畳に店の灯りが映り、雨粒の波紋で揺れます。

<a href="https://kumi0708.github.io/game-vfx-lab/#rain-ripples"><img src="docs/images/fx/rain-ripples.webp" width="640" alt="夜の路地の石畳に店の灯りが映り、雨粒の波紋で揺れます。"></a>

**[ブラウザーで動かす](https://kumi0708.github.io/game-vfx-lab/#rain-ripples)** · 操作: クリックで大きな波紋 / なぞると航跡 · コード: [`src/fx/rain-ripples.js`](src/fx/rain-ripples.js)

<table>
<tr>
<td align="center" valign="top" width="33%"><img src="docs/images/views/rain-ripples-0.webp" width="100%" alt="完成"><br>完成</td>
<td align="center" valign="top" width="33%"><img src="docs/images/views/rain-ripples-1.webp" width="100%" alt="波の高さ"><br>波の高さ</td>
<td align="center" valign="top" width="33%"><img src="docs/images/views/rain-ripples-2.webp" width="100%" alt="石の高さと水面"><br>石の高さと水面</td>
</tr>
<tr>
<td align="center" valign="top" width="33%"><img src="docs/images/views/rain-ripples-3.webp" width="100%" alt="水面の映り込み"><br>水面の映り込み</td>
</tr>
</table>

- 波紋は、波動方程式を2枚の画像で交互に解いたものです。縦の伝わりを遅くしているので、輪が自然に寝た楕円になります。
- 映り込みは、店並みの絵を接地線で上下に折り返して読むだけです。波の傾きの分だけ読む位置をずらすと、灯りが揺れます。
- 石畳は、走査線ごとに拡大率を変えて奥へ寝かせています。石の高さが水位より低い所だけが水たまりになります。

## 手元で動かす

ビルドは不要です。Node.js があれば次の1行で動きます。

```bash
node tools/serve.mjs 8123
```

`http://127.0.0.1:8123/` を開いてください。WebGL2 に対応したブラウザーが必要です。

| キー | 動作 |
|---|---|
| ← → | 作品を切り替える |
| Space | 発動する |
| 1–6 | 完成 / 途中の絵 |
| R · P · H | 最初から · 一時停止 · 画面だけ表示 |

### ファイル構成

```text
src/gl.js         WebGL2 の薄いラッパー
src/glsl.js       共通のノイズ、ボロノイ、距離関数
src/inflate.js    輪郭から法線マップを作る
src/stage.js      舞台と床の映り込み
src/post.js       ブルームと仕上げ
src/bolt.js       稲妻
src/art/          騎士、旅人、狐面、魔法陣、風景
src/fx/           12作品(1作品1ファイル)
tools/            ローカルサーバー、README と画像の生成
```

## 出典とライセンス

題材は [csdjk/GameDev-AI](https://github.com/csdjk/GameDev-AI)(MIT License)の「注目のエフェクト」12作品です。元のコードと素材は使わず、すべて新しく書きました。ホロカードの狐面、騎士、旅人はこのリポジトリのオリジナルです。

[MIT License](LICENSE)
