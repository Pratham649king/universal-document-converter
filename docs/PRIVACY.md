# Privacy

## Product promise

When a tool is marked **local processing**, the file content is not uploaded to our servers as part of that conversion.

## Data we avoid storing (default)

- Document contents
- Extracted text from user files
- Original filenames (may contain PII)
- Passwords
- Confidential metadata from documents

## Local processing flow

```
User file → Browser memory → Conversion engine → Download blob
```

No network request carries file bytes for local tools.

## If server processing is ever required

- Explicit disclosure before upload
- Temporary random job IDs
- Short retention with automatic deletion
- No training on user documents
- No public URLs to user files

## Analytics (privacy-conscious)

Permitted dimensions:

- Input format category (e.g. `pdf`)
- Output format category
- Approximate size bucket (e.g. `<1MB`, `1-10MB`)
- Page-count bucket where applicable
- Processing duration ms
- Success / failure / error code (non-content)
- Engine name and version
- Tool ID

Not permitted:

- Full filenames
- File hashes tied to identity (unless required for abuse prevention with disclosure)
- Document text snippets

V1: analytics may be no-op or console-only until Step 8; architecture uses `packages/analytics` with opt-in respect for Do Not Track where feasible.

## Cookies

Essential cookies only in V1. No third-party ad trackers.

## Accounts (future)

Optional; stored preferences only with consent. Conversion history metadata (format, timestamp) — never file content by default.

## Security alignment

CSP, HTTPS in production, no embedding user HTML from documents into DOM without sanitization.

## User-facing copy

Tool pages state: *Processed in your browser. Your file is not uploaded for this tool.*

When not true, copy must say otherwise prominently.
