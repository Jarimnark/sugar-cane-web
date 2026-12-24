"use client";

import { useEditor, useEditorState, EditorContent, type Editor } from "@tiptap/react";
import StarterKit from "@tiptap/starter-kit";
import { CharacterCount, Placeholder } from "@tiptap/extensions";
import { useEffect } from "react";
import { Icon, type IconName } from "@/components/ui/icon";
import { t } from "@/lib/strings";

interface RichTextProps {
  /** Safe HTML (see descriptionHtml); "" when empty. */
  value: string;
  onChange: (html: string) => void;
  /** Visible characters, reported on load and on every change (for the counter). */
  onChars?: (textChars: number) => void;
  labelId: string;
  describedBy?: string;
  invalid?: boolean;
  placeholder?: string;
  maxChars: number;
}

type Tool = { icon: IconName; label: string; active: (e: Editor) => boolean; run: (e: Editor) => void };

/** Only the blocks the game page (.hb-prose) shows and the API keeps. */
const TOOLS: (Tool | "sep")[] = [
  { icon: "heading", label: t.editor.heading, active: (e) => e.isActive("heading", { level: 2 }), run: (e) => e.chain().focus().toggleHeading({ level: 2 }).run() },
  "sep",
  { icon: "bold", label: t.editor.bold, active: (e) => e.isActive("bold"), run: (e) => e.chain().focus().toggleBold().run() },
  { icon: "italic", label: t.editor.italic, active: (e) => e.isActive("italic"), run: (e) => e.chain().focus().toggleItalic().run() },
  { icon: "underline", label: t.editor.underline, active: (e) => e.isActive("underline"), run: (e) => e.chain().focus().toggleUnderline().run() },
  "sep",
  { icon: "list", label: t.editor.list, active: (e) => e.isActive("bulletList"), run: (e) => e.chain().focus().toggleBulletList().run() },
  { icon: "list-ol", label: t.editor.listOrdered, active: (e) => e.isActive("orderedList"), run: (e) => e.chain().focus().toggleOrderedList().run() },
];

/** Design system: Rich text (.hb-editor). Heading, bold, italic, underline and lists; keyboard shortcuts work too. */
export function RichText({ value, onChange, onChars, labelId, describedBy, invalid, placeholder, maxChars }: RichTextProps) {
  const editor = useEditor({
    immediatelyRender: false,
    extensions: [
      StarterKit.configure({
        heading: { levels: [2] },
        blockquote: false,
        code: false,
        codeBlock: false,
        horizontalRule: false,
        strike: false,
        link: false,
      }),
      Placeholder.configure({ placeholder: placeholder ?? "" }),
      CharacterCount.configure({ limit: maxChars }),
    ],
    content: value,
    editorProps: {
      attributes: {
        class: "hb-editor__area hb-prose",
        role: "textbox",
        "aria-multiline": "true",
        "aria-labelledby": labelId,
        ...(describedBy ? { "aria-describedby": describedBy } : {}),
        ...(invalid ? { "aria-invalid": "true" } : {}),
      },
    },
    onCreate({ editor: e }) {
      onChars?.(e.storage.characterCount.characters());
    },
    onUpdate({ editor: e }) {
      onChange(e.isEmpty ? "" : e.getHTML());
      onChars?.(e.storage.characterCount.characters());
    },
  });

  // Keep aria-invalid / aria-describedby in step with the field's error state.
  useEffect(() => {
    if (!editor) return;
    editor.setOptions({
      editorProps: {
        attributes: {
          class: "hb-editor__area hb-prose",
          role: "textbox",
          "aria-multiline": "true",
          "aria-labelledby": labelId,
          ...(describedBy ? { "aria-describedby": describedBy } : {}),
          ...(invalid ? { "aria-invalid": "true" } : {}),
        },
      },
    });
  }, [editor, labelId, describedBy, invalid]);

  const active = useEditorState({
    editor,
    selector: ({ editor: e }) => (e ? TOOLS.map((tool) => (tool === "sep" ? false : tool.active(e))) : []),
  });

  return (
    <div className="hb-editor">
      <div className="hb-editor__bar" role="toolbar" aria-label={t.editor.toolbar}>
        {TOOLS.map((tool, i) =>
          tool === "sep" ? (
            <span key={i} className="sep" aria-hidden="true" />
          ) : (
            <button
              key={tool.icon}
              type="button"
              className="hb-editor__btn"
              aria-label={tool.label}
              aria-pressed={Boolean(active?.[i])}
              disabled={!editor}
              onMouseDown={(e) => e.preventDefault()}
              onClick={() => editor && tool.run(editor)}
            >
              <Icon name={tool.icon} />
            </button>
          ),
        )}
      </div>
      {editor ? (
        <EditorContent editor={editor} />
      ) : (
        <div className="hb-editor__area hb-prose" aria-hidden="true" />
      )}
    </div>
  );
}
