// Cálculos de posição. Os pontos têm { lat, lon }.

const DIAMETRO_DA_TERRA_KM = 12742;

/** Distância em linha reta (fórmula de Haversine), em km. */
export function distanciaKm(a, b) {
  const rad = Math.PI / 180;
  const h = Math.sin((b.lat - a.lat) * rad / 2) ** 2
    + Math.cos(a.lat * rad) * Math.cos(b.lat * rad) * Math.sin((b.lon - a.lon) * rad / 2) ** 2;
  return DIAMETRO_DA_TERRA_KM * Math.asin(Math.sqrt(h));
}

/** Ordena itens pela distância até a origem. Devolve [{ item, km }]. */
export const ordenarPorDistancia = (origem, itens) =>
  itens.map((item) => ({ item, km: distanciaKm(origem, item) })).sort((a, b) => a.km - b.km);
