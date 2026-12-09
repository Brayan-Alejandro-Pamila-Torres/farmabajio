const ventas = db.getSiblingDB("farmabajio").getCollection("ventas");

const eliminadas = ventas.deleteMany({ _id: /^TEST-VENTA-/ });
print("Ventas de prueba anteriores eliminadas: " + eliminadas.deletedCount);

const sucursales = ["AGS", "ZAC", "JAL"];
const tamanoLote = 1000;
let lote = [];
let insertadas = 0;

function insertarLote() {
  if (lote.length === 0) {
    return;
  }

  const resultado = ventas.insertMany(lote, { ordered: true });
  insertadas += Object.keys(resultado.insertedIds).length;
  lote = [];
}

for (let i = 1; i <= 50000; i++) {
  lote.push({
    _id: "TEST-VENTA-" + String(i).padStart(8, "0"),
    folio: "FV-" + String(i).padStart(8, "0"),
    sucursal: sucursales[(i - 1) % sucursales.length],
    fecha: new Date(Date.UTC(2026, 0, 1) + i * 60 * 1000),
    cliente: "CLI-" + String(((i - 1) % 5000) + 1).padStart(5, "0"),
    total: NumberDecimal((100 + ((i * 137) % 50000) / 100).toFixed(2))
  });

  if (lote.length === tamanoLote) {
    insertarLote();
  }
}

insertarLote();

print("Ventas de prueba cargadas: " + insertadas);
print(
  "Total de ventas de prueba: " +
  ventas.countDocuments({ _id: /^TEST-VENTA-/ })
);
print("Distribución por shard:");
ventas.getShardDistribution();