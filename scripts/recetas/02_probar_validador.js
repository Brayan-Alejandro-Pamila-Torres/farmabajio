const recetas = db.getSiblingDB("farmabajio").getCollection("recetas");

const medicamento = [
  {
    medicamentoId: "FAR-0001",
    nombre: "Paracetamol",
    dosis: "500 mg cada 8 horas"
  }
];

function probar(etiqueta, documento) {
  try {
    const resultado = recetas.insertOne(documento);
    print(etiqueta + ": ACEPTADA; _id=" + resultado.insertedId);
  } catch (error) {
    const tipoError =
      error.code === 121 ? "DocumentValidationFailure" : "error MongoDB";

    print(
      etiqueta +
      ": RECHAZADA por validación; código " +
      error.code +
      " (" +
      tipoError +
      ")"
    );
  }
}

probar("Sin paciente", {
  medicoId: "MED-0001",
  fecha: new Date(),
  sucursalId: "AGS",
  medicamentos: medicamento
});

probar("Sin campo medicamentos", {
  pacienteId: "PAC-0002",
  medicoId: "MED-0001",
  fecha: new Date(),
  sucursalId: "AGS"
});

probar("Lista de medicamentos vacía", {
  pacienteId: "PAC-0003",
  medicoId: "MED-0001",
  fecha: new Date(),
  sucursalId: "AGS",
  medicamentos: []
});

probar("Receta completa", {
  pacienteId: "PAC-0004",
  medicoId: "MED-0001",
  fecha: new Date(),
  sucursalId: "AGS",
  medicamentos: medicamento
});