# FarmaBajío — Guía de ejecución

## Requisitos

- Docker Desktop iniciado.
- PowerShell y Docker Compose.
- Ejecutar los comandos desde la carpeta raíz del repositorio.

Los contenedores usan MongoDB 7.0. Las bases persisten en volúmenes de Docker.

## 1. Recetas e índice

Inicia MongoDB y crea la colección, prueba el validador y carga los datos:

```powershell
docker compose -f .\compose.recetas.yml up -d
Start-Sleep -Seconds 5

docker compose -f .\compose.recetas.yml exec -T mongo-recetas mongosh --quiet --file /scripts/recetas/01_crear_coleccion.js
docker compose -f .\compose.recetas.yml exec -T mongo-recetas mongosh --quiet --file /scripts/recetas/02_probar_validador.js
docker compose -f .\compose.recetas.yml exec -T mongo-recetas mongosh --quiet --file /scripts/recetas/03_cargar_10000.js
```

Para comparar la búsqueda antes y después del índice, quita primero el índice si ya existe y ejecuta la consulta:

```powershell
$jsSinIndice = "const c = db.getSiblingDB('farmabajio').getCollection('recetas'); if (c.getIndexes().some(i => i.name === 'idx_recetas_pacienteId')) printjson(c.dropIndex('idx_recetas_pacienteId')); else print('El índice ya está ausente.');"
docker compose -f .\compose.recetas.yml exec -T mongo-recetas mongosh --quiet --eval $jsSinIndice
docker compose -f .\compose.recetas.yml exec -T mongo-recetas mongosh --quiet --file /scripts/recetas/04_aplicar_busqueda.js
```

La consulta sin índice debe usar `COLLSCAN`. Después crea el índice y repite la búsqueda:

```powershell
docker compose -f .\compose.recetas.yml exec -T mongo-recetas mongosh --quiet --file /scripts/recetas/05_crear_indice_paciente.js
docker compose -f .\compose.recetas.yml exec -T mongo-recetas mongosh --quiet --file /scripts/recetas/04_aplicar_busqueda.js
```

La consulta con índice debe mostrar `FETCH` e `IXSCAN`.

## 2. Replica set

Inicia los tres nodos, configura el replica set y comprueba su estado:

```powershell
docker compose -p farmabajio-replica -f .\compose.replica.yml up -d
Start-Sleep -Seconds 5

docker compose -p farmabajio-replica -f .\compose.replica.yml exec -T mongo1 mongosh --quiet --file /scripts/replica/01_iniciar_replica.js
Start-Sleep -Seconds 10
docker compose -p farmabajio-replica -f .\compose.replica.yml exec -T mongo1 mongosh --quiet --file /scripts/replica/02_estado.js
```

Inserta las recetas en el primario y léelas desde `mongo2` como secundario:

```powershell
docker compose -p farmabajio-replica -f .\compose.replica.yml exec -T mongo1 mongosh --quiet --file /scripts/replica/03_insertar_en_primario.js
Start-Sleep -Seconds 3
docker compose -p farmabajio-replica -f .\compose.replica.yml exec -T mongo2 mongosh --quiet "mongodb://127.0.0.1:27017/?directConnection=true&readPreference=secondary" --file /scripts/replica/04_leer_secundario.js
```

Para observar la elección de un nuevo primario, detén `mongo1`, revisa el estado desde `mongo2` y vuelve a iniciarlo:

```powershell
docker compose -p farmabajio-replica -f .\compose.replica.yml stop --timeout 0 mongo1
Start-Sleep -Seconds 5
docker compose -p farmabajio-replica -f .\compose.replica.yml exec -T mongo2 mongosh --quiet --file /scripts/replica/02_estado.js

docker compose -p farmabajio-replica -f .\compose.replica.yml up -d mongo1
Start-Sleep -Seconds 10
docker compose -p farmabajio-replica -f .\compose.replica.yml exec -T mongo1 mongosh --quiet --file /scripts/replica/02_estado.js
```

`mongo1` debe reincorporarse como secundario mientras `mongo2` siga siendo el primario. Para medir otra elección, detén `mongo2` y consulta desde `mongo3` hasta que se elija un primario:

