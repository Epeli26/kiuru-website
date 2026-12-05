// ============================================================================
// Kiuru Home & Jewelry — site settings
// ============================================================================

/**
 * Varausten sähköpostilähetys (Web3Forms, https://web3forms.com).
 *
 * 1. Mene osoitteeseen https://web3forms.com ja kirjoita myymälän
 *    sähköpostiosoite kohtaan "Create your Access Key".
 * 2. Web3Forms lähettää avaimen (Access Key) siihen sähköpostiin.
 * 3. Liitä avain alle lainausmerkkien sisään ja tallenna tiedosto.
 *
 * Avain on tarkoitettu näkyväksi verkkosivun koodissa — se ei ole salasana.
 * Kun avain on tyhjä, varaukset eivät lähde mihinkään (demotila).
 */
export const RESERVATION_EMAIL = {
  accessKey: "c1948d51-69c7-4e54-a7d5-8f501e24575f",
  endpoint: "https://api.web3forms.com/submit",
  subjectPrefix: "Uusi varaus",
};
