import { gql } from '@apollo/client';

export const GET_ME = gql`
  query GetMe {
    me {
      id
      firstName
      lastName
      email
      status
      groupName
      biometricsEnabled
      createdAt
    }
  }
`;

export const UPDATE_BIOMETRICS = gql`
  mutation UpdateBiometrics($enabled: Boolean!) {
    updateBiometrics(enabled: $enabled)
  }
`;