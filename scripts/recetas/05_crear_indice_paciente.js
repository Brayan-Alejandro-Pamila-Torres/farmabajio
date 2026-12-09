const recetas = db.getSiblingDB("farmabajio").getCollection("recetas");

const nombreIndice = recetas.createIndex(
  { pacienteId: 1 },
  { name: "idx_recetas_pacienteId" }
);

print("Índice creado: " + nombreIndice);
print("Índices disponibles:");
printjson(recetas.getIndexes());
