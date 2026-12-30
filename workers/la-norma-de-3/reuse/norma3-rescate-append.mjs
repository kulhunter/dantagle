// Add to the exact deployed Rescate entry module; never change the existing default export or handlers.
// This named service entrypoint has no public route. No keys leave the Rescate environment.
import { WorkerEntrypoint as N3Entrypoint } from "cloudflare:workers";
import { norma3Flow as n3Flow } from "./norma3-flow-rpc.mjs";
export class Norma3Flow extends N3Entrypoint {
 create(merchantOrder,email){return n3Flow(this.env).create(merchantOrder,email);}
 diagnoseChannelAndOrder(merchantOrder){return n3Flow(this.env).diagnoseChannelAndOrder(merchantOrder);}
 getStatus(merchantOrder,token){return n3Flow(this.env).getStatus(merchantOrder,token);}
}
