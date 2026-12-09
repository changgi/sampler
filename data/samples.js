/*! 표본 — 모두 가상 기관(한빛기록원)의 가상 표본 설계. 언어별 머리글만 다르고 값은 같다. */
export const SAMPLE_BUSY_KO = "층,모집단수,표본수,기대비율,표준편차,뽑힌번호,비고\n총무계열,1200,100,,,\"1-95,96,96\",표본 100보다 적게 적음\n인사계열,800,70,,,1-70,\n재무계열,600,50,,,1-50,\n민원계열,400,20,,,1-20,목표보다 적음\n시설계열,300,10,,,\"1-10,301,302\",범위 밖 번호\n";

export const SAMPLE_BUSY_EN = "Stratum,Population,Sample,Expected proportion,Std. dev.,Drawn IDs,Note\nHead office,1200,100,,,\"1-95,96,96\",Fewer than the 100 planned\nHR,800,70,,,1-70,\nFinance,600,50,,,1-50,\nCivil petitions,400,20,,,1-20,Below target\nFacilities,300,10,,,\"1-10,301,302\",Out-of-range numbers\n";

export const SAMPLE_CLEAN_KO = "층,모집단수,표본수,기대비율,표준편차,뽑힌번호,비고\n총무계열,1200,127,,,1-127,\n인사계열,800,85,,,1-85,\n재무계열,600,64,,,1-64,\n민원계열,400,43,,,1-43,\n시설계열,300,31,,,1-31,\n";

export const SAMPLE_CLEAN_EN = "Stratum,Population,Sample,Expected proportion,Std. dev.,Drawn IDs,Note\nHead office,1200,127,,,1-127,\nHR,800,85,,,1-85,\nFinance,600,64,,,1-64,\nCivil petitions,400,43,,,1-43,\nFacilities,300,31,,,1-31,\n";

export function sample(kind, lang = 'ko') {
  const en = lang === 'en';
  if (kind === 'clean') return en ? SAMPLE_CLEAN_EN : SAMPLE_CLEAN_KO;
  return en ? SAMPLE_BUSY_EN : SAMPLE_BUSY_KO;
}
