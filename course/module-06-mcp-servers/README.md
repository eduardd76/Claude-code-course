# Module 6: MCP Servers & Tools Integration

> **Course:** The Complete Claude Code Course (Module 6 of 10)
>
> **Duration:** ~90 minutes
>
> **Prerequisites:** Completion of Modules 1-5, Node.js 18+ installed, basic understanding of client-server architecture

---

## Learning Objectives

By the end of this module, you will be able to:

- **Understand** what the Model Context Protocol (MCP) is and why it exists
- **Explain** the MCP architecture including transports, tools, resources, and prompts
- **Configure** MCP servers in Claude Code at both global and project levels
- **Set up** popular MCP servers for GitHub, databases, filesystems, and more
- **Build** a custom MCP server from scratch in TypeScript and Python
- **Apply** MCP best practices for security, performance, and maintainability
- **Discover** community-built MCP servers and evaluate them for your workflows

---

## 1. What is MCP (Model Context Protocol)?

### The Problem MCP Solves

Every AI coding tool eventually hits the same wall: **isolation**. The AI model can read files and run shell commands, but it has no native way to interact with your database, your project management tool, your cloud provider, or your internal APIs. Developers end up writing glue code, copying data back and forth, or giving the AI vague instructions about external systems it cannot actually touch.

MCP solves this by providing a **standardized protocol** for connecting AI models to external tools and data sources.

### The Definition

The **Model Context Protocol (MCP)** is an open protocol developed by Anthropic that defines how AI applications (clients) communicate with external tool providers (servers). It establishes a universal standard for tool integration, much like how USB established a universal standard for peripheral devices.

Think of it this way:

| Analogy | Without Standard | With Standard |
|---|---|---|
| **Hardware** | Every device needs a custom cable | USB works with everything |
| **Web** | Every API has a unique auth flow | OAuth provides a standard |
| **AI Tools** | Every integration is custom-built | MCP provides a universal connector |

MCP is **"USB for AI"** -- a universal connector that lets any AI application talk to any tool provider through a single, well-defined protocol.

### What MCP Provides

MCP servers expose three categories of capabilities to Claude Code:

| Capability | Description | Example |
|---|---|---|
| **Tools** | Functions the AI can call to perform actions | `create_issue`, `run_query`, `send_message` |
| **Resources** | Data the AI can read for context | Database schemas, configuration files, API documentation |
| **Prompts** | Pre-built prompt templates for common tasks | "Summarize this database table", "Review this PR" |

### Why Anthropic Built MCP

Before MCP, every AI tool integration was a one-off effort. If you wanted Claude Code to talk to PostgreSQL, someone had to build a PostgreSQL integration. If you wanted it to talk to Jira, someone had to build a Jira integration. Each integration had its own protocol, its own authentication mechanism, and its own data format.

MCP changes this by defining:

- A **standard message format** (JSON-RPC 2.0) for all communication
- A **standard capability negotiation** so the client knows what the server can do
- A **standard lifecycle** for starting, running, and stopping tool servers
- A **standard security model** for permissions and access control

The result is that **anyone can build an MCP server** for any service, and it will work with **any MCP client** -- not just Claude Code, but any AI tool that implements the protocol.

---

## 2. MCP Architecture

### The Full Picture

```
┌─────────────────────────────────────────────────────────────┐
│                                                             │
│   Claude Code (MCP Client)                                  │
│   ┌───────────────────────────────────────────────────┐     │
│   │  You: "Show me all users who signed up last week" │     │
│   │                                                   │     │
│   │  Claude Code:                                     │     │
│   │    1. Understands the request                     │     │
│   │    2. Identifies the right MCP tool to use        │     │
│   │    3. Calls the tool with the right parameters    │     │
│   │    4. Receives the result                         │     │
│   │    5. Formats the answer for you                  │     │
│   └──────────────────┬────────────────────────────────┘     │
│                      │                                      │
│                      ▼                                      │
│   ┌──────────────────────────────────────┐                  │
│   │  MCP Protocol Layer                  │                  │
│   │  (JSON-RPC 2.0 over stdio or SSE)   │                  │
│   └──────────────────┬───────────────────┘                  │
│                      │                                      │
└──────────────────────┼──────────────────────────────────────┘
                       │
         ┌─────────────┼─────────────┐
         ▼             ▼             ▼
┌──────────────┐ ┌──────────┐ ┌──────────────┐
│  MCP Server  │ │MCP Server│ │  MCP Server  │
│  (Postgres)  │ │ (GitHub) │ │ (Filesystem) │
└──────┬───────┘ └────┬─────┘ └──────┬───────┘
       ▼              ▼              ▼
┌──────────────┐ ┌──────────┐ ┌──────────────┐
│  PostgreSQL  │ │ GitHub   │ │  Local File  │
│  Database    │ │ API      │ │  System      │
└──────────────┘ └──────────┘ └──────────────┘
```

### Transport Mechanisms

MCP supports two transport mechanisms for communication between the client and server:

#### stdio (Standard Input/Output) -- Local Servers

The most common transport for local MCP servers. The client spawns the server as a child process and communicates through stdin/stdout pipes.

```
Claude Code ──stdin──▶ MCP Server Process
Claude Code ◀─stdout── MCP Server Process
```

**Characteristics:**
- Server runs as a local process on your machine
- No network communication required
- Fastest possible latency
- Server lifecycle managed by Claude Code (started/stopped automatically)
- Best for: local tools, file operations, local databases

**Example:** When you configure a filesystem MCP server, Claude Code spawns it as a child process. Messages are sent through stdin and responses come back through stdout. When you end your Claude Code session, the server process is terminated.

#### SSE (Server-Sent Events) -- Remote Servers

Used for MCP servers running on remote machines or as web services. Communication happens over HTTP with Server-Sent Events for server-to-client streaming.

```
Claude Code ──HTTP POST──▶ Remote MCP Server
Claude Code ◀───SSE───── Remote MCP Server
```

**Characteristics:**
- Server runs remotely (different machine, cloud service, etc.)
- Communication over HTTP/HTTPS
- Higher latency than stdio
- Server lifecycle managed independently
- Best for: shared team servers, cloud-hosted tools, remote databases

