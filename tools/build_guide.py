"""카드 가이드 PDF(KO/JP) 만들기: python tools/build_guide.py
내용 출처: Figma 책자(28–29p, 카테고리, 72–85p, 116–117p). 일본어 카드 이름·설명은 Figma 일본어 카드 원문,
나머지 일본어 문장은 한국어 책자를 옮긴 번역."""
import pathlib, subprocess, tempfile
ROOT = pathlib.Path(__file__).resolve().parent.parent
CHROME = r'C:\Program Files\Google\Chrome\Application\chrome.exe'
COL = {'S':('#2F7D74','#1B4E48'),'E':('#D6862A','#8A5315'),'C':('#CF5568','#8A2D3E'),'G':('#5065B6','#2E3B78')}
EN = {'S':'Spatial Restructuring','E':'Economy & Jobs','C':'Care & Age-Friendly','G':'Governance & Policy'}
CODES = {'S':['S-01','S-02','S-03'],'E':['E-01','E-02','E-03'],'C':['C-0%d'%i for i in range(1,7)],'G':['G-0%d'%i for i in range(1,5)]}
CARD_EN = dict(zip(sum(CODES.values(),[]),['Compact City','Industrial & Heritage Reuse','Housing Estate Restructuring','Vacant House Reuse','Attracting Work & Startups','Work for Older Adults','Dementia-Friendly Neighborhood','Age-Friendly Streets','Mobility Support','Neighborhood Care Hub','Intergenerational Housing','Digital Connection','Relocation & Settlement Support','Expanding Who Counts as a Resident','Public Facility Building','Wholesale Demolition']))
STAKE = [('#AEFFE5','Central Government'),('#FFD1F3','Local Government'),('#C3EAFE','Private Company'),('#AEAFFF','Local Residents'),('#FFF3AE','School'),('#FED5C3','Social Club'),('#E9FFAE','Nonprofit Organization'),('#FFAEAF','Add Your Own')]
MIN = [15,15,30,30,30]

