/**
 * Evento de teste da ZAP-API (`instance.test`): o botão "Testar webhook" do painel
 * e a sonda automática que confere se um webhook pausado voltou a responder.
 *
 * A sonda automática nunca deve rodar o fluxo do cliente: ela só quer um 200.
 * O teste manual roda o fluxo só se o cliente escolheu `instance.test` em Events.
 */
export const EVENTO_DE_TESTE = "instance.test";

export function ignorarEventoDeTeste(
  body: unknown,
  headers: Record<string, unknown>,
  eventosEscolhidos: string[],
): boolean {
  const corpo = (body ?? {}) as { event?: unknown; data?: { automatic?: unknown } };
  if (corpo.event !== EVENTO_DE_TESTE) return false;
  const automatico = corpo.data?.automatic === true || headers["x-zap-probe"] === "1";
  if (automatico) return true;
  return !eventosEscolhidos.includes(EVENTO_DE_TESTE);
}
