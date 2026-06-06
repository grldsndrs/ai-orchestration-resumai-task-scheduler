# Azure DevOps Deployment Guide

This repository is configured for deployment via Azure DevOps Pipelines.

## Prerequisites

1.  **Azure Container Registry (ACR):** Create an ACR instance in your Azure subscription.
2.  **Azure App Service (Linux):** Create an App Service Plan and Web App for Containers.
3.  **Service Connection:** In Azure DevOps Project Settings -> Service connections, create a Docker Registry connection to your ACR.

## Configuration

1.  **Update `azure-pipelines.yml`:**
    -   Replace `MyACRServiceConnection` with your service connection name.
    -   Replace `myacr.azurecr.io` with your ACR login server.
    -   Replace `MyAzureSubscription` with your Azure subscription service connection.
    -   Replace `my-career-agent-app` with your App Service name.

2.  **Environment Variables:**
    -   The pipeline is configured to pass secrets (`GITHUB_TOKEN`, `VSO_KEY`, etc.) as App Settings.
    -   Ensure these variables are defined in your Azure DevOps Library or Pipeline Variables and marked as secret.

## Deployment Strategy

The pipeline uses a standard Docker build-and-push strategy:
1.  **Build Stage:** Builds the Docker image using the `Dockerfile` at the root.
2.  **Push Stage:** Pushes the image to your ACR with the build ID tag.
3.  **Deploy Stage:** Updates the Azure Web App to pull the new image tag.

## Local Testing

You can test the Docker build locally:

```bash
docker build -t career-agent .
docker run -p 3000:3000 --env-file .env career-agent
```
