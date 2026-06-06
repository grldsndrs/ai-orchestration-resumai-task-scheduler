# Manifest Integrity Protocol v3.0 (Unified Manifest / JSON)

**Primary Mandate:**  
The application uses the **Unified Manifest for Microsoft 365 (JSON)** to achieve a modern, cross-platform, full-page dashboard experience (Personal Tab App). The legacy XML manifest is deprecated and removed.

**CRITICAL DEPRECATIONS (DO NOT USE):**
- 🚫 **XML Manifests:** Do not use `manifest.xml`. The project is strictly JSON-based.
- 🚫 **`Module` Extension Points:** Legacy Win32-only XML concept. Replaced by `staticTabs`.
- 🚫 **Legacy Exchange Tokens:** `getUserIdentityTokenAsync` is deprecated. Use Nested App Authentication (NAA) via MSAL.

---

## Mandatory Rules

### 1. The Full-Page Dashboard (Static Tabs)
**Rule:** To achieve a full-page dashboard within Outlook (like "My Day" or "To Do"), the app MUST define a Personal Tab using the `staticTabs` array in `manifest.json`.
**Enforcement:** 
```json
"staticTabs": [
  {
    "entityId": "commandCenter",
    "name": "Command Center",
    "contentUrl": "https://REDACTED_LOCAL_URL/index.html",
    "scopes": ["personal"],
    "context": ["personalTab"]
  }
]
```

### 2. Origin Equality and Loopback Shield
**Rule:** All URLs (`contentUrl`, `websiteUrl`, `icons`) must be absolute and identical. For local dev, use `https://REDACTED_LOCAL_URL`.
**Enforcement:** Fail validation if any mismatch exists.

### 3. Cache-Busting Policy
**Rule:** Use explicit cache-busting query tokens (e.g., `?v=13.7.8.0`) on `contentUrl` and other HTML entry points.

### 4. Mandatory Validation
**Rule:** After any manifest modification, run `npx -y office-addin-manifest validate manifest.json`.
**Enforcement:** The assistant must refuse to approve or produce a mergeable manifest patch without a `PASS` (exit code 0) result from the official validator.

---

## Minimal Checklist for Merge
- [ ] `office-addin-manifest validate manifest.json` results: **PASS** (Exit Code 0)
- [ ] XML manifests removed: **PASS**
- [ ] Origin equality check: **PASS**
- [ ] `staticTabs` configured for Command Center: **PASS**
