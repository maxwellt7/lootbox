"use client";

import { ApolloProvider } from "@apollo/client";
import { client } from "@/lib/apollo-client";
import { ReactNode } from "react";

interface ApolloProviderProps {
  children: ReactNode;
}

export function ApolloClientProvider({ children }: ApolloProviderProps) {
  return <ApolloProvider client={client}>{children}</ApolloProvider>;
}
