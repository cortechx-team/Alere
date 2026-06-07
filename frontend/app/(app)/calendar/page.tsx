export default function CalendarPage() {
  return (
    <div className="min-h-screen bg-[#FBF7F2] p-6">

      <h1 className="text-3xl font-bold text-[#6B4226] mb-6">
        Google Calendar
      </h1>

      <div className="space-y-4">

        <div className="bg-white p-5 rounded-2xl shadow">
          <h2 className="font-semibold">
            Atualizar o Alere
          </h2>

          <p className="text-zinc-600">
            Revisar os alimentos antes das compras.
          </p>
        </div>

        <div className="bg-white p-5 rounded-2xl shadow">
          <h2 className="font-semibold">
            Cadastrar Compras
          </h2>

          <p className="text-zinc-600">
            Registrar novos alimentos após as compras.
          </p>
        </div>

      </div>

      <div className="mt-8">

        <label className="font-medium">
          Dia habitual de compras
        </label>

        <select className="w-full border rounded-xl p-3 mt-2">
          <option>Domingo</option>
          <option>Segunda</option>
          <option>Terça</option>
          <option>Quarta</option>
          <option>Quinta</option>
          <option>Sexta</option>
          <option>Sábado</option>
        </select>

      </div>

      <button className="w-full bg-[#6B7F3A] text-white py-3 rounded-xl mt-8">
        Criar Eventos no Google Calendar
      </button>

    </div>
  );
}