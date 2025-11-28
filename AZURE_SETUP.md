# Azure OpenAI Setup Guide

This project now supports both **standard OpenAI** and **Azure OpenAI**. Follow the instructions below to configure Azure OpenAI.

## Azure OpenAI Configuration

### Required Environment Variables

Add these to your `server/.env` file:

```env
# Azure OpenAI Configuration
USE_AZURE_OPENAI=true
AZURE_OPENAI_ENDPOINT=https://your-resource-name.openai.azure.com
AZURE_OPENAI_API_KEY=your_azure_openai_api_key_here
AZURE_OPENAI_API_VERSION=2024-02-15-preview
AZURE_OPENAI_DEPLOYMENT_NAME=gpt-4
```

### How to Get Azure OpenAI Credentials

1. **Create an Azure OpenAI Resource** (if you haven't already):
   - Go to [Azure Portal](https://portal.azure.com)
   - Create a new "Azure OpenAI" resource
   - Note your resource name and endpoint

2. **Get Your Endpoint**:
   - Format: `https://your-resource-name.openai.azure.com`
   - You can find this in your Azure OpenAI resource overview

3. **Get Your API Key**:
   - Go to your Azure OpenAI resource
   - Navigate to "Keys and Endpoint" section
   - Copy either KEY 1 or KEY 2

4. **Deployment Name**:
   - This is the name you gave to your model deployment in Azure
   - Common names: `gpt-4`, `gpt-35-turbo`, `gpt-4-turbo`
   - You can find this in the "Deployments" section of your Azure OpenAI resource

5. **API Version**:
   - Use the latest supported version: `2024-02-15-preview`
   - Or check Azure documentation for the current version

### Example `.env` File for Azure OpenAI

```env
# Server Configuration
PORT=3000

# Database Configuration
MONGODB_URI=mongodb://localhost:27017/proxify

# Azure OpenAI Configuration
USE_AZURE_OPENAI=true
AZURE_OPENAI_ENDPOINT=https://my-openai-resource.openai.azure.com
AZURE_OPENAI_API_KEY=abc123def456ghi789jkl012mno345pqr678stu901vwx234yz
AZURE_OPENAI_API_VERSION=2024-02-15-preview
AZURE_OPENAI_DEPLOYMENT_NAME=gpt-4

# Environment
NODE_ENV=development
```

## Standard OpenAI Configuration (Alternative)

If you want to use standard OpenAI instead of Azure, use:

```env
# Standard OpenAI Configuration
OPENAI_API_KEY=sk-your-openai-api-key-here
OPENAI_MODEL=gpt-4
```

**Note**: Don't set `USE_AZURE_OPENAI=true` if using standard OpenAI.

## Switching Between Providers

The code automatically detects which provider to use based on environment variables:

- **Azure OpenAI**: Set `USE_AZURE_OPENAI=true` or provide `AZURE_OPENAI_ENDPOINT`
- **Standard OpenAI**: Just provide `OPENAI_API_KEY` (default behavior)

## Troubleshooting

### Error: "Azure OpenAI requires AZURE_OPENAI_ENDPOINT and AZURE_OPENAI_API_KEY"
- Make sure both `AZURE_OPENAI_ENDPOINT` and `AZURE_OPENAI_API_KEY` are set in your `.env` file
- Check that your endpoint URL is correct (should start with `https://`)

### Error: "Invalid API key"
- Verify your Azure OpenAI API key is correct
- Make sure you're using the key from the "Keys and Endpoint" section, not the resource key

### Error: "Deployment not found"
- Check that your `AZURE_OPENAI_DEPLOYMENT_NAME` matches exactly the deployment name in Azure
- Ensure the deployment is active and the model is available

### Error: "API version not supported"
- Update `AZURE_OPENAI_API_VERSION` to a supported version
- Check Azure OpenAI documentation for current API versions

## Testing Your Configuration

After setting up your `.env` file, test the connection:

```bash
cd server
node -e "require('dotenv').config(); const { createOpenAIClient } = require('./utils/openaiClient'); const client = createOpenAIClient(); console.log('OpenAI client created successfully!');"
```

If you see "OpenAI client created successfully!", your configuration is correct!

