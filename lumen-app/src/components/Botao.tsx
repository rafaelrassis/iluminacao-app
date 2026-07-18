import React from "react";
import { Pressable, StyleSheet, Text, ViewStyle } from "react-native";
import { cores, espacos } from "../theme";

interface Props {
  titulo: string;
  onPress: () => void;
  variante?: "primario" | "secundario";
  desabilitado?: boolean;
  estilo?: ViewStyle;
}

export function Botao({ titulo, onPress, variante = "primario", desabilitado, estilo }: Props) {
  const primario = variante === "primario";
  return (
    <Pressable
      onPress={onPress}
      disabled={desabilitado}
      style={({ pressed }) => [
        estilos.base,
        primario ? estilos.primario : estilos.secundario,
        desabilitado && estilos.desabilitado,
        pressed && !desabilitado && { opacity: 0.75 },
        estilo,
      ]}
    >
      <Text style={[estilos.texto, primario ? estilos.textoPrimario : estilos.textoSecundario]}>
        {titulo}
      </Text>
    </Pressable>
  );
}

const estilos = StyleSheet.create({
  base: {
    paddingVertical: 14,
    paddingHorizontal: espacos.l,
    borderRadius: 12,
    alignItems: "center",
  },
  primario: { backgroundColor: cores.ambar },
  secundario: { backgroundColor: "transparent", borderWidth: 1, borderColor: cores.borda },
  desabilitado: { opacity: 0.35 },
  texto: { fontSize: 16, fontWeight: "700" },
  textoPrimario: { color: cores.fundo },
  textoSecundario: { color: cores.texto },
});
