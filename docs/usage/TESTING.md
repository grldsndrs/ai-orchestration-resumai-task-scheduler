# End-to-End (E2E) Testing Guide

This guide outlines how to verify that the application is working correctly in your local environment before sideloading it into Outlook.

## 1. Automated Local Verification
Run the following command in your terminal to verify the core API, SSL certificates, and environment variables:
```bash
npx tsx scripts/verify-setup.js
```
This script will:
- Verify that the required SSL certificates for Office Add-Ins exist.
- Check that your `.env` file contains the necessary API keys.
- Ensure the local Express server is online and reachable.

## 2. Outlook Sideloading (Manual UI Testing)
1. Ensure your local dev server is running (`npm run dev`).
2. Open Outlook (Desktop or Web).
3. Sideload the `manifest.xml` file located in the root directory.
4. Open the Add-In task pane.

### Step A: File Ingestion
1. Locate the "Upload" or "Ingest" section in the UI.
2. Upload a small text file or PDF.
3. **Expected Result:** You should see a success message indicating the file was processed and indexed.

### Step B: Knowledge Retrieval
1. Go to the Chat or Search interface.
2. Ask a question related to the file you just uploaded.
3. **Expected Result:** The AI should provide an answer that includes information from your uploaded document.

### Step C: Quota Monitoring
1. Check the "Health" or "Status" dashboard if available.
2. Observe the "RPM" and "Daily Quota" counters.
3. **Expected Result:** The counters should increment as you make requests, demonstrating that the Dispatcher is tracking usage correctly.

## 3. Troubleshooting
- **ECONNREFUSED:** Ensure the dev server is running. If it crashed, use the "Restart Dev Server" tool.
- **MISSING_API_KEY:** Ensure your Gemini/GitHub tokens are set in the environment.
- **Database Errors:** Check `server/data/knowledge.json` to see if data is being written.

---
**Status:** Code is currently FROZEN. These tests do not modify application logic.

## 4. Verification Log
- **Date:** 2026-03-06
- **Test:** Knowledge Retrieval (RAG)
- **Status:** PASS
- **Notes:** Successfully retrieved comprehensive context ("Vista") and generated career analysis. See `data/career_analysis.md`.
