const recetas = db.getSiblingDB("farmabajio").getCollection("recetas");

const documentos = [
  {
    _id: "RS-REC-001",
    pacienteId: "PAC-RS-001",
    medicoId: "MED-0001",
    fecha: new Date(),
    sucursalId: "AGS",
    origen: "demo-replica",
    medicamentos: [
      {
        medicamentoId: "FAR-0001",
        nombre: "Paracetamol",
        dosis: "500 mg cada 8 horas"
      }
    ]
  },
  {
    _id: "RS-REC-002",
    pacienteId: "PAC-RS-002",
    medicoId: "MED-0002",
    fecha: new Date(),
    sucursalId: "ZAC",
    origen: "demo-replica",
    medicamentos: [
      {
        medicamentoId: "FAR-0002",
        nombre: "Ibuprofeno",
        dosis: "400 mg cada 8 horas"
      }
    ]
  },
  {
    _id: "RS-REC-003",
    pacienteId: "PAC-RS-003",
    medicoId: "MED-0003",
    fecha: new Date(),
    sucursalId: "JAL",
    origen: "demo-replica",
    medicamentos: [
      {
        medicamentoId: "FAR-0003",
        nombre: "Amoxicilina",
        dosis: "500 mg cada 8 horas"
      }
    ]
  }
];

const operaciones = documentos.map(function (documento) {
  return {
    replaceOne: {
      filter: { _id: documento._id },
      replacement: documento,
      upsert: true
    }
  };
});

recetas.bulkWrite(operaciones, {
  ordered: true,
  writeConcern: { w: "majority", wtimeout: 10000 }
});

print(
  "Recetas de demostración en el primario: " +
  recetas.countDocuments({ origen: "demo-replica" })
);