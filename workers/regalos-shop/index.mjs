import { createGiftCheckout } from "./checkout.mjs";

// The historical SKUs are archived. A configured environment cannot create orders for them.
const checkout = createGiftCheckout(Object.freeze({}));
export default {
  async fetch(request, env) {
    return await checkout(request,env) || new Response(null,{status:404});
  }
};
