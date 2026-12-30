# ScamShield AI

A bilingual, offline first look at suspicious messages, job offers and links. Created by Dikshant Joshi.

## Try it

Choose **Code → Download ZIP** on GitHub, extract the folder and open **index.html** in a modern browser. No installation, API key or server required. Choose English or हिन्दी, then select **Job offer** to see a worked example. Remove personal details before pasting your own message.

| Example | Expected review |
| --- | --- |
| Pay a refundable fee to secure this job | Strong warning signs |
| https://bank.example@alerts.invalid | Strong warning signs. The destination host is alerts.invalid |
| कल बैठक है | No obvious signs found |

## How it works

- scan.js normalizes input and checks for pressure, advance fees, requests for secrets and remote access. The browser URL parser extracts hosts without following links.
- A multinomial naive Bayes classifier learns from 16 hand-written English and Hindi examples at startup. It uses equal priors, add-one smoothing and unique known words at inference. A log likelihood difference above 1.25 with at least two known words adds a weak signal. Thresholds are experimental.
- Requests for secrets, fees, remote access or links with user information trigger the strongest warning. Other matches and recognized links prompt manual review. No result verifies a sender or proves a link safe.
- ui.js renders explanations as plain text. The app has no analytics, storage or network requests. Browser extensions and clipboard history are outside its control.

## Limitations

An educational prototype with no measured real-world accuracy. It can miss obfuscated URLs, unusual wording and mixed languages. Legitimate messages can trigger warnings. No sender authentication, live reputation database, attachment analysis or screenshot OCR. For screenshots, copy the text with your device's text extraction feature first.

## Development

Run `node test.js` with Node 20+ for 17 regression checks. No dependencies. Test both languages manually by switching language after a scan, editing the message and clearing it. Results should reset after edits.

Contributions welcome. Please include synthetic examples, expected output and a regression test. Never post private messages, real credentials or active scam links in issues. Priorities include a larger independently evaluated dataset, improved handling of negation and offline OCR.

Further reading: [FTC job scam guidance](https://consumer.ftc.gov/consumer-alerts/2026/04/job-offer-text-probably-scam).
