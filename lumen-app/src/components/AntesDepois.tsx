import Slider from "@react-native-community/slider";
import React, { useState } from "react";
import { Image, StyleSheet, Text, View } from "react-native";
import { kelvinParaRgb } from "../lib/cor";
import { cores, espacos, tipografia } from "../theme";
import { TempScale } from "./TempScale";

interface Props {
  fotoUri: string;
}

const ALTURA = 260;

// E5 — simulação antes/depois por filtro de cor sobre a foto.
// "Depois" é a foto com uma camada de temperatura/intensidade; o slider divisor
// controla quanto de cada lado aparece. É uma prévia conceitual, não um render.
export function AntesDepois({ fotoUri }: Props) {
  const [largura, setLargura] = useState(0);
  const [divisor, setDivisor] = useState(0.5);
  const [kelvin, setKelvin] = useState(3000);
  const [intensidade, setIntensidade] = useState(0.6);

  const { r, g, b } = kelvinParaRgb(kelvin);
  const corFiltro = `rgba(${r}, ${g}, ${b}, ${(0.12 + 0.3 * intensidade).toFixed(2)})`;
  const brilhoExtra = `rgba(255, 255, 255, ${(0.18 * intensidade).toFixed(2)})`;

  return (
    <View>
      <View
        style={estilos.moldura}
        onLayout={(e) => setLargura(e.nativeEvent.layout.width)}
      >
        {/* ANTES: foto original ocupa tudo */}
        <Image source={{ uri: fotoUri }} style={estilos.foto} resizeMode="cover" />

        {/* DEPOIS: janela recortada à direita com a foto + filtros por cima */}
        {largura > 0 && (
          <View style={[estilos.janelaDepois, { left: largura * divisor }]}>
            <Image
              source={{ uri: fotoUri }}
              style={[estilos.foto, { width: largura, marginLeft: -largura * divisor }]}
              resizeMode="cover"
            />
            <View style={[StyleSheet.absoluteFill, { backgroundColor: corFiltro }]} />
            <View style={[StyleSheet.absoluteFill, { backgroundColor: brilhoExtra }]} />
          </View>
        )}

        {/* linha divisória */}
        {largura > 0 && <View style={[estilos.linhaDivisor, { left: largura * divisor - 1 }]} />}

        <Text style={[estilos.etiqueta, { left: espacos.s }]}>antes</Text>
        <Text style={[estilos.etiqueta, { right: espacos.s }]}>depois</Text>
      </View>

      <Text style={estilos.rotuloPermanente}>
        Prévia conceitual — não é um render fotorrealista.
      </Text>

      <Text style={estilos.rotuloSlider}>Divisor antes/depois</Text>
      <Slider
        value={divisor}
        onValueChange={setDivisor}
        minimumValue={0}
        maximumValue={1}
        minimumTrackTintColor={cores.ambar}
        maximumTrackTintColor={cores.borda}
        thumbTintColor={cores.ambar}
      />

      <Text style={estilos.rotuloSlider}>
        Temperatura de cor: {Math.round(kelvin)}K{" "}
        {kelvin < 3500 ? "(quente)" : kelvin > 5000 ? "(fria)" : "(neutra)"}
      </Text>
      <TempScale kelvin={kelvin} />
      <Slider
        value={kelvin}
        onValueChange={setKelvin}
        minimumValue={2700}
        maximumValue={6500}
        step={50}
        minimumTrackTintColor={cores.ambar}
        maximumTrackTintColor={cores.borda}
        thumbTintColor={cores.ambar}
      />

      <Text style={estilos.rotuloSlider}>Intensidade da nova luz: {Math.round(intensidade * 100)}%</Text>
      <Slider
        value={intensidade}
        onValueChange={setIntensidade}
        minimumValue={0}
        maximumValue={1}
        minimumTrackTintColor={cores.ambar}
        maximumTrackTintColor={cores.borda}
        thumbTintColor={cores.ambar}
      />
    </View>
  );
}

const estilos = StyleSheet.create({
  moldura: {
    height: ALTURA,
    borderRadius: 12,
    overflow: "hidden",
    backgroundColor: cores.fundoElevado,
    position: "relative",
  },
  foto: { width: "100%", height: ALTURA },
  janelaDepois: {
    position: "absolute",
    top: 0,
    right: 0,
    bottom: 0,
    overflow: "hidden",
  },
  linhaDivisor: {
    position: "absolute",
    top: 0,
    bottom: 0,
    width: 2,
    backgroundColor: cores.texto,
    opacity: 0.9,
  },
  etiqueta: {
    position: "absolute",
    top: espacos.s,
    color: cores.texto,
    backgroundColor: "rgba(28, 26, 23, 0.7)",
    paddingHorizontal: 8,
    paddingVertical: 2,
    borderRadius: 6,
    fontSize: 12,
    overflow: "hidden",
  },
  rotuloPermanente: {
    ...tipografia.suave,
    color: cores.alerta,
    marginTop: espacos.s,
    marginBottom: espacos.s,
  },
  rotuloSlider: { ...tipografia.suave, marginTop: espacos.s },
});
