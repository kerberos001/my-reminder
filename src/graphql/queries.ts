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