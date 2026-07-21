"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { BYOK_KEY, PROVIDERS, type ProviderId } from "@/lib/llm";

export default function SettingsPage() {
  const [provider, setProvider] = useState<ProviderId>("anthropic");
  const [apiKey, setApiKey] = useState("");
  const [model, setModel] = useState(PROVIDERS[0].models[0]);
  const [saved, setSaved] = useState(false);

  const current = PROVIDERS.find((p) => p.id === provider)!;

  // Load any previously saved BYOK config.
  useEffect(() => {
    try {
      const raw = window.localStorage.getItem(BYOK_KEY);
      if (!raw) return;
      const b = JSON.parse(raw);
      const p = PROVIDERS.find((x) => x.id === b.provider);
      if (p) {
        setProvider(p.id);
        setModel(p.models.includes(b.model) ? b.model : p.models[0]);
      }
      if (typeof b.apiKey === "string") setApiKey(b.apiKey);
    } catch {
      // ignore
    }
  }, []);

  function onProviderChange(id: ProviderId) {
    setProvider(id);
    const p = PROVIDERS.find((x) => x.id === id)!;
    setModel(p.models[0]); // reset model to the provider default
    setSaved(false);
  }

  function save() {
    const blob = JSON.stringify({ provider, apiKey, model });
    window.localStorage.setItem(BYOK_KEY, blob);
    setSaved(true);
  }

  function clear() {
    window.localStorage.removeItem(BYOK_KEY);
    setApiKey("");
    setProvider("anthropic");
    setModel(PROVIDERS[0].models[0]);
    setSaved(false);
  }

  return (
    <div className="mx-auto max-w-xl space-y-6">
      <div>
        <h1 className="text-2xl font-bold tracking-tight">Settings — BYOK</h1>
        <p className="mt-1 text-sm text-slate-400">
          The demo runs fully in mock mode with no key. To enable live AI
          generation, bring your own key — calls go{" "}
          <span className="text-slate-200">browser → provider</span> directly.
          Your key is stored only in this browser&apos;s localStorage and never
          reaches our server.
        </p>
      </div>

      <div className="card space-y-5 p-5">
        <div>
          <label className="label" htmlFor="provider">
            Provider
          </label>
          <select
            id="provider"
            data-testid="provider-select"
            className="field"
            value={provider}
            onChange={(e) => onProviderChange(e.target.value as ProviderId)}
          >
            {PROVIDERS.map((p) => (
              <option key={p.id} value={p.id}>
                {p.label}
              </option>
            ))}
          </select>
        </div>

        <div>
          <label className="label" htmlFor="api-key">
            {current.keyLabel}
          </label>
          <input
            id="api-key"
            data-testid="api-key-input"
            type="password"
            className="field"
            placeholder="sk-…"
            value={apiKey}
            onChange={(e) => {
              setApiKey(e.target.value);
              setSaved(false);
            }}
          />
        </div>

        <div>
          <label className="label" htmlFor="model">
            Model
          </label>
          <select
            id="model"
            data-testid="model-select"
            className="field"
            value={model}
            onChange={(e) => {
              setModel(e.target.value);
              setSaved(false);
            }}
          >
            {current.models.map((m, i) => (
              <option key={m} value={m}>
                {m}
                {i === 0 ? " (default)" : ""}
              </option>
            ))}
          </select>
        </div>

        <div className="flex items-center gap-3">
          <button onClick={save} data-testid="save-byok" className="btn-primary">
            Save
          </button>
          <button onClick={clear} data-testid="clear-byok" className="btn-ghost">
            Clear
          </button>
          {saved && (
            <span
              data-testid="saved-indicator"
              className="text-sm font-medium text-emerald-300"
            >
              Saved to this browser.
            </span>
          )}
        </div>
      </div>

      <p className="text-xs text-slate-500">
        Never shares or logs your key. See the{" "}
        <Link href="/" className="underline hover:text-slate-300">
          dashboard
        </Link>{" "}
        to start generating.
      </p>
    </div>
  );
}
