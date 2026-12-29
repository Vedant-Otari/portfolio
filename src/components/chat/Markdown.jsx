const renderInlineMarkdown = (text) => {
  const tokenPattern = /(\*\*[^*]+\*\*|__[^_]+__|\*[^*]+\*|_[^_]+_|`[^`]+`|\[[^\]]+\]\(https?:\/\/[^\s)]+\))/g;
  return text.split(tokenPattern).filter(Boolean).map((token, index) => {
    if ((token.startsWith("**") && token.endsWith("**")) || (token.startsWith("__") && token.endsWith("__"))) {
      return <strong key={index} className="font-semibold">{token.slice(2, -2)}</strong>;
    }
    if ((token.startsWith("*") && token.endsWith("*")) || (token.startsWith("_") && token.endsWith("_"))) {
      return <em key={index}>{token.slice(1, -1)}</em>;
    }
    if (token.startsWith("`") && token.endsWith("`")) {
      return <code key={index} className="rounded bg-ink/10 px-1 py-0.5 font-mono text-[0.9em]">{token.slice(1, -1)}</code>;
    }
    const link = token.match(/^\[([^\]]+)\]\((https?:\/\/[^\s)]+)\)$/);
    if (link) {
      return <a key={index} href={link[2]} target="_blank" rel="noopener noreferrer" className="underline underline-offset-2 break-all">{link[1]}</a>;
    }
    return token;
  });
};

/** Shows the small part of Markdown that the assistant uses. */
export default function Markdown({ text }) {
  const lines = String(text || "").replace(/\r\n?/g, "\n").split("\n");
  const blocks = [];
  let paragraph = [];
  let listItems = [];
  let listType = null;
  let codeLines = [];
  let inCode = false;

  const flushParagraph = () => {
    if (!paragraph.length) return;
    blocks.push(<p key={blocks.length} className="mb-2 last:mb-0">{renderInlineMarkdown(paragraph.join(" ").trim())}</p>);
    paragraph = [];
  };
  const flushList = () => {
    if (!listItems.length) return;
    const Tag = listType === "ol" ? "ol" : "ul";
    blocks.push(
      <Tag key={blocks.length} className={`my-2 space-y-1 pl-5 ${listType === "ol" ? "list-decimal" : "list-disc"}`}>
        {listItems.map((item, index) => <li key={index} className="pl-0.5">{renderInlineMarkdown(item)}</li>)}
      </Tag>
    );
    listItems = [];
    listType = null;
  };

  lines.forEach((line) => {
    if (line.trim().startsWith("```")) {
      flushParagraph();
      flushList();
      if (inCode) {
        blocks.push(<pre key={blocks.length} className="my-2 overflow-x-auto rounded-[6px] bg-ink p-3 text-[13px] text-page"><code>{codeLines.join("\n")}</code></pre>);
        codeLines = [];
        inCode = false;
      } else {
        inCode = true;
      }
      return;
    }
    if (inCode) {
      codeLines.push(line);
      return;
    }
    const unordered = line.match(/^\s*[-*+]\s+(.+)$/);
    const ordered = line.match(/^\s*\d+[.)]\s+(.+)$/);
    if (unordered || ordered) {
      flushParagraph();
      const nextType = ordered ? "ol" : "ul";
      if (listType && listType !== nextType) flushList();
      listType = nextType;
      listItems.push((unordered || ordered)[1]);
      return;
    }
    flushList();
    if (!line.trim()) {
      flushParagraph();
      return;
    }
    const heading = line.match(/^(#{1,3})\s+(.+)$/);
    if (heading) {
      flushParagraph();
      const level = heading[1].length;
      const Tag = level === 1 ? "h3" : level === 2 ? "h4" : "h5";
      blocks.push(<Tag key={blocks.length} className="mb-1 mt-2 font-semibold leading-snug">{renderInlineMarkdown(heading[2])}</Tag>);
      return;
    }
    if (line.startsWith("> ")) {
      flushParagraph();
      blocks.push(<blockquote key={blocks.length} className="my-2 border-l-2 border-ink/30 pl-3 text-muted">{renderInlineMarkdown(line.slice(2))}</blockquote>);
      return;
    }
    paragraph.push(line.trim());
  });

  if (inCode) {
    blocks.push(<pre key={blocks.length} className="my-2 overflow-x-auto rounded-[6px] bg-ink p-3 text-[13px] text-page"><code>{codeLines.join("\n")}</code></pre>);
  }
  flushList();
  flushParagraph();
  return <div className="break-words leading-relaxed [&>*:first-child]:mt-0 [&>*:last-child]:mb-0">{blocks}</div>;
}
