// E3 — Foto guiada: checklist de enquadramento, câmera via expo-image-picker,
// compressão (≤2 MB / 1280 px) e análise local de pixels.

import { useRouter } from "expo-router";
import * as ImagePicker from "expo-image-picker";
import React, { useState } from "react";
import { ActivityIndicator, Image, ScrollView, StyleSheet, Text, View } from "react-native";
import { Botao } from "@/components/Botao";
import { analisarPixels, comprimirFoto } from "@/lib/analisePixels";
import { useWizard } from "@/lib/wizard";
import { cores, espacos, tipografia } from "@/theme";

const CHECKLIST = [
  "Fique no canto oposto à porta do ambiente",
  "Segure o celular na altura do peito",
  "Acenda as luzes como você usa à noite",
  "Não use flash",
  "Enquadre teto, parede principal e a área de uso",
];

export default function TelaFoto() {
  const router = useRouter();
  const { estado, atualizar } = useWizard();

  const [processando, setProcessando] = useState(false);
  const [erro, setErro] = useState<string | null>(null);

  async function abrirCamera() {
    setErro(null);
    const permissao = await ImagePicker.requestCameraPermissionsAsync();
    if (!permissao.granted) {
      setErro("Sem acesso à câmera. Autorize o uso da câmera nas configurações do aparelho.");
      return;
    }

    const resultado = await ImagePicker.launchCameraAsync({
      mediaTypes: ["images"],
      quality: 1,
    });
    if (resultado.canceled || resultado.assets.length === 0) return;

    const foto = resultado.assets[0];
    setProcessando(true);
    try {
      const comprimida = await comprimirFoto(foto.uri, foto.width, foto.height);
      const pixels = await analisarPixels(comprimida.uri);
      atualizar({
        fotoUri: comprimida.uri,
        fotoBase64: comprimida.base64,
        corPredominante: pixels.corPredominante,
        brilhoMedio: pixels.brilhoMedio,
        tendenciaCor: pixels.tendenciaCor,
        analise: null,
        estilo: null,
      });
    } catch (e) {
      setErro(
        e instanceof Error ? e.message : "Não foi possível processar a foto. Tente de novo."
      );
    } finally {
      setProcessando(false);
    }
  }

  return (
    <ScrollView contentContainerStyle={estilos.conteudo}>
      <Text style={tipografia.subtitulo}>Antes de fotografar</Text>
      <View style={estilos.caixaChecklist}>
        {CHECKLIST.map((item) => (
          <Text key={item} style={estilos.itemChecklist}>
            •  {item}
          </Text>
        ))}
      </View>

      {processando && (
        <View style={estilos.processando}>
          <ActivityIndicator color={cores.ambar} size="large" />
          <Text style={[tipografia.suave, { marginTop: espacos.s }]}>
            Comprimindo e analisando a foto…
          </Text>
        </View>
      )}

      {erro && <Text style={estilos.erro}>{erro}</Text>}

      {!processando && estado.fotoUri && (
        <>
          <Image source={{ uri: estado.fotoUri }} style={estilos.preview} resizeMode="cover" />
          <View style={estilos.linhaInfo}>
            {estado.corPredominante && (
              <View style={estilos.info}>
                <View style={[estilos.amostraCor, { backgroundColor: estado.corPredominante }]} />
                <Text style={tipografia.suave}>{estado.corPredominante}</Text>
              </View>
            )}
            {estado.brilhoMedio !== null && (
              <Text style={tipografia.suave}>brilho {estado.brilhoMedio}/100</Text>
            )}
            {estado.tendenciaCor && <Text style={tipografia.suave}>{estado.tendenciaCor}</Text>}
          </View>
        </>
      )}

      {!processando && (
        <>
          <Botao
            titulo={estado.fotoUri ? "Tirar outra foto" : "Abrir câmera"}
            variante={estado.fotoUri ? "secundario" : "primario"}
            onPress={abrirCamera}
            estilo={{ marginTop: espacos.l }}
          />
          {estado.fotoUri && (
            <Botao
              titulo="Analisar iluminação"
              onPress={() => router.push("/resultado")}
              estilo={{ marginTop: espacos.s }}
            />
          )}
        </>
      )}
    </ScrollView>
  );
}

const estilos = StyleSheet.create({
  conteudo: { padding: espacos.m, paddingBottom: espacos.xl },
  caixaChecklist: {
    backgroundColor: cores.fundoElevado,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: cores.borda,
    padding: espacos.m,
    marginTop: espacos.s,
  },
  itemChecklist: { ...tipografia.corpo, marginBottom: espacos.xs },
  processando: { alignItems: "center", marginTop: espacos.l },
  erro: { color: cores.erro, marginTop: espacos.m, fontSize: 14 },
  preview: {
    width: "100%",
    height: 280,
    borderRadius: 12,
    marginTop: espacos.l,
    backgroundColor: cores.fundoElevado,
  },
  linhaInfo: {
    flexDirection: "row",
    alignItems: "center",
    gap: espacos.m,
    marginTop: espacos.s,
    flexWrap: "wrap",
  },
  info: { flexDirection: "row", alignItems: "center", gap: espacos.xs },
  amostraCor: {
    width: 16,
    height: 16,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: cores.borda,
  },
});
