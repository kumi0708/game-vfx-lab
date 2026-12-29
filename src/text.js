// 画面と README の両方で使う文章。[日本語, English]
export const ORDER = ['parallax-foil', 'interactive-grass', 'vortex-portal', 'ember-brand', 'frost-shatter', 'mirror-fracture', 'rift-strike', 'magnetic-aegis', 'point-cloud', 'astral-seal', 'snow-trail', 'rain-ripples'];

export const FX = {
  'parallax-foil': {
    name: ['視差で輝くホロカード', 'Holographic Parallax Card'],
    lead: ['カードを傾けると絵の層が別々にずれ、虹と金箔が走ります。', 'Tilt the card: the layers slide apart while rainbow and gold foil race across it.'],
    use: ['動かして傾ける / クリックで裏返す', 'Move to tilt / click to flip'],
    params: { depth: ['層の深さ', 'Layer depth'], foil: ['虹の強さ', 'Rainbow foil'], glitter: ['ラメ', 'Glitter'], tilt: ['傾き', 'Tilt'] },
    views: [['箔の強さ', 'Foil mask'], ['虹の位相', 'Rainbow phase'], ['ラメの小片', 'Glitter flakes'], ['金の線画', 'Gold line art'], ['射影変換', 'Homography']],
    tech: [
      ['カードは「長方形を台形へ写す3×3の射影変換」で描きます。シェーダーは画面の点を逆変換してカード上の位置に戻し、そこで絵を読みます。', 'The card is a 3×3 homography that maps a rectangle to a trapezoid. The shader inverts it to turn each screen point back into a card position, then samples the art there.'],
      ['月、金雲、九尾、狐面、枠を別々の平面に分け、傾き × 深さだけ読む位置をずらします。奥の層と手前の層は逆向きに動きます。', 'Moon, clouds, nine tails, mask and frame are separate planes. Each lookup shifts by tilt × depth, so near and far layers move in opposite directions.'],
      ['虹は、カード上の位置と傾きの内積を位相にした余弦波です。ラメはボロノイの小片ごとに向きを持たせ、傾きと一致した瞬間だけ光らせます。', 'The rainbow is a cosine palette whose phase is position plus tilt. For the glitter, every Voronoi flake has its own direction and lights up only when the tilt matches.'],
    ],
  },
  'interactive-grass': {
    name: ['草原のインタラクション', 'Interactive Meadow'],
    lead: ['旅人が駆けると草が分かれ、通り過ぎるとゆっくり起き上がります。', 'Grass parts around the runner and slowly stands back up.'],
    use: ['ポインターへ走る / 押している間は草をかき分ける', 'The runner follows the pointer / hold to part the grass'],
    params: { blades: ['草の本数', 'Blades'], wind: ['風', 'Wind'], rise: ['起き上がる秒数', 'Recovery time'], radius: ['踏む広さ', 'Trample radius'] },
    views: [['奥行きの順番', 'Depth order'], ['曲げマップ', 'Bend map'], ['突風', 'Gusts']],
    tech: [
      ['草は1本ずつ、二次曲線で曲がる12頂点の2Dの帯です。同じ帯を番号だけ変えて繰り返すインスタンス描画で、3万本を並べます。', 'Each blade is a 12-vertex 2D ribbon bent along a quadratic curve, and instancing draws tens of thousands of them.'],
      ['深度バッファは使いません。通し番号がそのまま「奥から手前」の順になるよう並べ、旅人や木は番号の途中に挟んで前後を作ります。', 'There is no depth buffer. Blade index equals back-to-front order, so the runner and trees are simply drawn in between two index ranges.'],
      ['足元の押し出しは384×240の「曲げマップ」に書き込みます。値は時間とともに減衰するので、通った跡がしばらく残ります。', 'Footfalls push vectors into a 384×240 bend map. The values decay over time, which leaves a trail that recovers.'],
    ],
  },
  'vortex-portal': {
    name: ['渦のポータル', 'Vortex Portal'],
    lead: ['星屑が、ねじれた光の輪の奥へ吸い込まれていきます。', 'Stardust spirals through a twisted ring of light.'],
    use: ['左右にドラッグして向きを変える', 'Drag sideways to turn it'],
    params: { open: ['開き具合', 'Aperture'], twist: ['ねじれ', 'Twist'], speed: ['回転', 'Spin'], suck: ['吸い込み', 'Inflow'] },
    views: [['対数らせん', 'Log spiral'], ['筋のノイズ', 'Streak noise'], ['内側の4層', 'Inner layers'], ['光の輪', 'Rim']],
    tech: [
      ['角度に「ねじれ × log(半径)」を足すと、直線の縞が対数らせんになります。角度は単位ベクトルでノイズへ渡し、継ぎ目を消しています。', 'Adding twist × log(radius) to the angle turns straight streaks into a logarithmic spiral. The angle enters the noise as a unit vector, so there is no seam.'],
      ['内側は同じ模様を4枚重ねたものです。奥の層ほど小さく、向きを変えたときに大きくずらすことで、穴の深さを感じさせます。', 'The inside is four copies of that pattern. Deeper layers are smaller and shift further when the portal turns, which reads as depth.'],
      ['横向きの姿は、x座標をcosで割って潰しただけです。塵も同じらせんの式に乗せ、中心へ落とします。', 'The side view just divides x by a cosine. Dust particles ride the same spiral equation toward the centre.'],
    ],
  },
  'ember-brand': {
    name: ['炎の刻印と炭化', 'Ember Brand'],
    lead: ['足元から火が登り、鎧は赤く脈打つひび割れだらけの炭になります。', 'Fire climbs the knight and leaves charcoal with glowing, pulsing cracks.'],
    use: ['押したままなぞると火を描ける', 'Hold and drag to paint with fire'],
    params: { burn: ['燃える範囲', 'Burn height'], heat: ['火力', 'Heat'], wind: ['風', 'Wind'], auto: ['自動で往復 (0/1)', 'Auto cycle (0/1)'] },
    views: [['ひび割れの距離', 'Crack distance'], ['温度場', 'Temperature field'], ['炎だけ', 'Flames only']],
    tech: [
      ['炎は粒子ではなく、2Dの温度の画像です。前フレームの温度を渦と上昇気流で運び、冷ましながら次の画像へ書き込みます。', 'The fire is a 2D temperature image, not particles. Each frame carries the previous temperature along swirls and updraft, cools it and writes it back.'],
      ['熱源は、騎士の輪郭までの距離が0に近い画素です。そのため炎が体の形に沿って立ち上がります。', 'Heat is injected where the distance to the silhouette is near zero, so flames hug the body.'],
      ['ぼけた温度場を細かいノイズで削って炎の舌を出し、温度を赤 → 橙 → 白の色に置き換えます。炭のひびはボロノイの辺までの距離です。', 'Fine noise erodes the soft field into flame tongues, then a ramp maps heat from red to orange to white. The cracks are distances to Voronoi edges.'],
    ],
  },
  'frost-shatter': {
    name: ['氷結と砕氷', 'Frost Shatter'],
    lead: ['足元から全身を氷が覆い、胸のひびから一気に砕け散ります。', 'Ice climbs from the feet, cracks at the chest and bursts apart.'],
    use: ['クリックで砕く / もう一度で凍らせる', 'Click to shatter / click again to refreeze'],
    params: { thick: ['氷の厚み', 'Thickness'], force: ['飛び散る力', 'Burst force'], freeze: ['凍る秒数', 'Freeze time'], slow: ['再生速度', 'Playback speed'] },
    views: [['騎士の法線', 'Knight normals'], ['氷のセル', 'Ice cells'], ['面の向き', 'Facet normals']],
    tech: [
      ['ボロノイのセルごとに、中心が騎士の輪郭に近いかを判定します。画素単位ではなくセル単位で決めるので、氷の輪郭が角ばります。', 'Each Voronoi cell is tested by its centre’s distance to the knight. Deciding per cell instead of per pixel gives the ice its angular outline.'],
      ['セルごとに違う傾きを与えて照らし、その傾きの分だけ中の騎士の絵をずらして読むと、屈折して見えます。', 'Every cell gets its own tilt for lighting. Offsetting the lookup of the knight by that tilt reads as refraction.'],
      ['砕ける瞬間の絵を1枚保存し、「セル1つ = 四角形1枚」で切り分けます。片方の軸をcosで縮めると、平らな絵が裏返りながら飛びます。', 'At the burst the ice image is saved and cut into one quad per cell. Scaling one axis by a cosine makes the flat pieces tumble.'],
    ],
  },
  'mirror-fracture': {
    name: ['砕ける鏡', 'Mirror Fracture'],
    lead: ['月夜の湖を映した鏡が割れ、奥から別の宇宙が現れます。', 'A mirror of a moonlit lake breaks open onto another universe.'],
    use: ['鏡をクリックした場所から割れる / もう一度で巻き戻す', 'Click where it should break / click again to rewind'],
    params: { force: ['飛び散る力', 'Burst force'], slow: ['再生速度', 'Playback speed'], hold: ['割れている秒数', 'Hold time'], calm: ['静かな秒数', 'Calm time'] },
    views: [['映っている絵', 'Reflected image'], ['破片の分割', 'Shard cells']],
    tech: [
      ['割れ方は、衝突点を囲む6重の輪に置いた72個の種点で決まります。中心ほど種が密なので、破片は中心で細かく外側で大きくなります。', 'Seventy-two seeds on six rings around the impact define the break. Seeds are dense near the centre, so shards are small there and large outside.'],
      ['破片1枚は四角形1枚です。自分の種が最も近い画素だけを残し、縁までの距離でガラスの断面を光らせます。', 'One shard is one quad. It keeps only the pixels closest to its own seed, and the distance to its edge lights the glass rim.'],
      ['破片の位置は時刻だけの式で求めます。だから時刻を0へ戻すだけで、割れた鏡が正確に元へ組み上がります。', 'Shard positions are a pure function of time, so running the clock back to zero reassembles the mirror exactly.'],
    ],
  },
  'rift-strike': {
    name: ['次元を裂く雷撃', 'Rift Strike'],
    lead: ['紫の一閃が空間を切り開き、裂け目の奥に惑星が浮かびます。', 'A violet slash tears space open to reveal a ringed planet.'],
    use: ['ドラッグした向きに斬る', 'Drag to slash in that direction'],
    params: { width: ['裂け目の幅', 'Width'], length: ['長さ', 'Length'], bolts: ['稲妻', 'Lightning'], hold: ['開いている秒数', 'Hold time'] },
    views: [['裂け目の距離場', 'Rift distance field'], ['窓の奥', 'Inside the window']],
    tech: [
      ['裂け目は、細長いレンズ形の距離場です。長さ方向のノイズで縁をぎざぎざにし、内側だけに別の絵を描く「窓」として使います。', 'The rift is a lens-shaped distance field. Noise along its length roughens the edge, and it acts as a window onto a second image.'],
      ['奥の星雲、星、惑星は、ポインターに対する動きの量を変えています。惑星の環は、球の後ろと前の2回に分けて重ねます。', 'Nebula, stars and planet move by different amounts with the pointer. The ring is drawn in two halves, behind and in front of the planet.'],
      ['稲妻は、線分の中点を横へずらす処理を6回繰り返した折れ線です。1区間を1枚の四角形にし、線までの距離で芯とにじみを描きます。', 'Lightning is a line whose midpoints are displaced six times over. Every segment is one quad, with core and glow taken from the distance to the line.'],
    ],
  },
  'magnetic-aegis': {
    name: ['磁気嵐の盾', 'Magnetic Aegis'],
    lead: ['光の槍が当たるたび、装甲板が弾けて磁力で戻ります。', 'Each lance of light blasts the armour plates out, and magnetism pulls them home.'],
    use: ['盾をクリックした場所へ撃ち込む(3発に1発は強打)', 'Click to strike the shield (every third hit is heavy)'],
    params: { power: ['出力', 'Power'], kick: ['弾ける量', 'Kick'], spring: ['戻る強さ', 'Spring'], bolts: ['稲妻', 'Lightning'] },
    views: [['板の法線', 'Plate normals'], ['六角の力場', 'Hex field']],
    tech: [
      ['11枚の装甲板は、多角形を「膨張」させて溝と縁取りを彫った絵です。1枚の画像に並べておき、板ごとに四角形で貼ります。', 'The eleven plates are inflated polygons with carved grooves and trim, packed into one atlas and drawn as one quad each.'],
      ['板はそれぞれ減衰の弱い2Dのバネを持ちます。着弾点に近いほど強く押されるので、当たった場所から順に弾けます。', 'Every plate has its own lightly damped 2D spring. The push is stronger near the impact, so plates nearest the hit jump most.'],
      ['板を回すと法線も同じ角度だけ回します。核と着弾点の光の向きが正しく変わり、平らな絵が金属に見えます。', 'When a plate rotates, its normals rotate too. Light from the core and the impact stays consistent, so flat art reads as metal.'],
    ],
  },
  'point-cloud': {
    name: ['人型の点群', 'Point-Cloud Knight'],
    lead: ['3万個の光点が騎士を形づくり、風にほどけて流れます。', 'Thirty thousand points of light form a knight and drift away on the wind.'],
    use: ['動かして向きを変える / クリックで爆散', 'Move to turn / click to scatter'],
    params: { flow: ['ほどける量', 'Drift'], sway: ['厚み', 'Thickness'], size: ['点の大きさ', 'Point size'], count: ['点の数', 'Points'] },
    views: [['点の濃さ', 'Point weights']],
    tech: [
      ['点は騎士の絵から乱数で拾います。法線の傾きが急な画素ほど選ばれやすいので、輪郭や鎧の継ぎ目に点が集まります。', 'Points are sampled at random from the knight. Pixels with steep normals are more likely to be picked, so points gather on contours and seams.'],
      ['点は「膨張」で得た高さも持ちます。高さ × 振り角だけ横へずらすと、3Dモデルなしで厚みが見えます。', 'Each point also keeps the inflated height. Shifting x by height × sway shows volume without a 3D model.'],
      ['一部の点は回転するノイズの流れに乗って体を離れます。動きはすべて頂点シェーダーの式で、CPUは毎フレーム何も計算しません。', 'Some points leave the body on a curl-noise flow. All motion is an equation in the vertex shader, with no per-point CPU work.'],
    ],
  },
  'astral-seal': {
    name: ['星軌の魔法陣', 'Astral Seal'],
    lead: ['三重の輪が逆向きに回り、線そのものから光の柱が立ち上がります。', 'Three counter-rotating rings raise pillars of light from their own lines.'],
    use: ['クリックで発動し直す', 'Click to cast again'],
    params: { pillar: ['光の柱', 'Pillars'], spin: ['回転', 'Spin'], tilt: ['見下ろす角度', 'View angle'], hold: ['維持する秒数', 'Hold time'] },
    views: [['線画(RGB = 3つの輪)', 'Line art (RGB = 3 rings)'], ['床へ潰した絵', 'Squashed to the floor'], ['光の柱', 'Pillars only']],
    tech: [
      ['魔法陣は起動時に描く1枚の線画です。外輪、中輪、内輪を赤、緑、青に分けて収め、色ごとに違う速さで回します。', 'The seal is one line drawing made at start-up. Outer, middle and inner rings live in red, green and blue, and each channel spins at its own speed.'],
      ['床に寝かせる処理は、縦方向を潰すだけです。', 'Laying it on the floor is just a vertical squash.'],
      ['光の柱は、同じ絵を上へ少しずつずらしながら28回足したものです。線のある所からだけ光が伸びるので、模様と柱がぴたりと合います。', 'The pillars add up 28 copies of the same drawing, each shifted a little higher. Light rises only from the lines, so it matches the pattern exactly.'],
    ],
  },
  'snow-trail': {
    name: ['雪に残る足跡', 'Snow Trail'],
    lead: ['雪原を駆けると深い溝と足跡が残り、降る雪が少しずつ埋めていきます。', 'Running carves a trench and footprints that falling snow slowly fills.'],
    use: ['ポインターへ走る', 'The runner follows the pointer'],
    params: { depth: ['雪の深さ', 'Depth'], fill: ['埋まる速さ', 'Refill'], dusk: ['夕暮れ', 'Dusk'], fall: ['降る雪', 'Snowfall'] },
    views: [['へこみと盛り上がり', 'Carve and rim'], ['雪面の法線', 'Snow normals']],
    tech: [
      ['雪面は、へこみと盛り上がりを書き込む1枚の画像です。移動した線分までの距離で溝を掘り、その両脇を盛り上げます。', 'The snow is an image storing carve and rim height. Distance to the travelled segment digs the trench and raises both sides.'],
      ['高さの傾きから法線を作り、光の方向へ8歩たどって高さを比べると、溝の中に影が落ちます。', 'Normals come from the height slope. Walking eight steps toward the light and comparing heights casts shadows inside the trench.'],
      ['木や柵の長い影は、同じ絵を横に倒して描いた「せん断」です。きらめきは粒ごとに決めた角度が合った瞬間だけ光ります。', 'Long shadows of trees and fence are the same sprites, sheared sideways. Sparkles flash only when a grain’s random angle lines up.'],
    ],
  },
  'rain-ripples': {
    name: ['水たまりの波紋', 'Rain Ripples'],
    lead: ['夜の路地の石畳に店の灯りが映り、雨粒の波紋で揺れます。', 'Shop lights shimmer on wet cobblestones as raindrops ripple the puddles.'],
    use: ['クリックで大きな波紋 / なぞると航跡', 'Click for a big ripple / move to leave a wake'],
    params: { rain: ['雨', 'Rain'], wet: ['水位', 'Water level'], distort: ['揺らぎ', 'Distortion'], gloss: ['石のつや', 'Stone gloss'] },
    views: [['波の高さ', 'Wave height'], ['石の高さと水面', 'Stone height and water'], ['水面の映り込み', 'Water reflection']],
    tech: [
      ['波紋は、波動方程式を2枚の画像で交互に解いたものです。縦の伝わりを遅くしているので、輪が自然に寝た楕円になります。', 'Ripples solve the wave equation on two ping-pong images. Waves travel slower vertically, so rings become ellipses lying on the ground.'],
      ['映り込みは、店並みの絵を接地線で上下に折り返して読むだけです。波の傾きの分だけ読む位置をずらすと、灯りが揺れます。', 'The reflection is the shop-front image folded at the ground line. Offsetting the lookup by the wave slope makes the lights waver.'],
      ['石畳は、走査線ごとに拡大率を変えて奥へ寝かせています。石の高さが水位より低い所だけが水たまりになります。', 'The cobbles recede by changing scale per scanline. Puddles appear wherever stone height falls below the water level.'],
    ],
  },
};

export const UI = {
  title: ['Game VFX Lab', 'Game VFX Lab'],
  sub: ['3Dを使わず、2Dだけで描くゲームエフェクト', 'Game effects drawn in pure 2D, with no 3D at all'],
  how: ['しくみ', 'How it works'], view: ['途中の絵を見る', 'Look inside'], done: ['完成', 'Final'], tune: ['調整', 'Tune'], reset: ['初期値に戻す', 'Reset values'],
  replay: ['もう一度', 'Replay'], pause: ['一時停止', 'Pause'], play: ['再生', 'Play'], source: ['ソースコード', 'Source code'], hide: ['画面だけ表示', 'Hide panels'], show: ['パネルを戻す', 'Show panels'],
  loading: ['絵を描いています…', 'Painting…'], lang: ['English', '日本語'],
  nogl: ['このブラウザーでは表示できません。WebGL2 に対応した新しい Chrome、Safari、Firefox、Edge で開いてください。', 'This browser cannot show the lab. Please open it in a recent Chrome, Safari, Firefox or Edge with WebGL2.'],
  lost: ['描画が中断されました。ページを再読み込みしてください。', 'Rendering was interrupted. Please reload the page.'],
};
