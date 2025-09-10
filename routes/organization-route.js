const { or } = require("sequelize");
const { organizationControllers } = require("../controllers");

const router = require("express").Router();

router.route("/").post(organizationControllers.createOrganization);


module.exports = router;
