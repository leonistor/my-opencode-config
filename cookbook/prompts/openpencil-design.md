# Kickoff prompt — OpenPencil wireframe or full design

Copy the block below into a new session. Fill `<...>` placeholders. The recipe is the source of truth: [`../openpencil-design.md`](../openpencil-design.md).

```text
Do a <wireframe | full design> pass in OpenPencil for <project> using ~/.config/opencode/cookbook/openpencil-design.md — read that recipe first; it is the source of truth.

Context: <the flow and screens needed, where the real text comes from, where the .fig should land>.

1. State the mode and owner before starting: a wireframe is run by this session with the restricted tool set; finished visual polish goes to @designer with the full surface; React implementation is neither. A wireframe stopping at polish is the handoff, not a failure.
2. Check the desktop app is open with a document. If it is not, report it and stop — do not retry in a loop. Enable the MCP for this session with /mcps -> open-pencil -> connect (wireframe denylist), or use the project's full config entry for a durable change; a partial enabled override does not work in V2. Full design needs a project entry that omits OPENPENCIL_MCP_DISABLED_TOOLS.
3. After any OpenPencil upgrade, regenerate and verify the tool denylist; check it once with a design document and once with a slides document open.
4. list_documents, then open_document docs/design/<slug>.fig or create_document + save_document. One file per project, one page per flow.
5. Read the project before drawing: openspec/**, docs/design/*.md, the data types or fixtures, existing components and routes.
6. One render call per screen; auto-layout frames; PascalCase frame names, layer names as prop/data keys. Anything appearing twice becomes a component with instances. Fill frames with the project's real text.
7. export_image the frames and read the PNG back — that is the visual gate, not plausible JSX. Deliver the committed .fig plus a component map (frame -> component, layer -> prop/key, screens covered and left open).

Report the .fig path, the component map and any screens deferred to @designer. Do not commit or push until I ask.
```
