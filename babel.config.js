const path = require('path');

module.exports = function (api) {
  const isTest = api.env('test');
  api.cache(() => isTest);
  const expoDir = path.dirname(require.resolve('expo/package.json'));
  const babelPresetExpo = require.resolve('babel-preset-expo', { paths: [expoDir] });

  if (isTest) {
    return {
      presets: [[babelPresetExpo, { reanimated: false, worklets: false }]],
    };
  }

  return {
    presets: [
      [babelPresetExpo, { jsxImportSource: 'nativewind' }],
      'nativewind/babel',
    ],
  };
};
