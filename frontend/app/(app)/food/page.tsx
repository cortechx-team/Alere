export default function FoodDetailsPage() {
  return (
    <div className="min-h-screen bg-[#FBF7F2] p-6">

      <div className="bg-white rounded-3xl shadow p-6">

        <h1 className="text-3xl font-bold text-[#6B4226]">
          Leite Integral
        </h1>

        <div className="space-y-3 mt-6">
          <p>Categoria: Laticínio</p>
          <p>Quantidade: 2 Litros</p>
          <p>Validade: 15/06/2026</p>
          <p>Hub: Geladeira</p>
        </div>

        <div className="mt-8">

          <label className="font-semibold">
            Alterar armazenamento
          </label>

          <select className="w-full border rounded-xl p-3 mt-2">
            <option>Geladeira</option>
            <option>Congelador</option>
            <option>Despensa</option>
          </select>

        </div>

        <div className="grid grid-cols-2 gap-4 mt-8">

          <button className="bg-[#6B7F3A] text-white py-3 rounded-xl">
            Usei
          </button>

          <button className="bg-red-500 text-white py-3 rounded-xl">
            Descartei
          </button>

        </div>

      </div>

    </div>
  );
}