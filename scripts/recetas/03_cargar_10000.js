const recetas = db.getSiblingDB("farmabajio").getCollection("recetas");

const eliminados = recetas.deleteMany({ _id: /^TEST-REC-/ });
print("Datos de prueba anteriores eliminados: " + eliminados.deletedCount);

const documentos = [];
const sucursales = ["AGS", "ZAC", "JAL"];

for (let i = 1; i <= 10000; i++) {
  const pacienteNumero = ((i - 1) % 100) + 1;
  const medicoNumero = ((i - 1) % 20) + 1;
  const medicamentoNumero = ((i - 1) % 50) + 1;

  documentos.push({
    _id: "TEST-REC-" + String(i).padStart(6, "0"),
    pacienteId: "PAC-" + String(pacienteNumero).padStart(5, "0"),
    medicoId: "MED-" + String(medicoNumero).padStart(5, "0"),
    fecha: new Date(Date.UTC(2026, 0, 1) + i * 60 * 1000),
    sucursalId: sucursales[(i - 1) % sucursales.length],
    medicamentos: [
      {
        medicamentoId: "FAR-" + String(medicamentoNumero).padStart(5, "0"),
        nombre: "Medicamento de prueba " + medicamentoNumero,
        dosis: "500 mg cada 8 horas"
      }
    ]
  });
}

recetas.insertMany(documentos, { ordered: true });

print("Recetas de prueba cargadas: " + recetas.countDocuments({ _id: /^TEST-REC-/ }));
print("Total de recetas en la colección: " + recetas.countDocuments());
print(
  "Recetas para PAC-00042: " +
  recetas.countDocuments({ pacienteId: "PAC-00042" })
);