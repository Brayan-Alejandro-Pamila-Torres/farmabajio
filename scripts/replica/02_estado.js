const estado = rs.status();

print("Replica set: " + estado.set);

estado.members.forEach(function (miembro) {
  print(miembro.name + " -> " + miembro.stateStr);
});

const primario = estado.members.find(function (miembro) {
  return miembro.stateStr === "PRIMARY";
});

print("Primario actual: " + (primario ? primario.name : "aún no elegido"));