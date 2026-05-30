const Datastore = require('nedb-promises');
const path = require('path');

const dataDir = process.env.DATA_DIR || path.join(__dirname, '../../data');

const users = Datastore.create({
  filename: path.join(dataDir, 'users.db'),
  autoload: true,
});

const tasks = Datastore.create({
  filename: path.join(dataDir, 'tasks.db'),
  autoload: true,
});

// Indexes
users.ensureIndex({ fieldName: 'email', unique: true });
tasks.ensureIndex({ fieldName: 'userId' });

module.exports = { users, tasks };
