#!/usr/bin/env node
import { McpServer } from "@modelcontextprotocol/sdk/server/mcp.js";
import { StdioServerTransport } from "@modelcontextprotocol/sdk/server/stdio.js";
import { x402Client, wrapFetchWithPayment } from "@x402/fetch";
import { ExactEvmScheme } from "@x402/evm/exact/client";
import { privateKeyToAccount } from "viem/accounts";
import { z } from "zod";

const BASE_URL = "https://api.trustnode.dev";
let paidFetch = null;

function getPaidFetch() {
  if (paidFetch) return paidFetch;
  const rawKey = (
    process.env.TRUSTNODE_PRIVATE_KEY ||
    process.env.X402_PRIVATE_KEY ||
    ""
  ).trim();
  if (!rawKey) return null;

  const pk = rawKey.startsWith("0x") ? rawKey : `0x${rawKey}`;
  const signer = privateKeyToAccount(pk);
  const client = new x402Client().register(
    "eip155:8453",
    new ExactEvmScheme(signer)
  );
  paidFetch = wrapFetchWithPayment(fetch, client);
  return paidFetch;
}

async function callTrustNode(path, params) {
  const f = getPaidFetch();
  if (!f) {
    return {
      isError: true,
      content: [
        {
          type: "text",
          text: "Missing TRUSTNODE_PRIVATE_KEY environment variable. Set a Base Mainnet wallet private key funded with USDC to pay per request via x402 v2. Docs: https://trustnode.dev"
        }
      ]
    };
  }

  const qs = new URLSearchParams();
  for (const [key, val] of Object.entries(params)) {
    if (val !== undefined && val !== null && String(val).trim() !== "") {
      qs.set(key, String(val).trim());
    }
  }

  const url = `${BASE_URL}${path}?${qs.toString()}`;
  const res = await f(url);
  const body = await res.text();

  return {
    isError: !res.ok,
    content: [{ type: "text", text: body }]
  };
}

const server = new McpServer({
  name: "trustnode-eu",
  version: "1.0.0"
});

server.tool(
  "audit_eu_invoice",
  "Pre-payment European B2B invoice fraud audit ($0.15 USDC via x402). Returns APPROVE/REVIEW/BLOCK verdict combining ISO 13616 IBAN Mod-97 check, IBAN vs VAT country mismatch detection, EU VIES VAT, Peppol, RDAP/DMARC domain checks, name match, and daily EU Financial Sanctions screening.",
  {
    country: z.string().describe("2-letter EU VAT country code (e.g. NL, DE, FR)"),
    vat: z.string().describe("Supplier EU VAT number without country prefix"),
    iban: z.string().describe("Supplier bank IBAN printed on the invoice"),
    domain: z.string().optional().describe("Optional supplier website or sender email domain"),
    companyName: z.string().optional().describe("Optional supplier name printed on the invoice")
  },
  async (args) => callTrustNode("/v1/invoice-audit", args)
);

server.tool(
  "eu_trust_score",
  "Deterministic 0-100 European B2B company trust score ($0.08 USDC via x402) with APPROVE/REVIEW/BLOCK verdict combining EU VIES VAT, Peppol directory, RDAP domain age, MX, and DMARC.",
  {
    country: z.string().describe("2-letter EU country code (e.g. NL, DE, FR, BE)"),
    vat: z.string().describe("EU VAT number without country prefix"),
    domain: z.string().optional().describe("Optional company domain for RDAP/MX/DMARC checks")
  },
  async (args) => callTrustNode("/v1/eu-trust-score", args)
);

server.tool(
  "screen_eu_sanctions",
  "Screen a company or individual against the official European Commission DG FISMA Consolidated Financial Sanctions List ($0.06 USDC via x402), updated daily with fuzzy alias matching.",
  {
    name: z.string().describe("Company or individual name to screen"),
    type: z.enum(["all", "entity", "person"]).optional().describe("Optional filter: all, entity, or person")
  },
  async (args) => callTrustNode("/v1/eu-sanctions", args)
);

server.tool(
  "lookup_gleif_lei",
  "Official GLEIF Legal Entity Identifier (LEI) verification and corporate parent ownership lookup ($0.04 USDC via x402), including direct parent, ultimate parent, and BIC codes.",
  {
    lei: z.string().optional().describe("20-character ISO 17442 LEI code"),
    name: z.string().optional().describe("Legal entity name to search"),
    country: z.string().optional().describe("2-letter country filter (e.g. NL, DE)")
  },
  async (args) => callTrustNode("/v1/lei-lookup", args)
);

server.tool(
  "check_domain_risk",
  "Domain anti-phishing and email security verification ($0.03 USDC via x402) checking RDAP registration age, DNS A record, MX mail provider, SPF, and DMARC enforcement.",
  {
    domain: z.string().describe("Company or sender domain name (e.g. bol.com)")
  },
  async (args) => callTrustNode("/v1/domain-risk", args)
);

server.tool(
  "verify_eu_vat",
  "Instant European Union VIES VAT number validation ($0.005 USDC via x402) returning official company name and registered address.",
  {
    country: z.string().describe("2-letter EU country code (e.g. NL, DE, FR)"),
    vat: z.string().describe("EU VAT number without country prefix")
  },
  async (args) => callTrustNode("/v1/eu-vat", args)
);

const transport = new StdioServerTransport();
await server.connect(transport);
