# Technical Spec: Invoices & Payments

Builds on spec 16 (`Contacts`, `Finance` part 1, `Money`, `IExchangeRates`). Security: `security.md` §1 (uploads) and §2.

## business-svc `Modules/Finance` (part 2)

- **`invoices`:**
  - `letter?` (`A B C E M`), `pointOfSale?` (1-99999), `number` (1-30 chars; unique `organizationId+letter+pointOfSale+number` when not `DRAFT`)
  - `contactId` (a contact with kind `CLIENT`, via `IContactLookup`), `issueDate`, `dueDate` (≥ `issueDate`), `currency` (`ARS USD`), `categoryId?` (`INCOME`), `notes?` (≤ 2,000)
  - `lines[]` (1-100): `{ description 1-300, quantity > 0 (3 decimals), unitPrice ≥ 0, vatRate }`, `vatRate` ∈ `VAT_21 VAT_10_5 VAT_27 VAT_0 EXEMPT`
  - **server-computed** `totals { subtotal, vatByRate[], total }` (round half-even per line, 2 decimals); client values are ignored
  - `status`: `DRAFT SENT PAID CANCELLED`; `paidAmount`, `balance`; `exchangeRate { date, average, source }` snapshot taken on `DRAFT → SENT`
  - `effectiveStatus` in responses: `OVERDUE` when `SENT`, `balance > 0`, and `dueDate` < today in the organization's time zone (injectable clock)
  - `attachmentIds[]` (≤ 5); `createdBy` (`USER` or `AGENT`, for spec 20)
  - indexes `organizationId+status+dueDate`, `organizationId+contactId+issueDate`
- **Transitions:** `DRAFT → SENT` (requires `number`; locks lines, amounts, currency, and dates except `dueDate`); `SENT → CANCELLED` only without payments; `PAID` is set by the server when `balance` reaches 0 and reverts to `SENT` if a payment is deleted. Only `DRAFT` invoices can be deleted. Every transition writes an `auditEvents` entry (`INVOICE_SENT`, `INVOICE_CANCELLED`, ...) with the amounts.
- **`payments`:**
  - `direction` (`IN` here; `OUT` in spec 18), `contactId`, `date`, `amount` + `currency`, `method` (`CASH TRANSFER CARD MERCADO_PAGO CHECK OTHER`), `reference?`, `notes?`
  - `exchangeRate { date, average, source }` snapshot of the payment date on **every** payment (used by the dashboard)
  - `allocations[] { documentType: INVOICE, documentId, amount }` in the **document's** currency; if the payment currency differs, `appliedRate` (default the snapshot average, editable) converts it
  - rules: the allocations sum ≤ the converted payment amount; each allocation ≤ the document's balance; applied in one MongoDB transaction with the invoice `version` (`409 version_conflict`)
  - delete (`finance:delete`) reverts the allocations; audited
- **Endpoints** (under `/api/v1/organizations/{organizationId}`, `finance:*` actions):
  - `invoices` CRUD + list (filters `status`, `effectiveStatus`, `contactId`, `from`, `to`, `currency`; list totals per currency), `POST invoices/{id}/send`, `POST invoices/{id}/cancel`
  - `payments` CRUD + list (filters `direction`, `contactId`, `from`, `to`)
  - `contacts/{id}/statement`: invoices, payments, and balance per currency
- **`Public/IInvoiceDrafts`:** creates a `DRAFT` invoice (used by Sales in spec 22 and the agent tools in spec 20); same `CLIENT` rule as the endpoint.
- **Contact delete protection:** counts invoices and payments (spec 16 `409 has_linked_records`).
- **Totals fixture:** `packages/contracts/fixtures/invoice-totals.json` (lines → expected totals), read by the business-svc tests and the web preview tests.

## business-svc `Modules/Files`

- **`files`:** `{ organizationId, ownerType (INVOICE EXPENSE), ownerId, name, contentType, size, status, blobPath, uploadedBy, createdAt }`, `status` ∈ `PENDING_UPLOAD PENDING_SCAN CLEAN REJECTED`.
- **Upload flow:**
  1. `POST files/upload-url` `{ ownerType, ownerId, name, contentType, size }` → `{ fileId, uploadUrl, expiresAt }`. Checks: owner exists in the organization, `contentType` ∈ PDF/JPG/PNG/WEBP, `size` ≤ 10 MB. The SAS is a **user delegation SAS** (managed identity), write-only, for that exact blob path `{organizationId}/{fileId}`, valid for 10 minutes
  2. the browser `PUT`s straight to Blob Storage (Storage CORS from spec 08), so files never cross the Vercel middleware
  3. `POST files/{id}/confirm` → reads the blob properties and first bytes: real size ≤ 10 MB, magic bytes match the declared type, otherwise `REJECTED` + blob deleted → `PENDING_SCAN`
  4. the scan result sets `CLEAN` or `REJECTED` (mechanism chosen in task 1)
- **Download:** `GET files/{id}/content`, only `CLEAN`, streamed through the gateway with `Content-Disposition: attachment`, `X-Content-Type-Options: nosniff`, and the stored content type.
- **Cleanup job:** `PENDING_UPLOAD` older than 1 hour and `REJECTED` blobs are deleted (lease lock like `ExchangeRateJob`).
- **Gateway:** the download route streams without buffering; request bodies stay ≤ 1 MB.

## Web

- **`/business/facturas`:**
  - list with status chips (`Borrador`, `Enviada`, `Pagada`, `Anulada`, `Vencida`), filters, and totals per currency
  - form with a lines table (`useFieldArray`), a live totals preview (the same fixture in tests; the server result replaces it), and a CUIT/VAT summary of the client
  - detail: lines, totals, the stored rate and the converted amount, payments, attachments, and the "Enviar", "Anular", "Registrar cobro" actions
- **`/business/pagos`:** payments list (received only in this spec) and the payment dialog with allocations and `appliedRate`.
- **`FileUploader`** (shared): type and size checks before upload, progress, the "Analizando" state until `CLEAN`, and errors in es/en.
- **Contact detail:** the statement section (invoices, payments, balance).
- Amounts use spec 16 formatting; the `chart-*` tokens aren't needed here.

## Open question (task 1)

Malware scanning: **Defender for Storage on-upload malware scanning** (managed, per-GB cost, result via Event Grid or blob index tags) or **ClamAV** as an internal Container App (no per-GB cost, signatures to maintain). Compare cost at the expected volume and record an ADR (next DEC number) plus the `security.md` §1 update.

## Notes

- **Infra:** the `files` container (private, no public access), the business-svc identity with `Storage Blob Delegator` on the storage account (required to get a user delegation key) and `Storage Blob Data Contributor` scoped to the container (both from spec 08), the scanning resources, and an alert on `REJECTED` spikes.
- **Automation:** `ui/invoices.spec.ts` (create → send → partial and full payment) and `security/uploads.spec.ts` (polyglot, oversized, wrong type, SAS reuse after expiry, another organization's file id → `404`).
- **Instruction impact (after):** `services/business-svc/CLAUDE.md` (the Files module and the upload pattern), `security.md`, `delivery.md` (variables), the roadmap.
