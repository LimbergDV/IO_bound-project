const storage = require('./storage');
const fileReader = require('./fileReader');
const fileWriter = require('./fileWriter');

module.exports = {
  ...storage,
  ...fileReader,
  ...fileWriter,
};
