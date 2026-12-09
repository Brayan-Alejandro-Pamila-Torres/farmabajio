const admin = db.getSiblingDB("admin");

print("Registro de shard1:");
printjson(
  admin.runCommand({
    addShard: "shard1RS/shard1:27017",
    name: "shard1"
  })
);

print("Registro de shard2:");
printjson(
  admin.runCommand({
    addShard: "shard2RS/shard2:27017",
    name: "shard2"
  })
);

print("Shards reconocidos por el clúster:");
printjson(admin.runCommand({ listShards: 1 }));