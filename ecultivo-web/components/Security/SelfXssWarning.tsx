"use client";

import { useEffect } from "react";

export default function SelfXssWarning() {
  useEffect(() => {
    console.log(
      "%cALTO",
      "color:#d32f2f;font-size:44px;font-weight:800;line-height:1.2;"
    );
    console.log(
      "%cEsta consola es para desarrollo. Si alguien te pidio pegar codigo aqui, podria robar tu cuenta o tus datos.",
      "color:#d32f2f;font-size:16px;font-weight:700;"
    );
    console.log(
      "%cNo pegues ni ejecutes comandos que no entiendas. ECultivo nunca te pedira instrucciones por consola.",
      "color:#444;font-size:14px;"
    );
  }, []);

  return null;
}
