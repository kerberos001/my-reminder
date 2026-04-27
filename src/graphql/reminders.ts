import { gql } from '@apollo/client';

export const GET_MY_REMINDERS = gql`
  query GetMyReminders {
    myReminders {
      id
      title
      description
      priority
      isCompleted
      dueDate
    }
  }
`;

export const DELETE_REMINDER = gql`
  mutation DeleteReminder($id: ID!) {
    deleteReminder(id: $id)
  }
`;
export const CREATE_REMINDER = gql`
  mutation CreateReminder(
    $title: String!, 
    $description: String, 
    $priority: Int!, 
    # Cambiamos el nombre de la variable aquí si en Go es 'completed'
    $completed: Boolean, 
    $dueDate: String!
  ) {
    createReminder(
      title: $title, 
      description: $description, 
      priority: $priority, 
      # Ajustamos el nombre del argumento aquí
      completed: $completed, 
      dueDate: $dueDate
    ) {
      id
      title
      description
      priority
      isCompleted # El retorno sí puede llamarse isCompleted si así está en el tipo
    }
  }
`;

export const UPDATE_REMINDER = gql`
  mutation UpdateReminder(
    $id: ID!, 
    $title: String!, 
    $description: String, 
    $priority: Int!, 
    $completed: Boolean,  
    $dueDate: String!
  ) {
    updateReminder(
      id: $id, 
      title: $title, 
      description: $description, 
      priority: $priority, 
      completed: $completed, 
      dueDate: $dueDate
    ) {
      id
      title
      description
      priority
      isCompleted 
    }
  }
`;