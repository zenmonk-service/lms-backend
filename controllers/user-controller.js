const { HTTP_STATUS_CODE } = require("../lib/constants");
const { userService } = require("../services");

exports.createUser = async (req, res, next) => {
    try {
        await userService.createUserService(req);
        res.status(HTTP_STATUS_CODE.ENUM.CREATED).json({ message: "User created successfully." });
    } catch (error) {
        next(error);
    }
}


exports.getFilteredUsers = async (req, res, next) => {
    try {
        const response = await userService.getFilteredUsers(req);
        if (!response.total) return res.status(HTTP_STATUS_CODE.ENUM.NO_CONTENT).json({ message: "No user found." });
        res.status(HTTP_STATUS_CODE.ENUM.OK).json(response);
    } catch (err) {
        next(err);
    }
}



exports.listUserOrganizations = async (req, res, next) => {
  try {
   const organizations=  await userService.listUserOrganizations(req);
    res.status(HTTP_STATUS_CODE.ENUM.OK).json(organizations);
  } catch (err) {
    next(err);
  }
};


exports.verifyUser = async (req, res, next) => {
    try {
        const response = await userService.verifyUser(req);
        res.status(HTTP_STATUS_CODE.ENUM.OK).json(response);
    } catch (err) {
        next(err);
    }
}

exports.updatePassword = async (req, res, next) => {
    try {
        await userService.updatePassword(req);
        res.status(HTTP_STATUS_CODE.ENUM.OK).json({ message: "Password updated successfully." });
    } catch (err) {
        next(err);
    }
}