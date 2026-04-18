import { McpServer, ResourceTemplate } from "@modelcontextprotocol/sdk/server/mcp.js";
import { StdioServerTransport } from "@modelcontextprotocol/sdk/server/stdio.js";
import { z } from "zod";

// ---------------------------------------------------------------------------
// Component registry – add new components here as they become available
// ---------------------------------------------------------------------------

interface ComponentProp {
  name: string;
  type: string;
  required: boolean;
  default?: string;
  description: string;
}

interface ComponentData {
  name: string;
  description: string;
  importPath: string;
  props: ComponentProp[];
  examples: { title: string; code: string }[];
}

const components: Record<string, ComponentData> = {
  Button: {
    name: "Button",
    description:
      "Nebula Button component. Renders an accessible, styled button with support for multiple visual variants, sizes, icons, and a loading spinner state.",
    importPath: `import { Button } from '@nebula/components';`,
    props: [
      {
        name: "children",
        type: "React.ReactNode",
        required: true,
        description: "The label / content rendered inside the button.",
      },
      {
        name: "buttonKind",
        type: '"primaryBlue" | "primaryMagenta" | "secondaryBlue" | "secondaryMagenta" | "plainBlue" | "quaternary" | "warning"',
        required: false,
        default: '"primaryBlue"',
        description: "Visual variant of the button.",
      },
      {
        name: "buttonSize",
        type: '"small" | "medium"',
        required: false,
        default: '"medium"',
        description: "Size of the button.",
      },
      {
        name: "iconLeft",
        type: "React.ReactNode",
        required: false,
        description: "Icon rendered to the left of the button label.",
      },
      {
        name: "iconRight",
        type: "React.ReactNode",
        required: false,
        description: "Icon rendered to the right of the button label.",
      },
      {
        name: "loading",
        type: "boolean",
        required: false,
        default: "false",
        description:
          "When true, renders a loading spinner and disables interaction.",
      },
      {
        name: "loadingMessage",
        type: "string",
        required: false,
        description:
          "Accessible message announced to screen readers while the button is loading.",
      },
      {
        name: "disabled",
        type: "boolean",
        required: false,
        default: "false",
        description: "Disables the button.",
      },
      {
        name: "onClick",
        type: "(event: React.MouseEvent<HTMLButtonElement>) => void",
        required: false,
        description: "Click event handler.",
      },
      {
        name: "id",
        type: "string",
        required: false,
        description: "HTML id attribute for the button element.",
      },
      {
        name: "name",
        type: "string",
        required: false,
        description: "HTML name attribute for the button element.",
      },
      {
        name: "type",
        type: '"button" | "submit" | "reset"',
        required: false,
        default: '"button"',
        description: "HTML button type attribute.",
      },
    ],
    examples: [
      {
        title: "Basic button",
        code: `<Button buttonKind="primaryBlue">Click me</Button>`,
      },
      {
        title: "Button with icon on the left",
        code: `<Button buttonKind="primaryBlue" iconLeft={<Icon name="add" />}>Add item</Button>`,
      },
      {
        title: "Quaternary button",
        code: `<Button buttonKind="quaternary">Cancel</Button>`,
      },
      {
        title: "Small secondary button",
        code: `<Button buttonKind="secondaryBlue" buttonSize="small">Details</Button>`,
      },
      {
        title: "Loading button with spinner",
        code: `const [isLoading, setIsLoading] = useState(false);

const handleClick = () => {
  setIsLoading(true);
  setTimeout(() => setIsLoading(false), 3000);
};

<Button
  buttonKind="primaryBlue"
  iconLeft={<Icon name="save" />}
  loading={isLoading}
  loadingMessage="Loading…"
  onClick={handleClick}
>
  Save
</Button>`,
      },
      {
        title: "All button kind variants",
        code: `<div style={{ display: 'flex', gap: '10px' }}>
  <Button buttonKind="primaryBlue">Primary Blue</Button>
  <Button buttonKind="primaryMagenta">Primary Magenta</Button>
  <Button buttonKind="secondaryBlue">Secondary Blue</Button>
  <Button buttonKind="secondaryMagenta">Secondary Magenta</Button>
  <Button buttonKind="plainBlue">Plain Blue</Button>
  <Button buttonKind="quaternary">Quaternary</Button>
  <Button buttonKind="warning">Warning</Button>
</div>`,
      },
      {
        title: "Loading spinners across variants and sizes",
        code: `<div style={{ display: 'flex', gap: '10px' }}>
  <Button buttonKind="primaryBlue" loading />
  <Button buttonKind="primaryMagenta" loading />
  <Button buttonKind="plainBlue" loading />
  <Button buttonKind="quaternary" loading />
</div>
<div style={{ display: 'flex', gap: '10px', paddingTop: '10px' }}>
  <Button buttonKind="secondaryBlue" loading />
  <Button buttonKind="secondaryMagenta" loading />
  <Button buttonKind="warning" loading />
</div>
<div style={{ display: 'flex', gap: '10px', paddingTop: '10px' }}>
  <Button buttonKind="primaryBlue" buttonSize="small" loading />
  <Button buttonKind="primaryMagenta" buttonSize="small" loading />
  <Button buttonKind="plainBlue" buttonSize="small" loading />
  <Button buttonKind="quaternary" buttonSize="small" loading />
</div>`,
      },
    ],
  },
};

