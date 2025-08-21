import { useQuery } from "@apollo/client";
import { GET_PRODUCTS } from "./query";

export function useShopifyProducts(limit = 10) {
  const { loading, error, data } = useQuery(GET_PRODUCTS, {
    variables: { first: limit },
  });

  return {
    loading,
    error,
    products: data?.products?.edges?.map((edge: any) => edge.node) || [],
  };
}
