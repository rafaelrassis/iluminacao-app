// E4 — Análise por IA (via lumen-api) + E5 — Simulação antes/depois e
// recriação por estilo. Erros não descartam o estado do wizard.

import { useRouter } from "expo-router";
import React, { useCallback, useEffect, useRef, useState } from "react";
import {
  ActivityIndicator,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from "react-native";
import { AntesDepois } from "@/components/AntesDepois";
import { Botao } from "@/components/Botao";
import { pedirAnalise } from "@/lib/api";
import { useWizard } from "@/lib/wizard";
import { cores, espacos, tipografia } from "@/theme";

const MENSAGENS_PROGRESSO = [
  "Olhando a foto do seu ambiente…",
  "Comparando a luz medida com o alvo da norma…",
  "Montando o plano de luz em camadas…",
  "Escolhendo lâmpadas e luminárias…",
];

const TITULOS_SECOES = ["DIAGNÓSTICO", "PLANO DE LUZ", "LISTA DE COMPRAS", "CUIDADO"];

interface Secao {
  titulo: string;
  corpo: string;
}

function separarSecoes(analise: string): Secao[] {
  const secoes: Secao[] = [];
  let atual: Secao | null = null;
  for (const linha of analise.split("\n")) {
    const texto = linha.trim();
    if (TITULOS_SECOES.includes(texto)) {
      if (atual) secoes.push(atual);
      atual = { titulo: texto, corpo: "" };
    } else if (atual) {
      atual.corpo += (atual.corpo ? "\n" : "") + linha;
    }
  }
  if (atual) secoes.push(atual);
  // se o modelo fugir do formato, mostra o texto inteiro como uma seção única
  return secoes.length > 0 ? secoes : [{ titulo: "ANÁLISE", corpo: analise }];
}

export default function TelaResultado() {
  const router = useRouter();
  const { estado, atualizar, reiniciar } = useWizard();

  const [carregando, setCarregando] = useState(false);
  const [erro, setErro] = useState<string | null>(null);
  const [indiceMensagem, setIndiceMensagem] = useState(0);
  const [campoEstilo, setCampoEstilo] = useState("");
  const jaIniciou = useRef(false);

  const analisar = useCallback(
    async (estilo: string | null) => {
      setErro(null);
      setCarregando(true);
      setIndiceMensagem(0);
      try {
        const analise = await pedirAnalise(estado, estilo);
        atualizar({ analise, estilo });
      } catch (e) {
        setErro(e instanceof Error ? e.message : "Falha inesperada. Tente de novo.");
      } finally {
        setCarregando(false);
      }
    },
    [estado, atualizar]
  );

  // dispara a primeira análise ao entrar na tela
  useEffect(() => {
    if (!jaIniciou.current && !estado.analise) {
      jaIniciou.current = true;
      analisar(estado.estilo);
    }
  }, [estado.analise, estado.estilo, analisar]);

  // mensagens de progresso rotativas durante o carregamento
  useEffect(() => {
    if (!carregando) return;
    const timer = setInterval(
      () => setIndiceMensagem((i) => (i + 1) % MENSAGENS_PROGRESSO.length),
      2500
    );
    return () => clearInterval(timer);
  }, [carregando]);

  function novaAnalise() {
    reiniciar();
    router.dismissTo("/");
  }

  return (
    <ScrollView contentContainerStyle={estilos.conteudo}>
      {carregando && (
        <View style={estilos.carregando}>
          <ActivityIndicator size="large" color={cores.ambar} />
          <Text style={[tipografia.corpo, { marginTop: espacos.m, textAlign: "center" }]}>
            {MENSAGENS_PROGRESSO[indiceMensagem]}
          </Text>
        </View>
      )}

      {!carregando && erro && (
        <View style={estilos.caixaErro}>
          <Text style={[tipografia.subtitulo, { color: cores.erro }]}>Algo deu errado</Text>
          <Text style={[tipografia.corpo, { marginTop: espacos.s }]}>{erro}</Text>
          <Botao
            titulo="Tentar de novo"
            onPress={() => analisar(estado.estilo)}
            estilo={{ marginTop: espacos.l }}
          />
        </View>
      )}

      {!carregando && !erro && estado.analise && (
        <>
          {estado.estilo && (
            <Text style={[tipografia.suave, { marginBottom: espacos.s }]}>
              Estilo aplicado: {estado.estilo}
            </Text>
          )}

          {separarSecoes(estado.analise).map((secao) => (
            <View key={secao.titulo} style={estilos.secao}>
              <Text style={estilos.tituloSecao}>{secao.titulo}</Text>
              <Text style={tipografia.corpo}>{secao.corpo.trim()}</Text>
            </View>
          ))}

          {estado.fotoUri && (
            <View style={{ marginTop: espacos.l }}>
              <Text style={tipografia.subtitulo}>Simulação antes/depois</Text>
              <View style={{ marginTop: espacos.s }}>
                <AntesDepois fotoUri={estado.fotoUri} />
              </View>
            </View>
          )}

          <View style={{ marginTop: espacos.xl }}>
            <Text style={tipografia.subtitulo}>Quero outro estilo</Text>
            <Text style={[tipografia.suave, { marginTop: espacos.xs }]}>
              Descreva o estilo desejado e a análise inteira será refeita mantendo suas respostas
              e medições (ex.: "industrial minimalista", "aconchegante e minimalista").
            </Text>
            <TextInput
              style={estilos.campoEstilo}
              value={campoEstilo}
              onChangeText={setCampoEstilo}
              placeholder="ex.: aconchegante e minimalista"
              placeholderTextColor={cores.textoSuave}
            />
            <Botao
              titulo="Recriar nesse estilo"
              onPress={() => analisar(campoEstilo.trim() || null)}
              desabilitado={campoEstilo.trim().length === 0}
              estilo={{ marginTop: espacos.s }}
            />
          </View>

          <Botao
            titulo="Nova análise"
            variante="secundario"
            onPress={novaAnalise}
            estilo={{ marginTop: espacos.l }}
          />
        </>
      )}
    </ScrollView>
  );
}

const estilos = StyleSheet.create({
  conteudo: { padding: espacos.m, paddingBottom: espacos.xl * 2 },
  carregando: { alignItems: "center", paddingVertical: espacos.xl * 2 },
  caixaErro: {
    backgroundColor: cores.fundoElevado,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: cores.erro,
    padding: espacos.m,
  },
  secao: {
    backgroundColor: cores.fundoElevado,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: cores.borda,
    padding: espacos.m,
    marginBottom: espacos.m,
  },
  tituloSecao: {
    color: cores.ambar,
    fontSize: 14,
    fontWeight: "800",
    letterSpacing: 1,
    marginBottom: espacos.s,
  },
  campoEstilo: {
    backgroundColor: cores.fundoElevado,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: cores.borda,
    color: cores.texto,
    padding: espacos.m,
    marginTop: espacos.m,
    fontSize: 15,
  },
});
