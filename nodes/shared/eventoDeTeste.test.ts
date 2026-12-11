import { describe, expect, it } from "vitest";
import { ignorarEventoDeTeste } from "./eventoDeTeste";
import { ZapApiTrigger } from "../ZapApiTrigger/ZapApiTrigger.node";

const teste = (automatic?: boolean) => ({
  event: "instance.test",
  instanceId: "inst_1",
  data: { message: "Teste de webhook ZAP API", ...(automatic ? { automatic: true } : {}) },
});

describe("instance.test não roda o fluxo do cliente sem ele pedir", () => {
  it("sonda automática (campo data.automatic) é ignorada mesmo com instance.test escolhido", () => {
    expect(ignorarEventoDeTeste(teste(true), {}, ["instance.test", "message.received"])).toBe(true);
  });
  it("sonda automática (header X-Zap-Probe) é ignorada", () => {
    expect(ignorarEventoDeTeste(teste(), { "x-zap-probe": "1" }, ["instance.test"])).toBe(true);
  });
  it("teste manual é ignorado quando instance.test não foi escolhido", () => {
    expect(ignorarEventoDeTeste(teste(), {}, ["message.received"])).toBe(true);
  });
  it("teste manual roda o fluxo quando o cliente escolheu instance.test", () => {
    expect(ignorarEventoDeTeste(teste(), {}, ["instance.test"])).toBe(false);
  });
  it("evento real nunca é ignorado", () => {
    expect(ignorarEventoDeTeste({ event: "message.received", data: { automatic: true } }, { "x-zap-probe": "1" }, [])).toBe(false);
  });
  it("corpo vazio ou estranho não é ignorado (não engole nada por engano)", () => {
    expect(ignorarEventoDeTeste(undefined, {}, [])).toBe(false);
    expect(ignorarEventoDeTeste("texto", {}, [])).toBe(false);
  });
});

describe("o gatilho usa a regra depois de conferir a assinatura", () => {
  it("webhook() responde sem workflowData para a sonda automática", async () => {
    const ctx = {
      getNodeParameter: (n: string) => (n === "verifySignature" ? false : ["message.received"]),
      getBodyData: () => teste(true),
      getHeaderData: () => ({ "x-zap-probe": "1" }),
      helpers: { returnJsonArray: (x: unknown) => x },
    };
    const r = await new ZapApiTrigger().webhook.call(ctx as never);
    expect(r.workflowData).toBeUndefined();
  });
  it("sonda com assinatura inválida leva 401, não o 'ok' da regra", async () => {
    let status = 0;
    const ctx = {
      getNodeParameter: (n: string) => (n === "verifySignature" ? true : ["message.received"]),
      getBodyData: () => teste(true),
      getHeaderData: () => ({ "x-zap-probe": "1", "x-zapapi-signature-256": "sha256=errada" }),
      getWorkflowStaticData: () => ({ secret: "segredo" }),
      getRequestObject: () => ({}),
      getResponseObject: () => ({ status: (c: number) => ((status = c), { send: () => undefined }) }),
      helpers: { returnJsonArray: (x: unknown) => x },
    };
    const r = await new ZapApiTrigger().webhook.call(ctx as never);
    expect(status).toBe(401);
    expect(r).toEqual({ noWebhookResponse: true });
  });
  it("evento real segue para o fluxo", async () => {
    const ctx = {
      getNodeParameter: (n: string) => (n === "verifySignature" ? false : ["message.received"]),
      getBodyData: () => ({ event: "message.received" }),
      getHeaderData: () => ({}),
      helpers: { returnJsonArray: (x: unknown) => x },
    };
    const r = await new ZapApiTrigger().webhook.call(ctx as never);
    expect(r.workflowData).toBeDefined();
  });
});
