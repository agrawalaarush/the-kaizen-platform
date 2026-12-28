// Demo visitors and registered users never see each other's data.
// $ne also matches records created before isDemo existed.
const workspace = (user) => ({
  isDemo: user.isDemo ? true : { $ne: true },
});

module.exports = workspace;