### The Three Primitives

#### Tools

Tools are **functions that the AI can invoke** to perform actions. They are the most common MCP primitive and the one you will interact with most often.

```json
{
  "name": "run_query",
  "description": "Execute a read-only SQL query against the connected database",
  "inputSchema": {
    "type": "object",
    "properties": {
      "sql": {
        "type": "string",
        "description": "The SQL query to execute"
      }
    },
    "required": ["sql"]
  }
}
```

When Claude Code decides to use this tool, it sends a JSON-RPC request:

```json
{
  "jsonrpc": "2.0",
  "method": "tools/call",
  "params": {
    "name": "run_query",
    "arguments": {
      "sql": "SELECT * FROM users WHERE created_at > NOW() - INTERVAL '7 days'"
    }
  },
  "id": 1
}
```

And the server responds:

```json
{
  "jsonrpc": "2.0",
  "result": {
    "content": [
      {
        "type": "text",
        "text": "| id | name | email | created_at |\n|---|---|---|---|\n| 42 | Alice | alice@example.com | 2025-05-20 |"
      }
    ]
  },
  "id": 1
}
```

#### Resources

Resources are **data that the AI can read** for context. Unlike tools, resources are not actions -- they are information the AI can pull in to better understand the environment.

```json
{
  "uri": "postgres://localhost/mydb/schema",
  "name": "Database Schema",
  "description": "The complete schema of the connected database",
  "mimeType": "application/json"
}
```

Resources are useful for giving the AI background knowledge -- database schemas, API documentation, configuration files -- without requiring the AI to execute a query or command.

#### Prompts

Prompts are **pre-built prompt templates** that MCP servers can expose. They provide structured ways to interact with the server's capabilities.

```json
{
  "name": "analyze_table",
  "description": "Generate a comprehensive analysis of a database table",
  "arguments": [
    {
      "name": "table_name",
      "description": "The name of the table to analyze",
      "required": true
    }
  ]
}
```

Prompts are the least commonly used primitive but are valuable for creating standardized workflows that team members can reuse.

---

## 3. Configuring MCP Servers in Claude Code

### Configuration File Location

MCP servers are configured in JSON settings files. There are two levels:

| Level | File Location | Scope |
|---|---|---|
| **Global** | `~/.claude/settings.json` | Applies to all projects for the current user |
| **Project** | `.claude/settings.json` (in project root) | Applies only to the specific project |

Project-level configuration **overrides** global configuration for the same server name. This allows you to have a default database server globally but connect to a specific project database at the project level.

### Configuration Format

The `mcpServers` object maps server names to their configuration:

```json
{
  "mcpServers": {
    "server-name": {
      "command": "executable",
      "args": ["arg1", "arg2"],
      "env": {
        "ENV_VAR": "value"
      }
    }
  }
}
```

Each server entry has:

| Field | Required | Description |
|---|---|---|
| `command` | Yes | The executable to run (e.g., `npx`, `node`, `python`) |
| `args` | Yes | Array of arguments passed to the command |
| `env` | No | Environment variables to set for the server process |

### Full Configuration Example

Here is a realistic project-level `.claude/settings.json` with multiple MCP servers configured:

```json
{
  "mcpServers": {
    "filesystem": {
      "command": "npx",
      "args": ["-y", "@anthropic-ai/mcp-filesystem", "/home/user/projects/my-app"],
      "env": {}
    },
    "github": {
      "command": "npx",
      "args": ["-y", "@anthropic-ai/mcp-github"],
      "env": {
        "GITHUB_TOKEN": "ghp_xxxxxxxxxxxxxxxxxxxx"
      }
    },
    "postgres": {
      "command": "npx",
      "args": [
        "-y",
        "@anthropic-ai/mcp-postgres",
        "postgresql://dev_user:dev_pass@localhost:5432/myapp_dev"
      ]
    },
    "memory": {
      "command": "npx",
      "args": ["-y", "@anthropic-ai/mcp-memory"],
      "env": {}
    }
  }
}
```

### Using the `claude mcp` Command

Claude Code provides a built-in CLI for managing MCP servers without manually editing JSON files.

#### Adding a Server

```bash
# Syntax: claude mcp add <name> -- <command> [args...]
claude mcp add github -- npx -y @anthropic-ai/mcp-github

# With a specific scope (project or global)
claude mcp add --scope project postgres -- npx -y @anthropic-ai/mcp-postgres postgresql://localhost/mydb

claude mcp add --scope global memory -- npx -y @anthropic-ai/mcp-memory
```

#### Listing Configured Servers

```bash
# List all configured MCP servers
claude mcp list

# Example output:
# MCP Servers:
#   github     npx -y @anthropic-ai/mcp-github          (project)
#   postgres   npx -y @anthropic-ai/mcp-postgres ...     (project)
#   memory     npx -y @anthropic-ai/mcp-memory           (global)
```

#### Removing a Server

```bash
# Remove a server by name
claude mcp remove github
```

### Verifying MCP Servers Are Working

After configuring MCP servers, start a Claude Code session and check that the tools are available:

```bash
$ claude

> What MCP tools do you have available?

# Claude Code will list all connected MCP servers and their tools, e.g.:
# I have access to the following MCP tools:
# - github: create_issue, list_issues, create_pull_request, ...
# - postgres: run_query, list_tables, describe_table, ...
# - filesystem: read_file, write_file, list_directory, ...
```

If a server fails to connect, Claude Code will report the error at startup. Common issues include missing environment variables, incorrect paths, or the server package not being installed.

---

## 4. Popular MCP Servers

This section covers the most widely used MCP servers and their capabilities.

### Filesystem Server

**Package:** `@anthropic-ai/mcp-filesystem`

The filesystem server provides enhanced file operations beyond what Claude Code can do natively. It is particularly useful when you want to restrict file access to specific directories.

**Capabilities:**

