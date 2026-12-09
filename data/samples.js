/* 표본 — 모두 가상 기관(한빛기록문화원 구술채록 사업)의 가상 대장입니다. 실존 인물·사업과 관계가 없습니다. */
/* Samples — a fictional ledger of the Hanbit Oral History Archive, a fictional institution. */

const HEAD_KO = `구술ID,구술자,채록일,채록자,동의,동의일,동의범위,원본파일,길이,백업,전사상태,전사본,전사검토,화자표시,타임코드,구술자확인,공개등급,이용조건,출처표기,보존기간,등록번호,색인어`;

const BAD_KO = HEAD_KO + `
OI-01,김재순,2026-03-04,박면담,서면,2026-03-04,전체,OI-01_master.mxf,92분,있음,완료,OI-01_전사.pdf,검토 완료,예,예,2026-05-12,공개,교육·연구,예,영구,OI-2026-0011,1970년대 섬마을
OI-02,이만수,2026-03-11,박면담,구두,2026-03-11,전체,OI-02.wav,74분,없음,진행,,,예,예,2026-04-01,미정,교육·연구,예,영구,OI-2026-0012,노동조합
OI-03,최영자,2026-04-02,김면담,없음,,미정,OI-03.mp4,61분,있음,미착수,,,예,예,,미정,비공개,예,영구,OI-2026-0013,이주 정착
OI-04,정호섭,2026-04-18,김면담,서면,2026-04-18,부분,OI-04.mov,118분,없음,완료,OI-04_전사.docx,검토 완료,예,예,2026-07-02,부분공개,비공개 구간 있음,예,영구,OI-2026-0014,1980년 노동
OI-05,한말순,2026-05-09,박면담,서면,,전체,OI-05.mxf,88분,있음,완료,OI-05_전사.pdf,,예,예,확인,공개,교육·연구,예,영구,OI-2026-0015,시장 상인
OI-06,오두식,2026-05-21,김면담,서면,2026-05-21,전체,,65분,있음,완료,OI-06_전사.pdf,검토 완료,아니오,예,2026-06-30,공개,교육·연구,예,영구,OI-2026-0016,철도 노동
OI-07,배순임,2026-06-03,박면담,서면,2026-06-03,미정,OI-07.wav,103분,있음,완료,OI-07_전사.pdf,검토 완료,예,예,2026-06-20,미정,교육·연구,예,,OI-2026-0017,
OI-08,문병철,,김면담,서면,2026-06-15,전체,OI-08.mxf,79분,있음,완료,OI-08_전사.pdf,검토 완료,예,예,2026-07-11,공개,교육·연구,예,영구,OI-2026-0018,6·25 체험
OI-09,서말녀,2026-07-01,박면담,서면,2026-07-01,전체,OI-09.mp4,96분,있음,완료,OI-09_전사.pdf,검토 완료,예,,2026-07-20,공개,교육·연구,예,영구,OI-2026-0019,보건진료
OI-10,유기복,2026-07-16,김면담,서면,2026-07-16,전체,OI-10.wav,84분,있음,완료,OI-10_전사.pdf,검토 완료,예,예,2026-08-01,비공개,,예,영구,OI-2026-0020,군 복무`;

