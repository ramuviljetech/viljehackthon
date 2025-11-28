const OpenAI = require('openai');

/**
 * Creates an OpenAI client that supports both standard OpenAI and Azure OpenAI
 */
function createOpenAIClient() {
  const useAzure = process.env.USE_AZURE_OPENAI === 'true' || process.env.AZURE_OPENAI_ENDPOINT;

  if (useAzure) {
    // Azure OpenAI configuration
    const endpoint = process.env.AZURE_OPENAI_ENDPOINT;
    const apiKey = process.env.AZURE_OPENAI_API_KEY || process.env.OPENAI_API_KEY;
    const apiVersion = process.env.AZURE_OPENAI_API_VERSION || '2024-02-15-preview';
    const deploymentName = process.env.AZURE_OPENAI_DEPLOYMENT_NAME || 'gpt-4';

    if (!endpoint || !apiKey) {
      throw new Error('Azure OpenAI requires AZURE_OPENAI_ENDPOINT and AZURE_OPENAI_API_KEY environment variables');
    }

    // Azure OpenAI requires a different base URL format
    const baseURL = endpoint.endsWith('/') 
      ? `${endpoint}openai/deployments/${deploymentName}` 
      : `${endpoint}/openai/deployments/${deploymentName}`;

    return new OpenAI({
      apiKey: apiKey,
      baseURL: baseURL,
      defaultQuery: { 'api-version': apiVersion },
      defaultHeaders: { 'api-key': apiKey }
    });
  } else {
    // Standard OpenAI configuration
    const apiKey = process.env.OPENAI_API_KEY;
    
    if (!apiKey) {
      throw new Error('OPENAI_API_KEY environment variable is required');
    }

    return new OpenAI({
      apiKey: apiKey
    });
  }
}

/**
 * Gets the model name to use in API calls
 * For Azure, this is the deployment name
 * For standard OpenAI, this is the model name
 */
function getModelName() {
  if (process.env.USE_AZURE_OPENAI === 'true' || process.env.AZURE_OPENAI_ENDPOINT) {
    return process.env.AZURE_OPENAI_DEPLOYMENT_NAME || 'gpt-4';
  }
  return process.env.OPENAI_MODEL || 'gpt-4';
}

module.exports = { createOpenAIClient, getModelName };

