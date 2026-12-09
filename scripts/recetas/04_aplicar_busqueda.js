const recetas = db.getSiblingDB("farmabajio").getCollection("recetas");
const pacienteId = "PAC-00042";

const explicacion = recetas
  .find({ pacienteId: pacienteId })
  .explain("executionStats");

print("Búsqueda para: " + pacienteId);
print("Índices existentes:");
printjson(recetas.getIndexes());
print("Plan ganador:");
printjson(explicacion.queryPlanner.winningPlan);
print("Documentos devueltos: " + explicacion.executionStats.nReturned);
print(
  "Documentos examinados: " +
  explicacion.executionStats.totalDocsExamined
);
print(
  "Claves de índice examinadas: " +
  explicacion.executionStats.totalKeysExamined
);