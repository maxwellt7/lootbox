import { ApolloClient, InMemoryCache, createHttpLink } from "@apollo/client";

const storeDomain = process.env.NEXT_PUBLIC_SHOPIFY_STORE_DOMAIN || "";
const accessToken =
  process.env.NEXT_PUBLIC_SHOPIFY_STOREFRONT_ACCESS_TOKEN || "";
const apiVersion = process.env.NEXT_PUBLIC_SHOPIFY_API_VERSION || "2025-01";

const httpLink = createHttpLink({
  uri: `https://${storeDomain}/api/${apiVersion}/graphql.json`,
  headers: {
    "X-Shopify-Storefront-Access-Token": accessToken,
    "Content-Type": "application/json",
  },
  fetch,
});

export const client = new ApolloClient({
  link: httpLink,
  cache: new InMemoryCache(),
  ssrMode: typeof window === "undefined",
  defaultOptions: {
    watchQuery: {
      fetchPolicy: "network-only",
      errorPolicy: "all",
    },
    query: {
      fetchPolicy: "network-only",
      errorPolicy: "all",
    },
    mutate: {
      errorPolicy: "all",
    },
  },
});
