import { useEffect, useState } from "react";
import api from "../services/api";

// As profissões (e quais usam Fator R) vêm do back-end: GET /api/profissoes.
let cache = [];
let promessa = null;

export function carregarProfissoes() {
  if (!promessa) {
    promessa = api
      .get("/api/profissoes")
      .then(({ data }) => {
        cache = data;
        return cache;
      })
      .catch((erro) => {
        promessa = null;
        throw erro;
      });
  }
  return promessa;
}

export const usaFatorR = (codigo) => cache.find((p) => p.codigo === codigo)?.usaFatorR === true;

export function useProfissoes() {
  const [profissoes, setProfissoes] = useState(cache);
  const [erro, setErro] = useState("");

  useEffect(() => {
    let ativo = true;
    carregarProfissoes()
      .then((lista) => ativo && setProfissoes(lista))
      .catch(() => ativo && setErro("Não foi possível carregar a lista de profissões."));
    return () => {
      ativo = false;
    };
  }, []);

  return { profissoes, erro };
}
