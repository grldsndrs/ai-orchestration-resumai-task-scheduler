# Azure AI Foundry Migration Blueprint

## 1. Motivation & Context
As of July 30, 2026, **GitHub Models has been fully retired**. The playground, model catalog, inference API, and bring your own key (BYOK) capabilities are no longer available. Our current application architecture, which previously relied on GitHub Models to access GPT and other models in the Quota Cube, now requires an immediate migration.

**Resolution**: We are migrating to **Azure AI Foundry**, which provides access to a broader model catalog including Azure OpenAI models, Grok (xAI), and Anthropic Claude. The new implementation will be managed entirely through the Azure CLI, establishing discrete model deployments within our Azure resource and connecting our `aiExecutor` to the appropriate Azure endpoints.

---

## 2. Infrastructure & Target Environment
All model deployments must occur within our established production resource group.

- **Resource Group**: `rg-resumay-production`
- **Location**: `westus`
- **Resource Name**: `grldsndrs-5335-resource`
- **Foundry API Endpoint**: `https://grldsndrs-5335-resource.services.ai.azure.com`
- **Azure OpenAI Endpoint**: `https://grldsndrs-5335-resource.openai.azure.com`

---

## 3. Target Models
We are replacing the deprecated GitHub Models with the following list of models from the Foundry catalog:
- `gpt-5.6-sol`
- `gpt-5.5`
- `gpt-5.4-nano`
- `gpt-5-nano`
- `gpt-4.1-nano`
- `grok-4.3`
- `grok-4-fast-reasoning`
- `grok-4-fast-non-reasoning`
- `claude-opus-4-5`
- `claude-opus-5`

---

## 4. Discovery & Provisioning (Azure CLI)

### 4.1. Validating Model Availability
Before deploying, it is required to programmatically check which models are available and under which SKU. The following command lists the available model definitions:

```bash
az cognitiveservices account list-models \
  -n grldsndrs-5335-resource \
  -g rg-resumay-production \
  | jq '.[] | { name: .name, format: .format, version: .version, sku: .skus[0].name, capacity: .skus[0].capacity.default }'
```
*Note: This must be checked dynamically if assumptions about model SKUs or capacities fail.*

### 4.2. Deploying Models
For each model required, create a deployment using the `az cognitiveservices account deployment create` command. Note that the property `format` indicates the provider. 

Example deployment execution for a model:
```bash
az cognitiveservices account deployment create \
  -n grldsndrs-5335-resource \
  -g rg-resumay-production \
  --deployment-name <MODEL_NAME_DEPLOY> \
  --model-name <MODEL_NAME> \
  --model-version 1 \
  --model-format <PROVIDER_FORMAT> \
  --sku-capacity 1 \
  --sku-name GlobalStandard
```
*(You will loop this or execute it for each of the GPT, Grok, and Claude models above).*

### 4.3. Verifying Deployments
Check active deployments with:
```bash
az cognitiveservices account deployment list \
  --resource-group rg-resumay-production \
  --name grldsndrs-5335-resource \
  -o table
```

---

## 5. Schema Validation & API Integration

Because we are utilizing models from diverse providers (Microsoft/OpenAI, xAI/Grok, and Anthropic), the application must dynamically route to the correct endpoints and format requests accordingly.

### 5.1. OpenAI & Grok Models
**Protocol**: OpenAI v1 Compatibility
**Endpoint**: `https://grldsndrs-5335-resource.services.ai.azure.com/openai/v1/chat/completions` (or `.openai.azure.com/openai/v1/`)
**Headers**:
- `Authorization: Bearer {entra-token}` (or `api-key: {your-key}`)
- `Content-Type: application/json`
**Usage**: Both Azure OpenAI models (GPT series) and xAI models (Grok series) support the OpenAI v1 chat completions syntax.
**Payload Example**:
```json
{
  "model": "grok-4-fast-reasoning",
  "messages": [{"role": "user", "content": "This is a test."}]
}
```

### 5.2. Anthropic Claude Models
**Protocol**: Anthropic Messages API
**Endpoint**: `https://grldsndrs-5335-resource.services.ai.azure.com/anthropic/v1/messages`
**Headers**:
- `Authorization: Bearer {entra-token}` (or `api-key: {your-key}`)
- `Content-Type: application/json`
- `anthropic-version: 2023-06-01`
**Usage**: Claude models require the distinct `/anthropic` route and follow the Anthropic payload schema, completely separate from the OpenAI-compatible route.

*(Important: DO NOT use the deprecated `https://<resource>.services.ai.azure.com/models` Azure AI Inference beta SDK endpoint).*

---

## 6. Execution Plan & Next Steps for Anti Gravity

1. **Code Refactoring**: Remove all references to `models.inference.ai.azure.com` (GitHub Models REST API) in `server/aiExecutor.js`.
2. **Endpoint Mapping**: Implement logic to map the selected model to its corresponding Azure AI Foundry endpoint (`/openai/v1` vs `/anthropic/v1/messages`).
3. **Payload Construction**: Ensure payload shapes adapt correctly between the standard OpenAI shape and the Anthropic Messages shape depending on the selected fallback model.
4. **Provisioning Automation**: Build or execute the CLI script locally to verify deployment creation in the `rg-resumay-production` resource group using the commands provided in Section 4.
5. **Testing**: Run integration testing through the `aiExecutor` to verify latency, token consumption, and format adherence across the newly deployed Foundry endpoints.