T = {
'KO': dict(lang='ko', font='Noto Sans KR', title='다시, 함께,<br>살아나는 도시', sub='Re:Town Card 가이드', cover='카드 보는 법, 유형 소개, 워크샵 과정을 담은 안내서입니다.', org='성신여자대학교 미래융합기술공학과',
  preface='우리가 살아가는 도시는 시간이 흐르면서 다양한 변화를 겪습니다. 우리는 오사카 사키시마에서 지역의 다양한 구성원들과 함께 도시의 문제와 가능성을 살펴보았습니다. 비슷한 문제를 겪고 있는 다른 도시에서도 지역의 이야기를 듣고, 더 나은 미래를 함께 고민하는 데 작은 출발점이 되기를 바랍니다.',
  guide='카드 보는 법', guide_d='앞면에는 유형의 이름과 해결 방법을, 뒷면에는 실제 사례와 결과를 담았습니다.', front='앞면 · Front', back='뒷면 · Back',
  imgs=('assets/cards/S-01-front.png','assets/cards/S-01-back.png'),
  fl=[(5.6,'카드 번호'),(29,'그림'),(58.5,'분야'),(65.3,'유형'),(79,'유형에 대한 설명'),(93.5,'사례 결과 상태 표시')], bl=[(8,'분야 탭'),(27,'유형과 설명'),(51,'사례 진행 결과'),(61.5,'사례 설명'),(94,'카드 번호')],
  types='유형화 카드', types_d='도시 낙후와 고령화에 대응한 국내외 사례를 해결 방법에 따라 4개 분야, 16개 유형으로 정리했습니다.', n='{}개 유형',
  cat={'S':('공간 재구조화','낡거나 쓰이지 않는 공간을 고쳐 새로운 용도로 활용하는 방법'),'E':('경제·일자리','지역의 일자리와 경제활동을 늘려 사람과 활력을 불러오는 방법'),'C':('돌봄·고령친화','나이 들어도 살던 동네에서 안전하고 편안하게 생활하도록 돕는 방법'),'G':('거버넌스·제도','주민과 행정이 함께 지역 문제를 해결하고 제도로 뒷받침하는 방법')},
  card=[('압축도시형','흩어진 주거를 대중교통과 생활 거점 중심으로 모음'),('산업·역사 자산 재활용형','멈춘 공장·항만·옛 건물을 허물지 않고 문화·업무 공간으로 재활용'),('주거단지 재구성형','빈 아파트는 줄이고 남은 집은 나이 들어도 살기 편하게 개조'),('빈집 활용형','빈집을 싸게 사거나 기증받아 숙소·집·작업실로 재활용'),('일·창업 유치형','빈집을 사무실로 바꾸고 기업과 청년을 유치'),('고령자 일거리형','어르신이 할 수 있는 일을 상품으로 만들어 소득 창출'),('치매 친화 동네형','찾기 쉬운 길과 이웃의 관심으로 치매 어르신의 동네 생활 지원'),('고령친화 거리형','어르신이 직접 참여해 걷고 쉬기 편한 거리로 바꿈'),('외출·이동 지원형','어르신의 이동 및 외출 지원'),('생활권 돌봄 거점형','동네 안에서 상담·운동·돌봄을 함께 제공'),('세대혼합 주거형','어르신과 청년이 한 건물에 살며 일상을 공유'),('디지털 관계망형','태블릿과 담당자로 외로운 어르신들을 서로 연결'),('이주·정착 지원형','주거·학교·일자리 지원으로 이주와 정착 지원'),('주민 범위 확장형','난민·이주민이나 ‘디지털 주민’까지 마을 주민으로 수용'),('공공 시설 조성형','정부 예산으로 집수리·골목 정비·문화시설 조성'),('전면 철거형','노후 주택을 한꺼번에 철거하고 새로 개발 시도')],
  stake='이해관계자 카드', stake_d='고른 유형을 실행하려면 누가 필요한지, 각자 어떤 역할을 할지 이야기할 때 쓰는 카드 7장입니다. 주어진 카드 외에 참여자가 생각한 다른 이해관계자가 있으면 직접 추가할 수 있습니다.',
  st=['중앙 정부','지방 자치 단체','민간기업','지역 주민','학교','소셜 클럽','비영리 단체','직접 추가'], ask='이렇게 물어보세요',
  q=['이 유형을 실현하기 위해 어떤 이해관계자가 필요한가요?','각 이해관계자는 어떤 역할을 하나요?','이해관계자들은 서로 어떤 관계를 맺고 있나요?','가장 핵심적인 역할을 하는 이해관계자는 누구인가요?'],
  ws='워크샵 과정', ws_d='유형화 카드와 이해관계자 카드로 진행하는 워크샵의 흐름입니다. 시간은 예시이며, 현장 상황에 따라 조정할 수 있습니다.', minute='분',
  steps=[('사전 준비','대상 지역을 미리 조사해 문제와 개선할 점을 정리하고, 참여자에게 워크샵을 안내하며 일정을 맞춥니다.'),('아이스브레이킹','자기소개와 연구 소개로 긴장된 분위기를 풀고, 녹음·녹화 동의를 받습니다.'),('유형화 카드 선택','유형화 카드를 소개하고, 워크샵 목적에 맞게 질문한 뒤 참여자에게 카드를 고르게 합니다.'),('이해관계자 카드 선택','고른 유형을 실행하려면 어떤 이해관계자가 필요한지, 무엇을 해야 하는지 질문합니다.'),('발표 및 토론','참여자가 고른 카드에 대해 자유롭게 말하도록 하고 추가 질문을 진행합니다.')],
  tip='잘 되는 팁', tips=['정답이 없다는 것을 먼저 알려 편하게 말할 수 있게 합니다.','실패하거나 중단된 사례도 해법의 힌트가 될 수 있으므로 함께 질문합니다.','발언이 적은 참여자에게 먼저 발언 기회를 줍니다.'],
  care='확인할 것', cares=['다른 지역·국가에서는 현지 코디네이터와 통역가를 구할 수 있는지 확인합니다.','기관에 따라 다인원 참여나 녹음·녹화가 어려울 수 있으므로 미리 확인합니다.','통역이 필요하면 워크샵 시간을 충분히 확보합니다.'],
  people='함께한 사람들', rows=[('연구팀','성신여자대학교 서비스디자인공학과','교수 2명: 강효진, 이여름<br>학생 6명: 마서현, 이은서, 이지희, 이재민, 정혜원, 홍진아'),('협력','','공생 민노아 대표, 오사카대학교(JNOLL)'),('참여자','사키시마 주민 및 현장 종사자 7명','도미타, 타케우치, 히사키, 케이코, 김나오미, 유오, 오노'),('방문 기관','','노인 개호시설, 유치원, 포괄지원센터, ATC, 에이지센터')],
  thanks='바쁜 일상 속에서도 시간을 내어 이야기를 들려주신 사키시마 주민 여러분과 현장 종사자분들, 그리고 워크숍이 열릴 수 있도록 도와주신 공생과 리빙랩 관계자분들께 깊이 감사드립니다.'),
'JP': dict(lang='ja', font='Noto Sans JP', title='ふたたび、ともに、<br>よみがえる都市', sub='Re:Town Card ガイド', cover='カードの見方、類型の紹介、ワークショップの進め方をまとめた案内です。', org='誠信女子大学校 未来融合技術工学科',
  preface='私たちが暮らす都市は、時の流れとともにさまざまな変化を経験します。私たちは大阪・咲洲で、地域のさまざまな方々とともに都市の課題と可能性を見つめました。似た課題を抱えるほかの都市でも、地域の声に耳を傾け、よりよい未来をともに考える小さな出発点になることを願っています。',
  guide='カードの見方', guide_d='表面には類型の名前と解決方法を、裏面には実際の事例と結果を載せています。', front='表面 · Front', back='裏面 · Back',
  imgs=('tools/S-01-front-jp.png','tools/S-01-back-jp.png'),
  fl=[(3.4,'カード番号'),(33,'イラスト'),(65.5,'類型'),(76,'分野'),(85.6,'類型の説明')], bl=[(5.5,'分野タブ'),(17,'類型と説明'),(33.5,'事例の結果'),(41,'事例の説明'),(95.6,'カード番号')],
  types='類型カード', types_d='都市の衰退と高齢化に対応した国内外の事例を、解決方法ごとに4分野・16類型にまとめました。', n='{}類型',
  cat={'S':('空間の再構成','古くなった空間や使われていない空間を直し、新しい用途に活用する方法'),'E':('経済・雇用','地域の仕事と経済活動を増やし、人と活気を呼び込む方法'),'C':('ケア・エイジフレンドリー','年を重ねても住み慣れた地域で安全・快適に暮らせるよう支える方法'),'G':('ガバナンス・制度','住民と行政がともに地域の課題を解決し、制度で支える方法')},
  card=[('コンパクトシティ型','分散した住まいを、公共交通と生活拠点の近くに集める。'),('産業・歴史資産の再活用型','止まった工場・港・古い建物を壊さず、文化・業務空間に改修して使う。'),('住宅団地の再編型','余った集合住宅は減らし、残す住まいは年を重ねても暮らしやすく改修する。'),('空き家活用型','空き家を安く譲ったり寄付を受けたりして、宿・住まい・アトリエとして再利用する。'),('仕事・起業誘致型','空きスペースをオフィスや店舗に変え、企業と若者を呼び込む。'),('高齢者の仕事づくり型','高齢者にできる仕事を商品にして、収入を生み出す。'),('認知症にやさしいまち型','わかりやすい道と近所の見守りで、認知症の高齢者が地域で暮らし続けられるようにする。'),('高齢者にやさしい街路型','歩きやすく休みやすい街に変え、計画づくりにも高齢者が参加する。'),('外出・移動支援型','階段や交通費のせいで難しくなった高齢者の外出を支える。'),('生活圏ケア拠点型','地域の中の拠点で、相談・運動・ケアをまとめて提供する。'),('多世代共生住宅型','高齢者と若者が同じ建物に住み、日常を分かち合う。'),('デジタルつながり型','タブレットと担当者で、孤立しがちな高齢者同士をつなぐ。'),('移住・定住支援型','お試し住宅と、住まい・学校・仕事の支援で移住と定住を後押しする。'),('住民の範囲拡大型','難民・移民や「デジタル村民」まで、地域の住民として受け入れる。'),('公共施設整備型','政府予算で住宅修繕・路地整備・文化施設をつくる。'),('全面撤去型','老朽住宅を一斉に取り壊し、新たに開発しようとした。')],
  stake='ステークホルダーカード', stake_d='選んだ類型を実行するには誰が必要か、それぞれがどんな役割を担うかを話し合うための7枚のカードです。用意されたカード以外に思い浮かぶ関係者がいれば、自由に追加できます。',
  st=['中央政府','地方自治体','民間企業','地域住民','学校','ソーシャルクラブ','非営利団体','自由に追加'], ask='こんなふうに聞いてみましょう',
  q=['この類型を実現するには、どのステークホルダーが必要ですか？','それぞれのステークホルダーはどんな役割を担いますか？','ステークホルダー同士はどんな関係にありますか？','最も中心的な役割を担うのは誰ですか？'],
  ws='ワークショップの進め方', ws_d='類型カードとステークホルダーカードを使ったワークショップの流れです。時間は目安で、現場の状況に合わせて調整できます。', minute='分',
  steps=[('事前準備','対象地域を事前に調べて課題と改善点を整理し、参加者にワークショップを案内して日程を調整します。'),('アイスブレイク','自己紹介と研究紹介で緊張をほぐし、録音・録画の同意を得ます。'),('類型カードを選ぶ','類型カードを紹介し、目的に合った質問をしたうえで、参加者にカードを選んでもらいます。'),('ステークホルダーカードを選ぶ','選んだ類型の実行にはどのステークホルダーが必要か、何をすべきかを尋ねます。'),('発表と討論','選んだカードについて自由に話してもらい、追加の質問をします。')],
  tip='うまく進めるコツ', tips=['正解はないことを先に伝え、話しやすい雰囲気をつくります。','失敗や中断した事例も解決のヒントになるので、あわせて尋ねます。','発言の少ない参加者に先に話す機会をつくります。'],
  care='確認すること', cares=['ほかの地域や国では、現地コーディネーターと通訳を確保できるか確認します。','機関によっては大人数での参加や録音・録画が難しい場合があるため、事前に確認します。','通訳が必要な場合は、時間に十分な余裕をとります。'],
  people='ご協力いただいた方々', rows=[('研究チーム','誠信女子大学校 サービスデザイン工学科','教授2名：カン・ヒョジン、イ・ヨルム<br>学生6名：マ・ソヒョン、イ・ウンソ、イ・ジヒ、イ・ジェミン、チョン・ヘウォン、ホン・ジナ'),('協力','','共生 代表 ミン・ノア、大阪大学（JNOLL）'),('参加者','咲洲の住民・現場で働く方 7名','トミタ、タケウチ、ヒサキ、ケイコ、キム・ナオミ、ユオ、オノ'),('訪問先','','高齢者介護施設、幼稚園、地域包括支援センター、ATC、エイジセンター')],
  thanks='お忙しい中、時間を割いてお話を聞かせてくださった咲洲の住民の皆さまと現場で働く皆さま、そしてワークショップの開催を支えてくださった共生とリビングラボの関係者の皆さまに、心より感謝申し上げます。'),
}

