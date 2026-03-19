import { test, expect, afterEach } from "vitest";
import { render, screen, cleanup } from "@testing-library/react";
import { ToolCallMessage } from "../ToolCallMessage";

afterEach(() => {
  cleanup();
});

test("shows 'Creating' message for create command", () => {
  render(
    <ToolCallMessage
      toolName="str_replace_editor"
      args={{ command: "create", path: "/components/Card.jsx" }}
      state="result"
    />
  );

  expect(screen.getByText("Creating Card.jsx")).toBeDefined();
});

test("shows 'Editing' message for str_replace command", () => {
  render(
    <ToolCallMessage
      toolName="str_replace_editor"
      args={{ command: "str_replace", path: "/components/Button.tsx" }}
      state="result"
    />
  );

  expect(screen.getByText("Editing Button.tsx")).toBeDefined();
});

test("shows 'Inserting into' message for insert command", () => {
  render(
    <ToolCallMessage
      toolName="str_replace_editor"
      args={{ command: "insert", path: "/App.jsx" }}
      state="result"
    />
  );

  expect(screen.getByText("Inserting into App.jsx")).toBeDefined();
});

test("shows 'Reading' message for view command", () => {
  render(
    <ToolCallMessage
      toolName="str_replace_editor"
      args={{ command: "view", path: "/utils/helpers.ts" }}
      state="result"
    />
  );

  expect(screen.getByText("Reading helpers.ts")).toBeDefined();
});

test("shows 'Modifying' message for unknown command", () => {
  render(
    <ToolCallMessage
      toolName="str_replace_editor"
      args={{ command: "unknown_cmd", path: "/index.ts" }}
      state="result"
    />
  );

  expect(screen.getByText("Modifying index.ts")).toBeDefined();
});

test("shows green dot when state is result", () => {
  const { container } = render(
    <ToolCallMessage
      toolName="str_replace_editor"
      args={{ command: "create", path: "/Card.jsx" }}
      state="result"
    />
  );

  expect(container.querySelector(".bg-emerald-500")).toBeDefined();
  expect(container.querySelector(".animate-spin")).toBeNull();
});

test("shows spinner when state is not result", () => {
  const { container } = render(
    <ToolCallMessage
      toolName="str_replace_editor"
      args={{ command: "create", path: "/Card.jsx" }}
      state="call"
    />
  );

  expect(container.querySelector(".animate-spin")).toBeDefined();
  expect(container.querySelector(".bg-emerald-500")).toBeNull();
});

test("falls back to tool name for unknown tools", () => {
  render(
    <ToolCallMessage
      toolName="some_other_tool"
      args={{}}
      state="result"
    />
  );

  expect(screen.getByText("some_other_tool")).toBeDefined();
});

test("handles missing path gracefully", () => {
  render(
    <ToolCallMessage
      toolName="str_replace_editor"
      args={{ command: "create" }}
      state="result"
    />
  );

  expect(screen.getByText("Creating file")).toBeDefined();
});
