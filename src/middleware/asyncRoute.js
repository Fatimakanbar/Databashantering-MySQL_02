//*skickar fel från async-routes vidare till felhanteraren.

function asyncRoute(handler) {
  return (req, res, next) => {
    Promise.resolve()
      .then(() => handler(req, res, next))
      .catch(next);
  };
}

module.exports = { asyncRoute };
