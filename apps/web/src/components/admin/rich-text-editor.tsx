"use client";

import { FieldError } from "@/components/admin/form-controls";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { toLinkUrl } from "@/lib/rich-text";
import { cn } from "@/lib/utils";
import { EditorContent, useEditor, useEditorState, type Editor } from "@tiptap/react";
import StarterKit from "@tiptap/starter-kit";
import {
    Bold,
    Heading2,
    Heading3,
    Italic,
    Link2,
    List,
    ListOrdered,
    Redo2,
    Strikethrough,
    TextQuote,
    Underline,
    Undo2,
    type LucideIcon,
} from "lucide-react";
import { useEffect, useId, useRef, useState } from "react";

// Keep this the same as the allowed tags in apps/api/src/lib/rich-text.ts
const extensions = [
    StarterKit.configure({
        heading: { levels: [2, 3] },
        code: false,
        codeBlock: false,
        horizontalRule: false,
        trailingNode: false, // no empty line after a list at the end
        link: { openOnClick: false, defaultProtocol: "https" },
    }),
];

type ToolButtonProps = {
    icon: LucideIcon;
    label: string;
    isActive?: boolean;
    disabled?: boolean;
    onClick: () => void;
};

function ToolButton({ icon: Icon, label, isActive, disabled, onClick }: ToolButtonProps) {
    return (
        <Button
            type="button"
            variant="ghost"
            size="icon-lg"
            title={label}
            aria-label={label}
            aria-pressed={isActive}
            disabled={disabled}
            className="aria-pressed:bg-accent aria-pressed:text-accent-foreground"
            onMouseDown={(event) => event.preventDefault()} // keeps the text selected
            onClick={onClick}
        >
            <Icon aria-hidden="true" />
        </Button>
    );
}

function LinkForm({ editor, onClose }: { editor: Editor; onClose: () => void }) {
    const [url, setUrl] = useState<string>(editor.getAttributes("link").href ?? "");
    const [message, setMessage] = useState("");

    function save() {
        const href = toLinkUrl(url);
        if (!href) return setMessage("Enter a link, such as example.com");

        const chain = editor.chain().focus().extendMarkRange("link");
        if (editor.state.selection.empty && !editor.isActive("link")) {
            // Nothing is selected, so the link itself becomes the text
            chain.insertContent({ type: "text", text: url.trim(), marks: [{ type: "link", attrs: { href } }] });
        } else {
            chain.setLink({ href });
        }
        chain.run();
        onClose();
    }

    return (
        <div className="space-y-2 border-b p-2">
            <div className="flex flex-wrap gap-2">
                <Input
                    autoFocus
                    value={url}
                    placeholder="example.com"
                    aria-label="Link address"
                    aria-invalid={Boolean(message)}
                    className="h-9 min-w-40 flex-1"
                    onChange={(event) => {
                        setUrl(event.target.value);
                        setMessage("");
                    }}
                    onKeyDown={(event) => {
                        if (event.key === "Enter") {
                            event.preventDefault(); // do not submit the product form
                            save();
                        }
                        if (event.key === "Escape") onClose();
                    }}
                />
                <Button type="button" size="lg" onClick={save}>
                    Save link
                </Button>
                {editor.isActive("link") && (
                    <Button
                        type="button"
                        size="lg"
                        variant="outline"
                        onClick={() => {
                            editor.chain().focus().extendMarkRange("link").unsetLink().run();
                            onClose();
                        }}
                    >
                        Remove link
                    </Button>
                )}
                <Button type="button" size="lg" variant="ghost" onClick={onClose}>
                    Cancel
                </Button>
            </div>
            <FieldError message={message} />
        </div>
    );
}

