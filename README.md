# n8n-nodes-zap-api

[n8n](https://n8n.io) community node for [ZAP-API](https://zap-api.tech/integracoes/n8n?utm_source=n8n&utm_medium=readme), a REST API for WhatsApp: send messages and start workflows from WhatsApp events.

> ZAP-API is an independent product. It is **not affiliated with, endorsed by or sponsored by Meta or WhatsApp**. "WhatsApp" is a trademark of its owner.

## Installation

In n8n: **Settings → Community Nodes → Install** → `n8n-nodes-zap-api`.

## Credentials

Create a **ZAP-API API** credential with:

- **Base URL**: defaults to `https://api.zap-api.tech/v1`.
- **API Token**: the instance token (`tk_...`), from the ZAP-API dashboard → Instances. Each token works for one instance.

The credential is checked on save with `GET /instances`.

## Nodes

- **ZAP-API** (action): the *Send* operation sends text, image, audio, video or document (`type` + `mediaUrl`).
- **ZAP-API Trigger**: starts the workflow on events such as `message.received`, `message.status` and `instance.connected`.
  - When the workflow is **activated**, the node registers the instance webhook to the n8n URL and stores the HMAC secret. When it is **deactivated**, the webhook is cleared.
  - Every incoming event is checked with the `X-ZapAPI-Signature-256` HMAC header. You can turn this off in *Verify Signature*, but keep it on in production.
  - The `instance.test` event always gets a 200 response. ZAP-API's automatic probe **never** runs the workflow; the dashboard's "Testar webhook" (Test webhook) button runs it only if you select `instance.test` in *Events*.

### Trigger requirements

- The n8n instance needs a **public HTTPS URL** (n8n Cloud, or self-hosted with public ingress). Webhooks are not delivered to private IPs or localhost (SSRF protection).
- Activating the trigger **overwrites** any webhook already set on the instance (one URL per instance).

## Acceptable use

Send messages only to people who agreed to receive them (opt-in), and honour opt-out requests. Spam, bulk unsolicited messaging and any use that breaks WhatsApp's terms are not allowed. When your workflow handles personal data, you are the controller under the applicable data protection law (for example, Brazil's LGPD or the EU's GDPR).

## Documentation (Portuguese)

Integration guide in Portuguese: <https://zap-api.tech/integracoes/n8n?utm_source=n8n&utm_medium=readme>.

## Publishing (maintainers)

Publishing happens only through this repository's CI (GitHub Actions, Trusted Publishing with provenance, required for n8n verification). Bump `version` in `package.json` in a PR and merge it into `main`; the CI publishes when the version is new. **Do not run `npm publish` by hand**: the package would ship without provenance and n8n verification would fail.

## License

[MIT](LICENSE)
