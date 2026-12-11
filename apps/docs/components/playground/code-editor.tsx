"use client";

import { completeFromList } from "@codemirror/autocomplete";
import { indentWithTab } from "@codemirror/commands";
import { css } from "@codemirror/lang-css";
import { javascript } from "@codemirror/lang-javascript";
import { syntaxHighlighting } from "@codemirror/language";
import { EditorState, type Extension } from "@codemirror/state";
import { EditorView, keymap } from "@codemirror/view";
import { classHighlighter } from "@lezer/highlight";
import { basicSetup } from "codemirror";
import { useEffect, useRef } from "react";
import { completionNames } from "@/lib/playground/modules";

const exportCompletions = EditorState.languageData.of(() => [
	{
		autocomplete: completeFromList(
			completionNames.map((label) => ({
				label,
				type: /^use[A-Z]/.test(label)
					? "function"
					: /^[A-Z]/.test(label)
						? "class"
						: "variable",
				detail: "@servicenow/ui-react",
			})),
		),
	},
]);

function languageFor(path: string): Extension {
	if (path.endsWith(".css")) return css();
	if (path.endsWith(".json")) return javascript();
	return [
		javascript({
			jsx: !path.endsWith(".ts"),
			typescript: /\.tsx?$/.test(path),
		}),
		exportCompletions,
	];
}

/**
 * One view with a state per file, so each tab keeps its own undo history. A
 * file whose text changes from outside (a reset, another template) starts fresh.
 */
export function CodeEditor({
	files,
	path,
	onChange,
	label,
}: {
	files: Record<string, string>;
	path: string;
	onChange: (path: string, code: string) => void;
	label: string;
}) {
	const parent = useRef<HTMLDivElement>(null);
	const view = useRef<EditorView | null>(null);
	const states = useRef(new Map<string, EditorState>());
	const onChangeRef = useRef(onChange);
	onChangeRef.current = onChange;
	const doc = files[path] ?? "";

	useEffect(() => {
		const editor = new EditorView({ parent: parent.current as HTMLElement });
		view.current = editor;
		return () => editor.destroy();
	}, []);

	useEffect(() => {
		const editor = view.current;
		if (!editor) return;
		let state = states.current.get(path);
		if (!state || state.doc.toString() !== doc) {
			state = EditorState.create({
				doc,
				extensions: [
					basicSetup,
					keymap.of([indentWithTab]),
					EditorState.tabSize.of(2),
					languageFor(path),
					syntaxHighlighting(classHighlighter),
					EditorView.contentAttributes.of({ "aria-label": label }),
					EditorView.updateListener.of((update) => {
						states.current.set(path, update.state);
						if (update.docChanged) {
							onChangeRef.current(path, update.state.doc.toString());
						}
					}),
				],
			});
			states.current.set(path, state);
		}
		if (editor.state !== state) editor.setState(state);
	}, [path, doc, label]);

	return <div ref={parent} className="ds-docs-pg-editor" />;
}
