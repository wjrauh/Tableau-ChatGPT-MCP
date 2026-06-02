# Deploy Tableau MCP to Replit (Free Public URL)

Follow these steps to get a free public URL for your Tableau ChatGPT MCP bridge:

## Step 1: Create a GitHub Repository
1. Go to https://github.com/new
2. Create a new **public** repository (e.g., `tableau-chatgpt-mcp`)
3. Clone it locally and push your project files:
   ```bash
   cd tableau-chatgpt-mcp
   git init
   git add .
   git commit -m "Initial commit"
   git branch -M main
   git remote add origin https://github.com/YOUR_USERNAME/tableau-chatgpt-mcp.git
   git push -u origin main
   ```

## Step 2: Set Up Environment Variables
Before deploying to Replit, create/update your `.env` file with:
```
PORT=3333
MULE_GATEWAY_BASE_URL=http://your-mule-gateway-url:8081
MULE_GATEWAY_TOKEN=your-optional-token
```

Push the `.env` file to GitHub (or you'll set these in Replit after import).

## Step 3: Deploy to Replit
1. Go to https://replit.com
2. Sign up / Log in
3. Click **Import from GitHub**
4. Paste your GitHub repository URL
5. Click **Import**
6. Replit will detect the Node.js project and ask to run `npm start`
7. Click **Run** - your server will start automatically

## Step 4: Set Environment Variables in Replit
1. In your Replit project, go to **Tools** > **Secrets** (lock icon on the left)
2. Add these secrets:
   - `MULE_GATEWAY_BASE_URL`: Your Mule gateway URL
   - `MULE_GATEWAY_TOKEN`: Your Mule token (if required)
   - `PORT`: 3333 (optional, already set in code)

## Step 5: Get Your Public URL
1. Once the server is running, Replit displays a **public URL** at the top right
2. It looks like: `https://your-replit-name.replit.dev`
3. Your MCP endpoints are:
   - Health check: `https://your-replit-name.replit.dev/health`
   - MCP endpoint: `https://your-replit-name.replit.dev/mcp`

## Step 6: Add to ChatGPT
1. Go to ChatGPT > **Settings** > **Developer settings** > **MCP Servers**
2. Click **Add new server**
3. Name: `Tableau MCP`
4. URL: `https://your-replit-name.replit.dev/mcp`
5. Click **Add**
6. Test with the "ping" or "check_mule_gateway" tools

## Keep It Running
- **Replit free tier keeps projects online as long as you open the Replit editor occasionally**
- Your project will stay awake if:
  - Someone accesses it regularly, OR
  - You keep the Replit tab open, OR
  - You upgrade to Replit Pro for persistent uptime
- For production use, consider upgrading to Replit Pro or switching to Render/Railway

## Troubleshooting

**"Server Error" in ChatGPT:**
- Check Replit console for errors
- Verify Mule gateway URL and token in Secrets
- Test health endpoint: `https://your-replit-name.replit.dev/health`

**Replit project is sleeping:**
- Visit the project URL to wake it up
- Replit free tier pauses after 1 hour of inactivity
- Upgrade to Pro or use Render/Railway for always-on hosting

**404 on MCP endpoint:**
- Make sure the URL ends with `/mcp`
- Verify server is running in Replit console