| Tool | Description |
|---|---|
| `read_file` | Read the contents of a file |
| `write_file` | Write content to a file |
| `list_directory` | List files and subdirectories |
| `create_directory` | Create a new directory |
| `move_file` | Move or rename a file |
| `search_files` | Search for files matching a pattern |
| `get_file_info` | Get metadata about a file (size, modified date, etc.) |

**Setup:**

```bash
# Add with specific allowed directories
claude mcp add filesystem -- npx -y @anthropic-ai/mcp-filesystem /home/user/projects /home/user/documents
```

**Usage example in Claude Code:**

```
> List all TypeScript files in the src directory that were modified in the last 24 hours

# Claude Code uses the filesystem MCP server's search_files and get_file_info tools
# to find recently modified .ts files
```

**Security note:** The filesystem server only allows access to the directories you explicitly specify in the args. This is a key security feature -- it prevents the AI from accessing files outside the allowed paths.

### GitHub Server

**Package:** `@anthropic-ai/mcp-github`

The GitHub server provides deep integration with the GitHub API, enabling Claude Code to manage repositories, issues, pull requests, and more.

**Capabilities:**

| Tool | Description |
|---|---|
| `create_issue` | Create a new issue in a repository |
| `list_issues` | List issues with filtering options |
| `create_pull_request` | Create a new pull request |
| `list_pull_requests` | List PRs with filtering |
| `get_pull_request_diff` | Get the diff of a PR |
| `create_branch` | Create a new branch |
| `search_repositories` | Search for repositories |
| `get_file_contents` | Read a file from a repository |
| `create_or_update_file` | Commit a file change |
| `push_files` | Push multiple file changes in one commit |
| `search_code` | Search code across repositories |

**Setup:**

```bash
# First, create a GitHub personal access token at https://github.com/settings/tokens
# The token needs: repo, read:org, read:user scopes

# Add the server with the token
claude mcp add github -- npx -y @anthropic-ai/mcp-github

# Set the environment variable (add to your shell profile for persistence)
export GITHUB_TOKEN=ghp_your_personal_access_token_here
```

Alternatively, configure it directly in `.claude/settings.json`:

```json
{
  "mcpServers": {
    "github": {
      "command": "npx",
      "args": ["-y", "@anthropic-ai/mcp-github"],
      "env": {
        "GITHUB_TOKEN": "ghp_your_personal_access_token_here"
      }
    }
  }
}
```

**Usage examples in Claude Code:**

```
> Create an issue titled "Fix login timeout bug" with a description of the problem

> List all open PRs assigned to me

> Search the codebase on GitHub for uses of the deprecated parseConfig function
```

### Database Servers

#### PostgreSQL Server

**Package:** `@anthropic-ai/mcp-postgres`

**Capabilities:**

| Tool | Description |
|---|---|
| `run_query` | Execute a read-only SQL query |
| `list_tables` | List all tables in the database |
| `describe_table` | Get the schema of a specific table |

**Setup:**

```bash
# Add with your database connection string
claude mcp add postgres -- npx -y @anthropic-ai/mcp-postgres "postgresql://user:password@localhost:5432/mydb"
```

**Usage examples:**

```
> Show me the schema of the orders table

> Find the top 10 customers by total order value in the last month

> Are there any orders with a null shipping_address? How many?
```

**Important:** The PostgreSQL MCP server runs queries in **read-only mode** by default. This is a safety feature that prevents accidental data modification. If you need write access, you must explicitly configure it (and should only do so with great caution).

#### SQLite Server

**Package:** `@anthropic-ai/mcp-sqlite`

Similar to the PostgreSQL server but for local SQLite databases. Ideal for development and testing environments.

```bash
claude mcp add sqlite -- npx -y @anthropic-ai/mcp-sqlite /path/to/database.db
```

### Web / Fetch Server

**Package:** `@anthropic-ai/mcp-fetch`

The fetch server allows Claude Code to retrieve and process web content.

**Capabilities:**

| Tool | Description |
|---|---|
| `fetch` | Fetch a URL and return its content as markdown |

**Setup:**

```bash
claude mcp add fetch -- npx -y @anthropic-ai/mcp-fetch
```

**Usage examples:**

```
> Fetch the documentation page at https://docs.example.com/api and summarize the authentication section

> Get the latest release notes from our project's changelog URL
```

### Memory Server

**Package:** `@anthropic-ai/mcp-memory`

The memory server provides persistent knowledge storage that survives across Claude Code sessions. It builds a knowledge graph that Claude Code can query and update.

**Capabilities:**

| Tool | Description |
|---|---|
| `create_entities` | Store new knowledge entities |
| `create_relations` | Define relationships between entities |
| `search_nodes` | Search the knowledge graph |
| `open_nodes` | Retrieve specific entities |
| `delete_entities` | Remove stored knowledge |

**Setup:**

```bash
claude mcp add memory -- npx -y @anthropic-ai/mcp-memory
```

**Usage examples:**

```
> Remember that our API rate limit is 1000 requests per minute per user

> What do you remember about our deployment process?

> Store the fact that the billing service depends on Stripe API v2023-10-16
```

The memory server is especially powerful for maintaining project knowledge that goes beyond what fits in a `CLAUDE.md` file -- things like architectural decisions, debugging notes, deployment procedures, and team conventions.

### Brave Search Server

**Package:** `@anthropic-ai/mcp-brave-search`

Integrates web search capabilities into Claude Code, allowing it to find real-time information from the internet.

**Setup:**

```bash
# Requires a Brave Search API key from https://brave.com/search/api/
claude mcp add brave-search -- npx -y @anthropic-ai/mcp-brave-search

# Set the API key
export BRAVE_API_KEY=your_api_key_here
```

**Usage examples:**

```
> Search for the latest best practices for PostgreSQL connection pooling in Node.js

> What are the current rate limits for the GitHub API?
```

---

## 5. Setting Up Common MCP Servers -- Step by Step

This section provides complete, copy-paste-ready setup instructions for the most commonly used MCP servers.

### Step-by-Step: GitHub MCP Server

**Prerequisites:** Node.js 18+, a GitHub account

**Step 1: Generate a GitHub Personal Access Token**

