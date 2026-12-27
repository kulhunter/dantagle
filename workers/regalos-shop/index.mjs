import { createGiftCheckout } from "./checkout.mjs";
import catalog from "./catalog.mjs";

const checkout = createGiftCheckout(catalog);
export default {
  async fetch(request, env) {
    return await checkout(request,env) || new Response(null,{status:404});
  }
};
