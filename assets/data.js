/* Re:Town 카드 — 프로젝트 결과 페이지 공통 데이터
   (Figma: 프로젝트 인터뷰 결과 / 프로젝트 인사이트 결과 / 시기별 타임라인 / 팝업 프레임에서 옮김) */

const CAT = {
  S: { name:'공간 재구조화', en:'Spatial Restructuring', color:'#2F7D74', dark:'#1B4E48', light:'#E3EFEC', desc:'낡거나 쓰이지 않는 공간을 고쳐 새로운 용도로 활용하는 방법' },
  E: { name:'경제·일자리',   en:'Economy & Jobs',        color:'#D6862A', dark:'#8A5315', light:'#F9EBDA', desc:'지역의 일자리와 경제활동을 늘려 사람과 활력을 불러오는 방법' },
  C: { name:'돌봄·고령친화', en:'Care & Age-Friendly',   color:'#CF5568', dark:'#8A2D3E', light:'#F8E2E5', desc:'나이 들어도 살던 동네에서 안전하고 편안하게 생활하도록 돕는 방법' },
  G: { name:'거버넌스·제도', en:'Governance & Policy',   color:'#5065B6', dark:'#2E3B78', light:'#E4E7F5', desc:'주민과 행정이 함께 지역 문제를 해결하고 제도로 뒷받침하는 방법' },
};

/* 16종 + 워크숍에서 새로 나온 유형(NEW) */
const CARD = {
  'S-01':'압축도시형', 'S-02':'산업·역사 자산 재활용형', 'S-03':'주거단지 재구성형',
  'E-01':'빈집 활용형', 'E-02':'일·창업 유치형', 'E-03':'고령자 일거리형',
  'C-01':'치매 친화 동네형', 'C-02':'고령친화 거리형', 'C-03':'외출·이동 지원형', 'C-04':'생활권 돌봄 거점형',
  'C-05':'세대혼합 주거형', 'C-06':'디지털 관계망형', 'C-07':'생활 지원형', 'C-08':'케어·에이지 프렌들리형',
  'G-01':'이주·정착 지원형', 'G-02':'주민 범위 확장형', 'G-03':'공공 시설 조성형', 'G-04':'전면 철거형', 'G-05':'개호보험 제공',
};
const NEW_CODES = ['C-07','C-08','G-05'];
const HAS_ART = code => !['C-07','C-08'].includes(code);
const catOf = code => code[0];

/* 카드 이미지(없으면 카테고리 색의 대체 카드) */
function cardFace(code, cls = '') {
  const k = catOf(code), c = CAT[k], name = CARD[code] || code;
  if (HAS_ART(code)) return `<img class="${cls}" src="assets/cards/${code}-front.png" alt="${code} ${name}">`;
  return `<span class="alt-card ${cls}" style="--c:${c.color};--d:${c.dark}" role="img" aria-label="${code} ${name}">
      <span class="alt-top"><span class="mono">${code}</span><span class="alt-new">NEW</span></span>
      <span class="alt-bottom"><small style="color:${c.dark}">${c.name}</small><b>${name}</b></span>
    </span>`;
}

const PERIODS = [
  { key:'초기', sub:'1977 ~ 1980년대' },
  { key:'과거', sub:'1990 ~ 2010년대' },
  { key:'현재 진행', short:'현재', sub:'2020년대 ~ 2026' },
  { key:'미래', sub:'계획 · 목표 · 필요' },
];

/* 연표 (pos: 0~4 → 초기 시작 ~ 미래 끝 기준 위치, 단위 = 기간 칸) */
const EVENTS = [
  { y:'1977',    t:'포트타운 입주 시작', pos:0.19 },
  { y:'1986',    t:'포트타운 완성',      pos:0.72 },
  { y:'1994–95', t:'ATC·WTC 개업',      pos:1.14 },
  { y:'2000',    t:'개호보험 시행',      pos:1.48 },
  { y:'2010',    t:'WTC → 부청사',       pos:1.82 },
  { y:'2025',    t:'엑스포',             pos:2.19 },
  { y:'2026.3',  t:'AI 온디맨드 버스',   pos:2.48 },
  { y:'2026.11', t:'현장 인터뷰',        pos:2.82, now:true },
  { y:'2027.3',  t:'버스 실험 종료 예정', pos:3.30, future:true },
];

/* 시기별 타임라인
   col: 카드가 놓인 시기(0 초기 · 1 과거 · 2 현재 · 3 미래), from/to: 이어지는 기간 */
