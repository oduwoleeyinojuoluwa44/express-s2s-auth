const users = [];
const apiKeys = [];

const addUser = (user) => {
  users.push(user);
  return user;
};

const findUserByEmail = (email) => users.find((u) => u.email === email);
const findUserById = (id) => users.find((u) => u.id === id);

const addApiKey = (record) => {
  apiKeys.push(record);
  return record;
};

const findApiKeyByHash = (hash) => apiKeys.find((k) => k.hash === hash);
const findApiKeyForOwner = (id, ownerId) => apiKeys.find((k) => k.id === id && k.ownerId === ownerId);

module.exports = {
  users,
  apiKeys,
  addUser,
  findUserByEmail,
  findUserById,
  addApiKey,
  findApiKeyByHash,
  findApiKeyForOwner,
};
