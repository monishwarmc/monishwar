// Each provider has a separate ordered list. Never send keys to the browser.
export function credentials(raw: string | undefined, single?: string) {
  let list: unknown = [];
  if (raw?.trim()) {
    try { list=JSON.parse(raw); } catch { list=raw.split(/[\n,]/); }
  }
  const values = [...(Array.isArray(list)?list:[]),single];
  return [...new Set(values.filter((v): v is string=>typeof v==="string")
    .map(v=>v.trim()).filter(v=>v && !/[\s"\[\]]/.test(v)))];
}
const cooldown = new Map<string,number>();
export async function withCredentials(keys:string[],signal:AbortSignal,
  send:(key:string)=>Promise<Response>) {
  const available=keys.filter(k=>(cooldown.get(k)??0)<=Date.now());
  let last:Response|undefined;
  for (const key of available) {
    if(signal.aborted) throw signal.reason;
    const response=await send(key);
    if (response.ok) return response;
    const invalid = response.status===400 &&
      /API_KEY_(INVALID|EXPIRED)|API key not valid/i.test(await response.clone().text());
    if (!invalid && ![401,403,429].includes(response.status)) return response;
    const retry=response.headers.get("retry-after");
    const wait=retry ? Number(retry)*1000 || Date.parse(retry)-Date.now() : 0;
    cooldown.set(key,Date.now()+Math.max(1000,wait || (response.status===429?60000:300000)));
    last=response;
  }
  return last ?? new Response(null,{status:429});
}