// ---------------------------------------------------------------------------
// Helpers
// ---------------------------------------------------------------------------

function formatComponentAsMarkdown(comp: ComponentData): string {
  let md = `# ${comp.name}\n\n${comp.description}\n\n`;
  md += `## Import\n\n\`\`\`tsx\n${comp.importPath}\n\`\`\`\n\n`;
  md += `## Props\n\n| Prop | Type | Required | Default | Description |\n|------|------|----------|---------|-------------|\n`;
  for (const p of comp.props) {
    md += `| \`${p.name}\` | \`${p.type}\` | ${p.required ? "Yes" : "No"} | ${p.default ? `\`${p.default}\`` : "–"} | ${p.description} |\n`;
  }
  md += `\n## Examples\n\n`;
  for (const ex of comp.examples) {
    md += `### ${ex.title}\n\n\`\`\`tsx\n${ex.code}\n\`\`\`\n\n`;
  }
  return md;
}

// ---------------------------------------------------------------------------
// MCP Server setup
// ---------------------------------------------------------------------------

const server = new McpServer({
  name: "nebula-mcp",
  version: "1.0.0",
});

// ---- Resources ------------------------------------------------------------

// Static resource: list of all available components
server.registerResource(
  "component-list",
  "nebula://components",
  {
    description: "List of all available Nebula components",
    mimeType: "application/json",
  },
  async () => ({
    contents: [
      {
        uri: "nebula://components",
        text: JSON.stringify(
          Object.keys(components).map((name) => ({
            name,
            description: components[name].description,
          })),
          null,
          2,
        ),
      },
    ],
  }),
);

// Dynamic resource: full docs for a specific component
server.registerResource(
  "component-docs",
  new ResourceTemplate("nebula://components/{componentName}", { list: undefined }),
  {
    description: "Full documentation for a specific Nebula component including props and usage examples",
    mimeType: "text/markdown",
  },
  async (uri, variables) => {
    const name = variables.componentName as string;
    const comp = Object.values(components).find(
      (c) => c.name.toLowerCase() === name.toLowerCase(),
    );
    if (!comp) {
      return {
        contents: [
          {
            uri: uri.href,
            text: `Component "${name}" not found. Available components: ${Object.keys(components).join(", ")}`,
          },
        ],
      };
    }
    return {
      contents: [
        {
          uri: uri.href,
          text: formatComponentAsMarkdown(comp),
        },
      ],
    };
  },
);

// ---- Tools ----------------------------------------------------------------

