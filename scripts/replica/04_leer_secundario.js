const admin = db.getSiblingDB("admin");
const hello = admin.runCommand({ hello: 1 });

print("Replica set: " + hello.setName);
print("¿El nodo conectado es secundario?: " + (hello.secondary === true));

const recetas = db.getSiblingDB("farmabajio").getCollection("recetas");
const resultados = recetas
  .find({ origen: "demo-replica" })
  .sort({ _id: 1 })
  .toArray();

print("Recetas leídas en este nodo: " + resultados.length);
printjson(
  resultados.map(function (receta) {
    return {
      _id: receta._id,
      pacienteId: receta.pacienteId,
      sucursalId: receta.sucursalId
    };
  })
);