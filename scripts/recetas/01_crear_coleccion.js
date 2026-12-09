const farmabajio = db.getSiblingDB("farmabajio");

const validator = {
  $jsonSchema: {
    bsonType: "object",
    required: [
      "pacienteId",
      "medicoId",
      "fecha",
      "sucursalId",
      "medicamentos"
    ],
    properties: {
      pacienteId: { bsonType: "string", minLength: 1 },
      medicoId: { bsonType: "string", minLength: 1 },
      fecha: { bsonType: "date" },
      sucursalId: { bsonType: "string", minLength: 1 },
      medicamentos: {
        bsonType: "array",
        minItems: 1,
        items: {
          bsonType: "object",
          required: ["medicamentoId", "nombre", "dosis"],
          properties: {
            medicamentoId: { bsonType: "string", minLength: 1 },
            nombre: { bsonType: "string", minLength: 1 },
            dosis: { bsonType: "string", minLength: 1 }
          }
        }
      }
    }
  }
};

const opciones = {
  validator,
  validationLevel: "strict",
  validationAction: "error"
};

const existe = farmabajio.getCollectionInfos({ name: "recetas" }).length > 0;

if (existe) {
  printjson(
    farmabajio.runCommand({
      collMod: "recetas",
      validator: opciones.validator,
      validationLevel: opciones.validationLevel,
      validationAction: opciones.validationAction
    })
  );
} else {
  printjson(farmabajio.createCollection("recetas", opciones));
}