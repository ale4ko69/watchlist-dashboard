# HeroUI React and MCP

HeroUI React v3 is the selected component library for the dashboard's approved visual redesign. Its React MCP server provides component documentation, source, styles, and theme variables to the designer and developer.

## Project MCP configuration

The project configuration is [`.codex/config.toml`](../.codex/config.toml). It launches `@heroui/react-mcp@1.2.0` through `npx.cmd` using Windows `cmd.exe`. Node.js 24, used by this project, satisfies the package's Node.js requirement. The pinned version avoids silently changing the executable on a later launch.

After adding or changing the configuration, restart Codex so the project-scoped MCP server can load. In Codex TUI use `/mcp` to check its connection. The command `codex mcp get heroui-react` confirms configuration, while a successful MCP tool call confirms the live connection.

## Application installation

After the user agrees to the mockups and the implementation task begins, configure Tailwind CSS v4 for this project's webpack build and install `@heroui/react` and `@heroui/styles` in the web workspace. Follow the official HeroUI v3 quick start and verify the installed versions and webpack integration. The React MCP server is a documentation tool and does not itself install the UI library.

Use HeroUI controls with accessible labels, focus behavior and keyboard support. Test the implementation against the approved desktop and responsive designs.

[HeroUI MCP server](https://heroui.com/en/docs/react/getting-started/mcp-server) · [HeroUI quick start](https://heroui.com/en/docs/react/getting-started/quick-start)
