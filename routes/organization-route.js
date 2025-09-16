const { organizationControllers, userControllers } = require("../controllers");

const router = require("express").Router();
router.route("/:organization_uuid/users").post(userControllers.createUser);
router.route("/:organization_uuid/login").post(organizationControllers.loggedInOrganization);
router.route("/").post(organizationControllers.createOrganization);

module.exports = router;
