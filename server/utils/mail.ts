// ADR-009: in de proof of concept gaan e-mails niet de deur uit; ze staan in de logs.
export function stuurMail(aan: string, onderwerp: string, tekst: string) {
  console.log(`\n--- E-mail (niet verstuurd) ---\nAan: ${aan}\nOnderwerp: ${onderwerp}\n\n${tekst}\n-------------------------------\n`)
}