CSS = '''.fbs{display:grid;grid-template-columns:repeat(3,76mm);justify-content:space-between;margin-top:6mm}.fr{display:flex;height:36mm;background:#F5F4EE;border-radius:3mm;overflow:hidden;margin-bottom:3mm}.fr .a{width:36mm;flex:none;overflow:hidden}.fr .a img{display:block;width:104%%;margin:-2%%}.fr .t{padding:2.5mm 2mm 0 3mm;flex:1;min-width:0}.fr h3{font-size:10.5pt;line-height:1.3}.fr small{display:block;font-size:7pt;font-weight:500;line-height:1.3;margin-top:.5mm}.fr p{font-size:7.5pt;line-height:1.45;margin-top:1mm;color:#333}:lang(ja) .fr p{word-break:normal;line-height:1.35}:lang(ja) .fr .t{padding-top:2mm}.bk{display:block;width:76mm;height:106.4mm;border-radius:3.4mm}.fbs.two-up{grid-template-columns:repeat(2,123mm);margin-top:14mm}.two-up .fb{display:flex;gap:3mm}.two-up .fr{flex-direction:column;width:44mm;height:106.4mm;margin:0}.two-up .fr .a{width:44mm;height:45mm}.two-up .fr .t{padding:4mm}.two-up .fr h3{font-size:12.5pt}.two-up .fr small{font-size:8pt}.two-up .fr p{font-size:9pt;margin-top:2mm}@page{size:297mm 210mm;margin:0}*{box-sizing:border-box;margin:0;padding:0}
body{font-family:"%s",sans-serif;color:#222;line-height:1.6;-webkit-print-color-adjust:exact;%s}
.pg{width:297mm;height:210mm;padding:18mm 20mm 20mm;position:relative;overflow:hidden;break-after:page}.pg:last-child{break-after:auto}
.ft{position:absolute;left:20mm;right:20mm;bottom:9mm;display:flex;justify-content:space-between;font-size:8.5pt;color:#757575}
h1{font-size:46pt;line-height:1.25;letter-spacing:-.02em}h2{font-size:25pt;line-height:1.3;letter-spacing:-.02em}.d{font-size:11.5pt;color:#555;margin-top:2.5mm;max-width:215mm}
.cover{background:#F7F5EE;display:flex;flex-direction:column}.cover .sub{font-size:15pt;font-weight:700;margin-top:7mm}.cover .d{font-size:12pt;max-width:120mm}.cover .pre{margin-top:auto;font-size:10.5pt;color:#444;max-width:118mm;line-height:1.75}.cover .org{margin:4mm 0 6mm;font-weight:700;font-size:10.5pt}
.fan{position:absolute;right:20mm;top:24mm;width:112mm;display:grid;grid-template-columns:repeat(4,1fr);gap:3.5mm}.fan img{width:100%%;display:block;border-radius:2mm}
.gc{display:flex;justify-content:center;gap:16mm;margin-top:8mm}.g{position:relative;width:86mm}.g.f{margin-left:44mm}.g.b{margin-right:44mm}.g .im{width:86mm;height:120.4mm;border-radius:4mm;overflow:hidden;box-shadow:0 0 0 .3mm #E1DECF}.g img{width:100%%;height:100%%;display:block}.g p{font-size:9.5pt;color:#757575;margin-top:2.5mm}
.l{position:absolute;display:flex;align-items:center;transform:translateY(-50%%);font-size:10pt;font-weight:700;white-space:nowrap}.l i{width:6mm;height:6mm;border-radius:50%%;background:#222;color:#fff;font-style:normal;font-size:8.5pt;display:grid;place-items:center;margin:0 0 0 2mm}.l u{display:block;height:.25mm;width:9mm;background:#222}.f .l{right:calc(100%% - 1.5mm)}.b .l{left:calc(100%% - 1.5mm);flex-direction:row-reverse}.b .l i{margin:0 2mm 0 0}
.cats{display:grid;grid-template-columns:repeat(4,1fr);gap:6mm;margin-top:12mm}.ct{color:#fff;border-radius:4mm;padding:7mm;height:92mm;display:flex;flex-direction:column}.ct b{font-size:24pt;line-height:1}.ct h3{font-size:15pt;margin-top:5mm;line-height:1.35}.ct small{font-size:9pt}.ct p{font-size:10pt;margin-top:4mm}.ct em{margin-top:auto;font-style:normal;font-size:10pt;font-weight:700}
.en{font-size:12pt;font-weight:500;margin-left:3mm}.cs{display:grid;gap:7mm;margin-top:8mm}.c{border-radius:4mm;overflow:hidden;background:#F7F5EE;break-inside:avoid}.c .a{overflow:hidden}.c .a img{width:100%%;display:block}.c .t{padding:4mm 5mm 5mm}.c h3{font-size:13pt;line-height:1.35}.c small{display:block;font-size:8.5pt;font-weight:500;line-height:1.4;margin-top:.5mm}.c p{font-size:9.5pt;margin-top:1.5mm;line-height:1.55}
.six .c{display:flex}.six .c{height:58mm}.six .c .a{width:35mm;flex:none;display:flex;align-items:center}.six .c .a span{display:block;height:34mm;overflow:hidden}.six .c .a img{width:104%%;margin:-2%% 0 0 -2%%;max-width:none}.six .c .t{padding:5mm 4mm}.six .c h3{font-size:12pt}.six .c p{font-size:9.5pt}
.sg{display:grid;grid-template-columns:repeat(4,1fr);gap:5mm;margin-top:8mm}.sg div{height:33mm;border-radius:4mm;display:flex;flex-direction:column;align-items:center;justify-content:center;color:#111}.sg b{font-size:14.5pt}.sg span{font-size:9pt;font-weight:500}
.q{margin-top:9mm}.q h3{font-size:13pt;margin-bottom:3mm}.q div{display:flex;flex-wrap:wrap;gap:3mm}.q span{background:#F0F0F2;border-radius:6mm;padding:2mm 5mm;font-size:10pt}
.ss{display:grid;grid-template-columns:repeat(5,1fr);gap:5mm;margin-top:8mm}.ss .p{height:33mm;background:#F7F5EE;border-radius:4mm;display:grid;place-items:center}.ss img{max-width:80%%;max-height:27mm}.ss small{display:block;font-size:9pt;color:#757575;font-weight:700;margin-top:3mm}.ss h3{font-size:12pt;line-height:1.35}.ss p{font-size:9pt;margin-top:1.5mm;line-height:1.6}
.bar{display:flex;margin-top:6mm;border-radius:2mm;overflow:hidden}.bar div{height:9mm;font-size:9pt;font-weight:700;display:grid;place-items:center}
.two{display:grid;grid-template-columns:1fr 1fr;gap:10mm;margin-top:6mm}.two h3{font-size:11.5pt}.two li{font-size:9.5pt;margin:1mm 0 0 4mm}
.r{display:grid;grid-template-columns:45mm 1fr;padding:5mm 0;border-top:.3mm solid #DDD;font-size:11.5pt}.r b{font-size:12pt}.r small{display:block;font-size:10.5pt;color:#666}.rs{margin-top:10mm;border-bottom:.3mm solid #DDD}.th{margin-top:8mm;font-size:11pt;color:#444;max-width:215mm;line-height:1.8}
'''

