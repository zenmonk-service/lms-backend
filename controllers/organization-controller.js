const { HTTP_STATUS_CODE } = require("../lib/constants");
const { organizationService } = require("../services");


exports.getFilteredOrganization = async (req, res, next) => {
  try {
    const response = await organizationService.getFilteredOrganizations(req);
    if (!response.total)
      return res
        .status(HTTP_STATUS_CODE.ENUM.NO_CONTENT)
        .json({ message: "No organization found." });
    res.status(HTTP_STATUS_CODE.ENUM.OK).json(response);
  } catch (err) {
    next(err);
  }
};

exports.createOrganization = async (req, res, next) => {
  try {
    await organizationService.createOrganization(req.body);
    res.status(HTTP_STATUS_CODE.ENUM.CREATED).json({ message: "Organization created successfully." });
  } catch (err) {
    next(err);
  }
};

exports.updateOrganization = async (req, res, next) => {
  try {
    await organizationService.updateOrganizationById(req);
    res.status(HTTP_STATUS_CODE.ENUM.OK).json({ message: "Organization updated successfully." });
  } catch (err) {
    next(err);
  }
};