export const REQUEST_STATUS_LABEL: Record<string, string> = {
  OPEN: "Yanıt bekliyor",
  CONVERTED: "Sözleşmeye dönüştü",
  DECLINED: "Reddedildi",
};

export const CONTRACT_STATUS_LABEL: Record<string, string> = {
  DRAFT: "Taslak",
  PENDING_REVIEW: "Müşteri inceliyor",
  REVISION_REQUESTED: "Değişiklik istendi",
  REJECTED: "Reddedildi",
  PENDING_SIGNATURES: "İmza bekliyor",
  ACTIVE: "İmzalandı, sürüyor",
  TERMINATED: "Feshedildi",
  FULFILLED: "Tamamlandı",
};