def build(k):
    t = T[k]; u = lambda p: (ROOT/p).as_uri(); names = dict(zip(CARD_EN, t['card'])); pages = []
    allc = sum(CODES.values(), [])
    pages.append(('cover', f'<div class="fan">{"".join(f"<img src={u(f"assets/mini/{c}.png")!r}>" for c in allc)}</div><h1>{t["title"]}</h1><div class="sub">{t["sub"]}</div><p class="d">{t["cover"]}</p><p class="pre">{t["preface"]}</p><p class="org">{t["org"]}</p>'))
    lab = lambda ls: ''.join(f'<div class="l" style="top:{y*1.204:.1f}mm">{n}<i>{i}</i><u{" style='width:78mm;margin-right:-69mm'" if y == 93.5 else ''}></u></div>' for i,(y,n) in enumerate(ls,1))
    pages.append(('', f'<h2>{t["guide"]}</h2><p class="d">{t["guide_d"]}</p><div class="gc"><div class="g f"><div class="im"><img src="{u(t["imgs"][0])}"></div>{lab(t["fl"])}<p>{t["front"]}</p></div><div class="g b"><div class="im"><img src="{u(t["imgs"][1])}"></div>{lab(t["bl"])}<p>{t["back"]}</p></div></div>'))
    pages.append(('', f'<h2>{t["types"]}</h2><p class="d">{t["types_d"]}</p><div class="cats">' + ''.join(f'<div class="ct" style="background:{COL[c][0]}"><b>{c}</b><h3>{t["cat"][c][0]}</h3><small>{EN[c]}</small><p>{t["cat"][c][1]}</p><em>{t["n"].format(len(CODES[c]))} · {CODES[c][0]}–{CODES[c][-1][-2:]}</em></div>' for c in 'SECG') + '</div>'))
    # 유형 카드: 앞면 바로 아래(제도 분야는 옆)에 같은 카드의 뒷면
    back = lambda x: u(f"assets/cards/{x}-back.png" if k == 'KO' else f"tools/jp-backs/{x}.png")
    for c in 'SECG':
        per = 2 if len(CODES[c]) == 4 else 3
        for i in range(0, len(CODES[c]), per):
            cards = ''.join(f'<div class="fb"><div class="fr"><div class="a" style="background:{COL[c][0]}"><img src="{u(f"assets/mini/{x}.png")}"></div><div class="t"><h3>{names[x][0]}</h3><small style="color:{COL[c][1]}">{CARD_EN[x]}</small><p>{names[x][1]}</p></div></div><img class="bk" src="{back(x)}"></div>' for x in CODES[c][i:i+per])
            pages.append(('', f'<h2 style="color:{COL[c][1]}">{c} · {t["cat"][c][0]}<span class="en">{EN[c]}</span></h2><p class="d">{t["cat"][c][1]}</p><div class="fbs {"two-up" if per == 2 else ""}">{cards}</div>'))
    pages.append(('', f'<h2>{t["stake"]}</h2><p class="d">{t["stake_d"]}</p><div class="sg">' + ''.join(f'<div style="background:{b}"><b>{n}</b><span>{e}</span></div>' for (b,e),n in zip(STAKE,t['st'])) + f'</div><div class="q"><h3>{t["ask"]}</h3><div>' + ''.join(f'<span>{q}</span>' for q in t['q']) + '</div></div>'))
    bc = ['#E9E5D8','#D9D3C1','#2F7D74;color:#fff','#5065B6;color:#fff','#222;color:#fff']
    li = lambda x: ''.join(f'<li>{i}</li>' for i in x)
    pages.append(('', f'<h2>{t["ws"]}</h2><p class="d">{t["ws_d"]}</p><div class="ss">' + ''.join(f'<div><div class="p"><img src="{u(f"assets/img/workshop{i}.png")}"></div><small>STEP {i} · {MIN[i]}{t["minute"]}</small><h3>{a}</h3><p>{b}</p></div>' for i,(a,b) in enumerate(t['steps'])) + '</div><div class="bar">' + ''.join(f'<div style="flex:{MIN[i]};background:{bc[i]}">STEP {i} · {MIN[i]}{t["minute"]}</div>' for i in range(5)) + f'</div><div class="two"><div><h3>{t["tip"]}</h3><ul>{li(t["tips"])}</ul></div><div><h3>{t["care"]}</h3><ul>{li(t["cares"])}</ul></div></div>'))
    pages.append(('', f'<h2>{t["people"]}</h2><div class="rs">' + ''.join(f'<div class="r"><b>{a}</b><div>{f"<small>{b}</small>" if b else ""}{c}</div></div>' for a,b,c in t['rows']) + f'</div><p class="th">{t["thanks"]}</p>'))
    body = ''.join(f'<section class="pg {c}">{h}' + ('' if i == 1 else f'<div class="ft"><span>{t["sub"]}</span><span>{i}</span></div>') + '</section>' for i,(c,h) in enumerate(pages,1))
    brk = 'word-break:keep-all' if k == 'KO' else 'line-break:strict;word-break:auto-phrase'
    html = f'<!DOCTYPE html><html lang="{t["lang"]}"><meta charset="utf-8"><title>{t["sub"]}</title><link rel="stylesheet" href="https://fonts.googleapis.com/css2?family={t["font"].replace(" ","+")}:wght@400;500;700&display=block"><style>{CSS % (t["font"], brk)}</style><body>{body}</body></html>'
    tmp = pathlib.Path(tempfile.mkdtemp()); (tmp/'g.html').write_text(html, encoding='utf-8')
    out = ROOT/f'assets/pdf/ReTown-Card-Guide_{k}.pdf'; out.unlink(missing_ok=True)
    subprocess.run([CHROME,'--headless=new','--disable-gpu',f'--user-data-dir={tmp/"p"}','--no-pdf-header-footer','--virtual-time-budget=15000',f'--print-to-pdf={out}',(tmp/'g.html').as_uri()], check=True, capture_output=True, timeout=90)
    print(out.name, out.stat().st_size//1024, 'KB', len(pages), 'pages')
from concurrent.futures import ThreadPoolExecutor
list(ThreadPoolExecutor(2).map(build, T))
