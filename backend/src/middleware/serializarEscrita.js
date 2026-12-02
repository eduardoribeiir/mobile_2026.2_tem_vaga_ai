let fila = Promise.resolve();

export default function serializarEscrita(handler, autenticar) {
  return (req, res, next) => {
    const resultado = fila.then(async () => {
      if (autenticar) {
        let autorizado = false;
        let erroAutenticacao;
        await autenticar(req, res, (erro) => {
          erroAutenticacao = erro;
          autorizado = !erro;
        });
        if (erroAutenticacao) throw erroAutenticacao;
        if (!autorizado) return;
      }
      return handler(req, res, next);
    });
    fila = resultado.then(() => undefined, () => undefined);
    resultado.catch(next);
  };
}
