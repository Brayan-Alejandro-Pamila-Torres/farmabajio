# FarmaBajío

Archivos Docker Compose y scripts de mongosh usados en las pruebas del examen.

## Recetas
Iniciar con `docker compose -f .\compose.recetas.yml up -d`.
Los scripts están en `scripts\recetas` y se ejecutan dentro del servicio `mongo-recetas`.

## Replica set
Iniciar con `docker compose -p farmabajio-replica -f .\compose.replica.yml up -d`.
Los scripts de configuración y pruebas están en `scripts\replica`.

## Sharding
Iniciar `configsvr`, `shard1` y `shard2` con `compose.sharding.yml`; después ejecutar los scripts de `scripts\sharding` para inicializar el clúster, agregar los shards y cargar y consultar ventas.
