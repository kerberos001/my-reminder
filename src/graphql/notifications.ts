import { gql } from '@apollo/client';

export const GET_NOTIFICATIONS = gql`
  query GetNotifications {
    notifications {
      id
      type
      title
      message
      isRead
      createdAt
      requesterId
      groupId
    }
  }
`;

// 👈 NUEVA SUSCRIPCIÓN
export const NOTIFICATION_ADDED = gql`
  subscription OnNotificationAdded {
    notificationAdded {
      id
      type
      title
      message
      isRead
      createdAt
      requesterId
      groupId
    }
  }
`;

export const AUTHORIZE_MEMBER = gql`
  mutation AuthorizeMember($requesterId: ID!, $groupId: ID!, $approve: Boolean!) {
    authorizeMember(requesterId: $requesterId, groupId: $groupId, approve: $approve)
  }
`;