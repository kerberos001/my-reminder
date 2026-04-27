import React from 'react'
import ReactDOM from 'react-dom/client'
import { ApolloProvider } from '@apollo/client/react'; // Puedes usar '@apollo/client' directamente
import { client } from './apollo' 
import { App } from './App'
import './index.css'

ReactDOM.createRoot(document.getElementById('root')!).render(
  <React.StrictMode>
    <ApolloProvider client={client}>
      <App />
    </ApolloProvider>
  </React.StrictMode>
); // <--- Solo un punto y coma aquí, sin paréntesis extra abajo.