```powershell
$cronometro = [System.Diagnostics.Stopwatch]::StartNew()
docker compose -p farmabajio-replica -f .\compose.replica.yml stop --timeout 0 mongo2
$primarioNuevo = $null

do {
    $respuesta = docker compose -p farmabajio-replica -f .\compose.replica.yml exec -T mongo3 mongosh --quiet --file /scripts/replica/05_primario_actual.js
    if ($respuesta -match "mongo[13]:27017") {
        $primarioNuevo = $Matches[0]
        break
    }
    Start-Sleep -Milliseconds 500
} while ($cronometro.Elapsed.TotalSeconds -lt 60)

$cronometro.Stop()
"Nuevo primario: $primarioNuevo"
"Tiempo aproximado de elección: $([math]::Round($cronometro.Elapsed.TotalSeconds, 2)) segundos"
```

Vuelve a iniciar `mongo2` y comprueba que se reincorpore:

```powershell
docker compose -p farmabajio-replica -f .\compose.replica.yml up -d mongo2
Start-Sleep -Seconds 10
docker compose -p farmabajio-replica -f .\compose.replica.yml exec -T mongo3 mongosh --quiet --file /scripts/replica/02_estado.js
```

## 3. Clúster sharded

Inicia el servidor de configuración y los dos shards:

```powershell
docker compose -p farmabajio-sharding -f .\compose.sharding.yml up -d configsvr shard1 shard2
Start-Sleep -Seconds 5
```

Inicializa el servidor de configuración y los replica sets de los shards:

```powershell
docker compose -p farmabajio-sharding -f .\compose.sharding.yml exec -T configsvr mongosh --quiet --file /scripts/sharding/01_iniciar_configsvr.js
docker compose -p farmabajio-sharding -f .\compose.sharding.yml exec -T shard1 mongosh --quiet --file /scripts/sharding/02_iniciar_shard1.js
docker compose -p farmabajio-sharding -f .\compose.sharding.yml exec -T shard2 mongosh --quiet --file /scripts/sharding/03_iniciar_shard2.js
Start-Sleep -Seconds 5
```

Inicia `mongos`, registra los shards, configura `ventas` y carga 50,000 ventas:

```powershell
docker compose -p farmabajio-sharding -f .\compose.sharding.yml up -d mongos
Start-Sleep -Seconds 5
docker compose -p farmabajio-sharding -f .\compose.sharding.yml exec -T mongos mongosh --quiet --file /scripts/sharding/04_agregar_shards.js
docker compose -p farmabajio-sharding -f .\compose.sharding.yml exec -T mongos mongosh --quiet --file /scripts/sharding/05_configurar_ventas.js
docker compose -p farmabajio-sharding -f .\compose.sharding.yml exec -T mongos mongosh --quiet --file /scripts/sharding/06_cargar_50000_ventas.js
```

Cuenta las ventas almacenadas localmente en cada shard:

```powershell
docker compose -p farmabajio-sharding -f .\compose.sharding.yml exec -T shard1 mongosh --quiet --file /scripts/sharding/07_contar_local.js
docker compose -p farmabajio-sharding -f .\compose.sharding.yml exec -T shard2 mongosh --quiet --file /scripts/sharding/07_contar_local.js
```

Ejecuta las consultas por folio y sucursal desde `mongos`:

```powershell
docker compose -p farmabajio-sharding -f .\compose.sharding.yml exec -T mongos mongosh --quiet --file /scripts/sharding/08_explicar_consultas.js
```

## Puertos publicados

| Servicio | Puerto local |
|---|---:|
| MongoDB de recetas | 27027 |
| Replica set: mongo1, mongo2, mongo3 | 27117, 27118, 27119 |
| Config server, shard1, shard2, mongos | 27217, 27218, 27219, 27220 |

Los scripts `01_iniciar_replica.js`, `01_iniciar_configsvr.js`, `02_iniciar_shard1.js` y `03_iniciar_shard2.js` inicializan los replica sets; ejecútalos una vez por volumen. `docker compose down` detiene y elimina los contenedores, pero conserva los datos.