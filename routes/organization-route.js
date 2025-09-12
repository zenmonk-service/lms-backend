const { organizationControllers, userControllers } = require("../controllers");

const router = require("express").Router();

router
  .route("/")
  .get(organizationControllers.getFilteredOrganization)
  .post(organizationControllers.createOrganization);

router
  .route("/:organization_uuid")
  .put(organizationControllers.updateOrganization);
router.route("/:organization_uuid/users").post(userControllers.createUser);

module.exports = router;
