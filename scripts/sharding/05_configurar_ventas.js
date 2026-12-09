const admin = db.getSiblingDB("admin");
const farmabajio = db.getSiblingDB("farmabajio");

print("Habilitar sharding para farmabajio:");
printjson(admin.runCommand({ enableSharding: "farmabajio" }));

print("Crear colección ventas:");
printjson(farmabajio.createCollection("ventas"));

print("Configurar folio como shard key hash:");
printjson(
  admin.runCommand({
    shardCollection: "farmabajio.ventas",
    key: { folio: "hashed" },
    numInitialChunks: 2
  })
);