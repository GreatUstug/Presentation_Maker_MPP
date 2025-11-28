// config.ts
import { Client, Account, ID, Storage, Databases } from 'appwrite';

const client = new Client();

client
  .setEndpoint('https://fra.cloud.appwrite.io/v1')
  .setProject('69273869000ae1cc1fa1')

export const account = new Account(client);
export const storage = new Storage(client);
export const databases = new Databases(client);
export { ID };

export default client;