"use client";

import { useState } from "react";

const PRICE_OPTIONS = [849, 879, 899, 929, 949, 979, 999];
const COLOR_OPTIONS = [4, 5, 6, 7, 8];

type Answers = {
  precio: number | null;
  colores: number | null;
  volumen: string;
};

export default function Home() {
  const [step, setStep] = useState(0);
  const [answers, setAnswers] = useState<Answers>({
    precio: null,
    colores: null,
    volumen: "",
  });
  const [error, setError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const [done, setDone] = useState(false);

  const next = () => {
    setError(null);
    setStep((s) => s + 1);
  };

  const submit = async () => {
    setError(null);
    const vol = answers.volumen.trim();
    if (!/^\d+$/.test(vol)) {
      setError("Por favor ingresa solo números.");
      return;
    }
    setSubmitting(true);
    try {
      const res = await fetch("/api/submit", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          precio: answers.precio,
          colores: answers.colores,
          volumen: Number(vol),
        }),
      });
      if (!res.ok) throw new Error("submit failed");
      setDone(true);
    } catch {
      setError("No se pudo enviar la respuesta. Intenta de nuevo.");
    } finally {
      setSubmitting(false);
    }
  };

  if (done) {
    return (
      <main>
        <div className="card thank-you">
          <h1>¡Gracias por tu respuesta!</h1>
          <p>Tu opinión es muy valiosa para nosotros.</p>
        </div>
      </main>
    );
  }

  return (
    <main>
      <div className="card">
        {step === 0 && (
          <>
            <div className="step-meta">Introducción</div>
            <p className="intro-text">
              Esta encuesta quiere lograr entender el tamaño del mercado para una polo
              premium resurtible marca Mariscal de 100% algodón long-staple.
            </p>
            <div className="actions">
              <button className="primary" onClick={next}>
                Comenzar
              </button>
            </div>
          </>
        )}

        {step === 1 && (
          <>
            <div className="step-meta">Pregunta 1 de 3</div>
            <h1>
              ¿Cuál es el precio máximo que estarían dispuestos a marcar tus clientes
              una polo con tacto algodonera premium?
            </h1>
            <div className="options">
              {PRICE_OPTIONS.map((p) => (
                <button
                  key={p}
                  className={answers.precio === p ? "selected" : ""}
                  onClick={() => setAnswers({ ...answers, precio: p })}
                >
                  ${p}
                </button>
              ))}
            </div>
            <div className="actions">
              <button
                className="primary"
                disabled={answers.precio === null}
                onClick={next}
              >
                Continuar
              </button>
            </div>
          </>
        )}

        {step === 2 && (
          <>
            <div className="step-meta">Pregunta 2 de 3</div>
            <h1>
              ¿Cuántos colores estarían dispuestos a llevar los clientes, considerando
              tener suficientes para hacer diferencia en el piso, pero no tantos que
              solo cansan y llenan el piso de inventario?
            </h1>
            <div className="options">
              {COLOR_OPTIONS.map((c) => (
                <button
                  key={c}
                  className={answers.colores === c ? "selected" : ""}
                  onClick={() => setAnswers({ ...answers, colores: c })}
                >
                  {c}
                </button>
              ))}
            </div>
            <div className="actions">
              <button
                className="primary"
                disabled={answers.colores === null}
                onClick={next}
              >
                Continuar
              </button>
            </div>
          </>
        )}

        {step === 3 && (
          <>
            <div className="step-meta">Pregunta 3 de 3</div>
            <h1>
              Pensando en tus 5 clientes que más comprarían este producto en caso de
              ser de resurtido automático, ¿cuál será el volumen en piezas por color
              que consumirían en promedio?
            </h1>
            <input
              type="text"
              inputMode="numeric"
              pattern="[0-9]*"
              placeholder="Ingresa solo números (ej. 25)"
              value={answers.volumen}
              onChange={(e) => {
                const v = e.target.value;
                if (v === "" || /^\d+$/.test(v)) {
                  setAnswers({ ...answers, volumen: v });
                  setError(null);
                } else {
                  setError("Solo se aceptan números.");
                }
              }}
            />
            {error && <div className="error">{error}</div>}
            <div className="actions">
              <button
                className="primary"
                disabled={!answers.volumen || submitting}
                onClick={submit}
              >
                {submitting ? "Enviando..." : "Enviar"}
              </button>
            </div>
          </>
        )}
      </div>
    </main>
  );
}
