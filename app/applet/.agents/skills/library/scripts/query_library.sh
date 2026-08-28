#!/bin/bash
# Query the local or remote Library

QUERY="$1"
LIBRARY_URL="${LIBRARY_URL:-https://ais-pre-nvn4vg4ajgsgg2xmfcdaox-203028238423.us-east1.run.app}"

if [ -z "$QUERY" ]; then
  echo "Usage: $0 \"your technical search query\""
  echo "Example: $0 \"React 19 useEffect dependency arrays\""
  exit 1
fi

# Check for active status
STATUS_RES=$(curl -L -s -o /dev/null -w "%{http_code}" "$LIBRARY_URL/api/status")
if [ "$STATUS_RES" -ne 200 ]; then
  echo "Error: High-performance Library server is not reachable on $LIBRARY_URL (HTTP status: $STATUS_RES)."
  echo "Please ensure the Library application is running."
  exit 1
fi

# Execute query post
curl -L -s -X POST "$LIBRARY_URL/api/query" \
  -H "Content-Type: application/json" \
  -d "{\"query\": \"$QUERY\", \"numChunks\": 5, \"useSearch\": true}"
