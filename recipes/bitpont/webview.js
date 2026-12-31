module.exports = Ferdium => {
  // Show only the current tool, never a market, amount or wallet address.
  const tools = new Map([
    ['swap', 'Swap'],
    ['bridge', 'Bridge'],
    ['treasury', 'Treasury'],
  ]);

  const updateTitle = () => {
    const section = location.pathname.split('/')[1];
    Ferdium.setDialogTitle(tools.get(section) ?? null);
  };

  updateTitle();
  Ferdium.loop(updateTitle);
};
