import React from "react";
import { StyleSheet, Text, View } from "react-native";
import { kelvinParaRgb, rgbParaHex } from "../lib/cor";
import { cores, espacos } from "../theme";

interface Props {
  kelvin?: number; // posição do marcador; sem valor, mostra só a escala
  minK?: number;
  maxK?: number;
}

const SEGMENTOS = 28;

// Escala de temperatura de cor — elemento-assinatura da identidade LUMEN.
export function TempScale({ kelvin, minK = 2700, maxK = 6500 }: Props) {
  const posicao =
    kelvin !== undefined ? Math.min(1, Math.max(0, (kelvin - minK) / (maxK - minK))) : null;

  return (
    <View>
      <View style={estilos.barra}>
        {Array.from({ length: SEGMENTOS }, (_, i) => {
          const k = minK + ((maxK - minK) * i) / (SEGMENTOS - 1);
          const { r, g, b } = kelvinParaRgb(k);
          return (
            <View key={i} style={[estilos.segmento, { backgroundColor: rgbParaHex(r, g, b) }]} />
          );
        })}
        {posicao !== null && (
          <View style={[estilos.marcador, { left: `${posicao * 100}%` }]} pointerEvents="none" />
        )}
      </View>
      <View style={estilos.rotulos}>
        <Text style={estilos.rotulo}>{minK}K quente</Text>
        <Text style={estilos.rotulo}>fria {maxK}K</Text>
      </View>
    </View>
  );
}

const estilos = StyleSheet.create({
  barra: {
    flexDirection: "row",
    height: 10,
    borderRadius: 5,
    overflow: "hidden",
    position: "relative",
  },
  segmento: { flex: 1 },
  marcador: {
    position: "absolute",
    top: -3,
    width: 4,
    height: 16,
    marginLeft: -2,
    borderRadius: 2,
    backgroundColor: cores.texto,
    borderWidth: 1,
    borderColor: cores.fundo,
  },
  rotulos: { flexDirection: "row", justifyContent: "space-between", marginTop: espacos.xs },
  rotulo: { color: cores.textoSuave, fontSize: 11 },
});
