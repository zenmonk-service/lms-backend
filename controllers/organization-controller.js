const { HTTP_STATUS_CODE } = require("../lib/constants");
const { organizationService } = require("../services");

exports.createOrganization = async (req, res, next) => {
  try {
    await organizationService.CreateOrganizationService(req.body);
    res.status(HTTP_STATUS_CODE.ENUM.CREATED).json({ message: "Organization created successfully." });
  } catch (err) {
    next(err);
  }
};


exports.loggedInOrganization = async (req, res, next) => {
  try {
   const response =  await organizationService.loggedInOrganization(req);
    res.status(HTTP_STATUS_CODE.ENUM.OK).json(response);
  } catch (err) {
    next(err);
  }
};