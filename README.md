# Tableau ChatGPT MCP bridge

This project exposes a small MCP bridge that forwards Tableau requests through your Mule gateway.

## Run locally

1. Install dependencies
   npm install
2. Copy the environment template
   copy .env.example .env
3. Set your values if needed
   - PORT=3333
   - MULE_GATEWAY_BASE_URL=http://127.0.0.1:8081
   - MULE_GATEWAY_TOKEN=your-gateway-token
4. Start the bridge
   npm start

The bridge will be available at:
- http://127.0.0.1:3333/health
- http://127.0.0.1:3333/mcp

## Public URL for ChatGPT

Because the bridge is running on localhost, you need a public tunnel or port-forwarding endpoint.

Recommended options:
- ngrok: ngrok http 3333
- Cloudflare Tunnel: cloudflared tunnel --url http://127.0.0.1:3333

Use the generated public HTTPS URL as the ChatGPT app endpoint, and keep the Mule gateway URL as the backend target for Tableau requests.

## Notes

- The Node bridge is the MCP-facing side that ChatGPT calls.
- Mule is the Tableau-facing side that performs PAT sign-in and forwards REST calls.
- If your Mule flow requires a bearer token, set MULE_GATEWAY_TOKEN before starting the Node server.