const CLEAN_KO = HEAD_KO + `
OV-01,고영희,2026-02-10,박면담,서면,2026-02-10,전체,OV-01_master.mxf,91분,있음,완료,OV-01_전사.pdf,검토 완료,예,예,2026-04-02,공개,교육·연구,예,영구,OV-2026-0101,1960년대 시장
OV-02,남기훈,2026-02-24,김면담,서면,2026-02-24,전체,OV-02_master.mxf,105분,있음,완료,OV-02_전사.pdf,검토 완료,예,예,2026-04-11,공개,교육·연구,예,영구,OV-2026-0102,농지 개혁
OV-03,도복순,2026-03-09,박면담,서면,2026-03-09,부분,OV-03.wav,77분,있음,완료,OV-03_전사.pdf,검토 완료,예,예,2026-04-25,부분공개,가족사 비공개 구간,예,영구,OV-2026-0103,간호사 파견
OV-04,마동석,2026-03-23,김면담,서면,2026-03-23,전체,OV-04.mp4,112분,있음,완료,OV-04_전사.pdf,검토 완료,예,예,2026-05-08,공개,교육·연구,예,영구,OV-2026-0104,수산업 협동
OV-05,백정자,2026-04-06,박면담,서면,2026-04-06,전체,OV-05.mxf,86분,있음,완료,OV-05_전사.pdf,검토 완료,예,예,2026-05-19,공개,교육·연구,예,영구,OV-2026-0105,야간 학교
OV-06,신영수,2026-04-20,김면담,서면,2026-04-20,전체,OV-06.wav,98분,있음,완료,OV-06_전사.pdf,검토 완료,예,예,2026-06-01,비공개,구술자 요청 비공개,예,영구,OV-2026-0106,군부대 시설
OV-07,안명자,2026-05-04,박면담,서면,2026-05-04,전체,OV-07.mxf,73분,있음,완료,OV-07_전사.pdf,검토 완료,예,예,2026-06-15,공개,교육·연구,예,영구,OV-2026-0107,보육원 생활
OV-08,윤태식,2026-05-18,김면담,서면,2026-05-18,전체,OV-08.wav,120분,있음,완료,OV-08_전사.pdf,검토 완료,예,예,2026-06-29,공개,교육·연구,예,영구,OV-2026-0108,철도 건설
OV-09,임금순,2026-06-01,박면담,서면,2026-06-01,전체,OV-09.mxf,89분,있음,완료,OV-09_전사.pdf,검토 완료,예,예,2026-07-13,공개,교육·연구,예,영구,OV-2026-0109,전쟁 피난`;

const HEAD_EN = `Interview ID,Narrator,Interview date,Interviewer,Consent,Consent date,Scope,Master,Duration,Backup,Transcript,Transcript file,Reviewed,Speaker,Timecode,Narrator check,Access,Terms,Credit,Retention,Register no,Keywords`;

const BAD_EN = HEAD_EN + `
OI-01,Kim Jae-sun,2026-03-04,Park Myeon-dam,Written,2026-03-04,Full,OI-01_master.mxf,92 min,Yes,Done,OI-01_transcript.pdf,Reviewed,Yes,Yes,2026-05-12,Public,Education & research,Yes,Permanent,OI-2026-0011,1970s island village
OI-02,Lee Man-su,2026-03-11,Park Myeon-dam,Oral,2026-03-11,Full,OI-02.wav,74 min,No,Ongoing,,,Yes,Yes,2026-04-01,Unset,Education & research,Yes,Permanent,OI-2026-0012,Labour union
OI-03,Choi Yeong-ja,2026-04-02,Kim Myeon-dam,None,,Unset,OI-03.mp4,61 min,Yes,Not started,,,Yes,Yes,,Unset,Closed,Yes,Permanent,OI-2026-0013,Resettlement
OI-04,Jung Ho-seop,2026-04-18,Kim Myeon-dam,Written,2026-04-18,Partial,OI-04.mov,118 min,No,Done,OI-04_transcript.docx,Reviewed,Yes,Yes,2026-07-02,Partial,Closed sections,Yes,Permanent,OI-2026-0014,1980 labour
OI-05,Han Mal-sun,2026-05-09,Park Myeon-dam,Written,,Full,OI-05.mxf,88 min,Yes,Done,OI-05_transcript.pdf,,Yes,Yes,Yes,Public,Education & research,Yes,Permanent,OI-2026-0015,Market traders
OI-06,Oh Du-sik,2026-05-21,Kim Myeon-dam,Written,2026-05-21,Full,,65 min,Yes,Done,OI-06_transcript.pdf,Reviewed,No,Yes,2026-06-30,Public,Education & research,Yes,Permanent,OI-2026-0016,Railway labour
OI-07,Bae Sun-im,2026-06-03,Park Myeon-dam,Written,2026-06-03,Unset,OI-07.wav,103 min,Yes,Done,OI-07_transcript.pdf,Reviewed,Yes,Yes,2026-06-20,Unset,Education & research,Yes,,OI-2026-0017,
OI-08,Moon Byeong-cheol,,Kim Myeon-dam,Written,2026-06-15,Full,OI-08.mxf,79 min,Yes,Done,OI-08_transcript.pdf,Reviewed,Yes,Yes,2026-07-11,Public,Education & research,Yes,Permanent,OI-2026-0018,Korean War memory
OI-09,Seo Mal-nyeo,2026-07-01,Park Myeon-dam,Written,2026-07-01,Full,OI-09.mp4,96 min,Yes,Done,OI-09_transcript.pdf,Reviewed,Yes,,2026-07-20,Public,Education & research,Yes,Permanent,OI-2026-0019,Health clinic
OI-10,Yoo Gi-bok,2026-07-16,Kim Myeon-dam,Written,2026-07-16,Full,OI-10.wav,84 min,Yes,Done,OI-10_transcript.pdf,Reviewed,Yes,Yes,2026-08-01,Closed,,Yes,Permanent,OI-2026-0020,Military service`;