const TIMELINE = {
  S: [
    { code:'S-01', status:'성공', col:0, from:0, to:2, text:'포트타운에 주거·학교·상업·공원을 계획적으로 배치' },
    { code:'S-02', status:'판단 유보', col:2, from:2, to:3, text:'유메시마 박람회 부지의 사후 활용' },
    { code:'S-03', status:'필요', col:3, from:0, to:3, text:'노후 주거단지 정비·재편. 비슷한 세대가 한꺼번에 입주해 건물 노후화와 주민 고령화가 동시에 진행', popup:'S-03' },
  ],
  E: [
    { code:'E-03', status:'성공', col:2, from:1, to:2, text:'어린이집 텃밭을 어르신·아이들이 함께 가꿈', popup:'E-03' },
    { code:'E-01', status:'필요', col:3, from:2, to:3, text:'공영·UR 주택 빈집과 포트타운 상가·ATC 빈 점포 활용' },
    { code:'E-02', status:'필요', col:3, from:3, to:3, text:'일자리·창업과 함께 오락·교통 개선으로 젊은 층 유입' },
    { code:'E-03', status:'필요', col:3, from:2, to:3, text:'치매·정년퇴직 고령자와 사회적으로 고립된 중장년·고령자가 일·사회참여로 활약할 장소' },
  ],
  C: [
    { code:'C-02', status:'판단 유보', col:0, from:0, to:2, text:'주거단지 차량 진입 제한 (No-car Zone)' },
    { code:'C-04', status:'성공', col:1, from:1, to:2, text:'양호노인홈 등 지역 시설이 고령자 돌봄·개호 담당' },
    { code:'C-01', title:'치매 친화 동네형 & 외출·이동 지원형', status:'성공', col:2, from:1, to:2, text:'매주 마을 걷기와 인지증 어르신 외출 동행. 걷기·체조에 치매 주민을 받아들이고 주민이 치매 서포터로 참여' },
    { code:'C-01', status:'성공', col:2, from:1, to:2, text:'오렌지팀(인지증 초기 집중지원팀)이 상담·인식 개선·병원 연계' },
    { code:'C-01', status:'성공', col:2, from:2, to:2, text:'지역 기업이 제공한 음식점과 커피숍에서 치매 어르신이 일할 수 있도록 지원' },
    { code:'C-03', status:'성공', col:2, from:1, to:2, text:'개호보험 밖 병원 동행을 유상 자원봉사로 연결 (시간당 약 1,500엔)' },
    { code:'C-03', status:'성공', col:2, from:2, to:3, text:'Osaka Metro AI 온디맨드 버스로 역·관공서 이동이 쉬워지고 시설 앞 승강장 신설', popup:'C-03' },
    { code:'C-03', status:'판단 유보', col:2, from:2, to:2, text:'가족 없는 고령자의 병원 이동: 케어매니저가 동행하지만 가족 협조가 없거나 명절·연휴에는 동행 공백' },
    { code:'C-04', status:'성공', col:2, from:0, to:2, text:'4개 마을 사회복지회관에서 운동·상담, 포괄지원센터로 연계' },
    { code:'C-06', status:'판단 유보', col:2, from:2, to:3, text:'엑스포를 계기로 디지털 활동에 고령자가 많이 참여했으나, 엑스포 후 학습 의욕·추진 동력 감소' },
    { code:'C-06', status:'성공', col:2, from:2, to:2, text:'스마트폰 교실 참가자 LINE 그룹 교류' },
    { code:'C-06', status:'성공', col:2, from:2, to:2, text:'ATC 에이지리스 센터 LINE 등록으로 행사 홍보·참여 접수' },
    { code:'C-07', status:'성공', col:2, from:1, to:2, text:'오사카시 생활지원형 식사 서비스: 도시락 배달 + 안부 확인' },
    { code:'C-02', status:'필요', col:3, from:2, to:3, text:'차량 증가에 따른 고령 친화 환경 복원' },
    { code:'C-03', status:'필요', col:3, from:2, to:3, text:'독거 고령자가 많은 단지를 활용한 실증, 고령자가 선호하는 기업·시설 유치로 외출 기회 확대' },
    { code:'C-04', status:'필요', col:3, from:2, to:3, text:'어린이집~대학·사회인이 한곳에서 교류하는 거점' },
    { code:'C-05', status:'필요', col:3, from:2, to:3, text:'노인끼리의 돌봄을 줄이고 젊은 세대·육아 세대·외국인 등 여러 세대가 함께 사는 다세대 공생' },
    { code:'C-08', status:'필요', col:3, from:2, to:3, text:'ATC에 오지 않는 사키시마 주민 모객' },
  ],
  G: [
    { code:'G-03', title:'공공 시설 조성형 & 산업·역사 자산 재활용형', status:'판단 유보', col:1, from:1, to:2, text:'ATC 앞 대형 건물(WTC): 기업 유치·지역 경제 발전이 목표였으나 성과 미달 → 오사카부 청사로 전환' },
    { code:'G-05', status:'실패', col:2, from:1, to:2, text:'개호보험 서비스 거부·보험료 미납으로 지원에 연결되지 못함', popup:'G-05' },
  ],
};

