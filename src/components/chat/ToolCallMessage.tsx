"use client";

import { Loader2, FilePlus2, FileEdit, FileSearch, FileInput } from "lucide-react";

interface ToolCallMessageProps {
  toolName: string;
  args: Record<string, unknown>;
  state: string;
}

function getFileName(path: unknown): string {
  if (typeof path !== "string") return "file";
  const parts = path.split("/");
  return parts[parts.length - 1] || path;
}

function getToolDescription(
  toolName: string,
  args: Record<string, unknown>
): { label: string; icon: React.ComponentType<{ className?: string }> } {
  if (toolName === "str_replace_editor") {
    const command = args.command as string | undefined;
    const fileName = getFileName(args.path);

    switch (command) {
      case "create":
        return { label: `Creating ${fileName}`, icon: FilePlus2 };
      case "str_replace":
        return { label: `Editing ${fileName}`, icon: FileEdit };
      case "insert":
        return { label: `Inserting into ${fileName}`, icon: FileInput };
      case "view":
        return { label: `Reading ${fileName}`, icon: FileSearch };
      default:
        return { label: `Modifying ${fileName}`, icon: FileEdit };
    }
  }

  return { label: toolName, icon: FileEdit };
}

export function ToolCallMessage({ toolName, args, state }: ToolCallMessageProps) {
  const { label, icon: Icon } = getToolDescription(toolName, args);
  const isComplete = state === "result";

  return (
    <div className="inline-flex items-center gap-2 mt-2 px-3 py-1.5 bg-neutral-50 rounded-lg text-xs border border-neutral-200">
      {isComplete ? (
        <div className="w-2 h-2 rounded-full bg-emerald-500" />
      ) : (
        <Loader2 className="w-3 h-3 animate-spin text-blue-600" />
      )}
      <Icon className="w-3.5 h-3.5 text-neutral-500" />
      <span className="text-neutral-700">{label}</span>
    </div>
  );
}
