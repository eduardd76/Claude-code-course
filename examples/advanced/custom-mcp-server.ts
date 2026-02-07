/**
 * Example: Custom MCP Server for Claude Code
 *
 * This MCP server provides project-specific tools for a web application.
 * It demonstrates how to build custom tools that integrate with Claude Code.
 *
 * Usage:
 *   1. npm install @modelcontextprotocol/sdk
 *   2. npx tsx custom-mcp-server.ts
 *   3. Add to .claude/settings.json mcpServers config
 */

import { McpServer } from "@modelcontextprotocol/sdk/server/mcp.js";
import { StdioServerTransport } from "@modelcontextprotocol/sdk/server/stdio.js";
import { z } from "zod";
import { execSync } from "child_process";
import * as fs from "fs";
import * as path from "path";

const server = new McpServer({
  name: "project-tools",
  version: "1.0.0",
});

// Tool 1: Check project health
server.tool(
  "check_project_health",
  "Run all health checks on the project (tests, lint, build, type check)",
  {},
  async () => {
    const results: Record<string, { status: string; output: string }> = {};

    const checks = [
      { name: "TypeScript", command: "npx tsc --noEmit" },
      { name: "ESLint", command: "npx eslint src/ --quiet" },
      { name: "Tests", command: "npm test -- --reporter=verbose" },
      { name: "Build", command: "npm run build" },
    ];

    for (const check of checks) {
      try {
        const output = execSync(check.command, {
          encoding: "utf-8",
          timeout: 60000,
        });
        results[check.name] = { status: "PASS", output: output.slice(0, 500) };
      } catch (error: any) {
        results[check.name] = {
          status: "FAIL",
          output: (error.stderr || error.stdout || "Unknown error").slice(0, 500),
        };
      }
    }

    return {
      content: [
        {
          type: "text",
          text: JSON.stringify(results, null, 2),
        },
      ],
    };
  }
);

// Tool 2: Get dependency info
server.tool(
  "get_dependency_info",
  "Get information about a project dependency",
  {
    package_name: z.string().describe("The npm package name to look up"),
  },
  async ({ package_name }) => {
    try {
      const packageJson = JSON.parse(
        fs.readFileSync("package.json", "utf-8")
      );
      const deps = {
        ...packageJson.dependencies,
        ...packageJson.devDependencies,
      };

      const installedVersion = deps[package_name] || "Not installed";

      // Get latest version from npm
      let latestVersion = "Unknown";
      try {
        latestVersion = execSync(`npm view ${package_name} version`, {
          encoding: "utf-8",
        }).trim();
      } catch {
        // Package might not exist on npm
      }

      return {
        content: [
          {
            type: "text",
            text: JSON.stringify(
              {
                package: package_name,
                installed: installedVersion,
                latest: latestVersion,
                needsUpdate: installedVersion !== latestVersion,
              },
              null,
              2
            ),
          },
        ],
      };
    } catch (error: any) {
      return {
        content: [
          {
            type: "text",
            text: `Error: ${error.message}`,
          },
        ],
      };
    }
  }
);

// Tool 3: Analyze code complexity
server.tool(
  "analyze_complexity",
  "Analyze code complexity for a given file or directory",
  {
    target: z.string().describe("File or directory path to analyze"),
  },
  async ({ target }) => {
    const targetPath = path.resolve(target);

    if (!fs.existsSync(targetPath)) {
      return {
        content: [{ type: "text", text: `Path not found: ${targetPath}` }],
      };
    }

    const stats = fs.statSync(targetPath);
    const files = stats.isDirectory()
      ? getFilesRecursive(targetPath, [".ts", ".tsx", ".js", ".jsx"])
      : [targetPath];

    const analysis = files.map((file) => {
      const content = fs.readFileSync(file, "utf-8");
      const lines = content.split("\n");
      const functions = (content.match(/function\s+\w+|=>\s*{|async\s+function/g) || []).length;
      const imports = (content.match(/^import\s/gm) || []).length;
      const todos = (content.match(/\/\/\s*TODO|\/\/\s*FIXME|\/\/\s*HACK/gi) || []).length;

      return {
        file: path.relative(process.cwd(), file),
        lines: lines.length,
        functions,
        imports,
        todos,
        complexity: functions > 10 ? "HIGH" : functions > 5 ? "MEDIUM" : "LOW",
      };
    });

    return {
      content: [
        {
          type: "text",
          text: JSON.stringify(
            {
              totalFiles: files.length,
              totalLines: analysis.reduce((sum, f) => sum + f.lines, 0),
              totalFunctions: analysis.reduce((sum, f) => sum + f.functions, 0),
              totalTodos: analysis.reduce((sum, f) => sum + f.todos, 0),
              files: analysis,
            },
            null,
            2
          ),
        },
      ],
    };
  }
);

// Tool 4: Generate test scaffold
server.tool(
  "generate_test_scaffold",
  "Generate a test file scaffold for a source file",
  {
    source_file: z.string().describe("Path to the source file to generate tests for"),
  },
  async ({ source_file }) => {
    const content = fs.readFileSync(source_file, "utf-8");
    const fileName = path.basename(source_file, path.extname(source_file));

    // Extract exported functions
    const exports = content.match(/export\s+(async\s+)?function\s+(\w+)/g) || [];
    const functionNames = exports.map((e) =>
      e.replace(/export\s+(async\s+)?function\s+/, "")
    );

    const testContent = `import { describe, it, expect } from 'vitest';
import { ${functionNames.join(", ")} } from './${fileName}';

${functionNames
  .map(
    (fn) => `describe('${fn}', () => {
  it('should work correctly with valid input', () => {
    // TODO: Implement test
    expect(true).toBe(true);
  });

  it('should handle edge cases', () => {
    // TODO: Implement test
    expect(true).toBe(true);
  });

  it('should throw on invalid input', () => {
    // TODO: Implement test
    expect(true).toBe(true);
  });
});`
  )
  .join("\n\n")}
`;

    const testFile = source_file.replace(/\.tsx?$/, ".test.ts");
    fs.writeFileSync(testFile, testContent);

    return {
      content: [
        {
          type: "text",
          text: `Generated test scaffold at ${testFile} with ${functionNames.length} test suites for: ${functionNames.join(", ")}`,
        },
      ],
    };
  }
);

// Helper: Recursively get files
function getFilesRecursive(dir: string, extensions: string[]): string[] {
  const files: string[] = [];
  const entries = fs.readdirSync(dir, { withFileTypes: true });

  for (const entry of entries) {
    const fullPath = path.join(dir, entry.name);
    if (entry.isDirectory() && !entry.name.startsWith(".") && entry.name !== "node_modules") {
      files.push(...getFilesRecursive(fullPath, extensions));
    } else if (entry.isFile() && extensions.some((ext) => entry.name.endsWith(ext))) {
      files.push(fullPath);
    }
  }

  return files;
}

// Start the server
async function main() {
  const transport = new StdioServerTransport();
  await server.connect(transport);
  console.error("Project Tools MCP Server running on stdio");
}

main().catch(console.error);