/* 카드 정보 팝업에 들어가는 인터뷰 인용 (Figma '팝업' 프레임) */
const POPUPS = {
  'S-03': { person:'takeuchi', ko:'“이 마을은 인공섬에 맨션만 있는 곳이라고 생각합니다. 한 50년 정도 됐고, 주민들도 상당히 고령화됐습니다. 인구도 줄고 있고 동시에 건물도 노후화되고 있습니다.”',
            ja:'“この街って、人工の島にマンションばっかりだなと思って。これは多分、50年ぐらい前だと思いますけれども、もうかなり高齢化しました。住人は高齢化しています。人口も減っています。同時に、建物が老朽化しています。”',
            periods:['1977 포트타운 입주 시작','인구 32,036명(1990) → 20,868명(2015)','약 50년 경과, 맨션 노후화·주민 고령화','설비 정비·재해 대비, 보수·재건축 등 주거 재편'], focus:[2,3],
            lead:['지방자치단체'], support:['민간기업','지역주민','학교'] },
  'E-03': { person:'hisaki', ko:'“지역 고령자분들께 부탁해서 아이들과 함께 원내의 밭을 만들고 수확합니다. 고령자분들도 아이들과 관계를 맺으며 활력을 얻고, 아이들도 지역 전체가 지켜봐 주는 경험을 하게 됩니다.”',
            ja:'“地域の高齢者の方にお願いして、一緒に子供たちと一緒に園内の畑を作ってもらう。収穫をするとか。高齢者の方も子供たちと関わることで元気になってもらえるし、子供たちも高齢者の方に関わってもらうことで、地域全体が見守ってもらえる。”',
            periods:['—','세대 교류 활동 꾸준히 진행','진행 중','—'], focus:[2], lead:['학교'], support:['지역주민'] },
  'C-03': { person:'tomita', ko:'“이전에는 역이나 관공서에 가려면 몇 번이고 갈아타야 했는데, 이 버스 한 대로 갈 수 있게 되어서 편리해졌다고 생각합니다.”',
            ja:'“今まで、駅まで行くとか、役所に行くっていうのも、このバス一本で行けるようになったので、何個も乗り継ぎをせなあかんかったのが、このバス一本で行けるようになったので。”',
            periods:['—','—','2026.3 사회실험 운행 시작, 2026.10 시설 앞 승강장 신설','사회실험(~2027.3) 후 지속 운행 체계'], focus:[2], lead:['지방자치단체'], support:['민간기업'] },
  'G-05': { person:'keiko', ko:'“실패란 개호보험을 통한 돌봄을 받는 것 자체를 싫어하는 분이 있는 경우라고 생각합니다. 그러면 시간이 지나도 생활이 나아지지 않고 다른 사람의 도움도 받을 수 없습니다. 그래도 끈기 있게 계속 권유하고 있습니다.”',
            ja:'“失敗っていうのは、もうその介護保険を受けること自体を嫌ってる人。だからいつまでたってもその人の生活は良くならない。だから人の助けをもらえない。それは失敗かなと思って。まあ、根気よくアタックをしていってるんですけどね。”',
            periods:['—','2000 개호보험 제도 시행','거부·미납 사례 지속, 계속 권유 중','—'], focus:[2], lead:['지방자치단체'], support:['중앙정부','지역주민'] },
};

/* 인터뷰 참여자 (Figma '참여자 × 카드 매트릭스') */
const PEOPLE = [
  { id:'tomita',   no:'P1', name:'도미타',   role:'양호 노인 홈 시설장', bg:'#DCE8F8', picks:['S-01','S-02','S-03','E-01','E-02','C-04','C-03','G-03'] },
  { id:'takeuchi', no:'P2', name:'타케우치', role:'주민 전문가',         bg:'#E2F0DC', picks:['S-03','C-01','C-06','C-07','G-03'] },
  { id:'hisaki',   no:'P3', name:'히사키',   role:'주민 전문가',         bg:'#FBEFC8', picks:['S-03','E-03','C-04','C-05'] },
  { id:'keiko',    no:'P4', name:'케이코',   role:'정책 전문가',         bg:'#FADDDC', picks:['E-01','E-03','C-02','C-01','C-03','C-04','G-05'] },
  { id:'naomi',    no:'P5', name:'김나오미', role:'',                    bg:'#E7E1F5', picks:['C-03'] },
  { id:'yuo',      no:'P6', name:'유오',     role:'',                    bg:'#DBEFEC', picks:['E-01','E-03','C-01','C-06','C-02','C-05'] },
  { id:'ono',      no:'P7', name:'오노',     role:'',                    bg:'#FBE5D3', picks:['C-06','C-03','C-08'] },
];
const personById = id => PEOPLE.find(p => p.id === id);

/* 카드별 결과(타임라인 기준): 성공 > 실패 > 판단 유보 > 필요 */
function outcomeOf(code) {
  const all = Object.values(TIMELINE).flat().filter(e => e.code === code).map(e => e.status);
  for (const s of ['성공','실패','판단 유보','필요']) if (all.includes(s)) return s;
  return null;
}

const STATUS_STYLE = {
  '성공':     { bg:'#E3F1E6', fg:'#2E7D46' },
  '판단 유보': { bg:'#FFF4CC', fg:'#8A6A00' },
  '필요':     { bg:'#E4E9F8', fg:'#3550A8' },
  '실패':     { bg:'#FBE3E3', fg:'#C0392B' },
};
const statusBadge = s => `<span class="status" style="background:${STATUS_STYLE[s].bg};color:${STATUS_STYLE[s].fg}">${s}</span>`;
