import { ApolloClient, InMemoryCache, ApolloLink, HttpLink } from '@apollo/client';

// 1. El link de transporte (el destino final)
const httpLink = new HttpLink({
  uri: 'http://localhost:8080/query',
});

// 2. El link de autenticación (el interceptor)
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

// 3. Encadenamiento directo: la forma más limpia de combinar links
// authLink.concat(httpLink) crea la cadena: Auth -> HTTP
export const client = new ApolloClient({
  link: authLink.concat(httpLink),
  cache: new InMemoryCache(),
});