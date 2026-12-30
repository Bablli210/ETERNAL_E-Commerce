import "server-only";

/**
 * "Tell me when it's back": saves an email as a Shopify customer with a tag
 * the team can filter by, and nothing else. The store's sign-up form (the
 * footer's, app/api/join) always subscribes the address to marketing, so this
 * goes through the Admin API, where a new customer starts unsubscribed and a
 * known one keeps the consent they gave. It has an app of its own with only
 * write_customers, so the dashboard's app (lib/dashboard/shopify.ts) stays
 * read-only. .env.example says how to set it up.
 */
export const RESTOCK_TAGS = { him: "mystery-box-him", her: "mystery-box-her" } as const;
export type RestockBox = keyof typeof RESTOCK_TAGS;
export const isRestockBox = (v: unknown): v is RestockBox => v === "him" || v === "her";

export type RestockResult = { ok: true } | { ok: false; reason: string };

const TIMEOUT_MS = 8000;

function config() {
  const shop = process.env.SHOPIFY_ADMIN_SHOP?.trim().toLowerCase() || process.env.SHOPIFY_STORE_DOMAIN?.trim().toLowerCase() || "";
  const clientId = process.env.RESTOCK_SHOPIFY_CLIENT_ID?.trim();
  const secret = process.env.RESTOCK_SHOPIFY_CLIENT_SECRET?.trim();
  if (!clientId || !secret || !/^[a-z0-9-]+\.myshopify\.com$/.test(shop)) return null;
  return { shop, clientId, secret, version: process.env.SHOPIFY_ADMIN_API_VERSION?.trim() || "2026-10" };
}
type Config = NonNullable<ReturnType<typeof config>>;

/** True once the app's keys are set; until then the form is not offered. */
export const restockConfigured = () => config() !== null;

/** Why a save failed, for the server log: a short word, never the email, the token or the secret. */
class RestockError extends Error {}

let token: { value: string; expiresAt: number } | null = null;

/** The client credentials grant's 24-hour token, kept in this instance's memory. */
async function adminToken(c: Config, fetcher: typeof fetch): Promise<string> {
  if (token && Date.now() < token.expiresAt) return token.value;
  const res = await fetcher(`https://${c.shop}/admin/oauth/access_token`, {
    method: "POST",
    headers: { "Content-Type": "application/x-www-form-urlencoded", Accept: "application/json" },
    body: new URLSearchParams({ grant_type: "client_credentials", client_id: c.clientId, client_secret: c.secret }),
    cache: "no-store",
    signal: AbortSignal.timeout(TIMEOUT_MS),
  });
  const json = (await res.json().catch(() => null)) as { access_token?: unknown; expires_in?: unknown } | null;
  if (!res.ok || typeof json?.access_token !== "string") throw new RestockError(`token_http_${res.status}`);
  // Renewed five minutes early.
  token = { value: json.access_token, expiresAt: Date.now() + Math.max(60, (Number(json.expires_in) || 86_399) - 300) * 1000 };
  return token.value;
}

async function admin<T>(c: Config, fetcher: typeof fetch, query: string, variables: Record<string, unknown>): Promise<T> {
  const res = await fetcher(`https://${c.shop}/admin/api/${c.version}/graphql.json`, {
    method: "POST",
    headers: { "Content-Type": "application/json", "X-Shopify-Access-Token": await adminToken(c, fetcher) },
    body: JSON.stringify({ query, variables }),
    cache: "no-store",
    signal: AbortSignal.timeout(TIMEOUT_MS),
  });
  // A refused token (the app reinstalled, its scopes changed) is dropped, so the next try asks for a fresh one.
  if (res.status === 401) token = null;
  const json = (await res.json().catch(() => null)) as { data?: T | null; errors?: { extensions?: { code?: string } }[] } | null;
  if (!res.ok) throw new RestockError(`http_${res.status}`);
  if (!json?.data || json.errors) throw new RestockError(Array.isArray(json?.errors) ? (json.errors[0]?.extensions?.code ?? "graphql_error") : "bad_response");
  return json.data;
}

const FIND = /* GraphQL */ `
  query RestockCustomer($email: String!) {
    customerByIdentifier(identifier: { emailAddress: $email }) { id }
  }
`;
const TAG = /* GraphQL */ `
  mutation RestockTag($id: ID!, $tags: [String!]!) {
    tagsAdd(id: $id, tags: $tags) { userErrors { message } }
  }
`;
const CREATE = /* GraphQL */ `
  mutation RestockCreate($input: CustomerInput!) {
    customerCreate(input: $input) { customer { id } userErrors { field message } }
  }
`;

/** Tags the customer with this email, making one first if the store has none. */
export async function joinRestock(email: string, box: RestockBox, fetcher: typeof fetch = fetch): Promise<RestockResult> {
  const c = config();
  if (!c) return { ok: false, reason: "not_configured" };
  const tags = [RESTOCK_TAGS[box]];
  const tagKnown = async () => {
    const found = await admin<{ customerByIdentifier: { id: string } | null }>(c, fetcher, FIND, { email });
    if (!found.customerByIdentifier) return false;
    const r = await admin<{ tagsAdd: { userErrors: unknown[] } | null }>(c, fetcher, TAG, { id: found.customerByIdentifier.id, tags });
    if (!r.tagsAdd || r.tagsAdd.userErrors.length) throw new RestockError("tag_refused");
    return true;
  };
  try {
    if (await tagKnown()) return { ok: true };
    const r = await admin<{ customerCreate: { customer: { id: string } | null } | null }>(c, fetcher, CREATE, { input: { email, tags } });
    if (r.customerCreate?.customer) return { ok: true };
    // Refused because someone made the customer in between (a double tap): then there is one to tag.
    return (await tagKnown()) ? { ok: true } : { ok: false, reason: "create_refused" };
  } catch (err) {
    return { ok: false, reason: err instanceof RestockError ? err.message : "network" };
  }
}
