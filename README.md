# trustnode-mcp

Official MCP (Model Context Protocol) server for **[TrustNode EU API](https://trustnode.dev)** — pay-per-request European KYB, B2B invoice fraud auditing, IBAN verification, GLEIF LEI ownership, domain risk, and daily EU Financial Sanctions screening for autonomous AI agents.

Powered by **x402 v2** (gasless USDC micropayments on Base Mainnet `eip155:8453`). No API keys, no subscriptions, no accounts.

## Available Tools

| Tool | Price (USDC) | Description |
| :--- | :--- | :--- |
| `audit_eu_invoice` | **$0.15** | Full pre-payment EU invoice fraud audit: IBAN Mod-97, IBAN vs VAT country match, EU VIES, Peppol, RDAP/DMARC, name match & EU sanctions. |
| `eu_trust_score` | **$0.08** | Deterministic 0–100 EU B2B company trust score (`APPROVE` / `REVIEW` / `BLOCK`). |
| `screen_eu_sanctions` | **$0.06** | Official EU DG FISMA Consolidated Financial Sanctions screening (updated daily). |
| `lookup_gleif_lei` | **$0.04** | Official GLEIF LEI lookup with direct & ultimate parent corporate ownership. |
| `check_domain_risk` | **$0.03** | Real-time RDAP age, MX provider, SPF & DMARC anti-phishing check. |
| `verify_eu_vat` | **$0.005** | Instant EU VIES VAT number validation with official company name & address. |

## Quick Setup (Claude Desktop / Cursor / Windsurf)

Add this to your MCP configuration file using a dedicated Base Mainnet wallet funded with USDC:

```json
{
  "mcpServers": {
    "trustnode-eu": {
      "command": "npx",
      "args": ["-y", "trustnode-mcp"],
      "env": {
        "TRUSTNODE_PRIVATE_KEY": "0xYOUR_AGENT_BASE_WALLET_PRIVATE_KEY"
      }
    }
  }
}
