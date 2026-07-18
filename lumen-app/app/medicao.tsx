// E2 — Medição ao vivo com o LightSensor (Android).
// Média móvel de ~1s para suavizar; fallback quando não há sensor.

import { useRouter } from "expo-router";
import React, { useEffect, useRef, useState } from "react";
import { ScrollView, StyleSheet, Text, View } from "react-native";
import { LightSensor } from "expo-sensors";
import { BarraLux } from "@/components/BarraLux";
import { Botao } from "@/components/Botao";
import { useWizard } from "@/lib/wizard";
import { cores, espacos, tipografia } from "@/theme";

const INTERVALO_MS = 200;
const AMOSTRAS_MEDIA = 5; // 5 × 200ms ≈ 1s de média móvel

export default function TelaMedicao() {
  const router = useRouter();
  const { estado, atualizar } = useWizard();

  const [disponivel, setDisponivel] = useState<boolean | null>(null);
  const [luxAtual, setLuxAtual] = useState(0);
  const [congelado, setCongelado] = useState<number | null>(null);
  const amostras = useRef<number[]>([]);

  useEffect(() => {
    let assinatura: { remove: () => void } | null = null;
    let ativo = true;

    (async () => {
      try {
        const ok = await LightSensor.isAvailableAsync();
        if (!ativo) return;
        setDisponivel(ok);
        if (!ok) return;
        LightSensor.setUpdateInterval(INTERVALO_MS);
        assinatura = LightSensor.addListener(({ illuminance }) => {
          amostras.current = [...amostras.current.slice(-(AMOSTRAS_MEDIA - 1)), illuminance];
          const media =
            amostras.current.reduce((s, v) => s + v, 0) / amostras.current.length;
          setLuxAtual(media);
        });
      } catch {
        if (ativo) setDisponivel(false);
      }
    })();

    return () => {
      ativo = false;
      assinatura?.remove();
    };
  }, []);

  function registrar() {
    setCongelado(luxAtual);
  }

  function continuarComMedicao() {
    if (congelado === null) return;
    atualizar({ luxMedido: congelado, sensorIndisponivel: false });
    router.push("/foto");
  }

  function seguirSemSensor() {
    atualizar({ luxMedido: null, sensorIndisponivel: true });
    router.push("/foto");
  }

  const luxAlvo = estado.luxAlvo ?? 0;

  return (
    <ScrollView contentContainerStyle={estilos.conteudo}>
      {disponivel === null && <Text style={tipografia.corpo}>Verificando o sensor de luz…</Text>}

      {disponivel === false && (
        <View style={estilos.caixaAviso}>
          <Text style={[tipografia.subtitulo, { color: cores.alerta }]}>
            Este aparelho não tem sensor de luz disponível
          </Text>
          <Text style={[tipografia.corpo, { marginTop: espacos.s }]}>
            Sem problema: a análise seguirá apenas com a foto do ambiente. iPhones, por exemplo,
            não expõem esse sensor para apps.
          </Text>
          <Botao
            titulo="Seguir só com a foto"
            onPress={seguirSemSensor}
            estilo={{ marginTop: espacos.l }}
          />
        </View>
      )}

      {disponivel === true && (
        <>
          <Text style={tipografia.subtitulo}>Medição ao vivo</Text>
          <Text style={[tipografia.suave, { marginTop: espacos.xs }]}>
            Aponte o celular para a área de uso, na altura em que a atividade acontece (mesa,
            bancada, cama). O sensor mede a luz que chega até ele — aproxime-o do ponto de uso.
          </Text>

          <View style={estilos.mostrador}>
            <Text style={tipografia.numeroGigante}>
              {Math.round(congelado ?? luxAtual)}
            </Text>
            <Text style={[tipografia.subtitulo, { color: cores.textoSuave }]}>lux</Text>
            {congelado !== null && (
              <Text style={[tipografia.suave, { marginTop: espacos.xs }]}>medição registrada</Text>
            )}
          </View>

          {congelado === null ? (
            <Botao titulo="Registrar medição" onPress={registrar} />
          ) : (
            <>
              <BarraLux luxMedido={congelado} luxAlvo={luxAlvo} />
              <Botao
                titulo="Continuar para a foto"
                onPress={continuarComMedicao}
                estilo={{ marginTop: espacos.l }}
              />
              <Botao
                titulo="Medir de novo"
                variante="secundario"
                onPress={() => setCongelado(null)}
                estilo={{ marginTop: espacos.s }}
              />
            </>
          )}
        </>
      )}
    </ScrollView>
  );
}

const estilos = StyleSheet.create({
  conteudo: { padding: espacos.m, paddingBottom: espacos.xl },
  mostrador: {
    alignItems: "center",
    paddingVertical: espacos.xl,
    marginVertical: espacos.m,
    backgroundColor: cores.fundoElevado,
    borderRadius: 16,
    borderWidth: 1,
    borderColor: cores.borda,
  },
  caixaAviso: {
    backgroundColor: cores.fundoElevado,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: cores.alerta,
    padding: espacos.m,
  },
});
