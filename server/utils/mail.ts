// Verstuurt e-mail via Resend (K62). Zonder NUXT_RESEND_KEY gaat er niets de deur uit en staat de mail in de logs (ADR-009).
export function stuurMail(aan: string, onderwerp: string, tekst: string) {
  const { resendKey, mailVan } = useRuntimeConfig()
  if (!resendKey) {
    console.log(`\n--- E-mail (niet verstuurd) ---\nAan: ${aan}\nOnderwerp: ${onderwerp}\n\n${tekst}\n-------------------------------\n`)
    return
  }
  // Niet afwachten: het verzoek wacht niet op Resend. Een fout komt in de logs.
  $fetch('https://api.resend.com/emails', {
    method: 'POST',
    headers: { Authorization: `Bearer ${resendKey}` },
    body: { from: mailVan, to: [aan], subject: onderwerp, text: tekst },
    timeout: 10_000,
  }).catch((fout) => console.error(`E-mail naar Resend mislukt (${onderwerp}):`, fout?.data ?? fout?.message ?? fout))
}