const CLEAN_EN = HEAD_EN + `
OV-01,Ko Yeong-hui,2026-02-10,Park Myeon-dam,Written,2026-02-10,Full,OV-01_master.mxf,91 min,Yes,Done,OV-01_transcript.pdf,Reviewed,Yes,Yes,2026-04-02,Public,Education & research,Yes,Permanent,OV-2026-0101,1960s market
OV-02,Nam Gi-hun,2026-02-24,Kim Myeon-dam,Written,2026-02-24,Full,OV-02_master.mxf,105 min,Yes,Done,OV-02_transcript.pdf,Reviewed,Yes,Yes,2026-04-11,Public,Education & research,Yes,Permanent,OV-2026-0102,Land reform
OV-03,Do Bok-sun,2026-03-09,Park Myeon-dam,Written,2026-03-09,Partial,OV-03.wav,77 min,Yes,Done,OV-03_transcript.pdf,Reviewed,Yes,Yes,2026-04-25,Partial,Family sections closed,Yes,Permanent,OV-2026-0103,Nurse dispatch
OV-04,Ma Dong-seok,2026-03-23,Kim Myeon-dam,Written,2026-03-23,Full,OV-04.mp4,112 min,Yes,Done,OV-04_transcript.pdf,Reviewed,Yes,Yes,2026-05-08,Public,Education & research,Yes,Permanent,OV-2026-0104,Fisheries co-op
OV-05,Baek Jeong-ja,2026-04-06,Park Myeon-dam,Written,2026-04-06,Full,OV-05.mxf,86 min,Yes,Done,OV-05_transcript.pdf,Reviewed,Yes,Yes,2026-05-19,Public,Education & research,Yes,Permanent,OV-2026-0105,Night school
OV-06,Shin Yeong-su,2026-04-20,Kim Myeon-dam,Written,2026-04-20,Full,OV-06.wav,98 min,Yes,Done,OV-06_transcript.pdf,Reviewed,Yes,Yes,2026-06-01,Closed,Closed at narrator's request,Yes,Permanent,OV-2026-0106,Military facility
OV-07,Ahn Myeong-ja,2026-05-04,Park Myeon-dam,Written,2026-05-04,Full,OV-07.mxf,73 min,Yes,Done,OV-07_transcript.pdf,Reviewed,Yes,Yes,2026-06-15,Public,Education & research,Yes,Permanent,OV-2026-0107,Orphanage life
OV-08,Yoon Tae-sik,2026-05-18,Kim Myeon-dam,Written,2026-05-18,Full,OV-08.wav,120 min,Yes,Done,OV-08_transcript.pdf,Reviewed,Yes,Yes,2026-06-29,Public,Education & research,Yes,Permanent,OV-2026-0108,Railway construction
OV-09,Lim Geum-sun,2026-06-01,Park Myeon-dam,Written,2026-06-01,Full,OV-09.mxf,89 min,Yes,Done,OV-09_transcript.pdf,Reviewed,Yes,Yes,2026-07-13,Public,Education & research,Yes,Permanent,OV-2026-0109,Wartime evacuation`;

export const SAMPLE_BAD_KO = BAD_KO;
export const SAMPLE_CLEAN_KO = CLEAN_KO;
export const SAMPLE_BAD_EN = BAD_EN;
export const SAMPLE_CLEAN_EN = CLEAN_EN;

export function sample(kind, lang = "ko") {
  const en = lang === "en";
  if (kind === "clean") return en ? CLEAN_EN : CLEAN_KO;
  return en ? BAD_EN : BAD_KO;
}
