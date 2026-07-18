import React from "react";
import { StyleSheet, Text, View } from "react-native";
import { cores, espacos } from "../theme";

interface Props {
  luxMedido: number;
  luxAlvo: number;
}

// Comparativo visual imediato: barra do medido vs alvo (E2).
export function BarraLux({ luxMedido, luxAlvo }: Props) {
  const maximo = Math.max(luxMedido, luxAlvo, 1);
  const abaixo = luxMedido < luxAlvo;

  return (
    <View style={estilos.caixa}>
      <Linha rotulo={`Medido: ${Math.round(luxMedido)} lx`} fracao={luxMedido / maximo} cor={abaixo ? cores.erro : cores.ok} />
      <Linha rotulo={`Alvo: ${luxAlvo} lx`} fracao={luxAlvo / maximo} cor={cores.azulFrio} />
      <Text style={[estilos.aviso, { color: abaixo ? cores.erro : cores.ok }]}>
        {abaixo
          ? `Abaixo do alvo — faltam ~${Math.round(luxAlvo - luxMedido)} lx para o recomendado.`
          : "No alvo ou acima do recomendado para este uso."}
      </Text>
    </View>
  );
}

function Linha({ rotulo, fracao, cor }: { rotulo: string; fracao: number; cor: string }) {
  return (
    <View style={{ marginBottom: espacos.s }}>
      <Text style={estilos.rotulo}>{rotulo}</Text>
      <View style={estilos.trilho}>
        <View style={[estilos.preenchimento, { width: `${Math.max(3, fracao * 100)}%`, backgroundColor: cor }]} />
      </View>
    </View>
  );
}

const estilos = StyleSheet.create({
  caixa: {
    backgroundColor: cores.fundoElevado,
    borderRadius: 12,
    padding: espacos.m,
    borderWidth: 1,
    borderColor: cores.borda,
  },
  rotulo: { color: cores.texto, fontSize: 13, marginBottom: 4 },
  trilho: { height: 10, borderRadius: 5, backgroundColor: cores.fundo, overflow: "hidden" },
  preenchimento: { height: "100%", borderRadius: 5 },
  aviso: { fontSize: 13, marginTop: espacos.xs },
});
