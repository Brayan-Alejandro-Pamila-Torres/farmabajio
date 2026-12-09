const estado = rs.status();

const primario = estado.members.find(function (miembro) {
  return miembro.stateStr === "PRIMARY";
});

print(primario ? primario.name : "NO_PRIMARY");