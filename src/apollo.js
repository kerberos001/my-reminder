import { ApolloClient, InMemoryCache, ApolloLink, HttpLink, split } from '@apollo/client';
import { getMainDefinition } from '@apollo/client/utilities';
import { GraphQLWsLink } from '@apollo/client/link/subscriptions';
import { createClient } from 'graphql-ws';

// URLs de tu backend en Render
const HTTP_URL = 'https://my-remender-backend.onrender.com/query';
const WS_URL = 'wss://my-remender-backend.onrender.com/query'; // Nota el 'wss'

// --- 1. LINK HTTP (Con Autenticación) ---
const httpLink = new HttpLink({ uri: HTTP_URL });

const authLink = new ApolloLink((operation, forward) => {
  const token = localStorage.getItem('token');
  operation.setContext(({ headers = {} }) => ({
    headers: {
      ...headers,
      authorization: token ? `Bearer ${token}` : '',
    }
  }));
  return forward(operation);
});

const authenticatedHttpLink = authLink.concat(httpLink);

// --- 2. LINK WEBSOCKET (Para tiempo real) ---
const wsLink = new GraphQLWsLink(
  createClient({
    url: WS_URL,
    connectionParams: () => {
      const token = localStorage.getItem('token');
      return {
        Authorization: token ? `Bearer ${token}` : '',
      };
    },
  })
);

// --- 3. EL "SPLIT" (El policía de tráfico) ---
// Si la operación es una 'subscription', usa wsLink. Si no, usa authenticatedHttpLink.
const splitLink = split(
  ({ query }) => {
    const definition = getMainDefinition(query);
    return (
      definition.kind === 'OperationDefinition' &&
      definition.operation === 'subscription'
    );
  },
  wsLink,
  authenticatedHttpLink,
);

// --- 4. CONFIGURACIÓN FINAL DEL CLIENTE ---
export const client = new ApolloClient({
  link: splitLink,
  cache: new InMemoryCache(),
});