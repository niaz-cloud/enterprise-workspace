/**
 * Block registry for the article editor. Content is stored as an ordered array
 * of typed blocks (JSON) — the same architecture as the CMS section system, so
 * no rich-text/WYSIWYG library is needed. Client-safe (no Prisma/Zod).
 */

export type BlockType =
  | "heading"
  | "paragraph"
  | "list"
  | "quote"
  | "callout"
  | "code"
  | "image"
  | "video"
  | "button"
  | "embed"
  | "table"
  | "hr";

export type Block = {
  id: string;
  type: BlockType;
  data: Record<string, unknown>;
};

export type BlockDefinition = {
  type: BlockType;
  label: string;
  description: string;
  defaultData: Record<string, unknown>;
};

export const CALLOUT_VARIANTS = ["info", "tip", "success", "warning"] as const;
export type CalloutVariant = (typeof CALLOUT_VARIANTS)[number];

export const BLOCK_DEFINITIONS: Record<BlockType, BlockDefinition> = {
  heading: {
    type: "heading",
    label: "Heading",
    description: "A section heading (H2–H4).",
    defaultData: { level: 2, text: "" },
  },
  paragraph: {
    type: "paragraph",
    label: "Paragraph",
    description: "A block of body text.",
    defaultData: { text: "" },
  },
  list: {
    type: "list",
    label: "List",
    description: "A bulleted or numbered list.",
    defaultData: { ordered: false, items: [] },
  },
  quote: {
    type: "quote",
    label: "Quote",
    description: "A blockquote with optional attribution.",
    defaultData: { text: "", cite: "" },
  },
  callout: {
    type: "callout",
    label: "Callout",
    description: "A highlighted info / tip / warning box.",
    defaultData: { variant: "info", title: "", text: "" },
  },
  code: {
    type: "code",
    label: "Code Block",
    description: "A code snippet with a language label.",
    defaultData: { language: "ts", code: "" },
  },
  image: {
    type: "image",
    label: "Image",
    description: "An image from the Media Library.",
    defaultData: { url: "", mediaId: "", alt: "", caption: "" },
  },
  video: {
    type: "video",
    label: "Video",
    description: "An embedded video (YouTube/Vimeo URL or file).",
    defaultData: { url: "", caption: "" },
  },
  button: {
    type: "button",
    label: "Button",
    description: "A call-to-action button/link.",
    defaultData: { label: "", href: "" },
  },
  embed: {
    type: "embed",
    label: "Embed",
    description: "Embed an external URL (iframe).",
    defaultData: { url: "" },
  },
  table: {
    type: "table",
    label: "Table",
    description: "A simple data table.",
    defaultData: { headers: ["Column 1", "Column 2"], rows: [["", ""]] },
  },
  hr: {
    type: "hr",
    label: "Divider",
    description: "A horizontal rule.",
    defaultData: {},
  },
};

export const BLOCK_TYPES = Object.keys(BLOCK_DEFINITIONS) as BlockType[];

export function blockLabel(type: BlockType): string {
  return BLOCK_DEFINITIONS[type]?.label ?? type;
}

export function isBlockType(value: string): value is BlockType {
  return value in BLOCK_DEFINITIONS;
}
