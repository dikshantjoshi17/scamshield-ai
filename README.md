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
- ui.js renders explanations as plain text. Pasted text checks need no network. Optional browser OCR loads third-party code and language files from jsDelivr. Browser extensions and clipboard history are outside its control.

## Limitations

An educational prototype with no measured real-world accuracy. It can miss obfuscated URLs, unusual wording and mixed languages. Legitimate messages can trigger warnings. No sender authentication, live reputation database, attachment analysis or URL reputation service.

## Screenshot reader

Choose English or हिन्दी, expand **Read a screenshot**, select a cropped PNG, JPEG or WebP (8 MiB and 12 megapixels maximum), and click **Extract text**. This replaces the message on success. Correct misread URLs and remove private information before pressing **Check message**. Hindi mode loads Hindi and English recognition. The app passes the file to Tesseract.js locally. The CDN receives asset requests and runs third-party code in the page. Use only redacted images. If your browser blocks workers on local files, use a local static server or the Windows option.

For offline Windows OCR, open Windows PowerShell in the extracted folder and run ` .\ocr.ps1 ` if local policy permits. Select an image, copy the editable text and paste it into the checker. Requires an installed Windows OCR language. Command-line mode: ` .\ocr.ps1 -Path .\sample.png `. A generated English screenshot reading “Send OTP immediately” was transcribed correctly in command-line mode. Browser OCR and Hindi OCR still need end-to-end testing.

## English SMS evaluation

[SMS Spam Collection](https://doi.org/10.24432/C5CC84), Almeida and Hidalgo, UCI Machine Learning Repository, [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/). We used this [TSV mirror](https://github.com/justmarkham/pycon-2016-tutorial/blob/master/data/sms.tsv). The repository includes derived word weights only. Keep downloaded messages outside the project.

From 5,574 rows, we kept one example per lowercased, whitespace-normalized message. A deterministic hash split assigned 4,143 messages to training and 1,016 to evaluation. The added feature sums smoothed log frequency ratios for distinct words in a fixed vocabulary. Scores over 4 with at least two words trigger a review. The original rules and small synthetic model still run.

| Review threshold (any flag or recognized link) | Precision | Recall | F1 | Accuracy |
| --- | ---: | ---: | ---: | ---: |
| Original version | 58.41% | 50.00% | 53.88% | 88.88% |
| With SMS weights | 65.28% | 95.45% | 77.54% | 92.81% |

126 spam messages flagged, 6 missed, 67 legitimate messages flagged, 817 legitimate messages unflagged. The strong-warning tier alone caught zero spam and flagged one ordinary message. It identifies specific requests, not spam generally. The initial baseline was evaluated on the whole corpus before the split. These are exploratory results on older English messages, not independent validation of modern fraud detection, Hindi, or screenshots.

To reproduce with Node 20+, download the linked TSV to the parent directory and run in a disposable checkout:

    node train.js ../sms.tsv ../holdout.tsv
    node evaluate.js ../holdout.tsv

Training overwrites weights.js. To compare the original, run the same evaluator with scan.js from commit 75cd8ed. Never commit the holdout file.

## Development

Run `node test.js` with Node 20+ for 17 regression checks. No dependencies. Test both languages manually by switching language after a scan, editing the message and clearing it. Results should reset after edits.

Contributions welcome. Please include synthetic examples, expected output and a regression test. Never post private messages, real credentials or active scam links in issues. Priorities include a larger independently evaluated dataset, improved handling of negation and testing on contemporary multilingual scams.

Further reading: [FTC job scam guidance](https://consumer.ftc.gov/consumer-alerts/2026/04/job-offer-text-probably-scam).
