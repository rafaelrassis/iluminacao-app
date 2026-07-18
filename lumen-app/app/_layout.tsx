import { Stack } from "expo-router";
import { StatusBar } from "expo-status-bar";
import React from "react";
import { WizardProvider } from "@/lib/wizard";
import { cores } from "@/theme";

export default function LayoutRaiz() {
  return (
    <WizardProvider>
      <StatusBar style="light" />
      <Stack
        screenOptions={{
          headerStyle: { backgroundColor: cores.fundo },
          headerTintColor: cores.texto,
          headerTitleStyle: { fontWeight: "700" },
          headerShadowVisible: false,
          contentStyle: { backgroundColor: cores.fundo },
        }}
      >
        <Stack.Screen name="index" options={{ title: "LUMEN" }} />
        <Stack.Screen name="medicao" options={{ title: "Medição de luz" }} />
        <Stack.Screen name="foto" options={{ title: "Foto do ambiente" }} />
        <Stack.Screen name="resultado" options={{ title: "Análise" }} />
      </Stack>
    </WizardProvider>
  );
}