```
1. Go to https://github.com/settings/tokens
2. Click "Generate new token (classic)"
3. Name it "Claude Code MCP"
4. Select scopes: repo, read:org, read:user
5. Click "Generate token"
6. Copy the token (starts with ghp_)
```

**Step 2: Add the MCP Server**

```bash
# Option A: Using the CLI command
claude mcp add github -- npx -y @anthropic-ai/mcp-github

# Option B: Adding directly to settings.json
# Edit .claude/settings.json and add the github entry shown in Section 3
```

**Step 3: Configure the Token**

```bash
# Option A: Set as environment variable (add to ~/.bashrc or ~/.zshrc for persistence)
export GITHUB_TOKEN=ghp_your_token_here

# Option B: Include in the MCP server config env block
# (See the settings.json example in Section 3)
```

**Step 4: Verify**

```bash
$ claude

> List the open issues on my current repository

# If working correctly, Claude Code will use the GitHub MCP tools to
# fetch and display your open issues
```

### Step-by-Step: PostgreSQL MCP Server

**Prerequisites:** Node.js 18+, a running PostgreSQL instance

**Step 1: Get Your Connection String**

```bash
# Format: postgresql://username:password@host:port/database
# Examples:
# Local development:   postgresql://dev:devpass@localhost:5432/myapp_dev
# Docker container:    postgresql://postgres:postgres@localhost:5433/myapp
# Remote server:       postgresql://admin:secret@db.example.com:5432/production
```

**Step 2: Add the MCP Server**

```bash
claude mcp add postgres -- npx -y @anthropic-ai/mcp-postgres "postgresql://dev:devpass@localhost:5432/myapp_dev"
```

**Step 3: Verify**

```bash
$ claude

> Show me all the tables in the database

# Claude Code should list your database tables using the MCP server

> Describe the users table

# Claude Code should show the column names, types, and constraints
```

### Step-by-Step: Filesystem MCP Server

**Prerequisites:** Node.js 18+

**Step 1: Decide Which Directories to Expose**

Think carefully about which directories the server should have access to. Only include directories that Claude Code legitimately needs to access.

```bash
# Good: Specific project directories
/home/user/projects/my-app
/home/user/projects/my-app/docs

# Bad: Overly broad access
/home/user              # Too broad -- includes personal files
/                       # Dangerous -- entire filesystem
```

**Step 2: Add the MCP Server**

```bash
# Grant access to specific directories (space-separated)
claude mcp add filesystem -- npx -y @anthropic-ai/mcp-filesystem /home/user/projects/my-app /home/user/projects/shared-libs
```

**Step 3: Verify**

```bash
$ claude

> List the contents of the project root directory using the filesystem server

# Claude Code should use the MCP filesystem tools to list your directory
```

### Step-by-Step: Memory MCP Server

**Prerequisites:** Node.js 18+

**Step 1: Add the MCP Server**

```bash
# The memory server requires no additional configuration
claude mcp add memory -- npx -y @anthropic-ai/mcp-memory
```

**Step 2: Start Storing Knowledge**

```bash
$ claude

> Remember that our API uses JWT tokens with a 24-hour expiry, and the
  refresh token window is 7 days. The signing key is rotated monthly.

# Claude Code stores this in the persistent knowledge graph

> Remember that the billing service must be deployed before the
  user service when doing major releases, due to schema dependencies.

# Another piece of persistent knowledge stored
```

**Step 3: Retrieve Knowledge in Future Sessions**

```bash
# In a new Claude Code session, days or weeks later:
$ claude

> What do you remember about our JWT token configuration?

# Claude Code queries the memory server and retrieves the stored knowledge
```

---

## 6. Building a Custom MCP Server

When the existing MCP servers do not cover your needs, you can build your own. This section walks through creating custom MCP servers in both TypeScript and Python.

### When to Build a Custom Server

You should consider building a custom MCP server when:

