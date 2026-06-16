"use client";
import * as React from "react";
import { Plus, Trash2, Code2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { cn } from "@/lib/utils";

interface KeyValuePair {
  id: string;
  key: string;
  value: string;
  enabled: boolean;
}

function generateId() {
  return Math.random().toString(36).slice(2);
}

function emptyPair(): KeyValuePair {
  return { id: generateId(), key: "", value: "", enabled: true };
}

interface KeyValueEditorProps {
  pairs: KeyValuePair[];
  onChange: (pairs: KeyValuePair[]) => void;
  placeholder?: { key: string; value: string };
}

function KeyValueEditor({ pairs, onChange, placeholder }: KeyValueEditorProps) {
  function addRow() {
    onChange([...pairs, emptyPair()]);
  }

  function removeRow(id: string) {
    onChange(pairs.filter((p) => p.id !== id));
  }

  function updateRow(id: string, field: keyof KeyValuePair, val: string | boolean) {
    onChange(pairs.map((p) => (p.id === id ? { ...p, [field]: val } : p)));
  }

  return (
    <div className="space-y-2">
      {pairs.length === 0 && (
        <p className="text-sm text-gray-400 py-4 text-center">
          No items yet — click "Add row" to get started.
        </p>
      )}
      {pairs.map((pair) => (
        <div key={pair.id} className="flex items-center gap-2">
          <input
            type="checkbox"
            checked={pair.enabled}
            onChange={(e) => updateRow(pair.id, "enabled", e.target.checked)}
            className="h-4 w-4 rounded border-gray-300 text-blue-600 focus:ring-blue-500 shrink-0"
            title="Enable/disable this row"
          />
          <Input
            value={pair.key}
            onChange={(e) => updateRow(pair.id, "key", e.target.value)}
            placeholder={placeholder?.key ?? "Key"}
            className={cn(!pair.enabled && "opacity-50")}
          />
          <Input
            value={pair.value}
            onChange={(e) => updateRow(pair.id, "value", e.target.value)}
            placeholder={placeholder?.value ?? "Value"}
            className={cn(!pair.enabled && "opacity-50")}
          />
          <Button
            variant="ghost"
            size="icon"
            onClick={() => removeRow(pair.id)}
            title="Remove row"
            className="shrink-0 text-gray-400 hover:text-red-600"
          >
            <Trash2 className="h-4 w-4" />
          </Button>
        </div>
      ))}
      <Button variant="outline" size="sm" onClick={addRow} className="mt-1">
        <Plus className="h-4 w-4" />
        Add row
      </Button>
    </div>
  );
}

type Tab = "params" | "headers";

function buildPreview(params: KeyValuePair[], headers: KeyValuePair[]) {
  const enabledParams = params.filter((p) => p.enabled && p.key);
  const enabledHeaders = headers.filter((h) => h.enabled && h.key);
  const qs = enabledParams
    .map((p) => `${encodeURIComponent(p.key)}=${encodeURIComponent(p.value)}`)
    .join("&");
  return { qs, enabledHeaders };
}

export function RequestBuilder() {
  const [tab, setTab] = React.useState<Tab>("params");
  const [params, setParams] = React.useState<KeyValuePair[]>([emptyPair()]);
  const [headers, setHeaders] = React.useState<KeyValuePair[]>([emptyPair()]);

  const { qs, enabledHeaders } = buildPreview(params, headers);

  return (
    <div className="rounded-xl border border-gray-200 bg-white shadow-sm overflow-hidden">
      <div className="flex border-b border-gray-200">
        {(["params", "headers"] as Tab[]).map((t) => (
          <button
            key={t}
            onClick={() => setTab(t)}
            className={cn(
              "px-5 py-3 text-sm font-medium capitalize transition-colors",
              tab === t
                ? "border-b-2 border-blue-600 text-blue-600"
                : "text-gray-500 hover:text-gray-700"
            )}
          >
            {t === "params" ? "Query Parameters" : "Headers"}
            <span className="ml-2 rounded-full bg-gray-100 px-1.5 py-0.5 text-xs text-gray-600">
              {t === "params"
                ? params.filter((p) => p.enabled && p.key).length
                : headers.filter((h) => h.enabled && h.key).length}
            </span>
          </button>
        ))}
      </div>

      <div className="flex items-center gap-2 px-4 py-2 bg-gray-50 border-b border-gray-100 text-xs font-medium text-gray-500 uppercase tracking-wide">
        <span className="w-4 shrink-0" />
        <span className="flex-1">Key</span>
        <span className="flex-1">Value</span>
        <span className="w-10 shrink-0" />
      </div>

      <div className="p-4">
        {tab === "params" ? (
          <KeyValueEditor
            pairs={params}
            onChange={setParams}
            placeholder={{ key: "param name", value: "param value" }}
          />
        ) : (
          <KeyValueEditor
            pairs={headers}
            onChange={setHeaders}
            placeholder={{ key: "header name", value: "header value" }}
          />
        )}
      </div>

      {(qs || enabledHeaders.length > 0) && (
        <div className="border-t border-gray-100 bg-gray-50 p-4 space-y-3">
          <div className="flex items-center gap-2 text-xs font-semibold text-gray-500 uppercase tracking-wide">
            <Code2 className="h-3.5 w-3.5" />
            Preview
          </div>
          {qs && (
            <div>
              <p className="text-xs text-gray-400 mb-1">Query string</p>
              <code className="block rounded bg-gray-100 px-3 py-2 text-xs text-gray-700 break-all">
                ?{qs}
              </code>
            </div>
          )}
          {enabledHeaders.length > 0 && (
            <div>
              <p className="text-xs text-gray-400 mb-1">Headers</p>
              <div className="rounded bg-gray-100 px-3 py-2 space-y-0.5">
                {enabledHeaders.map((h) => (
                  <code key={h.id} className="block text-xs text-gray-700">
                    {h.key}: {h.value}
                  </code>
                ))}
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
