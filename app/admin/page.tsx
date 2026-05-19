"use client";

import { useEffect, useMemo, useState } from "react";

type Resp = {
  precio: number;
  colores: number;
  volumen: number;
  ts: string;
};

export default function Admin() {
  const [password, setPassword] = useState("");
  const [authed, setAuthed] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [responses, setResponses] = useState<Resp[]>([]);

  useEffect(() => {
    const stored = sessionStorage.getItem("admin_pw");
    if (stored) {
      setPassword(stored);
      load(stored);
    }
  }, []);

  const load = async (pw: string) => {
    setLoading(true);
    setError(null);
    try {
      const res = await fetch("/api/responses", {
        headers: { Authorization: `Bearer ${pw}` },
        cache: "no-store",
      });
      if (res.status === 401) {
        sessionStorage.removeItem("admin_pw");
        setAuthed(false);
        setError("Contraseña incorrecta.");
        return;
      }
      if (!res.ok) throw new Error("error");
      const data = await res.json();
      setResponses(data.responses ?? []);
      setAuthed(true);
      sessionStorage.setItem("admin_pw", pw);
    } catch {
      setError("Error al cargar.");
    } finally {
      setLoading(false);
    }
  };

  const stats = useMemo(() => {
    const precio: Record<number, number> = {};
    const colores: Record<number, number> = {};
    let volSum = 0;
    let volCount = 0;
    let volMin: number | null = null;
    let volMax: number | null = null;
    for (const r of responses) {
      precio[r.precio] = (precio[r.precio] ?? 0) + 1;
      colores[r.colores] = (colores[r.colores] ?? 0) + 1;
      volSum += r.volumen;
      volCount += 1;
      volMin = volMin === null ? r.volumen : Math.min(volMin, r.volumen);
      volMax = volMax === null ? r.volumen : Math.max(volMax, r.volumen);
    }
    const volAvg = volCount > 0 ? Math.round((volSum / volCount) * 10) / 10 : 0;
    return { precio, colores, volAvg, volMin, volMax, volSum };
  }, [responses]);

  if (!authed) {
    return (
      <main>
        <div className="card">
          <div className="step-meta">Admin</div>
          <h1>Acceso administrador</h1>
          <input
            type="password"
            placeholder="Contraseña"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === "Enter") load(password);
            }}
          />
          {error && <div className="error">{error}</div>}
          <div className="actions">
            <button
              className="primary"
              disabled={!password || loading}
              onClick={() => load(password)}
            >
              {loading ? "Cargando..." : "Entrar"}
            </button>
          </div>
        </div>
      </main>
    );
  }

  const priceOptions = [849, 879, 899, 929, 949, 979, 999];
  const colorOptions = [4, 5, 6, 7, 8];
  const totalPrice = Object.values(stats.precio).reduce((a, b) => a + b, 0) || 1;
  const totalColors = Object.values(stats.colores).reduce((a, b) => a + b, 0) || 1;

  return (
    <div className="admin-wrap">
      <h1>Respuestas ({responses.length})</h1>

      <div className="summary">
        <div className="card">
          <h2>Precio máximo</h2>
          {priceOptions.map((p) => {
            const c = stats.precio[p] ?? 0;
            const pct = (c / totalPrice) * 100;
            return (
              <div className="bar-row" key={p}>
                <div className="label">${p}</div>
                <div className="bar"><div style={{ width: `${pct}%` }} /></div>
                <div className="count">{c}</div>
              </div>
            );
          })}
        </div>

        <div className="card">
          <h2>Cantidad de colores</h2>
          {colorOptions.map((c) => {
            const n = stats.colores[c] ?? 0;
            const pct = (n / totalColors) * 100;
            return (
              <div className="bar-row" key={c}>
                <div className="label">{c}</div>
                <div className="bar"><div style={{ width: `${pct}%` }} /></div>
                <div className="count">{n}</div>
              </div>
            );
          })}
        </div>

        <div className="card">
          <h2>Volumen por color</h2>
          <p style={{ fontSize: 14, marginBottom: 8 }}>
            Promedio: <strong>{stats.volAvg}</strong> piezas
          </p>
          <p style={{ fontSize: 14, marginBottom: 8 }}>
            Mínimo: <strong>{stats.volMin ?? "—"}</strong> · Máximo:{" "}
            <strong>{stats.volMax ?? "—"}</strong>
          </p>
          <p style={{ fontSize: 14 }}>
            Total reportado: <strong>{stats.volSum}</strong>
          </p>
        </div>
      </div>

      {responses.length === 0 ? (
        <div className="empty">Aún no hay respuestas.</div>
      ) : (
        <table>
          <thead>
            <tr>
              <th>#</th>
              <th>Fecha</th>
              <th>Precio máx.</th>
              <th>Colores</th>
              <th>Volumen / color</th>
            </tr>
          </thead>
          <tbody>
            {responses.map((r, i) => (
              <tr key={i}>
                <td>{i + 1}</td>
                <td>{new Date(r.ts).toLocaleString("es-MX")}</td>
                <td>${r.precio}</td>
                <td>{r.colores}</td>
                <td>{r.volumen}</td>
              </tr>
            ))}
          </tbody>
        </table>
      )}
    </div>
  );
}
