# TrustNode MCP (`trustnode-mcp`)

Deterministic European B2B compliance, KYB, and pre-payment invoice fraud auditing for autonomous AI agents.

Verify **EU VIES VAT** (reliable JSON replacement for the flaky EU VIES SOAP API), **ISO 13616 IBAN Mod-97**, **cross-border VAT vs. IBAN country mismatch detection** (SEPA invoice fraud), **GLEIF LEI (ISO 17442)** corporate parent hierarchy, **Peppol e-invoicing**, **RDAP/MX/SPF/DMARC domain anti-phishing**, and **daily DG FISMA EU Financial Sanctions**—paid per request via **x402 v2 (USDC on Base Mainnet)** with zero account signup and zero payload retention.

* **Official MCP Registry:** `io.github.trustnode-infra/trustnode-mcp`
* **OpenAPI 3.1 Spec:** https://trustnode.dev/openapi.json
* **LLM Manifest:** https://trustnode.dev/llms.txt
* **Coinbase x402 Bazaar:** [All 6 live endpoints](https://api.cdp.coinbase.com/platform/v2/x402/discovery/merchant?payTo=0x9c1d5c3ab01216345979a7926454697f70d9703b)
* **Website:** https://trustnode.dev

---

## Quick Start (Claude Desktop, Cursor, Windsurf, MCP Clients)

Add TrustNode to your MCP config with a dedicated Base Mainnet wallet funded with USDC for automatic x402 micropayments:

```json
{
  "mcpServers": {
    "trustnode": {
      "command": "npx",
      "args": ["-y", "trustnode-mcp"],
      "env": {
        "TRUSTNODE_PRIVATE_KEY": "0xYOUR_BASE_MAINNET_USDC_WALLET_PRIVATE_KEY"
      }
    }
  }
}
