const admin = db.getSiblingDB("admin");
const hello = admin.runCommand({ hello: 1 });
const ventas = db.getSiblingDB("farmabajio").getCollection("ventas");

print("Replica set del shard: " + hello.setName);
print("Nodo: " + hello.me);
print("Ventas almacenadas localmente: " + ventas.countDocuments({}));