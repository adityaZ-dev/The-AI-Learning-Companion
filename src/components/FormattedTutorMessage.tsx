import React from "react";

type MessageBlock =
  | { type: "list"; items: string[] }
  | { type: "paragraph"; text: string };

export function renderInlineFormatting(text: string): React.ReactNode {
  const segments = text.split(/(\*\*[^*]+\*\*|`[^`]+`)/g);
  return segments.map((seg, idx) => {
    if (seg.startsWith("**") && seg.endsWith("**") && seg.length > 4) {
      return (
        <strong
          key={idx}
          className="font-semibold text-slate-950 dark:text-white"
        >
          {renderInlineFormatting(seg.slice(2, -2))}
        </strong>
      );
    }
    if (seg.startsWith("`") && seg.endsWith("`") && seg.length > 2) {
      return (
        <code
          key={idx}
          className="rounded px-1.5 py-0.5 font-mono text-xs bg-slate-200/80 text-indigo-800 dark:bg-slate-900 dark:text-indigo-300"
        >
          {seg.slice(1, -1)}
        </code>
      );
    }
    return <React.Fragment key={idx}>{seg}</React.Fragment>;
  });
}

export interface FormattedTutorMessageProps {
  content: string;
}

export function FormattedTutorMessage({ content }: FormattedTutorMessageProps) {
  const lines = content.split("\n");
  const blocks: MessageBlock[] = [];

  for (const rawLine of lines) {
    const trimmed = rawLine.trim();
    if (!trimmed) continue;

    const bulletMatch = trimmed.match(/^(?:•|-|\*)\s+(.*)$/);
    if (bulletMatch) {
      const lastBlock = blocks[blocks.length - 1];
      if (lastBlock && lastBlock.type === "list") {
        lastBlock.items.push(bulletMatch[1]);
      } else {
        blocks.push({ type: "list", items: [bulletMatch[1]] });
      }
    } else {
      blocks.push({ type: "paragraph", text: trimmed });
    }
  }

  return (
    <div className="space-y-2.5 leading-relaxed">
      {blocks.map((block, idx) =>
        block.type === "list" ? (
          <ul key={idx} className="list-disc pl-5 space-y-1.5">
            {block.items.map((item, itemIdx) => (
              <li key={itemIdx} className="leading-relaxed">
                {renderInlineFormatting(item)}
              </li>
            ))}
          </ul>
        ) : (
          <p key={idx} className="leading-relaxed">
            {renderInlineFormatting(block.text)}
          </p>
        )
      )}
    </div>
  );
}
