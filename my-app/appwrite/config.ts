import { Client, Account, ID } from 'appwrite';

const client = new Client();

client
  .setEndpoint('https://fra.cloud.appwrite.io/v1')
  .setProject('69273869000ae1cc1fa1');

export const account = new Account(client);
export { ID };

export default client;