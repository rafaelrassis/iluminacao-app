import React from "react";
import { Pressable, StyleSheet, Text, View } from "react-native";
import { cores, espacos } from "../theme";

interface Props {
  opcoes: string[];
  selecionadas: string[];
  multipla?: boolean;
  aoMudar: (novas: string[]) => void;
}

// Chips de seleção única ou múltipla, usados em todo o questionário (E1).
export function Chips({ opcoes, selecionadas, multipla = false, aoMudar }: Props) {
  function alternar(opcao: string) {
    if (multipla) {
      aoMudar(
        selecionadas.includes(opcao)
          ? selecionadas.filter((s) => s !== opcao)
          : [...selecionadas, opcao]
      );
    } else {
      aoMudar([opcao]);
    }
  }

  return (
    <View style={estilos.linha}>
      {opcoes.map((opcao) => {
        const ativa = selecionadas.includes(opcao);
        return (
          <Pressable
            key={opcao}
            onPress={() => alternar(opcao)}
            style={[estilos.chip, ativa && estilos.chipAtiva]}
          >
            <Text style={[estilos.texto, ativa && estilos.textoAtivo]}>{opcao}</Text>
          </Pressable>
        );
      })}
    </View>
  );
}

const estilos = StyleSheet.create({
  linha: { flexDirection: "row", flexWrap: "wrap", gap: espacos.s },
  chip: {
    paddingVertical: 8,
    paddingHorizontal: 14,
    borderRadius: 20,
    borderWidth: 1,
    borderColor: cores.borda,
    backgroundColor: cores.fundoElevado,
  },
  chipAtiva: { backgroundColor: cores.ambar, borderColor: cores.ambar },
  texto: { color: cores.texto, fontSize: 14 },
  textoAtivo: { color: cores.fundo, fontWeight: "700" },
});
