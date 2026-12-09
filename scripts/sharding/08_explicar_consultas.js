const ventas = db.getSiblingDB("farmabajio").getCollection("ventas");

function explicar(etiqueta, filtro) {
  const resultado = ventas.find(filtro).explain("executionStats");
  const etapas = resultado.queryPlanner.winningPlan;
  const shards = etapas.shards || [];
  const nombres = shards.map(function (shard) {
    return shard.shardName;
  });

  print("");
  print("=== " + etiqueta + " ===");
  print("Shards consultados: " + nombres.join(", "));
  print("Número de shards: " + nombres.length);
  print("Plan de mongos: " + etapas.stage);
  print("Documentos devueltos: " + resultado.executionStats.nReturned);
  print("Plan detallado:");
  printjson(etapas);
}

explicar("Búsqueda por folio", { folio: "FV-00025000" });
explicar("Búsqueda por sucursal", { sucursal: "AGS" });