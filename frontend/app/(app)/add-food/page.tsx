"use client";

import { useState } from "react";

export default function AddFoodPage() {
  const [manual, setManual] = useState(true);

  return (
    <div className="min-h-screen bg-[#FBF7F2] p-6">

      <h1 className="text-3xl font-bold text-[#6B4226] mb-6">
        Adicionar Alimento
      </h1>

      <div className="grid grid-cols-2 gap-4 mb-6">

        <button
          onClick={() => setManual(false)}
          className="bg-white p-5 rounded-2xl shadow"
        >
          Escanear Nota
        </button>

        <button
          onClick={() => setManual(true)}
          className="bg-white p-5 rounded-2xl shadow"
        >
          Cadastro Manual
        </button>

      </div>

      {manual && (
        <div className="bg-white rounded-3xl shadow p-6 space-y-4">

          <input
            placeholder="Nome do alimento"
            className="w-full border rounded-xl p-3"
          />

          <input
            placeholder="Quantidade"
            className="w-full border rounded-xl p-3"
          />

          <select className="w-full border rounded-xl p-3">
            <option>Laticínios</option>
            <option>Carnes</option>
            <option>Legumes</option>
          </select>

          <select className="w-full border rounded-xl p-3">
            <option>Geladeira</option>
            <option>Congelador</option>
            <option>Despensa</option>
          </select>

          <input
            type="date"
            className="w-full border rounded-xl p-3"
          />

          <button className="w-full bg-[#6B7F3A] text-white py-3 rounded-xl">
            Salvar
          </button>

        </div>
      )}
    </div>
  );
}