- You have an **internal API** that no public MCP server supports
- You need to integrate with a **proprietary tool** (e.g., an internal deployment system)
- You want to create a **domain-specific abstraction** (e.g., a server that understands your company's data model)
- You need **custom security controls** beyond what existing servers offer

### TypeScript MCP Server

The official MCP SDK for TypeScript makes it straightforward to build a server.

#### Project Setup

```bash
# Create a new project
mkdir my-weather-server
cd my-weather-server
npm init -y

# Install the MCP SDK
npm install @modelcontextprotocol/sdk

# Install TypeScript tooling
npm install -D typescript @types/node tsx

# Initialize TypeScript
npx tsc --init
```

#### The Server Code

Create `src/index.ts`:

```typescript
import { McpServer } from "@modelcontextprotocol/sdk/server/mcp.js";
import { StdioServerTransport } from "@modelcontextprotocol/sdk/server/stdio.js";
import { z } from "zod";

// Create the MCP server instance
const server = new McpServer({
  name: "weather-server",
  version: "1.0.0",
  description: "Provides weather information for any location"
});

// ----- TOOL: get_weather -----
// Define a tool that Claude Code can call
server.tool(
  "get_weather",                                    // Tool name
  "Get the current weather for a specified city",   // Description
  {
    city: z.string().describe("The city name (e.g., 'San Francisco')"),
    units: z.enum(["celsius", "fahrenheit"]).optional()
      .describe("Temperature units (default: celsius)")
  },
  async ({ city, units = "celsius" }) => {
    try {
      // In a real server, you would call a weather API here
      // For demonstration, we return mock data
      const weatherData = await fetchWeatherFromAPI(city, units);

      return {
        content: [
          {
            type: "text",
            text: JSON.stringify(weatherData, null, 2)
          }
        ]
      };
    } catch (error) {
      return {
        content: [
          {
            type: "text",
            text: `Error fetching weather for ${city}: ${error}`
          }
        ],
        isError: true
      };
    }
  }
);

// ----- TOOL: get_forecast -----
server.tool(
  "get_forecast",
  "Get a 5-day weather forecast for a specified city",
  {
    city: z.string().describe("The city name"),
    days: z.number().min(1).max(7).optional()
      .describe("Number of forecast days (default: 5, max: 7)")
  },
  async ({ city, days = 5 }) => {
    const forecast = await fetchForecastFromAPI(city, days);

    return {
      content: [
        {
          type: "text",
          text: JSON.stringify(forecast, null, 2)
        }
      ]
    };
  }
);

// ----- RESOURCE: weather_api_docs -----
// Expose a resource that provides context about the weather data format
server.resource(
  "weather-docs",
  "docs://weather-api/format",
  async (uri) => {
    return {
      contents: [
        {
          uri: uri.href,
          mimeType: "text/markdown",
          text: `# Weather Data Format

## Current Weather Response
- **temperature**: number (in requested units)
- **condition**: string (e.g., "Sunny", "Cloudy", "Rainy")
- **humidity**: number (percentage)
- **wind_speed**: number (km/h)
- **wind_direction**: string (e.g., "NW", "SE")

## Forecast Response
- Array of daily forecasts, each containing:
  - **date**: ISO 8601 date string
  - **high**: number
  - **low**: number
  - **condition**: string
  - **precipitation_chance**: number (percentage)
`
        }
      ]
    };
  }
);

// ----- Helper functions (mock implementations) -----

async function fetchWeatherFromAPI(
  city: string,
  units: string
): Promise<object> {
  // Replace this with a real API call (e.g., OpenWeatherMap, WeatherAPI)
  return {
    city: city,
    temperature: units === "fahrenheit" ? 72 : 22,
    units: units,
    condition: "Partly Cloudy",
    humidity: 65,
    wind_speed: 12,
    wind_direction: "NW",
    updated_at: new Date().toISOString()
  };
}

async function fetchForecastFromAPI(
  city: string,
  days: number
): Promise<object> {
  const forecast = [];
  const today = new Date();

  for (let i = 0; i < days; i++) {
    const date = new Date(today);
    date.setDate(date.getDate() + i);
    forecast.push({
      date: date.toISOString().split("T")[0],
      high: 20 + Math.floor(Math.random() * 10),
      low: 10 + Math.floor(Math.random() * 8),
      condition: ["Sunny", "Cloudy", "Partly Cloudy", "Rainy"][
        Math.floor(Math.random() * 4)
      ],
      precipitation_chance: Math.floor(Math.random() * 100)
    });
  }

  return { city, days, forecast };
}

// ----- Start the server -----
async function main() {
  const transport = new StdioServerTransport();
  await server.connect(transport);
  console.error("Weather MCP server running on stdio");
}

main().catch(console.error);
```

#### Building and Running

```bash
# Add a build script to package.json
# "scripts": { "build": "tsc", "start": "node dist/index.js" }

# Build the server
npm run build

# Test it locally (the server reads from stdin and writes to stdout)
echo '{"jsonrpc":"2.0","method":"initialize","params":{"capabilities":{}},"id":1}' | node dist/index.js
```

#### Connecting to Claude Code

```bash
# Option 1: Using npx with tsx for development
claude mcp add weather -- npx tsx /path/to/my-weather-server/src/index.ts

# Option 2: Using the compiled JavaScript
claude mcp add weather -- node /path/to/my-weather-server/dist/index.js
```

#### Using Your Custom Server

```bash
$ claude

> What is the weather like in San Francisco right now?

# Claude Code calls the get_weather tool on your custom MCP server
# and returns the result in a natural language format

> Give me a 5-day forecast for Tokyo in Fahrenheit

# Claude Code calls the get_forecast tool with the appropriate parameters
```

### Python MCP Server

The MCP SDK is also available for Python, making it easy to build servers in the Python ecosystem.

#### Project Setup

```bash
# Create a new project
mkdir my-python-mcp-server
cd my-python-mcp-server

# Create a virtual environment
python -m venv venv
source venv/bin/activate

# Install the MCP SDK
pip install mcp
```

#### The Server Code

Create `server.py`:

```python
from mcp.server import Server
from mcp.server.stdio import stdio_server
from mcp.types import Tool, TextContent
import json
import asyncio
from datetime import datetime, timedelta

# Create the server instance
app = Server("project-stats-server")


@app.tool()
async def get_project_stats(directory: str) -> str:
    """Get statistics about a software project directory.

    Args:
        directory: Path to the project root directory
    """
    import os

    stats = {
        "total_files": 0,
        "total_directories": 0,
        "file_types": {},
        "total_size_bytes": 0
    }

    for root, dirs, files in os.walk(directory):
        # Skip hidden directories and node_modules
        dirs[:] = [d for d in dirs if not d.startswith('.') and d != 'node_modules']
        stats["total_directories"] += len(dirs)

        for file in files:
            if file.startswith('.'):
                continue
            stats["total_files"] += 1
            filepath = os.path.join(root, file)
            stats["total_size_bytes"] += os.path.getsize(filepath)

            ext = os.path.splitext(file)[1] or "(no extension)"
            stats["file_types"][ext] = stats["file_types"].get(ext, 0) + 1

    # Sort file types by count (descending)
    stats["file_types"] = dict(
        sorted(stats["file_types"].items(), key=lambda x: x[1], reverse=True)
    )

    return json.dumps(stats, indent=2)


@app.tool()
async def find_large_files(directory: str, threshold_kb: int = 100) -> str:
    """Find files larger than a given threshold in a project.

    Args:
        directory: Path to the project root directory
        threshold_kb: Size threshold in kilobytes (default: 100)
    """
    import os

    large_files = []
    threshold_bytes = threshold_kb * 1024

    for root, dirs, files in os.walk(directory):
        dirs[:] = [d for d in dirs if not d.startswith('.') and d != 'node_modules']

        for file in files:
            filepath = os.path.join(root, file)
            size = os.path.getsize(filepath)
            if size > threshold_bytes:
                large_files.append({
                    "path": filepath,
                    "size_kb": round(size / 1024, 2)
                })

    large_files.sort(key=lambda x: x["size_kb"], reverse=True)

    return json.dumps({
        "threshold_kb": threshold_kb,
        "count": len(large_files),
        "files": large_files[:50]  # Limit to top 50
    }, indent=2)


@app.tool()
async def find_todo_comments(directory: str) -> str:
    """Find all TODO, FIXME, HACK, and XXX comments in source code files.

    Args:
        directory: Path to the project root directory
    """
    import os
    import re

    code_extensions = {
        '.py', '.js', '.ts', '.tsx', '.jsx', '.java', '.go',
        '.rs', '.rb', '.php', '.c', '.cpp', '.h', '.hpp', '.cs'
    }

    pattern = re.compile(r'(TODO|FIXME|HACK|XXX)[:\s]*(.*)', re.IGNORECASE)
    todos = []

    for root, dirs, files in os.walk(directory):
        dirs[:] = [d for d in dirs if not d.startswith('.') and d != 'node_modules']

        for file in files:
            ext = os.path.splitext(file)[1]
            if ext not in code_extensions:
                continue

            filepath = os.path.join(root, file)
            try:
                with open(filepath, 'r', encoding='utf-8', errors='ignore') as f:
                    for line_num, line in enumerate(f, 1):
                        match = pattern.search(line)
                        if match:
                            todos.append({
                                "file": filepath,
                                "line": line_num,
                                "type": match.group(1).upper(),
                                "text": match.group(2).strip()
                            })
            except (PermissionError, OSError):
                continue

    return json.dumps({
        "total": len(todos),
        "by_type": {
            t: len([x for x in todos if x["type"] == t])
            for t in ["TODO", "FIXME", "HACK", "XXX"]
            if any(x["type"] == t for x in todos)
        },
        "items": todos
    }, indent=2)


async def main():
    async with stdio_server() as (read_stream, write_stream):
        await app.run(read_stream, write_stream)


if __name__ == "__main__":
    asyncio.run(main())
```

#### Connecting to Claude Code

```bash
# Connect the Python server
claude mcp add project-stats -- python /path/to/my-python-mcp-server/server.py

# Or if using a virtual environment:
claude mcp add project-stats -- /path/to/my-python-mcp-server/venv/bin/python /path/to/my-python-mcp-server/server.py
```

#### Using the Python Server

```bash
$ claude

> Get the project statistics for my current directory

# Claude Code calls get_project_stats and returns file counts, types, sizes

> Find all TODO comments in this project

# Claude Code calls find_todo_comments and returns a structured list

> Are there any files larger than 500KB in this project?

# Claude Code calls find_large_files with threshold_kb=500
```

### Custom Server Development Tips

1. **Start simple.** Build one tool first, test it, then add more.
2. **Use descriptive tool names and descriptions.** Claude Code uses these to decide when to invoke your tools.
3. **Return structured data.** JSON is the best format for tool responses -- it allows Claude Code to parse and present the data cleanly.
4. **Handle errors gracefully.** Always return an error message rather than crashing. Set `isError: true` in your response when something goes wrong.
5. **Log to stderr, not stdout.** In stdio transport, stdout is reserved for MCP protocol messages. Use `console.error()` (TypeScript) or `print(..., file=sys.stderr)` (Python) for debug logging.
6. **Test independently.** Before connecting to Claude Code, test your server with manual JSON-RPC messages via stdin.

---

## 7. MCP Best Practices

### Security

**Only enable servers you actively need.**
Every MCP server is an additional attack surface. A malicious or compromised MCP server could return harmful data to Claude Code. Only install servers from trusted sources and only enable them when you need them.

```bash
# Good: Enable specific servers for a specific project
# .claude/settings.json in a project that uses PostgreSQL
{
  "mcpServers": {
    "postgres": { ... }
  }
}

# Bad: Enable every server globally "just in case"
# ~/.claude/settings.json with 15 servers you rarely use
```

**Never hardcode secrets in configuration files.**
Use environment variables for tokens, passwords, and API keys. If your `.claude/settings.json` is committed to version control (which it might be for shared team configuration), hardcoded secrets become a security vulnerability.

```json
// BAD: Secret hardcoded in the config file
{
  "mcpServers": {
    "github": {
      "command": "npx",
      "args": ["-y", "@anthropic-ai/mcp-github"],
      "env": {
        "GITHUB_TOKEN": "ghp_a1b2c3d4e5f6g7h8i9j0_NEVER_DO_THIS"
      }
    }
  }
}
```

```bash
# GOOD: Use environment variables set in your shell profile
# In ~/.bashrc or ~/.zshrc:
export GITHUB_TOKEN=ghp_your_token_here

# Then the config does not need the env block at all,
# or references the variable set in the shell environment
```

**Use read-only database connections when possible.**
For the PostgreSQL and SQLite MCP servers, always prefer read-only connections unless you specifically need write access. This prevents accidental data modification.

```bash
# Use a read-only database user for the MCP server
claude mcp add postgres -- npx -y @anthropic-ai/mcp-postgres "postgresql://readonly_user:pass@localhost/mydb"
```

### Performance

**Use project-level configuration for project-specific servers.**
Global servers are loaded for every Claude Code session across all projects. If a server is only needed for one project, configure it at the project level.

```bash
# Project-specific: only loaded when working in this project
claude mcp add --scope project postgres -- npx -y @anthropic-ai/mcp-postgres "postgresql://localhost/this_project_db"

# Global: loaded for every project (use sparingly)
claude mcp add --scope global memory -- npx -y @anthropic-ai/mcp-memory
```

**Keep the number of MCP servers manageable.**
Every connected MCP server adds tool definitions to Claude Code's context. Too many servers with too many tools can slow down tool selection and increase token usage. Aim for 3-5 servers maximum per session.

### Debugging

**Monitor MCP server logs.**
When an MCP server misbehaves, check its stderr output for error messages. Since MCP servers using stdio transport write protocol messages to stdout, they typically log diagnostics to stderr.

```bash
# Run the server manually to see its stderr output
npx -y @anthropic-ai/mcp-postgres "postgresql://localhost/mydb" 2>server.log

# In another terminal, watch the logs
tail -f server.log
```

**Test servers independently before connecting.**
Before adding a new MCP server to Claude Code, verify it works on its own:

```bash
# Send an initialize request to verify the server starts correctly
echo '{"jsonrpc":"2.0","method":"initialize","params":{"protocolVersion":"2024-11-05","capabilities":{},"clientInfo":{"name":"test","version":"1.0"}},"id":1}' | npx -y @anthropic-ai/mcp-postgres "postgresql://localhost/mydb"
```

### Maintenance

**Keep MCP servers updated.**
MCP server packages receive bug fixes and new features. Update them periodically:

```bash
# npx with -y flag always fetches the latest version
# For globally installed packages, update explicitly:
npm update -g @anthropic-ai/mcp-github
```

**Review MCP server permissions regularly.**
As your project evolves, the MCP servers you need may change. Periodically review your configuration and remove servers you no longer use:

```bash
# List all configured servers
claude mcp list

# Remove servers you no longer need
claude mcp remove old-server-name
```

---

## 8. Awesome MCP Servers Directory

The MCP ecosystem is growing rapidly, with community developers building servers for an ever-expanding list of services. Here is a categorized overview of popular community-built servers.

### Project Management & Communication

| Server | Description |
|---|---|
| **Slack** | Send messages, search channels, manage conversations |
| **Linear** | Create and manage issues, projects, and cycles |
| **Jira** | Interact with Jira issues, sprints, and boards |
| **Notion** | Read and write Notion pages and databases |
| **Trello** | Manage boards, lists, and cards |
| **Discord** | Send messages, manage channels, read history |

### Cloud Providers

| Server | Description |
|---|---|
| **AWS** | Interact with AWS services (S3, Lambda, EC2, etc.) |
| **Google Cloud** | Manage GCP resources and services |
| **Azure** | Interact with Azure services and resources |
| **Cloudflare** | Manage Workers, DNS, and other Cloudflare services |
| **Vercel** | Deploy and manage Vercel projects |

### Developer Tools

| Server | Description |
|---|---|
| **Docker** | Manage containers, images, and compose stacks |
| **Kubernetes** | Interact with K8s clusters, pods, and deployments |
| **Sentry** | Query error reports and performance data |
| **Datadog** | Access monitoring dashboards and alerts |
| **PagerDuty** | Manage incidents and on-call schedules |

### Databases & Data

| Server | Description |
|---|---|
| **MongoDB** | Query and manage MongoDB collections |
| **Redis** | Interact with Redis key-value store |
| **Elasticsearch** | Search and query Elasticsearch indices |
| **BigQuery** | Run queries against Google BigQuery datasets |
| **Supabase** | Interact with Supabase projects and databases |

### AI & Machine Learning

| Server | Description |
|---|---|
| **Hugging Face** | Search and use models from the Hugging Face Hub |
| **Pinecone** | Manage vector database collections |
| **Weaviate** | Interact with Weaviate vector search |

### Where to Find More

The **awesome-mcp-servers** repository on GitHub is the most comprehensive directory of community-built MCP servers:

```bash
# Search for MCP servers on GitHub
# https://github.com/punkpeye/awesome-mcp-servers

# Or search npm for MCP packages
npm search mcp-server
```

When evaluating community MCP servers, consider:

1. **Is the source code public?** Open-source servers can be audited.
2. **How active is maintenance?** Check recent commits and issue responses.
3. **What permissions does it require?** Review what the server needs access to.
4. **Is it from a reputable author?** Check the maintainer's track record.
5. **Are there known security issues?** Check the issues tab and security advisories.

---

## Practical Exercises

### Exercise 1: Setting Up Your First MCP Server

**Objective:** Configure the filesystem MCP server and use it through Claude Code.

**Steps:**

1. Create a test directory with some sample files:
   ```bash
   mkdir -p ~/mcp-test-project/src
   echo 'console.log("hello");' > ~/mcp-test-project/src/index.js
   echo '# My Project' > ~/mcp-test-project/README.md
   echo '{"name": "test"}' > ~/mcp-test-project/package.json
   ```

2. Add the filesystem MCP server:
   ```bash
   claude mcp add filesystem -- npx -y @anthropic-ai/mcp-filesystem ~/mcp-test-project
   ```

3. Start Claude Code and verify the server is connected:
   ```bash
   claude
   > What MCP tools do you have available?
   ```

4. Use the filesystem server to explore and modify files:
   ```
   > List all files in the mcp-test-project directory
   > Read the contents of index.js
   > Create a new file called src/utils.js with a helper function
   ```

5. Remove the server when done:
   ```bash
   claude mcp remove filesystem
   ```

**Expected outcome:** You should see Claude Code using the filesystem MCP tools (not its built-in file tools) to interact with the test project.

---

### Exercise 2: Database Exploration with PostgreSQL MCP

**Objective:** Connect a PostgreSQL database to Claude Code and use natural language to explore data.

**Prerequisites:** A running PostgreSQL instance with sample data. If you do not have one, use Docker:

```bash
# Start a PostgreSQL container with sample data
docker run --name mcp-postgres-test \
  -e POSTGRES_PASSWORD=testpass \
  -e POSTGRES_DB=testdb \
  -p 5432:5432 \
  -d postgres:16

# Wait a few seconds for startup, then create sample tables
docker exec -i mcp-postgres-test psql -U postgres -d testdb <<'SQL'
CREATE TABLE users (
    id SERIAL PRIMARY KEY,
    name VARCHAR(100) NOT NULL,
    email VARCHAR(255) UNIQUE NOT NULL,
    created_at TIMESTAMP DEFAULT NOW()
);

CREATE TABLE orders (
    id SERIAL PRIMARY KEY,
    user_id INTEGER REFERENCES users(id),
    total DECIMAL(10,2) NOT NULL,
    status VARCHAR(20) DEFAULT 'pending',
    created_at TIMESTAMP DEFAULT NOW()
);

INSERT INTO users (name, email) VALUES
    ('Alice Johnson', 'alice@example.com'),
    ('Bob Smith', 'bob@example.com'),
    ('Carol White', 'carol@example.com');

INSERT INTO orders (user_id, total, status) VALUES
    (1, 99.99, 'completed'),
    (1, 45.50, 'pending'),
    (2, 200.00, 'completed'),
    (3, 15.75, 'cancelled');
SQL
```

**Steps:**

1. Add the PostgreSQL MCP server:
   ```bash
   claude mcp add postgres -- npx -y @anthropic-ai/mcp-postgres "postgresql://postgres:testpass@localhost:5432/testdb"
   ```

2. Start Claude Code and explore the database:
   ```
   > What tables are in the database?
   > Show me the schema of the users table
   > Who has the most orders?
   > What is the total revenue from completed orders?
   > Show me all users who have a pending order
   ```

3. Observe how Claude Code translates your natural language questions into SQL queries.

**Expected outcome:** Claude Code should generate correct SQL queries and present the results in a readable format. Pay attention to how it handles joins, aggregations, and filtering.

---

### Exercise 3: Building a Custom MCP Server

**Objective:** Build a simple custom MCP server that provides a useful tool.

**Steps:**

1. Create a project directory:
   ```bash
   mkdir ~/my-custom-mcp
   cd ~/my-custom-mcp
   npm init -y
   npm install @modelcontextprotocol/sdk zod
   npm install -D typescript tsx @types/node
   ```

2. Create the server at `~/my-custom-mcp/src/index.ts`:
   ```typescript
   import { McpServer } from "@modelcontextprotocol/sdk/server/mcp.js";
   import { StdioServerTransport } from "@modelcontextprotocol/sdk/server/stdio.js";
   import { z } from "zod";
   import { execSync } from "child_process";

   const server = new McpServer({
     name: "system-info",
     version: "1.0.0"
   });

   server.tool(
     "system_info",
     "Get system information (OS, memory, disk usage, uptime)",
     {},
     async () => {
       const info = {
         platform: process.platform,
         arch: process.arch,
         nodeVersion: process.version,
         uptime: `${Math.floor(process.uptime())} seconds`,
         memoryUsage: process.memoryUsage(),
         cwd: process.cwd()
       };

       return {
         content: [{ type: "text", text: JSON.stringify(info, null, 2) }]
       };
     }
   );

   server.tool(
     "count_lines",
     "Count lines of code in a file or directory",
     {
       path: z.string().describe("File or directory path to count lines in"),
       extension: z.string().optional()
         .describe("Only count files with this extension (e.g., '.ts')")
     },
     async ({ path, extension }) => {
       try {
         let cmd = `find ${path} -type f`;
         if (extension) {
           cmd += ` -name "*${extension}"`;
         }
         cmd += ` | xargs wc -l 2>/dev/null | tail -1`;

         const result = execSync(cmd, { encoding: "utf-8" }).trim();
         return {
           content: [{ type: "text", text: `Total lines: ${result}` }]
         };
       } catch (error) {
         return {
           content: [{ type: "text", text: `Error: ${error}` }],
           isError: true
         };
       }
     }
   );

   async function main() {
     const transport = new StdioServerTransport();
     await server.connect(transport);
   }

   main().catch(console.error);
   ```

3. Connect it to Claude Code:
   ```bash
   claude mcp add system-info -- npx tsx ~/my-custom-mcp/src/index.ts
   ```

4. Test it:
   ```
   > Get the system information
   > Count the lines of TypeScript code in the current project
   ```

**Expected outcome:** Your custom MCP server should respond to Claude Code's tool calls and return the expected data. You will see Claude Code select the appropriate tool based on your natural language request.

---

### Exercise 4: Multi-Server Workflow

**Objective:** Configure multiple MCP servers and use them together in a single Claude Code session to accomplish a complex task.

**Steps:**

1. Set up at least two MCP servers (e.g., filesystem + memory, or GitHub + postgres):
   ```bash
   claude mcp add filesystem -- npx -y @anthropic-ai/mcp-filesystem ~/projects/my-app
   claude mcp add memory -- npx -y @anthropic-ai/mcp-memory
   ```

2. Start Claude Code and perform a multi-server workflow:
   ```
   > Analyze the project structure in ~/projects/my-app using the filesystem
     tools, then store a summary of the architecture in your memory so you
     remember it next time.

   > Based on what you stored in memory, what are the main components of
     this project?
   ```

3. End the session, start a new one, and verify memory persistence:
   ```bash
   # Start a fresh session
   claude

   > What do you remember about the my-app project?
   ```

4. Observe how Claude Code selects the right MCP server and tool for each part of the task.

**Expected outcome:** Claude Code should seamlessly switch between MCP servers, using filesystem tools to analyze the project and memory tools to store/retrieve information. The stored memory should persist across sessions.

---

## Key Takeaways

1. **MCP is the universal connector for AI.** It standardizes how AI models interact with external tools and data sources, eliminating the need for custom integrations.

2. **The architecture is simple but powerful.** Claude Code (client) talks to MCP servers through JSON-RPC over stdio or SSE. Servers expose tools, resources, and prompts.

3. **Configuration is straightforward.** Add servers via `claude mcp add` or edit `.claude/settings.json` directly. Use project-level config for project-specific servers.

4. **Popular servers cover the most common needs.** GitHub, PostgreSQL, SQLite, filesystem, memory, and web fetch servers handle the majority of integration scenarios.

5. **Building custom servers is accessible.** Both the TypeScript and Python SDKs make it possible to create a working MCP server in under 100 lines of code.

6. **Security requires deliberate attention.** Only enable the servers you need, use environment variables for secrets, prefer read-only database connections, and vet community servers before installing them.

7. **The ecosystem is growing rapidly.** The awesome-mcp-servers directory and npm registry contain hundreds of community-built servers covering cloud providers, project management tools, databases, and more.

8. **MCP servers compose well.** The real power emerges when you combine multiple servers -- querying a database, storing insights in memory, and creating a GitHub issue, all in a single Claude Code session.

---

## Next Module

**[Module 7: Skills & Automation >>>](../module-07-skills-automation/README.md)**

In the next module, you will learn how to use Claude Code's skills system and headless mode to build automated workflows, CI/CD integrations, and custom slash commands that supercharge your development process.

---

<sub>**The Complete Claude Code Course** | Module 6 of 10 | MCP Servers & Tools Integration</sub>
