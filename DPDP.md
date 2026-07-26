# India's Digital Personal Data Protection (DPDP) Act Compliance

PronounceAI is architected with privacy at its core, specifically addressing the principles outlined in India's DPDP Act.

## 1. Notice & Consent
- **Implementation:** The application requires users to explicitly check a consent box before uploading audio. The language clearly states the purpose of the data collection (pronunciation analysis) and the ephemeral nature of the processing.
- **Compliance:** Users are informed *before* any data is transmitted, and consent is explicit, free, specific, and informed.

## 2. Purpose Limitation & Data Minimization
- **Implementation:** The application only collects a 30-45 second audio snippet. No personally identifiable information (PII) such as names, emails, or IP logs are required or stored to use the core feature.
- **Compliance:** Data is used *solely* for the stated purpose of AI pronunciation evaluation. We do not collect more data than is absolutely necessary.

## 3. Storage Limitation (Ephemeral Processing)
- **Implementation:** Audio files are sent directly to the server via memory buffers (Next.js FormData) and passed to the OpenAI API. They are never written to disk or long-term cloud storage like AWS S3. 
- **History Feature:** User history is stored entirely client-side in the browser's `localStorage`.
- **Compliance:** We achieve zero-retention on our servers. Once the HTTP request concludes, the audio data ceases to exist on our end.

## 4. Right to Erasure
- **Implementation:** Because data is stored in the user's browser (`localStorage`), the user has ultimate control. They can clear their browser data to erase all history. On the server side, there is nothing to erase post-processing.
- **Compliance:** Empowers users with complete control over their evaluation history.

## 5. Security Safeguards
- **Implementation:** All data transit occurs over HTTPS. The connection between the Next.js server and OpenAI is secured via TLS. Environment variables (API Keys) are strictly server-side and never exposed to the client.
