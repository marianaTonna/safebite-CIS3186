const expo = require('eslint-config-expo/flat');
module.exports = [...expo, { ignores: ['dist/**', 'output/**', 'report_work/**'] }];