// Tool: get component info
server.registerTool(
  "get_component_info",
  {
    title: "Get Nebula Component Info",
    description:
      "Returns detailed information about a Nebula component — its props, import path, and usage examples. Use this before generating any UI code with Nebula components.",
    inputSchema: {
      componentName: z
        .string()
        .describe("Name of the Nebula component (e.g. Button)"),
    },
    annotations: {
      readOnlyHint: true,
    },
  },
  async ({ componentName }) => {
    const comp = Object.values(components).find(
      (c) => c.name.toLowerCase() === componentName.toLowerCase(),
    );
    if (!comp) {
      return {
        content: [
          {
            type: "text" as const,
            text: `Component "${componentName}" not found. Available components: ${Object.keys(components).join(", ")}`,
          },
        ],
      };
    }
    return {
      content: [
        {
          type: "text" as const,
          text: formatComponentAsMarkdown(comp),
        },
      ],
    };
  },
);

// Tool: list all components
server.registerTool(
  "list_components",
  {
    title: "List Nebula Components",
    description:
      "Returns the list of all available Nebula components with brief descriptions.",
    annotations: {
      readOnlyHint: true,
    },
  },
  async () => ({
    content: [
      {
        type: "text" as const,
        text: Object.values(components)
          .map((c) => `- **${c.name}**: ${c.description}`)
          .join("\n"),
      },
    ],
  }),
);

// Tool: generate component code
server.registerTool(
  "generate_component_code",
  {
    title: "Generate Nebula Component Code",
    description:
      "Generates correct JSX/TSX code for a Nebula component based on the caller's requirements. Always uses valid props from the component's API.",
    inputSchema: {
      componentName: z
        .string()
        .describe("Name of the Nebula component (e.g. Button)"),
      requirements: z
        .string()
        .describe(
          "Describe what the component should do — e.g. 'a primary blue button with a save icon on the left that shows a loading spinner on click'",
        ),
    },
  },
  async ({ componentName, requirements }) => {
    const comp = Object.values(components).find(
      (c) => c.name.toLowerCase() === componentName.toLowerCase(),
    );
    if (!comp) {
      return {
        content: [
          {
            type: "text" as const,
            text: `Component "${componentName}" not found. Available components: ${Object.keys(components).join(", ")}`,
          },
        ],
      };
    }

    // Provide the LLM with the full component spec so it can generate accurate code
    const systemContext = [
      `The user wants to generate code for the Nebula "${comp.name}" component.`,
      `User requirements: ${requirements}`,
      "",
      "Here is the complete, authoritative component API. ONLY use props listed here:",
      "",
      formatComponentAsMarkdown(comp),
      "",
      "Generate clean, production-ready TSX code that satisfies the user's requirements.",
      "Include the import statement. Do NOT invent props that are not listed above.",
    ].join("\n");

    return {
      content: [
        {
          type: "text" as const,
          text: systemContext,
        },
      ],
    };
  },
);

// ---- Prompts --------------------------------------------------------------

server.registerPrompt(
  "build-nebula-ui",
  {
    title: "Build Nebula UI",
    description:
      "A prompt template that helps build frontend UIs using Nebula components with correct props and patterns.",
    argsSchema: {
      task: z
        .string()
        .describe(
          "Describe the UI you want to build — e.g. 'a form with a submit button and a cancel button'",
        ),
    },
  },
  async ({ task }) => ({
    messages: [
      {
        role: "user" as const,
        content: {
          type: "text" as const,
          text: [
            `I want to build the following UI using Nebula components: ${task}`,
            "",
            "Before writing any code, use the get_component_info tool to look up the exact API for every Nebula component you plan to use.",
            "Only use props that actually exist in the component API — do NOT hallucinate props.",
            `Available Nebula components: ${Object.keys(components).join(", ")}`,
            "",
            "Please provide complete, production-ready TSX code with all necessary imports.",
          ].join("\n"),
        },
      },
    ],
  }),
);

// ---------------------------------------------------------------------------
// Start server
// ---------------------------------------------------------------------------

async function main() {
  const transport = new StdioServerTransport();
  await server.connect(transport);
  console.error("Nebula MCP server running on stdio");
}

main().catch((err) => {
  console.error("Fatal error:", err);
  process.exit(1);
});