function Toolbar({ editor, label }: { editor: Editor; label: string }) {
    const [isLinkOpen, setIsLinkOpen] = useState(false);
    const state = useEditorState({
        editor,
        selector: ({ editor }) => ({
            bold: editor.isActive("bold"),
            italic: editor.isActive("italic"),
            underline: editor.isActive("underline"),
            strike: editor.isActive("strike"),
            h2: editor.isActive("heading", { level: 2 }),
            h3: editor.isActive("heading", { level: 3 }),
            bulletList: editor.isActive("bulletList"),
            orderedList: editor.isActive("orderedList"),
            blockquote: editor.isActive("blockquote"),
            link: editor.isActive("link"),
            canUndo: editor.can().undo(),
            canRedo: editor.can().redo(),
        }),
    });
    const run = () => editor.chain().focus();

    return (
        <>
            <div role="group" aria-label={`${label} formatting`} className="flex flex-wrap gap-0.5 border-b p-1">
                <ToolButton icon={Bold} label="Bold" isActive={state.bold} onClick={() => run().toggleBold().run()} />
                <ToolButton icon={Italic} label="Italic" isActive={state.italic} onClick={() => run().toggleItalic().run()} />
                <ToolButton icon={Underline} label="Underline" isActive={state.underline} onClick={() => run().toggleUnderline().run()} />
                <ToolButton icon={Strikethrough} label="Strikethrough" isActive={state.strike} onClick={() => run().toggleStrike().run()} />
                <ToolButton icon={Heading2} label="Large heading" isActive={state.h2} onClick={() => run().toggleHeading({ level: 2 }).run()} />
                <ToolButton icon={Heading3} label="Small heading" isActive={state.h3} onClick={() => run().toggleHeading({ level: 3 }).run()} />
                <ToolButton icon={List} label="Bullet list" isActive={state.bulletList} onClick={() => run().toggleBulletList().run()} />
                <ToolButton icon={ListOrdered} label="Numbered list" isActive={state.orderedList} onClick={() => run().toggleOrderedList().run()} />
                <ToolButton icon={TextQuote} label="Quote" isActive={state.blockquote} onClick={() => run().toggleBlockquote().run()} />
                <ToolButton icon={Link2} label="Link" isActive={state.link || isLinkOpen} onClick={() => setIsLinkOpen((open) => !open)} />
                <ToolButton icon={Undo2} label="Undo" disabled={!state.canUndo} onClick={() => run().undo().run()} />
                <ToolButton icon={Redo2} label="Redo" disabled={!state.canRedo} onClick={() => run().redo().run()} />
            </div>
            {isLinkOpen && <LinkForm editor={editor} onClose={() => setIsLinkOpen(false)} />}
        </>
    );
}

type RichTextEditorProps = {
    label: string;
    value: string; // HTML, or "" when empty
    onChange: (html: string) => void;
    error?: string;
};

export function RichTextEditor({ label, value, onChange, error }: RichTextEditorProps) {
    const id = useId();
    const lastValue = useRef(value);

    const editor = useEditor({
        extensions,
        content: value,
        immediatelyRender: false, // the editor works only in the browser
        editorProps: {
            attributes: {
                role: "textbox",
                "aria-multiline": "true",
                "aria-labelledby": `${id}-label`,
                "aria-describedby": `${id}-error`,
                class: "rich-text min-h-40 px-3 py-2 outline-none",
            },
        },
        onUpdate: ({ editor }) => {
            const html = editor.isEmpty ? "" : editor.getHTML();
            lastValue.current = html;
            onChange(html);
        },
    });

    // The form can also change the value, for example when it is emptied after saving
    useEffect(() => {
        if (!editor || value === lastValue.current) return;
        lastValue.current = value;
        editor.commands.setContent(value, { emitUpdate: false });
    }, [editor, value]);

    return (
        <div className="space-y-2">
            <p
                id={`${id}-label`}
                className="w-fit text-sm leading-none font-medium"
                onClick={() => editor?.commands.focus()}
            >
                {label}
            </p>
            <div
                className={cn(
                    "overflow-hidden rounded-lg border border-input bg-background has-[.rich-text:focus]:border-ring has-[.rich-text:focus]:ring-3 has-[.rich-text:focus]:ring-ring/50",
                    error && "border-destructive",
                )}
            >
                {editor ? <Toolbar editor={editor} label={label} /> : <div className="h-11 border-b" />}
                <EditorContent editor={editor} className="max-h-[32rem] min-h-40 overflow-y-auto" />
            </div>
            <FieldError id={`${id}-error`} message={error} />
        </div>
    );
}
