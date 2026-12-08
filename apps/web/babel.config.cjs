module.exports = (api) => {
  const testing = api.env('test');
  return {
    presets: [
      ['@babel/preset-env', testing ? { targets: { node: 'current' } } : {}],
      ['@babel/preset-react', { runtime: 'automatic', development: testing }],
    ],
  };
};
