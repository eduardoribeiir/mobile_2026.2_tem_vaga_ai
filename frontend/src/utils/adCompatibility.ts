import type { Anuncio, AnuncioInput } from '../types';

export function verifyDetails(anuncio: Anuncio, body: AnuncioInput): Anuncio {
  const comodidadesValidas = body.comodidades === undefined ||
    (anuncio.comodidades !== undefined && body.comodidades.length === anuncio.comodidades.length &&
      body.comodidades.every((item) => anuncio.comodidades?.includes(item)));
  if (!comodidadesValidas || (body.moradores !== undefined && anuncio.moradores !== body.moradores)) {
    throw new Error('O backend pode ter salvo o anúncio sem as novas informações. Reinicie o backend atualizado e confira Meus anúncios antes de tentar novamente.');
  }
  return anuncio;
}
