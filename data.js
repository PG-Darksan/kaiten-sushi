/* ==========================================================================
   回転寿司チェーン比較ナビ — Verified 2026 Industry Dataset
   Sources: Official IR / TDNet Earnings Releases & Annual Reports (as of Dec 2026)
   ========================================================================== */

window.SUSHI_ATLAS_DATA = (function () {
  "use strict";

  const YEARS = ["2022", "2023", "2024", "2025", "2026"];

  const CHAINS = [
    {
      id: "sushiro",
      name: "スシロー",
      shortName: "スシロー",
      english: "Sushiro",
      company: "株式会社FOOD & LIFE COMPANIES",
      ticker: "東証プライム 3563",
      group: "F&LCグループ",
      category: "big3",
      priceTier: "value",
      isListedPurePlay: true,
      color: "#D93829",
      colorSoft: "rgba(217, 56, 41, 0.14)",
      founded: "1984年",
      tagline: "業界初の売上5,000億円突破。水産調達力と海外高収益で独走する絶対王者",
      fiscalPeriod: "2026年9月期（連結・IFRS・継続事業）",
      accountingNote: "2026年9月に京樽を譲渡したため、京樽事業を除く継続事業ベース。",
      // Latest full-year financials (億円)
      revenue: 5153,
      revenueExact: "5,153億円",
      revenueYoY: "+26.9%",
      operatingProfit: 515,
      operatingProfitExact: "515億円",
      operatingMargin: 10.0,
      netProfit: 354,
      netProfitExact: "354億円",
      roe: 31.4,
      equityRatio: 28.4,
      nextForecast: "2027年9月期予想：売上6,100億円（+18.4%）・営業利益613億円（+19.0%）",
      // Store network
      storesDomestic: 671,
      storesOverseas: 334,
      storesTotal: 1005,
      storesGroupTotal: 1117,
      storeAsOf: "2026年9月末（スシローブランド）",
      storeDetailNote: "国内スシロー671店＋海外スシロー334店（計1,005店）。杉玉106店等を含むグループ全体は1,117店。",
      overseasAreas: "中国大陸135店・台湾60店・タイ50店・香港・シンガポール・韓国・インドネシア等（米国NY1号店準備中）",
      // Consumer / store experience
      minPrice: 120,
      minPriceLabel: "税込120円〜",
      priceDetail: "郊外型120円〜／準都市型130円〜／都市型150円〜のエリア別価格帯",
      laneSystem: "大型画面「デジロー」＋特急レーン（国内227店導入済）",
      appSystem: "スシローアプリ（まいどポイント・来店予約・お持ち帰り）",
      allYouCanEat: "なし",
      delivery: "Uber Eats・出前館・Wolt 等5社対応",
      specialty: "天然魚仕入れ・年間200種超の期間限定フェア・スイーツ＆ラーメン",
      // 6-axis radar scores (0–100) for Head-to-Head visualization
      radar: {
        scale: 100,
        profitability: 96,
        domesticStores: 98,
        globalPower: 100,
        valuePrice: 78,
        dxExperience: 95
      },
      // Multi-year history (億円)
      history: {
        revenue: [2813, 3017, 3611, 4061, 5153],
        operatingProfit: [101, 110, 234, 350, 515],
        note: "2025/9期・2026/9期は京樽譲渡に伴う継続事業ベース（2025/9期従来基準は売上4,296億円）。"
      },
      strengths: [
        "海外スシロー事業が営業利益275億円（利益率12.9%）を稼ぎ出し、国内スシロー（202億円）を逆転する圧倒的な成長エンジンに成長。",
        "大型タッチディスプレイ「デジロー」を国内227店へ展開。改装店舗は平均約1割の増収を達成し、平日客足と客単価を同時に底上げ。",
        "年間200種を超える期間限定フェアと天然魚主体の仕入れ力に加え、協立とのブリ養殖合弁など川上サプライチェーンへ積極投資。"
      ],
      challenges: [
        "自己資本比率は28.4%（前期24.0%から改善）と、くら寿司や銚子丸に比べ積極投資型の財務レバレッジ構造。",
        "中国大陸（135店）を中心とした海外年120店出店ペースにおいて、店長育成と現地向け水産調達の品質維持が継続課題。",
        "1皿120円〜（都市型150円〜）のため、110円皿の充実度でははま寿司・魚べいに譲る場面がある。"
      ],
      topic2026:
        "2026年9月期に業界初の売上5,000億円超・営業利益率10.0%を達成。同年9月に京樽をSRSホールディングスへ譲渡し、国内外のスシロー事業へ経営資源を集中。2031〜32年の売上1兆円突破を前倒しで掲げる。"
    },
    {
      id: "hama",
      name: "はま寿司",
      shortName: "はま寿司",
      english: "Hama-Sushi",
      company: "株式会社はま寿司（ゼンショーHD傘下）",
      ticker: "親会社 7550（東証プライム）",
      group: "ゼンショーグループ",
      category: "big3",
      priceTier: "budget",
      isListedPurePlay: false,
      color: "#1B5E8A",
      colorSoft: "rgba(27, 94, 138, 0.14)",
      founded: "2002年",
      tagline: "すき家を超えたゼンショー最大の稼ぎ頭。110円コスパと国内外の出店攻勢で首位を猛追",
      fiscalPeriod: "2026年3月期（セグメント・日本基準）",
      accountingNote: "単独非上場。親会社ゼンショーHD「グローバルはま寿司」セグメント開示値。",
      revenue: 3203,
      revenueExact: "3,203億円",
      revenueYoY: "+28.9%",
      operatingProfit: 268,
      operatingProfitExact: "268億円",
      operatingMargin: 8.4,
      netProfit: null,
      netProfitExact: "非開示（セグメント）",
      roe: null,
      equityRatio: null,
      parentFinancialNote: "親会社ゼンショーHD連結（2026/3期）：売上1兆2,641億円・ROE約15.8%・自己資本比率35.9%（26/9末）",
      nextForecast: "2027年3月期中間（26年4〜9月）：売上1,991億円（+33.1%）・営業利益187億円（+57.2%・利益率9.4%）",
      storesDomestic: 685,
      storesOverseas: 293,
      storesTotal: 978,
      storesGroupTotal: 978,
      storeAsOf: "2026年9月末（ゼンショー中間短信）",
      storeDetailNote: "2026年3月末の862店（国内664・海外198）からわずか半年で117店増（うち海外+95店）の急拡大。",
      overseasAreas: "中国大陸・台湾・香港などアジア圏を中心に急速出店中",
      minPrice: 110,
      minPriceLabel: "税込110円〜",
      priceDetail: "110円皿の品揃えが業界トップクラス。コスパ重視の日常利用で圧倒的支持",
      laneSystem: "完全非回転「ストレートレーン」＋レーン上デジタルサイネージ",
      appSystem: "はまナビ（来店予約・クーポン週1〜2回・CooCa／各種共通ポイント）",
      allYouCanEat: "なし",
      delivery: "Uber Eats・出前館 対応",
      specialty: "特製醤油5種食べ比べ・110円メニューの充実・声優ナレーション演出・本格サイドメニュー",
      radar: {
        scale: 78,
        profitability: 84,
        domesticStores: 100,
        globalPower: 86,
        valuePrice: 98,
        dxExperience: 86
      },
      history: {
        revenue: [null, 1695, 1971, 2485, 3203],
        operatingProfit: [null, 84, 114, 214, 268],
        note: "ゼンショーHDは2023年3月期より「グローバルはま寿司」を単独報告セグメントとして開示。"
      },
      strengths: [
        "親会社ゼンショーの「MMD（マス・マーチャンダイジング・システム）」により食材調達〜加工〜物流〜店舗まで一貫設計し、110円皿中心で営業利益率8.4%（中間9.4%）の高収益を実現。",
        "国内685店舗（2026年9月末）とスシローを上回る国内最大級のロードサイド店舗網を確立し、全国どこでも利用しやすい。",
        "2026年3月期に売上・営業利益とも「すき家」を初めて上回り、直近中間期でも営業利益187億円（+57.2%）と全社最大の成長柱へ。"
      ],
      challenges: [
        "単独非上場のため純利益やはま寿司単体の自己資本比率・キャッシュフロー詳細は外部から直接把握しにくい。",
        "半年で海外95店を増やす猛烈な出店スピードに伴い、新興店舗の採算安定化と現地人材・衛生管理体制の維持が鍵。",
        "客単価上昇が既存店売上の伸びを牽引しており、価格感度の高い客層を維持しつつ付加価値皿を伸ばすバランスが重要。"
      ],
      topic2026:
        "2026年3月期決算で、長年の看板だった「すき家」（営業利益93億円）を大幅に上回る268億円を計上し「寿司で稼ぐゼンショー」へ転換。2026年4〜9月も半年で海外95店を新規出店し、スシローと二強時代を築く。"
    },
    {
      id: "kura",
      name: "くら寿司",
      shortName: "くら寿司",
      english: "Kura Sushi",
      company: "くら寿司株式会社",
      ticker: "東証プライム 2695",
      group: "くら寿司グループ",
      category: "big3",
      priceTier: "value",
      isListedPurePlay: true,
      color: "#2A7B5F",
      colorSoft: "rgba(42, 123, 95, 0.14)",
      founded: "1977年",
      tagline: "四大添加物無添加 × ビッくらポン！× 米国NASDAQ上場。体験価値と特許テックの先駆者",
      fiscalPeriod: "2025年10月期（連結・日本基準）",
      accountingNote: "2026年10月期本決算は2026年12月10日発表予定。直近3Q累計（26/7末）と通期予想も併記。",
      revenue: 2451,
      revenueExact: "2,451億円",
      revenueYoY: "+4.3%",
      operatingProfit: 55,
      operatingProfitExact: "55億円",
      operatingMargin: 2.2,
      netProfit: 36,
      netProfitExact: "36億円",
      roe: 6.1,
      equityRatio: 40.0,
      nextForecast: "2026年10月期会社予想：売上2,570億円（+4.9%）・営業利益50億円（-8.4%）／3Q累計営利28億円",
      storesDomestic: 558,
      storesOverseas: 154,
      storesTotal: 712,
      storesGroupTotal: 712,
      storeAsOf: "2026年7月末（全店直営）",
      storeDetailNote: "国内558店＋米国91店＋アジア63店（台湾・中国等）の全712店を直営運営。2026年7月にタイ法人も設立。",
      overseasAreas: "米国91店（Kura Sushi USA・NASDAQ上場）・台湾中心のアジア63店・タイ進出準備中",
      minPrice: 115,
      minPriceLabel: "税込115円〜",
      priceDetail: "標準店115円〜（都市型・グローバル旗艦店は別価格設定）",
      laneSystem: "「抗菌寿司カバー鮮度くん」＋回転＆特急レーン併用＋自動皿投入",
      appSystem: "くら寿司アプリ（スマホ注文・ビッくらポン連動・楽天ポイント連携）",
      allYouCanEat: "なし",
      delivery: "出前館・menu 等対応",
      specialty: "四大添加物不使用・ビッくらポン！大型アニメコラボ・うどん＆ラーメン年2,000万食",
      radar: {
        scale: 66,
        profitability: 38,
        domesticStores: 82,
        globalPower: 78,
        valuePrice: 86,
        dxExperience: 94
      },
      history: {
        revenue: [1831, 2114, 2350, 2451, 2570],
        operatingProfit: [-11, 25, 57, 55, 50],
        note: "10月決算。2026年欄は2026年10月期通期会社予想値（2026年9月発表3Q短信時点）。"
      },
      strengths: [
        "化学調味料・人工甘味料・合成着色料・人工保存料の「四大添加物不使用」と「鮮度くん」による安心ブランド、および「ビッくらポン！」による子連れファミリー集客力が唯一無二。",
        "米国子会社「Kura Sushi USA」が米NASDAQに単独上場し全米91店舗を展開。日本発の回転寿司として北米市場で先行。",
        "上場回転寿司大手4社の中で最も高い自己資本比率40.0%（25/10期末）を誇り、登録特許50件超の店舗省人化・AI需要予測技術を持つ。"
      ],
      challenges: [
        "2026年10月期3Q累計で営業利益率が1.5%（前年同期比-45.2%）へ低下するなど、米価・人件費・北米関税コスト増の吸収が急務。",
        "北米事業は売上+22.2%と急成長する一方、出店投資と関税影響でセグメント赤字が継続しており、黒字化と店舗採算改善が焦点。",
        "ROEは6.1%とスシロー（31.4%）や魚べい（19.1%）に比べて見劣りし、価格転嫁と原価管理の立て直しが求められる。"
      ],
      topic2026:
        "大阪・関西万博の店舗体験を継承した「なんば千日前店」や高級業態「無添蔵」新宿店の展開、タイ現地法人設立など攻めの布石を打つ一方、原材料高と北米コスト増への収益立て直しが2026年末決算の最大の焦点。"
    },
    {
      id: "uobei",
      name: "魚べい・元気寿司",
      shortName: "魚べい",
      english: "Uobei / Genki GDC",
      company: "株式会社Genki Global Dining Concepts",
      ticker: "東証スタンダード 9828",
      group: "神明ホールディングス傘下",
      category: "challenger",
      priceTier: "budget",
      isListedPurePlay: true,
      color: "#D97706",
      colorSoft: "rgba(217, 119, 6, 0.14)",
      founded: "1968年",
      tagline: "「回転しない寿司」のパイオニア。高ROEと神明グループの米調達、豪州M&Aで世界644店へ",
      fiscalPeriod: "2026年3月期（連結・日本基準）",
      accountingNote: "旧社名・元気寿司。海外FCを含むグループ総販売額は1,415億円。2026年4月に豪Food Odysseyを完全子会社化。",
      revenue: 737,
      revenueExact: "737億円",
      revenueYoY: "+9.2%",
      operatingProfit: 48,
      operatingProfitExact: "48億円",
      operatingMargin: 6.5,
      netProfit: 35,
      netProfitExact: "35億円",
      roe: 19.1,
      equityRatio: 32.6,
      nextForecast: "2027年3月期予想：豪州買収寄与で売上1,030億円（+39.7%・初の大台）・営業利益60億円（+25.1%）",
      storesDomestic: 200,
      storesOverseas: 444,
      storesTotal: 644,
      storesGroupTotal: 644,
      storeAsOf: "2026年9月末（海外FC・豪州含む）",
      storeDetailNote: "2026年8月に国内全ブランド合計200店達成（主力の魚べい約182店超）。豪州「Sushi Sushi」約180店買収で世界15カ国・地域644店へ。",
      overseasAreas: "香港・中国・東南アジア・ハワイ・豪州（Sushi Sushi）など15の国と地域（FC中心＋直営）",
      minPrice: 110,
      minPriceLabel: "税込110円〜",
      priceDetail: "110円皿を軸とした明朗価格。都心型店舗は別価格帯で収益性を確保",
      laneSystem: "全店完全「回転しない寿司」（タッチパネル＋3段高速レーンのみ）",
      appSystem: "元気寿司・魚べい公式アプリ（来店予約・SushiCaポイント・クーポン）",
      allYouCanEat: "なし",
      delivery: "一部店舗でデリバリー対応",
      specialty: "握りたての鮮度・廃棄ロス極小化・神明の国産米シャリ・スピーディな配膳",
      radar: {
        scale: 42,
        profitability: 78,
        domesticStores: 34,
        globalPower: 82,
        valuePrice: 92,
        dxExperience: 82
      },
      history: {
        revenue: [446, 546, 618, 675, 737],
        operatingProfit: [2.7, 17.4, 49.2, 67.9, 48.0],
        note: "5期連続増収。2026年3月期は米価高騰・M&A費用で一時減益も、2027年3月期は売上1,030億円へ急拡大見込み。"
      },
      strengths: [
        "2012年から「回転しないオールオーダー寿司」を先駆導入。廃棄ロスと人件費を抑えた高効率設計により、上場4社2位のROE 19.1%（前期32.4%）を誇る。",
        "コメ卸最大手・神明ホールディングス傘下の強固な調達基盤を持ち、2026年5月発表の新中計では養殖・水産卸など「川上戦略」をさらに強化。",
        "海外FC中心の資本効率の高いモデルに加え、豪州「Sushi Sushi」（約180店）の買収で総店舗644店へ躍進。連結売上でもかっぱ寿司を上回った。"
      ],
      challenges: [
        "国内店舗数は200店規模と大手3強（558〜685店）に比べ空白エリアが多く、全国認知・出店余地の開拓が続く。",
        "2026年3月期は米価高止まり・最低賃金上昇・M&A関連費用により営業利益が前期比-29.4%と反落した。",
        "豪州Food Odyssey買収に伴うのれん償却や多国籍ブランド運営のPMI（統合効果発揮）が2027年以降の試金石。"
      ],
      topic2026:
        "2026年3月期に連結売上737億円でカッパ・クリエイトを抜き上場3位に浮上。同年4月に豪州大手Sushi Sushi運営会社を完全子会社化し、8月に国内200店舗を達成。2027年3月期は売上1,030億円の大台突破を見込む。"
    },
    {
      id: "kappa",
      name: "かっぱ寿司",
      shortName: "かっぱ寿司",
      english: "Kappa Sushi",
      company: "カッパ・クリエイト株式会社",
      ticker: "東証プライム 7421",
      group: "コロワイドグループ",
      category: "challenger",
      priceTier: "budget",
      isListedPurePlay: true,
      color: "#0F8B8D",
      colorSoft: "rgba(15, 139, 141, 0.14)",
      founded: "1979年",
      tagline: "大手唯一の全店食べ放題「食べホー」＆デリカ併営。構造改革と東南アジア展開で再起を図る老舗",
      fiscalPeriod: "2026年3月期（連結・日本基準）",
      accountingNote: "回転寿司事業（592億円）＋スーパー・コンビニ向けデリカ事業（139億円）の合算連結値。",
      revenue: 732,
      revenueExact: "732億円",
      revenueYoY: "±0.0%",
      operatingProfit: 5.3,
      operatingProfitExact: "5.3億円",
      operatingMargin: 0.7,
      netProfit: -3.9,
      netProfitExact: "▲3.9億円",
      roe: -3.7,
      equityRatio: 35.2,
      nextForecast: "2027年3月期目標：ROE 8.0%以上・ROIC 6.0%以上を掲げ駅前出店・ベトナム進出を推進",
      storesDomestic: 299,
      storesOverseas: null,
      storesTotal: 299,
      storesGroupTotal: 299,
      storeAsOf: "2026年3月末（国内回転寿司）",
      storeDetailNote: "国内回転寿司299店（うち2026/3期に22店改装）。海外は韓国・インドネシア（6店）を展開しベトナム法人設立済（海外詳細内訳は一部非開示）。",
      overseasAreas: "韓国・インドネシア（6店）・ベトナム進出（2027年3月期上期に1号店予定）",
      minPrice: 110,
      minPriceLabel: "税込110円〜",
      priceDetail: "110円皿＋1貫55円〜の「1貫提供」が充実。食べ放題「食べホー」を全店実施",
      laneSystem: "タッチパネル＋フルオーダー特急レーンへ改装推進（285店超対応）",
      appSystem: "かっぱ寿司アプリ（来店予約・食べホー予約・dポイント連携）",
      allYouCanEat: "あり（全店実施「食べホー」）",
      delivery: "Uber Eats・出前館 対応",
      specialty: "全店食べ放題「食べホー」・有名店監修「本格ラーメン」・山形産はえぬきシャリ",
      radar: {
        scale: 40,
        profitability: 14,
        domesticStores: 46,
        globalPower: 22,
        valuePrice: 90,
        dxExperience: 64
      },
      history: {
        revenue: [672, 704, 722, 732, 732],
        operatingProfit: [-21.1, -11.0, 16.9, 14.3, 5.3],
        note: "デリカ事業は堅調（139億円）な一方、国内回転寿司の既存店客数・単価回復が収益改善の鍵。"
      },
      strengths: [
        "回転寿司大手で唯一となる全店実施の食べ放題「食べホー」や、1貫55円〜注文できる柔軟さなど、他社にない独自の来店動機を持つ。",
        "スーパー・コンビニ向け寿司・調理パンの「デリカ事業」（売上139億円・前期比+2.5%）を併営し、外食市況変動を緩和する安定基盤を保有。",
        "外食大手コロワイドグループの調達・物流網とdポイント経済圏連携、さらに有名店監修ラーメンなどコラボ企画力に強み。"
      ],
      challenges: [
        "2026年3月期は国内回転寿司の既存店売上が前年比95.3%と低迷し、営業利益は5.3億円（-62.9%）、最終損益は▲3.9億円の赤字・ROE▲3.7%に転落。",
        "価格訴求フェアによる粗利率低下と、原材料・エネルギー・人件費上昇の板挟みが続き、営業利益率0.7%は業界最下位水準。",
        "海外展開では大手3強・魚べいに大きく後れを取っており、インドネシア・ベトナムでの収益化が急務。"
      ],
      topic2026:
        "2026年3月期の最終赤字転落を受け、資本コスト意識の収益構造改革を本格化。駅前・繁華街・大型商業施設への出店軸シフト（名古屋栄・久屋大通店等）と、第3の海外拠点「カッパ・クリエイトベトナム」の開業で反転を狙う。"
    },
    {
      id: "choushimaru",
      name: "すし銚子丸",
      shortName: "銚子丸",
      english: "Choushimaru",
      company: "株式会社銚子丸",
      ticker: "東証スタンダード 3075",
      group: "独立系（首都圏ドミナント）",
      category: "gourmet",
      priceTier: "gourmet",
      isListedPurePlay: true,
      color: "#8B4513",
      colorSoft: "rgba(139, 69, 19, 0.14)",
      founded: "1977年",
      tagline: "「グルメ回転寿司」の雄。職人が握る劇場型サービスと自己資本比率71.9%の鉄壁財務",
      fiscalPeriod: "2026年2月期（単体・日本基準）",
      accountingNote: "前事業年度より決算日を5/15→2月末へ変更（2025/2期は9.5カ月変則決算）。2026/2期は12カ月通常期。",
      revenue: 237,
      revenueExact: "237億円",
      revenueYoY: "+10.8%（24/5期比）",
      operatingProfit: 15.8,
      operatingProfitExact: "15.8億円",
      operatingMargin: 6.7,
      netProfit: 10.1,
      netProfitExact: "10.1億円",
      roe: 12.1,
      equityRatio: 71.9,
      nextForecast: "2027年2月期修正予想（26年9月上方修正）：売上253億円（+6.9%）・営業利益18.8億円（+19.4%）",
      storesDomestic: 93,
      storesOverseas: 1,
      storesTotal: 94,
      storesGroupTotal: 94,
      storeAsOf: "2026年2月末（＋米国合弁1店）",
      storeDetailNote: "千葉・東京・埼玉・神奈川の1都3県に93店舗をドミナント展開。ロイヤルHD・双日との米国合弁1号店を2025年12月にカリフォルニア開業。",
      overseasAreas: "米国カリフォルニア州（ロイヤルHD・双日との合弁「SUSHI-TEN USA」1号店、2・3号店準備中）",
      minPrice: 165,
      minPriceLabel: "税込165円〜",
      priceDetail: "高単価グルメ回転寿司。本まぐろ丸ごと1本仕入れ・あら汁など鮮魚品質で明確に差別化",
      laneSystem: "カウンター内「すし職人」による目の前握り＋タッチパネル＆テーブル決済",
      appSystem: "銚子丸「縁アプリ」（テーブル決済・お気に入り店舗フェア配信・EC連携）",
      allYouCanEat: "なし",
      delivery: "テイクアウト・一部デリバリー対応",
      specialty: "職人が握る本まぐろ・光物・鮪解体ショー（ギネス記録達成）・平日ランチあら汁サービス",
      radar: {
        scale: 24,
        profitability: 76,
        domesticStores: 18,
        globalPower: 18,
        valuePrice: 54,
        dxExperience: 72
      },
      history: {
        revenue: [170, 193, 214, 174, 237],
        operatingProfit: [2.3, 6.7, 17.1, 10.5, 15.8],
        note: "2022〜2024は5月期、2025は2月期（9.5カ月変則決算）、2026は2月期（12カ月）実績。"
      },
      strengths: [
        "店内で職人が本まぐろを捌いて握る「劇場型おもてなし」により、100円系大手と価格競争に陥らない高付加価値ポジションを確立（売上総利益率約60%・営業利益率6.7%）。",
        "自己資本比率71.9%・実質無借金という外食業界屈指の鉄壁バランスシートを誇り、市況悪化への耐性と投資余力が極めて高い。",
        "首都圏1都3県への93店ドミナント集中で物流効率とブランド力を維持しつつ、「縁アプリ」のテーブル決済DXや新宿サブナード都心型店など進化を継続。"
      ],
      challenges: [
        "店舗数が首都圏93店に限られるため、全国チェーンと比べると総売上規模（237億円）には明確な天井がある。",
        "職人の対面調理が競争優位の源泉である一方、深刻化する寿司職人の採用・育成と人件費上昇が恒常的な経営課題。",
        "米国合弁事業（SUSHI-TEN USA）はまだ立ち上げ初期（持分法投資損失▲52百万円）であり、海外収益化はこれから。"
      ],
      topic2026:
        "2025年11月に71店舗同時「鮪解体ショー」でギネス世界記録を達成し話題化。同年12月にはロイヤルHD・双日との米国合弁1号店をカリフォルニアに開業。2027年2月期も上期絶好調で通期営業利益を18.8億円へ大幅上方修正した。"
    }
  ];

  const INDUSTRY_INSIGHTS = [
    {
      num: "INSIGHT 01",
      title: "「回転しない寿司」と大型デジタル体験への大転換",
      body: "魚べいが2012年に先駆導入した「回転しないオールオーダー方式」は、衛生意識の高まりと廃棄ロス削減ニーズから業界標準へ進化しました。スシローはさらに一歩進み、大型タッチ画面に仮想レーンを流す「デジロー」を国内227店へ導入。改装店で平均約1割の売上増を達成し、省人化と「選ぶ楽しさ」の両立が競争軸になっています。"
    },
    {
      num: "INSIGHT 02",
      title: "国内飽和を超え、「海外が利益の主役」となる新時代",
      body: "人口減少で国内の新規出店余地が限られるなか、勝敗を分けるのは海外展開の稼ぐ力です。2026年9月期、スシローは海外営業利益（275億円）が国内（202億円）を初めて逆転。はま寿司もわずか半年で海外95店を増やし293店へ、くら寿司は米国NASDAQ上場子会社で91店、魚べい（Genki GDC）は豪州Sushi Sushi約180店買収と、世界市場での陣取り合戦が激化しています。"
    },
    {
      num: "INSIGHT 03",
      title: "コメ価格・水産物高騰が浮き彫りにした「川上調達力」の差",
      body: "回転寿司は外食の中でも原価率（40〜45%前後）が高い業態です。令和の米価高騰や水産物インフレの局面で、自社調達〜物流網「MMD」を持つゼンショー（はま寿司）、コメ卸最大手・神明HD傘下の魚べい、養殖合弁に踏み込んだスシローが高い利益率を維持した一方、規模や価格転嫁で苦戦した企業との収益格差（営業利益率10.0% vs 0.7%）が鮮明になりました。"
    },
    {
      num: "INSIGHT 04",
      title: "決算データを正しく比べるための3つのチェックポイント",
      body: "①決算期の違い（スシロー9月・くら寿司10月・はま/魚べい/かっぱ3月・銚子丸2月）、②集計範囲の違い（はま寿司は親会社ゼンショー内のセグメント開示、かっぱ寿司はデリカ事業139億円を含む全社連結）、③店舗数の基準差（直営のみか海外FCを含むか）を押さえて読むことで、表面の売上規模だけでは見えない各社の実力が立体的に把握できます。"
    }
  ];

  const VS_PRESETS = [
    { label: "スシロー vs はま寿司", a: "sushiro", b: "hama" },
    { label: "スシロー vs くら寿司", a: "sushiro", b: "kura" },
    { label: "はま寿司 vs くら寿司", a: "hama", b: "kura" },
    { label: "魚べい vs かっぱ寿司", a: "uobei", b: "kappa" },
    { label: "スシロー vs 銚子丸", a: "sushiro", b: "choushimaru" }
  ];

  const FINDER_QUESTIONS = {
    priority: [
      { id: "quality", label: "ネタの質・フェアの楽しさ" },
      { id: "cospa", label: "110円中心の圧倒的コスパ" },
      { id: "family", label: "子連れエンタメ・無添加安心" },
      { id: "clean", label: "清潔感・提供スピード" },
      { id: "buffet", label: "食べ放題でお腹いっぱい" },
      { id: "artisan", label: "職人の握り・贅沢グルメ" }
    ],
    scene: [
      { id: "solo", label: "ひとりランチ・サクッと" },
      { id: "family", label: "子連れファミリー" },
      { id: "friends", label: "友人・学生・食べ盛り" },
      { id: "treat", label: "週末のちょっと贅沢" },
      { id: "invest", label: "企業研究・業績トップ重視" }
    ],
    budget: [
      { id: "low", label: "〜1,500円（節約・普段使い）" },
      { id: "mid", label: "1,500〜2,500円（標準）" },
      { id: "high", label: "2,500円〜（質・満腹重視）" }
    ]
  };

  return {
    YEARS,
    CHAINS,
    INDUSTRY_INSIGHTS,
    VS_PRESETS,
    FINDER_QUESTIONS
  };
})();
