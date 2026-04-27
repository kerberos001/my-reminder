import { gql } from '@apollo/client';

export const TOGGLE_REMINDER = gql`
  mutation ToggleReminder($id: ID!) {
    toggleReminder(id: $id) {
      id
      isCompleted
    }
  }
`;

export const DELETE_REMINDER = gql`
  mutation DeleteReminder($id: ID!) {
    deleteReminder(id: $id)
  }
`;