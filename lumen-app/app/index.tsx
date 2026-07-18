// E1 — Questionário: ambiente, permanência, usos e idades.
// Mostra o alvo ajustado por idade assim que houver seleção.

import { useRouter } from "expo-router";
import React, { useState } from "react";
import { ScrollView, StyleSheet, Text, View } from "react-native";
import { Botao } from "@/components/Botao";
import { Chips } from "@/components/Chips";
import { TempScale } from "@/components/TempScale";
import {
  AMBIENTES,
  FAIXAS_ETARIAS,
  PERMANENCIAS,
  USOS,
  calcularLuxAlvo,
} from "@/lib/calculoLux";
import { useWizard } from "@/lib/wizard";
import { cores, espacos, tipografia } from "@/theme";

export default function TelaQuestionario() {
  const router = useRouter();
  const { atualizar, reiniciar } = useWizard();

  const [ambiente, setAmbiente] = useState<string[]>([]);
  const [permanencia, setPermanencia] = useState<string[]>([]);
  const [usos, setUsos] = useState<string[]>([]);
  const [idades, setIdades] = useState<string[]>([]);

  const opcaoAmbiente = AMBIENTES.find((a) => a.nome === ambiente[0]);
  const luxAlvo =
    opcaoAmbiente && idades.length > 0 ? calcularLuxAlvo(opcaoAmbiente.luxBase, idades) : null;

  const completo = ambiente.length > 0 && permanencia.length > 0 && idades.length > 0;

  function continuar() {
    if (!completo || !opcaoAmbiente) return;
    reiniciar();
    atualizar({
      ambiente: opcaoAmbiente.nome,
      luxBase: opcaoAmbiente.luxBase,
      permanencia: permanencia[0],
      usos,
      idades,
      luxAlvo: calcularLuxAlvo(opcaoAmbiente.luxBase, idades),
    });
    router.push("/medicao");
  }

  return (
    <ScrollView contentContainerStyle={estilos.conteudo}>
      <Text style={tipografia.titulo}>Diagnóstico de iluminação</Text>
      <Text style={[tipografia.suave, { marginTop: espacos.xs }]}>
        Responda sobre o ambiente, meça a luz real e receba um plano de luz feito para você.
      </Text>
      <View style={{ marginTop: espacos.m }}>
        <TempScale />
      </View>

      <Secao titulo="Qual ambiente vamos analisar?">
        <Chips
          opcoes={AMBIENTES.map((a) => `${a.nome}`)}
          selecionadas={ambiente}
          aoMudar={setAmbiente}
        />
        {opcaoAmbiente && (
          <Text style={[tipografia.suave, { marginTop: espacos.s }]}>
            Referência da norma para {opcaoAmbiente.nome.toLowerCase()}: {opcaoAmbiente.luxBase} lx
          </Text>
        )}
      </Secao>

      <Secao titulo="Quanto tempo por dia você passa nele?">
        <Chips opcoes={PERMANENCIAS} selecionadas={permanencia} aoMudar={setPermanencia} />
      </Secao>

      <Secao titulo="Para que você usa esse ambiente?" nota="pode marcar mais de um">
        <Chips opcoes={USOS} selecionadas={usos} multipla aoMudar={setUsos} />
      </Secao>

      <Secao titulo="Idades de quem usa o ambiente" nota="pode marcar mais de uma">
        <Chips
          opcoes={FAIXAS_ETARIAS.map((f) => f.rotulo)}
          selecionadas={idades}
          multipla
          aoMudar={setIdades}
        />
      </Secao>

      {luxAlvo !== null && (
        <View style={estilos.caixaAlvo}>
          <Text style={estilos.valorAlvo}>Alvo ajustado: {luxAlvo} lx</Text>
          <Text style={tipografia.suave}>
            Usuários mais velhos precisam de mais luz — o alvo segue a norma NBR ISO/CIE 8995-1
            ajustada pela faixa etária mais exigente selecionada.
          </Text>
        </View>
      )}

      <Botao
        titulo="Continuar para a medição"
        onPress={continuar}
        desabilitado={!completo}
        estilo={{ marginTop: espacos.l }}
      />
    </ScrollView>
  );
}

function Secao({
  titulo,
  nota,
  children,
}: {
  titulo: string;
  nota?: string;
  children: React.ReactNode;
}) {
  return (
    <View style={{ marginTop: espacos.l }}>
      <Text style={tipografia.subtitulo}>{titulo}</Text>
      {nota && <Text style={[tipografia.suave, { marginBottom: espacos.xs }]}>({nota})</Text>}
      <View style={{ marginTop: espacos.s }}>{children}</View>
    </View>
  );
}

const estilos = StyleSheet.create({
  conteudo: { padding: espacos.m, paddingBottom: espacos.xl },
  caixaAlvo: {
    marginTop: espacos.l,
    backgroundColor: cores.fundoElevado,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: cores.ambarEscuro,
    padding: espacos.m,
  },
  valorAlvo: {
    color: cores.ambar,
    fontSize: 20,
    fontWeight: "800",
    marginBottom: espacos.xs,
  },
});
