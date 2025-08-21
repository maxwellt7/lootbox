import { useQuery } from "@apollo/client";
import { GET_PRODUCT_BY_HANDLE } from "./query";


export function useShopifyProduct(handle: string) {
    const { loading, error, data } = useQuery(GET_PRODUCT_BY_HANDLE, {
      variables: { handle },
      skip: !handle,
    });
  
    return {
      loading,
      error,
      product: data?.productByHandle || null,
    };
  }